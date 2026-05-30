import { redactMessage } from '../privacy/redact.js';

export function groupDigest(messages, options = {}) {
  const rows = options.redact ? messages.map(redactMessage) : messages;
  const senderCounts = new Map();
  const linkMessages = [];
  const fileMessages = [];
  const questionMessages = [];

  for (const row of rows) {
    senderCounts.set(row.sender, (senderCounts.get(row.sender) || 0) + 1);
    const content = String(row.content || '');
    if (/https?:\/\//.test(content)) linkMessages.push(row);
    if (/\[文件\]|\[图片\]|\[视频\]|\.pdf|\.docx|\.xlsx|\.zip/i.test(content)) fileMessages.push(row);
    if (/[?？]$|怎么|如何|有没有|谁能|求/.test(content)) questionMessages.push(row);
  }

  return {
    type: 'group_digest',
    generatedAt: new Date().toISOString(),
    messageCount: rows.length,
    activeMembers: [...senderCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count })),
    links: compactMessages(linkMessages),
    files: compactMessages(fileMessages),
    questions: compactMessages(questionMessages),
  };
}

function compactMessages(rows) {
  return rows.slice(-10).map((row) => ({
    time: row.time,
    sender: row.sender,
    content: row.content,
  }));
}
