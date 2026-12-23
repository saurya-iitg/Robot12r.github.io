const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../assets/js/data.js');

test('PROFILE contains verified identity and contact details', () => {
  assert.equal(data.PROFILE.fullName, 'Saurav Bhattarai');
  assert.equal(data.PROFILE.institution, 'Indian Institute of Technology, Guwahati');
  assert.equal(data.PROFILE.degree, 'BSc (Hons.) Data Science and AI');
  assert.equal(data.PROFILE.rollNo, '24035010817');
  assert.equal(data.PROFILE.phone, '9767222155');
  assert.equal(data.PROFILE.primaryEmail, 'sb@bhattaraisaurav.com.np');
  assert.equal(data.PROFILE.academicEmail, 's.bhattarai@op.iitg.ac.in');
  assert.equal(data.PROFILE.avatar, 'assets/img/saurav-portrait.jpg');
});

test('SOCIALS contain only verified GitHub, LinkedIn, Emails, and Phone', () => {
  assert.equal(data.SOCIALS.length, 5);
  const byId = Object.fromEntries(data.SOCIALS.map((s) => [s.id, s]));
  assert.equal(byId.github.url, 'https://github.com/kolavtz');
  assert.equal(byId.linkedin.url, 'https://www.linkedin.com/in/sauravreal/');
  assert.equal(byId['email-primary'].url, 'mailto:sb@bhattaraisaurav.com.np');
  assert.equal(byId['email-iitg'].url, 'mailto:s.bhattarai@op.iitg.ac.in');
  assert.equal(byId.phone.url, 'tel:9767222155');
});

test('PROJECTS match both verified CV repositories', () => {
  assert.equal(data.PROJECTS.length, 2);
  const urls = data.PROJECTS.map((p) => p.repoUrl);
  assert.ok(urls.includes('https://github.com/kolavtz/molten-rocket-quantum_scanner'));
  assert.ok(urls.includes('https://github.com/kolavtz/doc-retrieval-pipeline'));
  for (const project of data.PROJECTS) {
    assert.ok(project.title.length > 0);
    assert.ok(project.summary.length > 0);
    assert.ok(project.highlights.length >= 3);
    assert.ok(project.previewLines.length >= 3);
  }
});

test('EDUCATION, EXPERIENCE, SKILLS, COURSES, ACHIEVEMENTS are complete and clean', () => {
  assert.equal(data.EDUCATION.length, 2);
  assert.equal(data.EDUCATION[0].score, '7.1');
  assert.equal(data.EDUCATION[1].score, '81%');

  assert.equal(data.EXPERIENCE.length, 2);
  assert.equal(data.EXPERIENCE[0].company, 'Betterliving Group of Companies');
  assert.equal(data.EXPERIENCE[1].role, 'Founder');

  assert.equal(data.SKILL_CATEGORIES.length, 6);
  assert.equal(data.COURSES.length, 6);
  assert.equal(data.ACHIEVEMENTS.length, 3);
  // Ensure CV typo "Untied" is corrected
  for (const item of data.ACHIEVEMENTS) {
    assert.ok(!/untied/i.test(item.event));
  }
});

test('LEGAL_LINKS point to Terms of Service and Privacy Policy', () => {
  assert.deepEqual(
    data.LEGAL_LINKS.map((l) => l.href),
    ['terms.html', 'privacy.html']
  );
});
