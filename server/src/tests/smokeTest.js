/**
 * Offline unit smoke test suite for NicheLink backend.
 * Run after `npm install --prefix server`:
 *   npm test --prefix server
 */
const assert = require('assert');
const { generateToken, verifyToken } = require('../utils/generateToken');
const { cleanRichText, stripHtml } = require('../utils/sanitizeHtml');
const { buildTree } = require('../routes/commentRoutes');
const { evaluateBadges } = require('../utils/reputation');

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
};

test('JWT generateToken and verifyToken round-trip', () => {
  const token = generateToken('507f1f77bcf86cd799439011', 'ProMember');
  const decoded = verifyToken(token);
  assert.strictEqual(decoded.id, '507f1f77bcf86cd799439011');
  assert.strictEqual(decoded.role, 'ProMember');
});

test('cleanRichText strips script tags and preserves safe formatting', () => {
  const dirty = '<h3>Hello</h3><p>World <strong>bold</strong></p><script>alert(1)</script><a href="https://example.com">link</a>';
  const clean = cleanRichText(dirty);
  assert.ok(!clean.includes('<script>'), 'script tag should be stripped');
  assert.ok(clean.includes('<strong>bold</strong>'), 'strong tag should remain');
  assert.ok(clean.includes('rel="noopener noreferrer"'), 'links should get safe rel attr');
});

test('stripHtml produces plain excerpt with truncation', () => {
  const html = '<p>One <b>two</b> three four five six seven eight nine ten</p>';
  const short = stripHtml(html, 20);
  assert.ok(!short.includes('<'), 'HTML tags must be removed');
  assert.ok(short.endsWith('…'), 'Truncated excerpt should end with ellipsis');
});

test('buildTree nests comments recursively with like metadata', () => {
  const flat = [
    { _id: 'c1', content: 'Root', parentComment: null, likes: ['u1', 'u2'] },
    { _id: 'c2', content: 'Child', parentComment: 'c1', likes: ['u1'] },
    { _id: 'c3', content: 'Grandchild', parentComment: 'c2', likes: [] },
    { _id: 'c4', content: 'Second root', parentComment: null, likes: [] },
  ];
  const tree = buildTree(flat, 'u1');
  assert.strictEqual(tree.length, 2);
  assert.strictEqual(tree[0].likeCount, 2);
  assert.strictEqual(tree[0].isLiked, true);
  assert.strictEqual(tree[0].replies.length, 1);
  assert.strictEqual(tree[0].replies[0].replies[0]._id, 'c3');
  assert.strictEqual(tree[1].isLiked, false);
});

test('evaluateBadges unlocks all 4 reputation tiers properly', () => {
  assert.deepStrictEqual(evaluateBadges({ reputationPoints: 0, contributionStats: {}, role: 'FreeMember' }), []);
  assert.ok(evaluateBadges({ reputationPoints: 12, contributionStats: {}, role: 'FreeMember' }).includes('Beginner Contributor'));
  const solver = evaluateBadges({ reputationPoints: 15, contributionStats: { commentsCreated: 3 }, role: 'ProMember' });
  assert.ok(solver.includes('Problem Solver'));
  const leader = evaluateBadges({ reputationPoints: 110, contributionStats: { postsCreated: 5, commentsCreated: 4, helpfulLikesReceived: 8 }, role: 'ProMember' });
  assert.strictEqual(leader.length, 4);
  assert.ok(leader.includes('Top Mentor') && leader.includes('Community Leader'));
});

console.log(`\nAll ${passed} smoke tests passed!`);
