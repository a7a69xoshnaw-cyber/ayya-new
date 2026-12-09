# Aya's Discord surprise page

## Important: protect your webhook
The webhook URL you pasted into chat should be treated as exposed. In Discord, delete/regenerate that webhook and use the NEW URL below. Do not put the webhook URL in `index.html`, screenshots, or public repositories.

## Run it on your Windows PC
1. Install Node.js 18 or newer.
2. Open this project folder.
3. Copy `.env.example` and name the copy `.env`.
4. Open `.env` and replace the placeholder with your NEW Discord webhook URL.
5. Open Command Prompt in this folder and run:
   `npm start`
6. Open `http://localhost:3000` in your browser.

When Aya clicks YES or NO, the server sends a notification to your Discord webhook. The webhook secret stays in `.env` on the server and is not included in the page source.

## To put it online
You need to deploy the whole Node.js project to a hosting service that supports Node.js. Add `DISCORD_WEBHOOK_URL` as a private environment variable in that host's settings. Do not upload your `.env` file. A static-only host cannot run this backend by itself.

This simple example includes a small cooldown, but it is not a full anti-abuse system. Keep the webhook private and rotate it if it is ever exposed.


## Deploy on Netlify (with Discord click logs)

This project uses a Netlify Function at `/.netlify/functions/click`.
Do not use a static-only drag-and-drop deploy if you need Discord logs;
deploy through a Git-connected Netlify site or the Netlify CLI so the function is included.

1. Push the contents of this project folder to a PRIVATE GitHub repository.
2. In Netlify, choose Add new site -> Import an existing project, and connect that repository.
3. Netlify should detect `netlify.toml`. The publish directory is `.` and functions directory is `netlify/functions`.
4. In Site configuration -> Environment variables, add:
   DISCORD_WEBHOOK_URL = your newly regenerated Discord webhook URL
5. Trigger a new deploy.
6. Open the Netlify-provided URL and test both YES and NO. Keep the webhook only in Netlify environment variables; never commit it in a file.

The local Node server (`server.js`) remains for local testing, but Netlify uses the function above.
