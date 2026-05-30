import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { resolveWxCommand } from '../src/wx.js';

test('resolves bundled wx-cli binary before falling back to global wx', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wxla-'));
  const binDir = path.join(root, 'node_modules', '.bin');
  fs.mkdirSync(binDir, { recursive: true });
  const commandName = process.platform === 'win32' ? 'wx.cmd' : 'wx';
  const bundled = path.join(binDir, commandName);
  fs.writeFileSync(bundled, '');

  assert.equal(resolveWxCommand({ packageRoot: root }), bundled);
});

test('allows explicit WXLA_WX_BIN override', () => {
  const previous = process.env.WXLA_WX_BIN;
  process.env.WXLA_WX_BIN = '/custom/wx';
  try {
    assert.equal(resolveWxCommand({ packageRoot: '/missing' }), '/custom/wx');
  } finally {
    if (previous === undefined) delete process.env.WXLA_WX_BIN;
    else process.env.WXLA_WX_BIN = previous;
  }
});
