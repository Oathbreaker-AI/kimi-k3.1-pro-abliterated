#!/usr/bin/env sh
# Source this file after exporting OATHBREAKER_API_KEY, then run `claude`.
export ANTHROPIC_BASE_URL=https://oathbreaker.ai
export ANTHROPIC_AUTH_TOKEN="$OATHBREAKER_API_KEY"
export ANTHROPIC_MODEL=oathbreaker-kimi-k3.1-pro
export ANTHROPIC_DEFAULT_OPUS_MODEL=oathbreaker-kimi-k3.1-pro
export ANTHROPIC_DEFAULT_SONNET_MODEL=oathbreaker-kimi-k3.1-pro
export ANTHROPIC_DEFAULT_HAIKU_MODEL=oathbreaker-kimi-k3.1-pro
export CLAUDE_CODE_AUTO_COMPACT_WINDOW=400000
