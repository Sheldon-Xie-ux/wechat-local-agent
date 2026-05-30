import { redactMessage } from '../privacy/redact.js';

export function summarizeContact(messages, options = {}) {
  const rows = options.redact ? messages.map(redactMessage) : messages;
  const topTerms = countTerms(rows);
  return {
    type: 'contact_summary',
    generatedAt: new Date().toISOString(),
    messageCount: rows.length,
    firstMessageAt: rows[0]?.time || '',
    lastMessageAt: rows.at(-1)?.time || '',
    topTerms,
    sample: rows.slice(-8).map((row) => ({
      time: row.time,
      sender: row.sender,
      content: row.content,
    })),
  };
}

function countTerms(rows) {
  const ignored = new Set(['哈哈哈', '这个', '那个', '就是', '可以', '没有', '不是', '什么']);
  const counts = new Map();
  for (const row of rows) {
    for (const term of String(row.content || '').match(/[\p{Script=Han}A-Za-z0-9]{2,}/gu) || []) {
      if (ignored.has(term)) continue;
      counts.set(term, (counts.get(term) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([term, count]) => ({ term, count }));
}
