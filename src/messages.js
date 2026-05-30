export function normalizeWxMessages(payload) {
  const chat = String(payload?.chat || payload?.session || payload?.name || '').trim();
  const chatType = String(payload?.chat_type || payload?.chatType || '').trim();
  const rows = Array.isArray(payload) ? payload : payload?.messages || payload?.results || payload?.data || [];
  return rows.map((row) => normalizeMessage(row, { chat, chatType })).filter(Boolean);
}

export function normalizeMessage(row, context = {}) {
  const content = first(row, ['content', 'text', 'message', 'msg', 'StrContent', 'str_content']);
  if (!content) return null;
  const sender = first(row, [
    'sender',
    'sender_display',
    'sender_contact_display',
    'from',
    'speaker',
    'name',
  ]);
  return {
    chat: String(first(row, ['chat', 'session', 'conversation']) || context.chat || '').trim(),
    chatType: String(first(row, ['chat_type', 'chatType']) || context.chatType || '').trim(),
    sender: String(sender || context.chat || 'unknown').trim(),
    time: String(first(row, ['time', 'timestamp', 'createTime', 'str_time', 'StrTime']) || '').trim(),
    content: String(content).trim(),
    raw: row,
  };
}

export function normalizeSessions(payload) {
  const rows = Array.isArray(payload) ? payload : payload?.sessions || payload?.data || payload?.results || [];
  return rows.map((row) => ({
    name: String(first(row, ['name', 'chat', 'display_name', 'remark', 'nickname', 'username']) || '').trim(),
    username: String(first(row, ['username', 'id', 'wxid']) || '').trim(),
    chatType: String(first(row, ['chat_type', 'chatType', 'type']) || '').trim(),
    lastTime: String(first(row, ['last_time', 'lastTime', 'time', 'timestamp']) || '').trim(),
    lastContent: String(first(row, ['last_content', 'lastContent', 'content', 'message']) || '').trim(),
    raw: row,
  })).filter((item) => item.name || item.username);
}

export function first(row, keys) {
  for (const key of keys) {
    if (row && row[key] !== undefined && row[key] !== null && row[key] !== '') return row[key];
  }
  return '';
}
