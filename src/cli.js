import { parseArgs, listFlag } from './args.js';
import { exportRecentChats } from './exporter.js';
import { loadExportedMessages } from './load-local.js';
import { normalizeWxMessages } from './messages.js';
import { groupDigest } from './reports/group-digest.js';
import { summarizeContact } from './reports/contact-summary.js';
import { whoLikesMe } from './reports/who-likes-me.js';
import { runMcpServer } from './mcp/server.js';
import { runWxInteractive, runWxJson } from './wx.js';

export async function main(argv) {
  const command = argv[0] || 'help';
  const rest = argv.slice(1);

  if (command === 'help' || command === '--help' || command === '-h') {
    console.log(helpText());
    return;
  }

  if (command === 'sessions') {
    const { flags } = parseArgs(rest);
    const payload = await runWxJson(['sessions', '-n', String(flags.limit || flags.n || 20)]);
    print(payload, flags);
    return;
  }

  if (command === 'init') {
    await runWxInteractive(['init', ...rest]);
    return;
  }

  if (command === 'history') {
    const { flags, positional } = parseArgs(rest);
    const chat = positional.join(' ');
    if (!chat) throw new Error('Usage: wxla history <chat> [--limit 200]');
    const payload = await runWxJson(['history', chat, '-n', String(flags.limit || flags.n || 200)]);
    print(payload, flags);
    return;
  }

  if (command === 'export') {
    const { flags } = parseArgs(rest);
    const result = await exportRecentChats({
      limit: flags.limit || 30,
      messageLimit: flags.messageLimit || 500,
      outDir: flags.out || 'data/exports',
    });
    print(result, flags);
    return;
  }

  if (command === 'who-likes-me') {
    const { flags } = parseArgs(rest);
    const messages = await loadExportedMessages(flags.dir || 'data/exports');
    print(whoLikesMe(messages, {
      selfNames: listFlag(flags.self),
      exclude: listFlag(flags.exclude),
    }), flags);
    return;
  }

  if (command === 'summarize-contact') {
    const { flags, positional } = parseArgs(rest);
    const chat = positional.join(' ');
    if (!chat) throw new Error('Usage: wxla summarize-contact <chat> [--limit 500] [--redact]');
    const payload = await runWxJson(['history', chat, '-n', String(flags.limit || 500)]);
    const messages = normalizeWxMessages(payload);
    print(summarizeContact(messages, { redact: Boolean(flags.redact) }), flags);
    return;
  }

  if (command === 'group-digest') {
    const { flags, positional } = parseArgs(rest);
    const chat = positional.join(' ');
    if (!chat) throw new Error('Usage: wxla group-digest <group> [--limit 1000] [--redact]');
    const payload = await runWxJson(['history', chat, '-n', String(flags.limit || 1000)]);
    const messages = normalizeWxMessages(payload);
    print(groupDigest(messages, { redact: Boolean(flags.redact) }), flags);
    return;
  }

  if (command === 'mcp') {
    await runMcpServer();
    return;
  }

  throw new Error(`Unknown command: ${command}\n\n${helpText()}`);
}

function print(value, flags = {}) {
  if (flags.json === false) {
    console.log(String(value));
  } else {
    console.log(JSON.stringify(value, null, 2));
  }
}

function helpText() {
  return `wechat-local-agent (wxla)

Local-first AI agent toolkit for WeChat history.

Commands:
  wxla init
  wxla sessions [--limit 20]
  wxla history <chat> [--limit 200]
  wxla export [--limit 30] [--message-limit 500] [--out data/exports]
  wxla who-likes-me [--dir data/exports] [--self "me,我"] [--exclude "Alice,Bob"]
  wxla summarize-contact <chat> [--limit 500] [--redact]
  wxla group-digest <group> [--limit 1000] [--redact]
  wxla mcp

Install:
  npm install -g wechat-local-agent
  wxla init
`;
}
