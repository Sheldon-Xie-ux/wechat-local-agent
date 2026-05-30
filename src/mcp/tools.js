import { normalizeWxMessages } from '../messages.js';
import { groupDigest } from '../reports/group-digest.js';
import { summarizeContact } from '../reports/contact-summary.js';
import { whoLikesMe } from '../reports/who-likes-me.js';
import { runWxJson } from '../wx.js';

export const tools = [
  {
    name: 'wechat_sessions',
    description: 'List recent local WeChat sessions through wx-cli.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', default: 20 },
      },
    },
  },
  {
    name: 'wechat_history',
    description: 'Read recent local WeChat history for one chat.',
    inputSchema: {
      type: 'object',
      required: ['chat'],
      properties: {
        chat: { type: 'string' },
        limit: { type: 'number', default: 200 },
      },
    },
  },
  {
    name: 'summarize_contact',
    description: 'Summarize one local WeChat contact or group.',
    inputSchema: {
      type: 'object',
      required: ['chat'],
      properties: {
        chat: { type: 'string' },
        limit: { type: 'number', default: 500 },
        redact: { type: 'boolean', default: true },
      },
    },
  },
  {
    name: 'group_digest',
    description: 'Extract active members, links, files and questions from one group chat.',
    inputSchema: {
      type: 'object',
      required: ['chat'],
      properties: {
        chat: { type: 'string' },
        limit: { type: 'number', default: 1000 },
        redact: { type: 'boolean', default: true },
      },
    },
  },
  {
    name: 'who_likes_me',
    description: 'Run a local relationship-signal report on exported wx-cli JSON files loaded by the caller.',
    inputSchema: {
      type: 'object',
      required: ['messages'],
      properties: {
        messages: { type: 'array' },
        selfNames: { type: 'array', items: { type: 'string' } },
        exclude: { type: 'array', items: { type: 'string' } },
      },
    },
  },
];

export async function callTool(name, args = {}) {
  if (name === 'wechat_sessions') {
    return runWxJson(['sessions', '-n', String(args.limit || 20)]);
  }
  if (name === 'wechat_history') {
    requireArg(args.chat, 'chat');
    return runWxJson(['history', args.chat, '-n', String(args.limit || 200)]);
  }
  if (name === 'summarize_contact') {
    requireArg(args.chat, 'chat');
    const payload = await runWxJson(['history', args.chat, '-n', String(args.limit || 500)]);
    return summarizeContact(normalizeWxMessages(payload), { redact: args.redact !== false });
  }
  if (name === 'group_digest') {
    requireArg(args.chat, 'chat');
    const payload = await runWxJson(['history', args.chat, '-n', String(args.limit || 1000)]);
    return groupDigest(normalizeWxMessages(payload), { redact: args.redact !== false });
  }
  if (name === 'who_likes_me') {
    return whoLikesMe(args.messages || [], {
      selfNames: args.selfNames || [],
      exclude: args.exclude || [],
    });
  }
  throw new Error(`Unknown tool: ${name}`);
}

function requireArg(value, name) {
  if (!value) throw new Error(`Missing required argument: ${name}`);
}
