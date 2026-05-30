import fs from 'node:fs/promises';
import path from 'node:path';

import { normalizeWxMessages } from './messages.js';

export async function loadExportedMessages(dir) {
  const root = path.resolve(dir || 'data/exports');
  const files = await walk(root).catch(() => []);
  const messages = [];
  for (const file of files.filter((item) => item.endsWith('.json'))) {
    const content = await fs.readFile(file, 'utf8');
    const payload = JSON.parse(content);
    messages.push(...normalizeWxMessages(payload));
  }
  return messages.sort((a, b) => String(a.time).localeCompare(String(b.time)));
}

async function walk(root) {
  const entries = await fs.readdir(root, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walk(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}
