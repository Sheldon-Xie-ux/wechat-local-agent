import fs from 'node:fs/promises';
import path from 'node:path';

import { normalizeSessions } from './messages.js';
import { runWxJson } from './wx.js';

export async function exportRecentChats(options = {}) {
  const limit = Number(options.limit || 30);
  const messageLimit = Number(options.messageLimit || 500);
  const outDir = path.resolve(options.outDir || 'data/exports');
  await fs.mkdir(outDir, { recursive: true });

  const sessionsPayload = await runWxJson(['sessions', '-n', String(limit)], options.wx || {});
  const sessions = normalizeSessions(sessionsPayload).filter(shouldExportSession);
  const exported = [];
  const failed = [];

  for (const session of sessions) {
    const chat = session.name || session.username;
    try {
      const history = await runWxJson(['history', chat, '-n', String(messageLimit)], options.wx || {});
      const file = path.join(outDir, `${safeFilename(session.username || chat)}-${safeFilename(chat)}.json`);
      await fs.writeFile(file, JSON.stringify(history, null, 2));
      exported.push({ chat, file });
    } catch (error) {
      failed.push({ chat, error: error.message });
    }
  }

  return { outDir, exported, failed };
}

function shouldExportSession(session) {
  const text = `${session.name} ${session.username} ${session.chatType}`.toLowerCase();
  if (!session.name && !session.username) return false;
  if (text.includes('official_account')) return false;
  if (text.includes('brandservicesessionholder')) return false;
  if (text.includes('filehelper')) return false;
  if (text.includes('qqsafe')) return false;
  if (text.includes('mphelper')) return false;
  return true;
}

function safeFilename(value) {
  return String(value || 'chat')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80) || 'chat';
}
