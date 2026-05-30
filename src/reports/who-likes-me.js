const CARE_WORDS = ['辛苦', '注意休息', '早点睡', '还好吗', '怎么了', '吃饭', '睡觉', '身体'];
const WARM_WORDS = ['想你', '可爱', '喜欢', '抱抱', '哈哈哈', '嘿嘿', '想见', '开心'];
const PRIVATE_WORDS = ['我今天', '我最近', '回家', '睡不着', '家里', '朋友', '周末', '心情'];
const BUSINESS_WORDS = ['合作', '项目', '客户', '报价', '需求', '合同', '发票', '交付', '技术', '方案', '产品'];

export function whoLikesMe(messages, options = {}) {
  const selfNames = new Set((options.selfNames || []).map(normalizeName).filter(Boolean));
  const excluded = new Set((options.exclude || []).map(normalizeName).filter(Boolean));
  const groups = new Map();

  for (const message of messages) {
    const chat = normalizeName(message.chat || message.sender);
    if (!chat || excluded.has(chat)) continue;
    if (!groups.has(chat)) groups.set(chat, []);
    groups.get(chat).push(message);
  }

  const candidates = [...groups.entries()]
    .map(([name, rows]) => scoreThread(name, rows, selfNames))
    .filter((item) => item.incomingCount > 0)
    .sort((a, b) => b.score - a.score || b.incomingCount - a.incomingCount);

  return {
    type: 'who_likes_me',
    generatedAt: new Date().toISOString(),
    analyzedContacts: candidates.length,
    candidates,
  };
}

function scoreThread(name, rows, selfNames) {
  const incoming = rows.filter((row) => !isSelf(row, selfNames));
  const times = incoming.map((row) => Date.parse(row.time)).filter(Number.isFinite);
  const minTime = times.length ? Math.min(...times) : 0;
  const maxTime = times.length ? Math.max(...times) : 0;
  const spanDays = minTime && maxTime ? Math.max(1, Math.round((maxTime - minTime) / 86400000)) : 0;
  const lateIncoming = incoming.filter((row) => {
    const hour = new Date(row.time).getHours();
    return hour >= 22 || hour < 2;
  }).length;
  const careHits = countHits(incoming, CARE_WORDS);
  const warmHits = countHits(incoming, WARM_WORDS);
  const privateHits = countHits(incoming, PRIVATE_WORDS);
  const businessHits = countHits(rows, BUSINESS_WORDS);
  const businessRatio = businessHits / Math.max(1, rows.length);
  const recentOnly = spanDays > 0 && spanDays <= 7;

  let score = 0;
  score += Math.min(28, Math.log10(incoming.length + 1) * 14);
  score += Math.min(25, spanDays / 30);
  score += Math.min(20, careHits * 3 + warmHits * 2);
  score += Math.min(12, privateHits * 1.5);
  score += Math.min(12, (lateIncoming / Math.max(1, incoming.length)) * 40);
  score -= Math.min(35, businessRatio * 120);
  if (recentOnly) score -= 18;
  if (incoming.length < 20) score -= 16;
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    name,
    score,
    category: categorize({ score, recentOnly, businessRatio, spanDays }),
    incomingCount: incoming.length,
    totalMessages: rows.length,
    spanDays,
    signals: buildSignals({ incoming, spanDays, careHits, warmHits, privateHits, lateIncoming, recentOnly, businessRatio }),
    evidence: incoming
      .filter((row) => interesting(row.content))
      .slice(0, 5)
      .map((row) => `${row.time || 'unknown time'} ${row.sender}: ${row.content}`),
  };
}

function buildSignals(metrics) {
  const signals = [];
  if (metrics.incoming.length >= 50) signals.push('active_incoming');
  if (metrics.spanDays >= 90) signals.push('long_term');
  if (metrics.careHits > 0) signals.push('care');
  if (metrics.warmHits > 0) signals.push('warmth');
  if (metrics.privateHits > 0) signals.push('private_life');
  if (metrics.lateIncoming >= 10) signals.push('late_night');
  if (metrics.recentOnly) signals.push('recent_only');
  if (metrics.businessRatio >= 0.12) signals.push('business_context');
  return signals;
}

function categorize({ score, recentOnly, businessRatio, spanDays }) {
  if (businessRatio >= 0.12) return 'business_or_work_context';
  if (recentOnly) return 'recent_only_not_enough_evidence';
  if (spanDays >= 90 && score >= 70) return 'long_term_high_signal';
  if (score >= 60) return 'possible_interest';
  if (score >= 35) return 'active_but_ambiguous';
  return 'weak_evidence';
}

function countHits(rows, words) {
  return rows.reduce((sum, row) => {
    const text = String(row.content || '');
    return sum + words.filter((word) => text.includes(word)).length;
  }, 0);
}

function interesting(text) {
  return [...CARE_WORDS, ...WARM_WORDS, ...PRIVATE_WORDS].some((word) => String(text || '').includes(word));
}

function isSelf(row, selfNames) {
  const sender = normalizeName(row.sender);
  return selfNames.has(sender) || sender === '我' || sender === 'me' || sender === 'self';
}

function normalizeName(value) {
  return String(value || '').trim();
}
