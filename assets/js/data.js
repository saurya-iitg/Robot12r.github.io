/**
 * Verified CV, Socials, Projects, and Legal Metadata for Saurav Bhattarai.
 * Dual-compatible: attaches to window.PortfolioData in browsers (including file://)
 * and exports via module.exports for Node.js unit tests.
 */
(function (root, factory) {
  const data = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = data;
  }
  if (root) {
    root.PortfolioData = data;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const PROFILE = Object.freeze({
    fullName: 'Saurav Bhattarai',
    initials: 'SB',
    avatar: 'assets/img/saurav-portrait.jpg',
    domain: 'bhattaraisaurav.com.np',
    headline: 'Data Science, AI & Post-Quantum Cybersecurity',
    roles: Object.freeze([
      'Data Science & AI Student',
      'Cybersecurity Specialist',
      'Post-Quantum Crypto Builder',
      'Chief Technical Officer',
      'Ecommerce Founder',
    ]),
    summary:
      'Highly motivated and detail-oriented professional with a strong foundation in Data Science and Artificial Intelligence. Proven track record of revolutionizing industries through innovative solutions. Skilled in Cybersecurity, DevOps, and AI-related fields.',
    institution: 'Indian Institute of Technology, Guwahati',
    institutionShort: 'IIT Guwahati',
    degree: 'BSc (Hons.) Data Science and AI',
    rollNo: '24035010817',
    phone: '9767222155',
    primaryEmail: 'sb@bhattaraisaurav.com.np',
    academicEmail: 's.bhattarai@op.iitg.ac.in',
    lastUpdated: 'December 23, 2026',
  });

  const STATS = Object.freeze([
    Object.freeze({
      id: 'yoy-growth',
      value: 28,
      prefix: '+',
      suffix: '%',
      label: 'YoY Value Increase',
      detail: 'Betterliving digitization & market study',
    }),
    Object.freeze({
      id: 'certs',
      value: 100,
      prefix: '~',
      suffix: '',
      label: 'Coursera Certifications',
      detail: 'Cybersecurity, AI & related fields',
    }),
    Object.freeze({
      id: 'pqc',
      value: 3,
      prefix: 'FIPS ',
      suffix: '',
      label: '203 / 204 / 205',
      detail: 'NIST PQC standards validated',
    }),
    Object.freeze({
      id: 'leadership-years',
      value: 2020,
      prefix: 'Since ',
      suffix: '',
      label: 'Leading Tech Teams',
      detail: 'CTO & Founder ventures',
    }),
  ]);

  const SOCIALS = Object.freeze([
    Object.freeze({
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/kolavtz',
      url: 'https://github.com/kolavtz',
      description: 'Open-source quantum security scanners & AI pipelines.',
      icon: 'github',
      copyValue: 'https://github.com/kolavtz',
      external: true,
    }),
    Object.freeze({
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'linkedin.com/in/sauravreal/',
      url: 'https://www.linkedin.com/in/sauravreal/',
      description: 'Professional experience, network & updates.',
      icon: 'linkedin',
      copyValue: 'https://www.linkedin.com/in/sauravreal/',
      external: true,
    }),
    Object.freeze({
      id: 'email-primary',
      label: 'Direct Email',
      handle: 'sb@bhattaraisaurav.com.np',
      url: 'mailto:sb@bhattaraisaurav.com.np',
      description: 'For collaborations, engineering & inquiries.',
      icon: 'mail',
      copyValue: 'sb@bhattaraisaurav.com.np',
      external: false,
    }),
    Object.freeze({
      id: 'email-iitg',
      label: 'IITG Email',
      handle: 's.bhattarai@op.iitg.ac.in',
      url: 'mailto:s.bhattarai@op.iitg.ac.in',
      description: 'Academic & research correspondence.',
      icon: 'mail',
      copyValue: 's.bhattarai@op.iitg.ac.in',
      external: false,
    }),
    Object.freeze({
      id: 'phone',
      label: 'Phone',
      handle: '9767222155',
      url: 'tel:9767222155',
      description: 'Direct telephone contact.',
      icon: 'phone',
      copyValue: '9767222155',
      external: false,
    }),
  ]);

  const EDUCATION = Object.freeze([
    Object.freeze({
      id: 'iitg',
      degree: 'BSc (Hons.) Data Science and AI',
      institution: 'Indian Institute of Technology, Guwahati',
      scoreLabel: 'CGPA',
      score: '7.1',
      period: '2024 – 2028',
      note: 'Roll No.: 24035010817',
    }),
    Object.freeze({
      id: 'st-lawrence',
      degree: 'Year 12 / Senior Secondary',
      institution: 'St Lawrence High School',
      scoreLabel: 'Percentage',
      score: '81%',
      period: '2019 – 2021',
      note: 'Senior Secondary Education',
    }),
  ]);

  const EXPERIENCE = Object.freeze([
    Object.freeze({
      id: 'betterliving',
      company: 'Betterliving Group of Companies',
      role: 'Chief Technical Officer',
      period: 'July 2020 – Present',
      impact: '+28% YoY Value',
      highlights: Object.freeze([
        'Led the technical team in construction and interior designing business with YoY value increase of 28% by digitization and market dynamics study.',
      ]),
      tags: Object.freeze(['Leadership', 'Digitization', 'Market Dynamics', 'Systems']),
    }),
    Object.freeze({
      id: 'ecommerce',
      company: 'Ecommerce',
      role: 'Founder',
      period: '2022 – Present',
      impact: 'Full-Stack Ops',
      highlights: Object.freeze([
        'Founded and managed an ecommerce business, overseeing full operations and technical infrastructure.',
      ]),
      tags: Object.freeze(['Entrepreneurship', 'Operations', 'Infrastructure']),
    }),
  ]);

  const PROJECTS = Object.freeze([
    Object.freeze({
      id: 'quantum-shield',
      title: 'Quantum Shield – Quantum-Safe TLS Scanner',
      subtitle: 'Post-Quantum Cryptography Readiness Platform',
      repoLabel: 'github.com/kolavtz/molten-rocket-quantum_scanner',
      repoUrl: 'https://github.com/kolavtz/molten-rocket-quantum_scanner',
      badge: 'NIST PQC • FIPS 203/204/205',
      accent: 'cyan',
      summary:
        'A comprehensive scanner that discovers cryptographic assets on public-facing systems, generates a Cryptographic Bill of Materials (CBOM), validates NIST PQC compliance (FIPS 203/204/205), and issues Quantum-Safe labels with actionable migration recommendations.',
      highlights: Object.freeze([
        'Discovers cryptographic assets across public-facing TLS endpoints and systems.',
        'Generates a structured Cryptographic Bill of Materials (CBOM).',
        'Validates NIST Post-Quantum Cryptography standards (FIPS 203, 204, and 205).',
        'Issues Quantum-Safe readiness labels paired with actionable migration recommendations.',
      ]),
      tags: Object.freeze(['TLS Security', 'CBOM', 'FIPS 203', 'FIPS 204', 'FIPS 205', 'Post-Quantum']),
      previewTitle: 'Illustrative Preview — CBOM Readiness Output',
      previewNote: 'Sample schema illustration representing platform output format (not a live scan).',
      previewLines: Object.freeze([
        { type: 'cmd', text: '$ quantum-shield scan --target public-edge.example --cbom' },
        { type: 'info', text: '[*] Discovering public-facing TLS cryptographic assets...' },
        { type: 'info', text: '[*] Generating Cryptographic Bill of Materials (CBOM)...' },
        { type: 'ok', text: '[+] Check FIPS 203 (Key Encapsulation / ML-KEM)   -> readiness evaluated' },
        { type: 'ok', text: '[+] Check FIPS 204 (Digital Signature / ML-DSA)   -> readiness evaluated' },
        { type: 'ok', text: '[+] Check FIPS 205 (Stateless Hash / SLH-DSA)     -> readiness evaluated' },
        { type: 'warn', text: '[!] Label issued: Actionable PQC migration plan attached' },
      ]),
    }),
    Object.freeze({
      id: 'ai-doc-scanner',
      title: 'AI-Based Bills and Legal Documents Scanner',
      subtitle: 'Privacy-First Document Retrieval & Extraction Pipeline',
      repoLabel: 'github.com/kolavtz/doc-retrieval-pipeline',
      repoUrl: 'https://github.com/kolavtz/doc-retrieval-pipeline',
      badge: 'Onsite AI • CSV Export',
      accent: 'violet',
      summary:
        'Supports CSV export for bills and legal documents like contracts. Designed using an onsite model to ensure corporate data sensitivity and privacy, while capable of connecting with large model providers like OpenAI, Claude, or Grok for inference.',
      highlights: Object.freeze([
        'Extracts structured data and exports directly to CSV for bills and legal contracts.',
        'Designed around an onsite model architecture to protect corporate data sensitivity and privacy.',
        'Supports optional inference integration with OpenAI, Claude, or Grok providers.',
        'Tailored for localized, secure document processing workflows.',
      ]),
      tags: Object.freeze(['Document AI', 'Privacy-First', 'CSV Export', 'OpenAI', 'Claude', 'Grok']),
      previewTitle: 'Illustrative Workflow — Secure Extraction Pipeline',
      previewNote: 'Conceptual pipeline flow illustrating local-first architecture.',
      previewLines: Object.freeze([
        { type: 'cmd', text: 'Pipeline: Bills & Legal Contracts -> Structured CSV' },
        { type: 'info', text: '[1] Ingest      : Upload bill or contract locally' },
        { type: 'ok', text: '[2] Onsite Core : Process via onsite model (data stays private)' },
        { type: 'info', text: '[3] Optional AI : Connect OpenAI / Claude / Grok for inference' },
        { type: 'ok', text: '[4] Export      : Download clean structured .csv output' },
      ]),
    }),
  ]);

  const SKILL_CATEGORIES = Object.freeze([
    Object.freeze({
      id: 'cybersecurity',
      label: 'Cybersecurity',
      filterGroup: 'cybersecurity',
      items: Object.freeze([
        'Cyber Investigations',
        'Next-gen firewall',
        'US NICE / NIST Frameworks',
        'US Government Frameworks',
      ]),
    }),
    Object.freeze({
      id: 'cloud',
      label: 'Cloud Platforms',
      filterGroup: 'cloud',
      items: Object.freeze([
        'Amazon Web Services (AWS)',
        'Microsoft Azure',
        'Google Cloud Platform (GCP)',
        'Compute Engine',
      ]),
    }),
    Object.freeze({
      id: 'programming',
      label: 'Programming',
      filterGroup: 'programming',
      items: Object.freeze(['Python', 'HTML5', 'CSS']),
    }),
    Object.freeze({
      id: 'os',
      label: 'Operating Systems',
      filterGroup: 'programming',
      items: Object.freeze(['Linux']),
    }),
    Object.freeze({
      id: 'devops',
      label: 'DevOps',
      filterGroup: 'devops',
      items: Object.freeze([
        'Distribution centre management',
        'Installing computer software and hardware',
      ]),
    }),
    Object.freeze({
      id: 'ai-other',
      label: 'AI & Other Fields',
      filterGroup: 'creative',
      items: Object.freeze(['Photography (Advanced)', 'Photoshop (Advanced)', 'WordPress']),
    }),
  ]);

  const COURSES = Object.freeze([
    'Linear Algebra',
    'Statistics',
    'Econometrics',
    'Optimizations',
    'Algorithms',
    'Social media tools and Techniques',
  ]);

  const ACHIEVEMENTS = Object.freeze([
    Object.freeze({
      id: 'sdg-mun',
      title: 'Best Speaker',
      event: 'Sustainable Development Goals Model United Nations',
      year: '2019',
    }),
    Object.freeze({
      id: 'reliance-mun',
      title: 'Judging Panel Member',
      event: 'Reliance Model United Nations',
      year: '2019',
    }),
    Object.freeze({
      id: 'iimun',
      title: 'Participant',
      event: 'Indian International Model United Nations',
      year: '2017',
    }),
  ]);

  const LEGAL_LINKS = Object.freeze([
    Object.freeze({ label: 'Terms of Service', href: 'terms.html' }),
    Object.freeze({ label: 'Privacy Policy', href: 'privacy.html' }),
  ]);

  return Object.freeze({
    PROFILE,
    STATS,
    SOCIALS,
    EDUCATION,
    EXPERIENCE,
    PROJECTS,
    SKILL_CATEGORIES,
    COURSES,
    ACHIEVEMENTS,
    LEGAL_LINKS,
  });
});
