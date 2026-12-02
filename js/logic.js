// Brass BD — pure logic (no DOM). Testable with `node tests/test.js`.
'use strict';

// ---------- Bengali digits ----------
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function bnDigits(input) {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[+d]);
}
function fmtNum(n, lang) {
  return lang === 'bn' ? bnDigits(n) : String(n);
}

// ---------- Crafts search / filter ----------
function norm(s) {
  return String(s || '').toLowerCase().trim();
}
function searchCrafts(crafts, query) {
  const q = norm(query);
  if (!q) return crafts.slice();
  return crafts.filter((c) => {
    const hay = norm(c.en.name + ' ' + c.en.desc + ' ' + c.en.use + ' ' + c.bn.name + ' ' + c.bn.desc + ' ' + c.bn.use);
    return hay.split(/\s+/).some((w) => w.includes(q)) || hay.includes(q);
  });
}
function filterCrafts(crafts, alloy, technique) {
  return crafts.filter((c) => (alloy === 'all' || c.alloy === alloy) && (technique === 'all' || c.technique === technique));
}

// ---------- Authenticity checklist scoring ----------
// checkedCount: number of the 8 checks ticked (each tick = one point toward handmade).
// 6-8 likely genuine, 3-5 uncertain, 0-2 likely machine-made.
function authenticityVerdict(checkedCount) {
  if (checkedCount >= 6) return 'genuine';
  if (checkedCount >= 3) return 'uncertain';
  return 'machine-made';
}

// ---------- Visit planner progress ----------
function visitProgress(checkedIds, visitGroups) {
  const total = visitGroups.reduce((s, g) => s + g.items.length, 0);
  const done = checkedIds.filter((id) => visitGroups.some((g, gi) => g.items.some((_, ii) => 'v' + gi + '-' + ii === id))).length;
  return { done, total };
}

// ---------- Quiz ----------
function shuffle(arr, rand) {
  const a = arr.slice();
  const r = rand || Math.random;
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function scoreQuiz(answers, quiz) {
  let score = 0;
  quiz.forEach((q, i) => { if (answers[i] === q.answer) score++; });
  return score;
}

// ---------- State export / import ----------
function validateImport(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, error: 'not-an-object' };
  if (obj.app !== 'brass-bd') return { ok: false, error: 'wrong-app' };
  if (!obj.state || typeof obj.state !== 'object') return { ok: false, error: 'missing-state' };
  const s = obj.state;
  if (s.favourites !== undefined && !Array.isArray(s.favourites)) return { ok: false, error: 'bad-favourites' };
  if (s.checks !== undefined && !Array.isArray(s.checks)) return { ok: false, error: 'bad-checks' };
  if (s.visitChecked !== undefined && !Array.isArray(s.visitChecked)) return { ok: false, error: 'bad-visit' };
  if (s.quizBest !== undefined && (typeof s.quizBest !== 'number' || s.quizBest < 0 || s.quizBest > 10)) return { ok: false, error: 'bad-quiz-best' };
  return { ok: true, state: s };
}

// ---------- Shared state shape ----------
function defaultState() {
  return {
    lang: 'en', favourites: [], checks: [], visitChecked: [], quizBest: 0,
  };
}

// Node export for tests (browser loads via <script> globals).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    bnDigits, fmtNum, searchCrafts, filterCrafts,
    authenticityVerdict, visitProgress,
    shuffle, scoreQuiz, validateImport, defaultState,
  };
}
