// Checks that the setup files and the README's limits and prices still match
// Oathbreaker AI's live model list. Node.js 22 or later, no dependencies, no key:
//   node scripts/verify.mjs
// Exits 1 and names each difference when something has drifted.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MODEL = "oathbreaker-kimi-k3.1-pro";
const root = new URL("../", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");
const problems = [];
const fail = (message) => problems.push(message);

async function get(path) {
  const response = await fetch(`https://oathbreaker.ai${path}`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`GET ${path} answered HTTP ${response.status}`);
  return response.json();
}
const live = (await get("/v1/models")).data.find((entry) => entry.id === MODEL);
if (!live) {
  console.error(`${MODEL} is not in the live model list (https://oathbreaker.ai/v1/models).`);
  process.exit(1);
}
// Member prices and the request size come from the site's public settings.
const settings = (await get("/api/config")).models?.find((entry) => entry.model === MODEL) ?? {};

// 1. OpenCode 1.x and 2.x
for (const [file, providersKey, optionsKey] of [
  ["configs/opencode.json", "provider", "options"],
  ["configs/opencode-2x.json", "providers", "settings"],
]) {
  const provider = JSON.parse(read(file))[providersKey]?.oathbreaker;
  if (provider?.[optionsKey]?.baseURL !== "https://oathbreaker.ai/v1") fail(`${file}: wrong baseURL`);
  if (provider?.[optionsKey]?.apiKey !== "{env:OATHBREAKER_API_KEY}") fail(`${file}: the key should come from OATHBREAKER_API_KEY`);
  const models = Object.keys(provider?.models ?? {});
  if (models.length !== 1 || models[0] !== MODEL) fail(`${file}: models are ${models.join(", ")}, expected ${MODEL}`);
  const limit = provider?.models?.[MODEL]?.limit ?? {};
  if (limit.context !== live.context_length) fail(`${file}: context ${limit.context}, live ${live.context_length}`);
  if (limit.output !== live.max_output_tokens) fail(`${file}: output ${limit.output}, live ${live.max_output_tokens}`);
  const entry = provider?.models?.[MODEL] ?? {};
  const inputs = (providersKey === "provider" ? entry.modalities?.input : entry.capabilities?.input) ?? [];
  if (inputs.includes("image") !== (live.architecture?.input_modalities?.includes("image") ?? false)) fail(`${file}: image input differs from the live list`);
}

// 2. Codex
const codex = read("configs/codex.toml");
for (const line of [
  `model = "${MODEL}"`,
  'model_provider = "oathbreaker"',
  "[model_providers.oathbreaker]",
  'base_url = "https://oathbreaker.ai/v1"',
  'env_key = "OATHBREAKER_API_KEY"',
  'wire_api = "responses"',
]) {
  if (!codex.includes(line)) fail(`configs/codex.toml: missing ${line}`);
}
const codexNumber = (key) => Number(new RegExp(`^${key} = (\\d+)$`, "m").exec(codex)?.[1] ?? "NaN");
const window = codexNumber("model_context_window");
const compact = codexNumber("model_auto_compact_token_limit");
if (window !== live.context_length) fail(`configs/codex.toml: model_context_window ${window}, live ${live.context_length}`);
if (!(compact >= live.context_length * 0.6 && compact <= live.context_length * 0.75)) {
  fail(`configs/codex.toml: model_auto_compact_token_limit ${compact} should be about 70% of ${live.context_length}`);
}

// 3. Claude Code
const claude = read("configs/claude-code.sh");
if (!claude.includes("ANTHROPIC_BASE_URL=https://oathbreaker.ai")) fail("configs/claude-code.sh: wrong base URL");
if (!claude.includes(`ANTHROPIC_MODEL=${MODEL}`)) fail(`configs/claude-code.sh: ANTHROPIC_MODEL should be ${MODEL}`);
if (!claude.includes('ANTHROPIC_AUTH_TOKEN="$OATHBREAKER_API_KEY"')) fail("configs/claude-code.sh: the key should come from OATHBREAKER_API_KEY");
const guide = await fetch("https://oathbreaker.ai/connect.md", { signal: AbortSignal.timeout(20_000) });
if (!guide.ok) throw new Error(`GET /connect.md answered HTTP ${guide.status}`);
const compactAt = (text) => /CLAUDE_CODE_AUTO_COMPACT_WINDOW=(\d+)/.exec(text)?.[1];
const wantCompact = compactAt(await guide.text());
if (!wantCompact) fail("https://oathbreaker.ai/connect.md no longer gives CLAUDE_CODE_AUTO_COMPACT_WINDOW");
else if (compactAt(claude) !== wantCompact) fail(`configs/claude-code.sh: CLAUDE_CODE_AUTO_COMPACT_WINDOW ${compactAt(claude)}, live guide ${wantCompact}`);

// 4. README limits
const readme = read("README.md");
const number = (pattern) => Number((pattern.exec(readme)?.[1] ?? "NaN").replace(/,/g, ""));
const short = (tokens) => (tokens % 1_048_576 === 0 ? `${tokens / 1_048_576}M` : `${Math.floor(tokens / 1000)}K`);
const limits = /^- \*\*Limits:\*\*.*$/m.exec(readme)?.[0] ?? "";
if (!limits) fail("README: the Limits line was not found");
for (const [label, have, want] of [
  ["planning window", number(/`([\d,]+)`-token(?: \(`[^`]+`\))? client planning window/), live.context_length],
  ["context budget", number(/inside a `([\d,]+)`-token(?: \(`[^`]+`\))? estimated context budget/), live.context_window],
  ["max output tokens", number(/`([\d,]+)` max output tokens/), live.max_output_tokens],
  ["max request body in MiB", number(/\(`?(\d+) MiB`? max request body\)/), settings.maxRequestBytes / 1_048_576],
  ["tools per request", number(/up to `(\d+)` tools/), settings.maxTools],
  ["KiB per tool call", number(/\(`(\d+) KiB` per tool call\)/), settings.maxToolArgumentBytes / 1024],
]) {
  if (have !== want) fail(`README: ${label} ${have}, live ${want}`);
}
for (const [, written] of limits.matchAll(/\(`(\d+[KM])`\)/g)) {
  if (written !== short(live.context_length) && written !== short(live.context_window)) fail(`README: the short form ${written} matches neither live window`);
}

// 5. README prices, USD per million tokens. A price matches when it equals the
// live one at the number of decimals the README shows.
const prices = /\*\*Pricing:\*\* `\$([\d.]+)` input \/ `\$([\d.]+)` cached input \/ `\$([\d.]+)` output per 1M tokens standard \(`\$([\d.]+) \/ \$([\d.]+) \/ \$([\d.]+)` for/.exec(readme);
if (!prices) fail("README: the Pricing line was not found");
else {
  const perMillion = (value) => Number(value) * 1e6;
  const want = [
    ["input", perMillion(live.pricing.prompt)],
    ["cached input", perMillion(live.pricing.input_cache_read)],
    ["output", perMillion(live.pricing.completion)],
    ["member input", settings.memberInputPerMillion],
    ["member cached input", settings.memberCachedInputPerMillion],
    ["member output", settings.memberOutputPerMillion],
  ];
  want.forEach(([label, value], index) => {
    const written = prices[index + 1];
    const decimals = (written.split(".")[1] ?? "").length;
    if (!(Math.abs(Number(written) - value) <= 0.5 / 10 ** decimals + 1e-9)) fail(`README: ${label} price $${written}, live $${value}`);
  });
}

// 6. No API key in any file
function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}
for (const file of walk(root)) {
  if (/ob_sk_[A-Za-z0-9]{8,}/.test(readFileSync(file, "utf8"))) fail(`an API key is written in ${file}`);
}

if (problems.length) {
  console.error(`${problems.length} difference(s) from the live site (https://oathbreaker.ai/v1/models):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("OK: setup files, limits and prices match the live model list.");
