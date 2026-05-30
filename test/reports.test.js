import test from 'node:test';
import assert from 'node:assert/strict';

import { groupDigest } from '../src/reports/group-digest.js';
import { summarizeContact } from '../src/reports/contact-summary.js';
import { whoLikesMe } from '../src/reports/who-likes-me.js';

test('who-likes-me ranks long-term warm private chat above recent business chat', () => {
  const messages = [
    ...thread('Alice', 120, '2025-01-01 23:00', '早点睡，我最近也睡不着，周末见。'),
    ...thread('Recent Vendor', 80, '2026-05-29 23:00', '这个项目需求和技术方案要报价。'),
    ...thread('Bob', 200, '2024-01-01 22:00', '想你，今天回家了，注意休息。'),
  ];
  const report = whoLikesMe(messages, {
    selfNames: ['me'],
    exclude: ['Bob'],
  });

  assert.equal(report.candidates[0].name, 'Alice');
  assert.equal(report.candidates.some((item) => item.name === 'Bob'), false);
  assert.equal(report.candidates.find((item) => item.name === 'Recent Vendor').category, 'business_or_work_context');
});

test('contact summary returns top terms and sample', () => {
  const report = summarizeContact([
    { time: '2026-05-30 10:00', sender: 'Alice', content: '本地 微信 本地 AI' },
    { time: '2026-05-30 10:01', sender: 'me', content: '微信 AI 工具' },
  ]);

  assert.equal(report.messageCount, 2);
  assert.ok(report.topTerms.some((item) => item.term === '微信' && item.count === 2));
  assert.equal(report.sample.length, 2);
});

test('group digest extracts links, files, questions and active members', () => {
  const report = groupDigest([
    { time: '1', sender: 'A', content: 'https://example.com' },
    { time: '2', sender: 'A', content: '[文件] plan.pdf' },
    { time: '3', sender: 'B', content: '谁能帮我看一下？' },
  ]);

  assert.equal(report.activeMembers[0].name, 'A');
  assert.equal(report.links.length, 1);
  assert.equal(report.files.length, 1);
  assert.equal(report.questions.length, 1);
});

function thread(chat, count, start, content) {
  const startMs = Date.parse(start);
  return Array.from({ length: count }, (_, index) => ({
    chat,
    sender: index % 3 === 0 ? 'me' : chat,
    time: new Date(startMs + index * 86400000).toISOString(),
    content,
  }));
}
