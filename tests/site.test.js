const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const HTML_FILES = ['index.html', 'terms.html', 'privacy.html'];
const CSS_FILES = [
  'assets/css/tokens.css',
  'assets/css/base.css',
  'assets/css/components.css',
  'assets/css/pages.css',
];

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('All core HTML and CSS files exist', () => {
  for (const file of [...HTML_FILES, ...CSS_FILES]) {
    assert.ok(fs.existsSync(path.join(ROOT, file)), `Missing file: ${file}`);
  }
});

test('Zero external runtime dependencies (pure HTML/CSS/JS)', () => {
  for (const file of HTML_FILES) {
    const html = read(file);
    assert.ok(
      !/<script[^>]+src=["']https?:\/\//i.test(html),
      `${file} should not load external scripts`
    );
    assert.ok(
      !/<link[^>]+href=["']https?:\/\//i.test(html),
      `${file} should not load external stylesheets/fonts`
    );
    assert.ok(
      !/<img[^>]+src=["']https?:\/\//i.test(html),
      `${file} should not load external images`
    );
  }

  for (const file of CSS_FILES) {
    const css = read(file);
    assert.ok(
      !/@import\s+url\(["']?https?:\/\//i.test(css),
      `${file} should not @import external URLs`
    );
  }
});

test('All local script, stylesheet, and internal page references resolve cleanly', () => {
  for (const file of HTML_FILES) {
    const html = read(file);
    const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1]));

    const refs = [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;

      if (ref.startsWith('#')) {
        if (ref === '#') continue; // Dynamic placeholder (updated by JS on drawer open)
        assert.ok(ids.has(ref.slice(1)), `${file} has broken anchor: ${ref}`);
      } else {
        const [relFileWithQuery, hash] = ref.split('#');
        const relFile = relFileWithQuery.split('?')[0];
        const targetPath = path.join(ROOT, relFile);
        assert.ok(fs.existsSync(targetPath), `${file} references missing file: ${relFile}`);
        if (hash) {
          const targetHtml = fs.readFileSync(targetPath, 'utf8');
          assert.ok(
            targetHtml.includes(`id="${hash}"`),
            `${file} references missing hash #${hash} in ${relFile}`
          );
        }
      }
    }
  }
});

test('External target="_blank" links include rel="noopener noreferrer"', () => {
  for (const file of HTML_FILES) {
    const html = read(file);
    const anchors = [...html.matchAll(/<a\s+[^>]*target=["']_blank["'][^>]*>/gi)].map((m) => m[0]);
    for (const tag of anchors) {
      assert.ok(
        /rel=["'][^"']*noopener[^"']*noreferrer[^"']*["']/i.test(tag),
        `${file} missing rel="noopener noreferrer" on: ${tag}`
      );
    }
  }
});

test('Accessibility landmarks and reduced-motion/print styles are present', () => {
  for (const file of HTML_FILES) {
    const html = read(file);
    assert.ok(html.includes('class="skip-link"'), `${file} missing skip link`);
    assert.ok(html.includes('<main id="main-content">'), `${file} missing main landmark`);
    assert.ok(html.includes('<header '), `${file} missing header landmark`);
    assert.ok(html.includes('<footer '), `${file} missing footer landmark`);
    assert.ok(!/\*\([^)]+\)\*/.test(html), `${file} contains raw markdown italics`);
  }

  const baseCss = read('assets/css/base.css');
  assert.ok(baseCss.includes('prefers-reduced-motion: reduce'));
  assert.ok(baseCss.includes('@media print'));
});

test('index.html contains all verified CV details and legal links', () => {
  const html = read('index.html');
  const requiredPhrases = [
    'Saurav Bhattarai',
    '24035010817',
    'BSc (Hons.) Data Science and AI',
    'Indian Institute of Technology, Guwahati',
    '7.1',
    'St Lawrence High School',
    '81%',
    'Betterliving Group of Companies',
    'Chief Technical Officer',
    '28%',
    'Ecommerce',
    'Founder',
    'Quantum Shield',
    'FIPS 203',
    'FIPS 204',
    'FIPS 205',
    'https://github.com/kolavtz/molten-rocket-quantum_scanner',
    'AI-Based Bills and Legal Documents Scanner',
    'https://github.com/kolavtz/doc-retrieval-pipeline',
    'OpenAI',
    'Claude',
    'Grok',
    'Cyber Investigations',
    'Next-gen firewall',
    'US NICE / NIST',
    'Amazon Web Services (AWS)',
    'Microsoft Azure',
    'Google Cloud Platform (GCP)',
    'Compute Engine',
    'Python',
    'HTML5',
    'Linux',
    'Distribution centre management',
    'Photoshop',
    'WordPress',
    'Coursera',
    'Linear Algebra',
    'Statistics',
    'Econometrics',
    'Optimizations',
    'Algorithms',
    'Social media tools and Techniques',
    'Sustainable Development Goals Model United Nations',
    'Reliance Model United Nations',
    'Indian International Model United Nations',
    'https://github.com/kolavtz',
    'https://www.linkedin.com/in/sauravreal/',
    'sb@bhattaraisaurav.com.np',
    's.bhattarai@op.iitg.ac.in',
    '9767222155',
    'terms.html',
    'privacy.html',
  ];

  for (const phrase of requiredPhrases) {
    assert.ok(html.includes(phrase), `index.html missing required detail: ${phrase}`);
  }
  assert.ok(!/untied nations/i.test(html), 'index.html should fix typo "Untied Nations"');
});

test('terms.html and privacy.html contain complete legal sections and cross-links', () => {
  const terms = read('terms.html');
  assert.ok(terms.includes('Terms of Service'));
  assert.ok(terms.includes('Intellectual Property'));
  assert.ok(terms.includes('Limitation of Liability'));
  assert.ok(terms.includes('privacy.html'));
  assert.ok(terms.includes('index.html'));

  const privacy = read('privacy.html');
  assert.ok(privacy.includes('Privacy Policy'));
  assert.ok(privacy.includes('sb-theme'));
  assert.ok(privacy.includes('mailto:'));
  assert.ok(privacy.includes('terms.html'));
  assert.ok(privacy.includes('index.html'));
});

test('Portrait image asset exists, has alt attributes, and is used in pages and og:image', () => {
  const portraitPath = path.join(ROOT, 'assets/img/saurav-portrait.jpg');
  assert.ok(fs.existsSync(portraitPath), 'Portrait file should exist in assets/img/');

  for (const file of HTML_FILES) {
    const html = read(file);
    assert.ok(
      html.includes('assets/img/saurav-portrait.jpg'),
      `${file} should reference assets/img/saurav-portrait.jpg`
    );
    assert.ok(
      html.includes('property="og:image" content="assets/img/saurav-portrait.jpg"'),
      `${file} should expose og:image metadata`
    );
    const imgs = [...html.matchAll(/<img\s+[^>]*>/gi)].map((m) => m[0]);
    for (const imgTag of imgs) {
      assert.ok(/\balt=["'][^"']*["']/i.test(imgTag), `${file} <img> missing alt attribute: ${imgTag}`);
    }
  }

  const indexHtml = read('index.html');
  assert.ok(indexHtml.includes('alt="Portrait of Saurav Bhattarai"'));
});

test('Contact cards avoid cosmetic ad-blocker class names (social-*)', () => {
  const indexHtml = read('index.html');
  const pagesCss = read('assets/css/pages.css');
  const blockedPatterns = [
    /\bsocial-card\b/,
    /\bsocial-left\b/,
    /\bsocial-actions\b/,
    /\bsocial-icon\b/,
    /\bsocials-grid\b/,
    /\bhero-social-link\b/,
    /\bhero-meta-socials\b/,
  ];
  for (const pattern of blockedPatterns) {
    assert.ok(!pattern.test(indexHtml), `index.html contains filter-prone class: ${pattern}`);
    assert.ok(!pattern.test(pagesCss), `pages.css contains filter-prone class: ${pattern}`);
  }
});
