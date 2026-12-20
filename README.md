# AI Coding Breakeven

Compare monthly coding subscriptions (Claude Code / Cursor / GitHub Copilot) against direct API pricing (with prompt caching) across 470+ live OpenRouter models.

## Live Site
- https://higgsagents-hash.github.io/ai-coding-breakeven/

## Features
- Live snapshot of OpenRouter public model pricing (`data/models-latest.json`) + daily diff tracker (`data/changelog.json`)
- Prompt-cache-aware cost calculator (fresh input, cache write, cache read, output)
- Breakeven turns/day comparison against Claude Pro/Max/Ultra, Cursor Plus/Premium/Super/Ultra, and GitHub Copilot Pro/Pro+/Max
- Top 6 cheaper 128k+ context alternatives, searchable/sortable model explorer, CSV export, shareable URL parameters
- Korean / English (`KO` / `EN`) and Dark / Light theme toggles, editable USD/KRW estimate
- Zero build step, zero external runtime dependencies

## Run Locally
```bash
python3 -m http.server 8787
# http://127.0.0.1:8787
```

## Refresh Pricing & Test
```bash
python3 scripts/fetch_prices.py
python3 -m unittest discover -s tests -v
```
