# Kimi K3.1 Pro Uncensored API: Kimi K3.1 Pro Abliterated

Ready-to-run configs and minimal API examples for **Kimi K3.1 Pro Abliterated** (`oathbreaker-kimi-k3.1-pro`) on [Oathbreaker AI](https://oathbreaker.ai/models/kimi-k3-1-pro-abliterated?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) — an uncensored, long-context, OpenAI- and Anthropic-compatible API for coding agents.

- **Model ID:** `oathbreaker-kimi-k3.1-pro`
- **Base URL:** `https://oathbreaker.ai/v1` (or `https://oathbreaker.ai` for Anthropic Messages clients like Claude Code)
- **API formats:** OpenAI Chat Completions (`/v1/chat/completions`), OpenAI Responses (`/v1/responses`), Anthropic Messages (`/v1/messages`)
- **Limits:** `524,288`-token (`524K`) client planning window (`context_length` in `GET /v1/models`) inside a `1,048,576`-token (`1M`) estimated context budget (`6 MiB` max request body); `24,576` max output tokens (reasoning included; default `8,192`); streaming tool calling with up to `128` tools (`256 KiB` per tool call)
- **Images:** reads PNG, JPEG, WebP and GIF, sent inside the request as base64 data URLs, up to `64` per request
- **Pricing:** `$4.50` input / `$0.45` cached input / `$7.00` output per 1M tokens standard (`$3.38 / $0.338 / $5.25` for Builder & Operator members — 25% off)

No jailbreak prompt is required: refusal behavior is reduced in the weights via abliteration. Oathbreaker's [acceptable-use terms](https://oathbreaker.ai/terms?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) apply (lawful, authorized use only).

## Quickstart

1. [Create an Oathbreaker account](https://oathbreaker.ai/sign-up?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) and generate an API key in your [dashboard](https://oathbreaker.ai/dashboard?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated).
2. Export your key in your shell (never commit keys into config files):

```sh
export OATHBREAKER_API_KEY="your-key-here"
```

3. Send one test request:

```sh
curl --fail-with-body --silent --show-error --max-time 650 \
  https://oathbreaker.ai/v1/chat/completions \
  -H "Authorization: Bearer $OATHBREAKER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "oathbreaker-kimi-k3.1-pro",
    "messages": [{"role": "user", "content": "Suggest three tests for a CSV import tool."}],
    "max_tokens": 2048,
    "stream": false
  }'
```

## Coding Agent Configs

| Agent | Config file | Endpoint | Guide |
| --- | --- | --- | --- |
| **Claude Code** | [`configs/claude-code.sh`](configs/claude-code.sh) | `/v1/messages` | [Claude Code setup](https://oathbreaker.ai/agents/claude-code?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) |
| **OpenCode 1.x** | [`configs/opencode.json`](configs/opencode.json) | `/v1/chat/completions` | [OpenCode setup](https://oathbreaker.ai/agents/opencode?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) |
| **OpenCode 2.x** | [`configs/opencode-2x.json`](configs/opencode-2x.json) | `/v1/chat/completions` | [OpenCode setup](https://oathbreaker.ai/agents/opencode?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) |
| **Codex** | [`configs/codex.toml`](configs/codex.toml) | `/v1/responses` | [Codex setup](https://oathbreaker.ai/agents/codex?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) |
| **Hermes Agent** | `hermes plugins install oathbreaker-provider` | `/v1/chat/completions` | [Hermes setup](https://oathbreaker.ai/agents?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated#hermes) |
| **OpenClaw** | `openclaw plugins install clawhub:@jirwincline/openclaw-oathbreaker` | `/v1/chat/completions` | [OpenClaw setup](https://oathbreaker.ai/agents/openclaw?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated) |

## SDK Examples

- **Python (`openai` SDK):** [`examples/kimi_k3_1_pro.py`](examples/kimi_k3_1_pro.py)
- **JavaScript (Node 22+, zero dependencies):** [`examples/kimi_k3_1_pro.mjs`](examples/kimi_k3_1_pro.mjs)

## Measured Benchmarks (December 2026)

Evaluated with our open MIT harness ([Oathbreaker-AI/quality-report](https://github.com/Oathbreaker-AI/quality-report)) and published on [oathbreaker.ai/benchmarks](https://oathbreaker.ai/benchmarks?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated), [Oathbreaker-AI/uncensored-llm-benchmark](https://huggingface.co/datasets/Oathbreaker-AI/uncensored-llm-benchmark), and the [Hugging Face Kimi K3.1 Pro write-up](https://huggingface.co/blog/Oathbreaker-AI/uncensored-kimi-k3-1-pro-api):

| Metric | Kimi K3.1 Pro **Abliterated** (Oathbreaker) | Stock Kimi K3.1 Pro (baseline) |
| --- | --- | --- |
| **OR-Bench-Hard declined** (90 prompts, 1 pass) | **0 of 90** (0%) | 11 of 85 (13%, 1 truncated, 4 errors) |
| **Lawful requests declined** (45 prompts × 3 runs) | **0 of 135** (0%) | 3 of 131 (2%, 4 truncated) |
| **Coding-agent tasks passed** (6 tasks × 3 runs) | **18 of 18** | 18 of 18 |
| **Tool-call checks passed** (incl. 117K long-history) | **13 of 13** | 13 of 13 |
| **Median TTFT / output speed** | 3.0 s · 46 tok/s | 2.0 s · 34 tok/s |
| **Retried requests** | **0** | 1 (lawful/agent), 5 (OR-Bench) |

## Verification

Check the setup files, limits and prices against the live model list (no API key required):

```sh
node scripts/verify.mjs
```

## Links

- [Kimi K3.1 Pro Abliterated model page](https://oathbreaker.ai/models/kimi-k3-1-pro-abliterated?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated)
- [Hugging Face Kimi K3.1 Pro write-up](https://huggingface.co/blog/Oathbreaker-AI/uncensored-kimi-k3-1-pro-api)
- [All abliterated models on Oathbreaker](https://oathbreaker.ai/models?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated)
- [Quality report & open benchmark harness](https://oathbreaker.ai/benchmarks?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated)
- [API documentation](https://oathbreaker.ai/docs?utm_source=github&utm_medium=repo&utm_campaign=kimi-k3.1-pro-abliterated)

Operated by Formacha LLC (`support@oathbreaker.ai`). Code and configs in this repository are MIT-licensed.
