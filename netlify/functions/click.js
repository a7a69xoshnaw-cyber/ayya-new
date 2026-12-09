
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: "Method Not Allowed"
    };
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;

  if (!webhook) {
    console.error("ERROR: DISCORD_WEBHOOK_URL is missing");
    return {
      statusCode: 503,
      body: JSON.stringify({ error: "Webhook missing" })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");
    const choice = data.choice;

    console.log("Received choice:", choice);

    if (!["YES", "NO"].includes(choice)) {
      console.error("ERROR: Invalid choice");
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Invalid choice" })
      };
    }

    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `💌 Aya clicked **${choice}** on the whebookk page.`
      })
    });

    console.log("Discord response status:", response.status);

    if (!response.ok) {
      const details = await response.text();
      console.error("Discord error:", response.status, details);

      return {
        statusCode: 502,
        body: JSON.stringify({ error: "Discord rejected notification" })
      };
    }

    console.log("SUCCESS: Discord notification sent");

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true })
    };

  } catch (error) {
    console.error("FUNCTION ERROR:", error.message);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Function failed" })
    };
  }
};

