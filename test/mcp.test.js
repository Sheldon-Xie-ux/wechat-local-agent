import test from 'node:test';
import assert from 'node:assert/strict';

import { frame, handleRequest } from '../src/mcp/server.js';

test('mcp initialize returns server info', async () => {
  const response = await handleRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' });

  assert.equal(response.result.serverInfo.name, 'wechat-local-agent');
  assert.equal(response.result.capabilities.tools instanceof Object, true);
});

test('mcp tools/list exposes local wechat tools', async () => {
  const response = await handleRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  const names = response.result.tools.map((tool) => tool.name);

  assert.ok(names.includes('wechat_sessions'));
  assert.ok(names.includes('who_likes_me'));
});

test('mcp frame uses content-length framing', () => {
  const output = frame({ jsonrpc: '2.0', id: 1, result: {} });

  assert.match(output, /^Content-Length: \d+\r\n\r\n/);
});
