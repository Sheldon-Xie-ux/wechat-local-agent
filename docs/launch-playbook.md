# Launch Playbook

## Positioning

Short version:

> Turn your local WeChat history into a private AI memory layer.

Chinese version:

> 把微信聊天记录变成本地 AI 记忆库。

## Launch Angle

Do not describe this as a clone of `wx-cli`.

Describe it as:

- an AI-agent application layer
- a local-first privacy workflow
- a report and MCP toolkit
- compatible with `wx-cli`

## Demo Order

1. Install `wechat-local-agent`.
2. Run `wxla init`.
3. Run `wxla sessions`.
4. Run `wxla summarize-contact "some contact" --redact`.
5. Run `wxla group-digest "some group" --redact`.
6. Show `wxla mcp` tools in an AI agent.

## Social Copy

English:

> I built a tiny local-first agent layer for WeChat history.
> Install one package, run wxla init, then turn local WeChat history into agent tools, privacy-safe summaries, group digests, and relationship reports.
> Raw messages stay on your machine.

Chinese:

> 我做了一个本地微信 AI Agent 工具箱。
> 安装一个包，运行 wxla init，就能把微信聊天记录变成可查询、可总结、可给 AI 使用的本地记忆库。
> 原始聊天记录不上传。

## First Issues To Open

- Add official MCP SDK adapter.
- Add customer follow-up report.
- Add local semantic search.
- Add desktop onboarding wizard.
- Add Windows one-click installer.

## README Screenshot Ideas

- Terminal showing `wxla sessions`.
- Terminal showing `wxla group-digest`.
- Agent tool list showing MCP tools.
- Privacy diagram: WeChat DB -> wx-cli -> local reports -> AI agent.
