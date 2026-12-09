exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: { "Allow": "POST" }, body: "Method Not Allowed" };
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook || !/^https:\/\/discord\.com\/api\/webhooks\//.test(webhook)) {
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Discord webhook is not configured." })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");
    let content;

    if (data.choice === "YES" || data.choice === "NO") {
      content = `💌 Aya clicked **${data.choice}** on the whebookk page.`;
    } else if (data.choice === "MESSAGE") {
      const message = typeof data.message === "string" ? data.message.trim() : "";
      if (!message) {
        return {
          statusCode: 400,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ error: "Message cannot be empty." })
        };
      }
      if (message.length > 1500) {
        return {
          statusCode: 413,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ error: "Message is too long." })
        };
      }
      content = `💌 Aya left a message:\n${message}`;
    } else {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Invalid choice." })
      };
    }

    const discordResponse = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content })
    });

    if (!discordResponse.ok) {
      const details = await discordResponse.text();
      console.error("Discord notification failed:", discordResponse.status, details);
      return {
        statusCode: 502,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Could not send Discord notification." })
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: true })
    };
  } catch (error) {
    console.error("Function error:", error.message);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Function failed." })
    };
  }
};
