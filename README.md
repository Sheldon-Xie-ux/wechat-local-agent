# WeChat Local Agent

Turn your local WeChat history into a private AI memory layer.

`wechat-local-agent` is a local-first toolkit for developers and AI agents. It bundles [`jackwener/wx-cli`](https://github.com/jackwener/wx-cli) as an npm dependency, then adds agent-friendly reports, privacy redaction, and a small MCP-compatible stdio server.

> This project does not vendor or copy `wx-cli` source code. It is an independent wrapper and application layer.

## Why

WeChat is where many people keep years of customer context, project decisions, group discussions, links, files, and relationship history.

The default WeChat search box is not enough for agent workflows. You often want:

- "Summarize my last 500 messages with this customer."
- "Find the links and open questions in this group."
- "Create a local relationship signal report from exported chats."
- "Let Codex / Claude / Cursor query my WeChat history without uploading raw data."

This project keeps that workflow local by default.

## Features

- Local-first: raw chat history stays on your machine.
- Bundled `wx-cli`: users install this package, then run `wxla init`; no separate `wx-cli` install command is needed.
- Agent-ready CLI: `wxla sessions`, `wxla history`, `wxla export`, `wxla who-likes-me`.
- Built-in reports:
  - `who-likes-me`: relationship signal ranking for exported private chats.
  - `summarize-contact`: compact summary for one contact or group.
  - `group-digest`: active members, links, files, and open questions.
- Privacy helpers: phone, email, and URL redaction.
- MCP-compatible stdio server with local WeChat tools.
- Zero cloud backend.

## Install

Install this toolkit:

```bash
npm install -g wechat-local-agent
wxla init
```

`wxla init` runs the bundled `wx-cli` initialization flow. On macOS and Windows, the underlying local WeChat access step may still require OS permissions, WeChat being open, or an administrator password. The user does not need to install `wx-cli` separately.

For local development:

```bash
git clone https://github.com/YOUR_NAME/wechat-local-agent.git
cd wechat-local-agent
npm test
node bin/wxla.js help
```

## Quick Start

List recent sessions:

```bash
wxla sessions --limit 20
```

Read one chat:

```bash
wxla history "Alice" --limit 200
```

Export recent chats to local JSON:

```bash
wxla export --limit 30 --message-limit 500 --out data/exports
```

Run a relationship signal report:

```bash
wxla who-likes-me \
  --dir data/exports \
  --self "me,我" \
  --exclude "Mom,Dad,Partner,Work Contact"
```

Summarize one contact with redaction:

```bash
wxla summarize-contact "Alice" --limit 500 --redact
```

Create a group digest:

```bash
wxla group-digest "AI Builders Group" --limit 1000 --redact
```

## MCP Usage

Start the stdio server:

```bash
wxla mcp
```

Available tools:

- `wechat_sessions`
- `wechat_history`
- `summarize_contact`
- `group_digest`
- `who_likes_me`

Example agent use cases:

- "Search my local WeChat history for decisions about project X."
- "Summarize today's unread group discussions."
- "List links shared in the founder group this week."
- "Draft follow-up tasks from my customer chat."

## Architecture

```text
AI Agent / CLI
      |
      v
wechat-local-agent
      |
      +-- reports: who-likes-me, contact summary, group digest
      +-- privacy: redaction helpers
      +-- MCP stdio tools
      |
      v
bundled wx command from jackwener/wx-cli
      |
      v
local WeChat database cache
```

## Privacy Model

- No server is required.
- No raw messages are uploaded by this project.
- Redaction is available for report outputs.
- You are responsible for only analyzing accounts and devices you are authorized to access.

## Relationship To wx-cli

[`jackwener/wx-cli`](https://github.com/jackwener/wx-cli) is the lower-level local WeChat CLI. It handles the hard database access and exposes commands like `wx sessions` and `wx history`.

`wechat-local-agent` is the upper application layer:

- agent tools
- report templates
- privacy helpers
- workflows for AI coding assistants
- demo-ready product scenarios

If you need the raw local WeChat CLI, star and use `wx-cli`.
If you want agent workflows and opinionated reports, use this project on top.

## Safety Disclaimer

This tool is for personal data portability, local search, and research on your own WeChat data. Do not use it for unauthorized data access, surveillance, or extracting data from accounts or devices you do not own or control.

## Roadmap

- Official MCP SDK integration.
- More report recipes: customer follow-up, sales CRM digest, meeting decision log.
- Local vector index for semantic search.
- Desktop one-click app for non-technical users.
- Better Windows/macOS onboarding checks.

## License

Apache-2.0.
