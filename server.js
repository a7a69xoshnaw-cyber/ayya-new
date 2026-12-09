const http = require('http');
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  }
}
loadEnv();

const webhook = process.env.DISCORD_WEBHOOK_URL;
const port = Number(process.env.PORT || 3000);
const publicDir = __dirname;
let lastClickAt = 0;

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');

  if (req.method === 'POST' && req.url === '/click') {
    if (!webhook || !/^https:\/\/discord\.com\/api\/webhooks\//.test(webhook)) {
      res.writeHead(503, {'Content-Type':'application/json'});
      return res.end(JSON.stringify({error:'Webhook is not configured on the server.'}));
    }

    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2048) req.destroy();
    });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body || '{}');
        const choice = data.choice === 'YES' ? 'YES' : data.choice === 'NO' ? 'NO' : null;
        if (!choice) {
          res.writeHead(400, {'Content-Type':'application/json'});
          return res.end(JSON.stringify({error:'Invalid choice'}));
        }

        // Basic cooldown to discourage repeated spam.
        const now = Date.now();
        if (now - lastClickAt < 700) {
          res.writeHead(429, {'Content-Type':'application/json'});
          return res.end(JSON.stringify({error:'Please wait'}));
        }
        lastClickAt = now;

        const discordResponse = await fetch(webhook, {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({
            content: `💌 Aya clicked **${choice}** on the whebookk page.`
          })
        });

        if (!discordResponse.ok) throw new Error(`Discord returned ${discordResponse.status}`);
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end(JSON.stringify({ok:true}));
      } catch (err) {
        console.error('Webhook request failed:', err.message);
        res.writeHead(502, {'Content-Type':'application/json'});
        res.end(JSON.stringify({error:'Could not send Discord notification'}));
      }
    });
    return;
  }

  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    return fs.createReadStream(path.join(publicDir, 'index.html')).pipe(res);
  }

  res.writeHead(404, {'Content-Type':'text/plain'});
  res.end('Not found');
});

server.listen(port, () => {
  console.log(`Aya surprise page running at http://localhost:${port}`);
  if (!webhook) console.log('Add DISCORD_WEBHOOK_URL to your .env file first.');
});
