const test = require('node:test');
const assert = require('node:assert/strict');
const utils = require('../assets/js/utils.js');
const data = require('../assets/js/data.js');

test('escapeHtml neutralizes HTML special characters', () => {
  assert.equal(
    utils.escapeHtml(`<script>"alert('x&y')"</script>`),
    '&lt;script&gt;&quot;alert(&#39;x&amp;y&#39;)&quot;&lt;/script&gt;'
  );
  assert.equal(utils.escapeHtml(null), '');
});

test('escapeVCardValue escapes backslash, semicolon, comma, and newlines', () => {
  assert.equal(utils.escapeVCardValue('A\\B;C,D\nE\r\nF'), 'A\\\\B\\;C\\,D\\nE\\nF');
});

test('buildVCard produces a valid vCard 3.0 payload with CV details', () => {
  const vcf = utils.buildVCard(data.PROFILE, data.SOCIALS);
  assert.ok(vcf.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
  assert.ok(vcf.includes('FN:Saurav Bhattarai'));
  assert.ok(vcf.includes('N:Bhattarai;Saurav;;;'));
  assert.ok(vcf.includes('EMAIL;TYPE=INTERNET,PREF:sb@bhattaraisaurav.com.np'));
  assert.ok(vcf.includes('EMAIL;TYPE=INTERNET,WORK:s.bhattarai@op.iitg.ac.in'));
  assert.ok(vcf.includes('TEL;TYPE=CELL:9767222155'));
  assert.ok(vcf.includes('URL:https://github.com/kolavtz'));
  assert.ok(vcf.includes('URL:https://www.linkedin.com/in/sauravreal/'));
  assert.ok(vcf.endsWith('END:VCARD\r\n'));
});

test('computeCipherFrame reveals progressively and preserves spaces', () => {
  const target = 'HELLO AI';
  const start = utils.computeCipherFrame(target, 0, 'XYZ', () => 0);
  assert.equal(start, 'XXXXX XX');

  const mid = utils.computeCipherFrame(target, 0.5, 'XYZ', () => 0);
  assert.equal(mid, 'HELLX XX');

  const end = utils.computeCipherFrame(target, 1, 'XYZ', () => 0);
  assert.equal(end, 'HELLO AI');

  // Out-of-bounds progress clamps safely
  assert.equal(utils.computeCipherFrame(target, 5, 'XYZ', () => 0), 'HELLO AI');
  assert.equal(utils.computeCipherFrame('', 0.5, 'XYZ', () => 0), '');
});

test('filterItemsByQuery matches strings and array keywords case-insensitively', () => {
  const items = [
    { label: 'Quantum Shield', keywords: ['pqc', 'fips'] },
    { label: 'Privacy Policy', keywords: ['legal', 'data'] },
    { label: 'GitHub', keywords: ['code', 'social'] },
  ];
  assert.equal(utils.filterItemsByQuery(items, '', ['label', 'keywords']).length, 3);
  assert.deepEqual(
    utils.filterItemsByQuery(items, 'FIPS', ['label', 'keywords']).map((i) => i.label),
    ['Quantum Shield']
  );
  assert.deepEqual(
    utils.filterItemsByQuery(items, 'privacy', ['label', 'keywords']).map((i) => i.label),
    ['Privacy Policy']
  );
  assert.equal(utils.filterItemsByQuery(items, 'nonexistent', ['label', 'keywords']).length, 0);
});

test('filterSkillCategories filters valid groups and falls back safely on unknown group', () => {
  const cyber = utils.filterSkillCategories(data.SKILL_CATEGORIES, 'cybersecurity');
  assert.equal(cyber.length, 1);
  assert.equal(cyber[0].id, 'cybersecurity');

  const prog = utils.filterSkillCategories(data.SKILL_CATEGORIES, 'programming');
  assert.equal(prog.length, 2);

  const fallback = utils.filterSkillCategories(data.SKILL_CATEGORIES, 'unknown-group');
  assert.equal(fallback.length, data.SKILL_CATEGORIES.length);
});

test('isValidEmail and buildMailtoUrl validate and encode properly', () => {
  assert.equal(utils.isValidEmail('sb@bhattaraisaurav.com.np'), true);
  assert.equal(utils.isValidEmail('bad-email'), false);
  assert.equal(utils.isValidEmail(''), false);

  const mailto = utils.buildMailtoUrl('sb@bhattaraisaurav.com.np', {
    name: 'Alex',
    email: 'alex@example.com',
    subject: 'PQC Collaboration',
    message: 'Hello Saurav & team!',
  });
  assert.ok(mailto.startsWith('mailto:sb@bhattaraisaurav.com.np?'));
  assert.ok(mailto.includes('subject=PQC%20Collaboration'));
  assert.ok(mailto.includes('Hello%20Saurav%20%26%20team!'));
  assert.ok(mailto.includes('From%3A%20Alex'));

  assert.throws(() => utils.buildMailtoUrl('invalid', {}), /Invalid recipient/);
});
