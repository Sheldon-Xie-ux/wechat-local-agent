# WeChat Local Agent

把你的本地微信聊天记录变成私有 AI 记忆库。

`wechat-local-agent` 是一个本地优先的 AI Agent 工具箱。它不复制 `wx-cli` 的源码，而是把 [`jackwener/wx-cli`](https://github.com/jackwener/wx-cli) 作为 npm 依赖随本项目一起安装，然后提供更适合 AI Agent 和普通场景的报告、隐私脱敏、MCP 工具。

## 这个项目解决什么问题

微信里沉淀了大量真实信息：

- 客户沟通
- 项目决策
- 群聊链接和文件
- 合作线索
- 私聊关系脉络
- 历史上下文

但微信自带搜索框很难让 AI Agent 使用。本项目的目标是让 Codex、Claude、Cursor 等工具可以在本地、安全地读取和分析你自己的微信数据。

## 功能

- 本地运行，默认不上传原始聊天记录
- 内置安装 `wx-cli` 依赖，用户不需要单独执行 `npm install -g @jackwener/wx-cli`
- CLI 命令：
  - `wxla sessions`
  - `wxla history`
  - `wxla export`
  - `wxla who-likes-me`
  - `wxla summarize-contact`
  - `wxla group-digest`
- 内置报告：
  - 谁喜欢我
  - 单个联系人摘要
  - 群聊精华日报
- 隐私脱敏：
  - 手机号
  - 邮箱
  - URL
- MCP-compatible stdio server

## 安装

安装本项目：

```bash
npm install -g wechat-local-agent
wxla init
```

`wxla init` 会调用随本项目安装的底层 `wx-cli` 初始化流程。用户不需要单独安装 `wx-cli`，但本地读取微信数据仍然可能需要系统权限、微信保持登录、macOS 管理员密码或 Windows 权限确认。

本地开发：

```bash
git clone https://github.com/YOUR_NAME/wechat-local-agent.git
cd wechat-local-agent
npm test
node bin/wxla.js help
```

## 使用示例

查看最近会话：

```bash
wxla sessions --limit 20
```

查看某个联系人聊天：

```bash
wxla history "张三" --limit 200
```

导出最近聊天到本地 JSON：

```bash
wxla export --limit 30 --message-limit 500 --out data/exports
```

生成“谁喜欢我”报告：

```bash
wxla who-likes-me \
  --dir data/exports \
  --self "我,继达" \
  --exclude "妈妈,女朋友,男同事,客户"
```

生成单个联系人摘要：

```bash
wxla summarize-contact "张三" --limit 500 --redact
```

生成群聊精华：

```bash
wxla group-digest "AI 创业群" --limit 1000 --redact
```

## 和 wx-cli 的关系

`wx-cli` 是底层本地微信 CLI，负责读取本地微信数据。

本项目是上层 AI Agent 工具箱，负责：

- 报告模板
- Agent 工具
- MCP 调用
- 隐私脱敏
- 产品化场景

这不是 `wx-cli` 的换皮版，也不复制它的源码。更推荐的开源表达是：

> Built on top of wx-cli.

## 适合传播的场景

- 把微信变成本地 AI 记忆库
- 用 AI 总结客户聊天
- 生成群聊日报
- 找回历史项目决策
- 分析谁可能喜欢我
- 给 Codex / Claude / Cursor 加一个微信记忆工具

## 隐私声明

- 本项目不需要云端服务器
- 原始聊天记录默认不上传
- 请只分析你自己账号、自己设备、自己有权限的数据
- 不要用于未经授权的数据访问或监控

## 许可证

Apache-2.0。
