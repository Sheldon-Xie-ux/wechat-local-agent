import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeSessions, normalizeWxMessages } from '../src/messages.js';
import { redactText } from '../src/privacy/redact.js';
import packageJson from '../package.json' with { type: 'json' };

test('normalizes wx-cli message wrapper', () => {
  const rows = normalizeWxMessages({
    chat: 'Alice',
    chat_type: 'private',
    messages: [
      { time: '2026-05-30 10:00', sender: '', content: 'hello' },
      { time: '2026-05-30 10:01', sender: 'me', content: 'hi' },
    ],
  });

  assert.equal(rows.length, 2);
  assert.equal(rows[0].chat, 'Alice');
  assert.equal(rows[0].sender, 'Alice');
  assert.equal(rows[0].content, 'hello');
});

test('normalizes sessions from wrapper payload', () => {
  const sessions = normalizeSessions({
    sessions: [
      { name: 'Work Group', username: '123@chatroom', chat_type: 'group' },
    ],
  });

  assert.deepEqual(sessions[0].name, 'Work Group');
  assert.deepEqual(sessions[0].chatType, 'group');
});

test('redacts common private identifiers', () => {
  const text = redactText('call 13800138000 or a@example.com https://example.com/a');
  assert.equal(text, 'call [phone] or [email] [url]');
});

test('package bundles wx-cli as a direct dependency', () => {
  assert.match(packageJson.dependencies['@jackwener/wx-cli'], /^\^?0\.3\./);
});
