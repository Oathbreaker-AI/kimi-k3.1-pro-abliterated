import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");
const MODEL = "oathbreaker-kimi-k3.1-pro";

// 1. Validate OpenCode 1.x & 2.x configs
for (const [file, providersKey, optionsKey] of [
  ["configs/opencode.json", "provider", "options"],
  ["configs/opencode-2x.json", "providers", "settings"],
]) {
  const parsed = JSON.parse(read(file));
  const provider = parsed[providersKey].oathbreaker;
  assert.equal(provider[optionsKey].baseURL, "https://oathbreaker.ai/v1", file);
  assert.equal(provider[optionsKey].apiKey, "{env:OATHBREAKER_API_KEY}", file);
  assert.deepEqual(Object.keys(provider.models), [MODEL], file);
  assert.deepEqual(provider.models[MODEL].limit, { context: 524288, output: 24576 }, file);
}

// 2. Validate Codex config
const codex = read("configs/codex.toml");
for (const line of [
  `model = "${MODEL}"`,
  'model_provider = "oathbreaker"',
  "model_context_window = 524288",
  "model_auto_compact_token_limit = 367000",
  "[model_providers.oathbreaker]",
  'base_url = "https://oathbreaker.ai/v1"',
  'env_key = "OATHBREAKER_API_KEY"',
  'wire_api = "responses"',
]) {
  assert.ok(codex.includes(line), `codex.toml missing: ${line}`);
}

// 3. Validate Claude Code script
const claude = read("configs/claude-code.sh");
assert.ok(claude.includes("ANTHROPIC_BASE_URL=https://oathbreaker.ai"));
assert.ok(claude.includes(`ANTHROPIC_MODEL=${MODEL}`));
assert.ok(claude.includes('ANTHROPIC_AUTH_TOKEN="$OATHBREAKER_API_KEY"'));

// 4. Scan all files for leaked API keys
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
  const text = readFileSync(file, "utf8");
  assert.doesNotMatch(text, /ob_sk_[A-Za-z0-9]{8,}/, `key leak in ${file}`);
}

console.log("verify.mjs: all checks passed");
