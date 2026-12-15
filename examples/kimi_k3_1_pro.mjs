const apiKey = process.env.OATHBREAKER_API_KEY;
if (!apiKey) {
  console.error("Set OATHBREAKER_API_KEY before running this example.");
  process.exit(1);
}

const response = await fetch("https://oathbreaker.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "oathbreaker-kimi-k3.1-pro",
    messages: [{ role: "user", content: "Suggest three tests for a CSV import tool." }],
    max_tokens: 2048,
    stream: false,
  }),
  signal: AbortSignal.timeout(650_000),
});

if (!response.ok) {
  console.error(`HTTP ${response.status}:`, await response.text());
  process.exit(1);
}

const data = await response.json();
console.log(data.choices?.[0]?.message?.content ?? "");
console.log("usage:", data.usage);
