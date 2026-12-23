/**
 * Main Application Bootstrap
 * Handles theme persistence, mobile nav, toast notifications, clipboard copy,
 * vCard download, skill filtering, project deep-dive drawer, mailto composer,
 * and command palette wiring across index.html, terms.html, and privacy.html.
 */
(function () {
  'use strict';

  const data = window.PortfolioData;
  const utils = window.PortfolioUtils;
  const anim = window.PortfolioAnimations;
  const canvasModule = window.QuantumCanvas;
  const paletteModule = window.CommandPalette;

  const THEME_KEY = 'sb-theme';

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 240);
    }, 2800);
  }

  function safeCopy(text) {
    if (!text) return Promise.resolve(false);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard
        .writeText(text)
        .then(() => true)
        .catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function applyTheme(theme, canvasHandle) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      // Storage unavailable (private/restricted context) — ignore cleanly
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', next === 'light' ? '#f6f8fc' : '#070b14');
    }
    if (canvasHandle && typeof canvasHandle.redraw === 'function') {
      canvasHandle.redraw();
    }
  }

  function toggleTheme(canvasHandle) {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next, canvasHandle);
    showToast(`Switched to ${next === 'light' ? 'Light' : 'Quantum Dark'} theme`);
  }

  function downloadVCard() {
    if (!data || !utils) return;
    const vcardContent = utils.buildVCard(data.PROFILE, data.SOCIALS);
    const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Saurav_Bhattarai.vcf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Downloaded Saurav_Bhattarai.vcf');
  }

  function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    function closeMenu() {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', () => {
      const opening = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', opening);
      toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) closeMenu();
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-copy');
        safeCopy(value).then((ok) => {
          showToast(ok ? `Copied: ${value}` : `Select manually: ${value}`);
        });
      });
    });
  }

  function initSkillFilter() {
    const chips = Array.from(document.querySelectorAll('[data-skill-filter]'));
    const cards = Array.from(document.querySelectorAll('[data-skill-group]'));
    if (chips.length === 0 || cards.length === 0) return;

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.getAttribute('data-skill-filter') || 'all';
        chips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle('is-active', active);
          c.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        cards.forEach((card) => {
          const group = card.getAttribute('data-skill-group');
          const visible = filter === 'all' || group === filter;
          card.classList.toggle('is-hidden', !visible);
          if (visible) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  function initProjectDrawer() {
    const backdrop = document.getElementById('project-drawer');
    if (!backdrop || !data) return;

    const titleEl = document.getElementById('drawer-title');
    const subtitleEl = document.getElementById('drawer-subtitle');
    const summaryEl = document.getElementById('drawer-summary');
    const highlightsEl = document.getElementById('drawer-highlights');
    const termTitleEl = document.getElementById('drawer-terminal-title');
    const termBodyEl = document.getElementById('drawer-terminal-body');
    const termNoteEl = document.getElementById('drawer-terminal-note');
    const tagsEl = document.getElementById('drawer-tags');
    const repoLink = document.getElementById('drawer-repo-link');
    const closeBtn = document.getElementById('drawer-close');
    const closeBtnSecondary = document.getElementById('drawer-close-secondary');

    let lastTrigger = null;

    function openProject(projectId, triggerEl) {
      const project = data.PROJECTS.find((p) => p.id === projectId);
      if (!project) return;
      lastTrigger = triggerEl || document.activeElement;

      titleEl.textContent = project.title;
      subtitleEl.textContent = project.subtitle;
      summaryEl.textContent = project.summary;
      termTitleEl.textContent = project.previewTitle;
      termNoteEl.textContent = project.previewNote;
      repoLink.href = project.repoUrl;

      highlightsEl.innerHTML = '';
      project.highlights.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        highlightsEl.appendChild(li);
      });

      termBodyEl.innerHTML = '';
      project.previewLines.forEach((line) => {
        const div = document.createElement('div');
        div.className = `terminal-line--${line.type}`;
        div.textContent = line.text;
        termBodyEl.appendChild(div);
      });

      tagsEl.innerHTML = '';
      project.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = project.accent === 'violet' ? 'tag tag--violet' : 'tag tag--cyan';
        span.textContent = tag;
        tagsEl.appendChild(span);
      });

      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      if (!backdrop.classList.contains('is-open')) return;
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openProject(btn.getAttribute('data-open-project'), btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (closeBtnSecondary) closeBtnSecondary.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    return { openProject, closeDrawer };
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    const errorEl = document.getElementById('form-error');
    if (!form || !data || !utils) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errorEl.textContent = '';

      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!name || !subject || !message) {
        errorEl.textContent = 'Please complete your name, subject, and message.';
        return;
      }
      if (!utils.isValidEmail(email)) {
        errorEl.textContent = 'Please enter a valid email address.';
        return;
      }

      const mailto = utils.buildMailtoUrl(data.PROFILE.primaryEmail, {
        name,
        email,
        subject,
        message,
      });
      showToast('Opening your email client...');
      window.location.href = mailto;
    });
  }

  function buildCommands(isMainPage, canvasHandle, drawerHandle) {
    const navPrefix = isMainPage ? '' : 'index.html';
    const commands = [
      {
        title: 'Home / Top',
        description: 'Jump to the hero overview',
        group: 'Navigate',
        keywords: ['hero', 'top', 'home', 'saurav'],
        action: () => {
          window.location.href = `${navPrefix}#top`;
        },
      },
      {
        title: 'About & Education',
        description: 'IIT Guwahati, certifications, coursework & MUN',
        group: 'Navigate',
        keywords: ['education', 'iitg', 'coursera', 'mun', 'achievements'],
        action: () => {
          window.location.href = `${navPrefix}#about`;
        },
      },
      {
        title: 'Experience Timeline',
        description: 'Betterliving Group CTO & Ecommerce Founder',
        group: 'Navigate',
        keywords: ['work', 'cto', 'betterliving', 'ecommerce', 'founder'],
        action: () => {
          window.location.href = `${navPrefix}#experience`;
        },
      },
      {
        title: 'Featured Projects',
        description: 'Quantum Shield & AI Document Scanner',
        group: 'Navigate',
        keywords: ['projects', 'github', 'tls', 'ai', 'scanner'],
        action: () => {
          window.location.href = `${navPrefix}#projects`;
        },
      },
      {
        title: 'Technical Skills',
        description: 'Cybersecurity, Cloud, Python, Linux & DevOps',
        group: 'Navigate',
        keywords: ['skills', 'aws', 'azure', 'gcp', 'nist', 'python'],
        action: () => {
          window.location.href = `${navPrefix}#skills`;
        },
      },
      {
        title: 'Socials & Contact',
        description: 'GitHub, LinkedIn, dual emails & phone',
        group: 'Navigate',
        keywords: ['contact', 'email', 'phone', 'socials'],
        action: () => {
          window.location.href = `${navPrefix}#contact`;
        },
      },
    ];

    if (isMainPage && drawerHandle) {
      commands.push(
        {
          title: 'Inspect Quantum Shield (PQC)',
          description: 'Open CBOM & FIPS 203/204/205 preview drawer',
          group: 'Project',
          keywords: ['quantum', 'pqc', 'fips', 'tls', 'cbom'],
          action: () => drawerHandle.openProject('quantum-shield'),
        },
        {
          title: 'Inspect AI Document Scanner',
          description: 'Open onsite AI & CSV workflow preview drawer',
          group: 'Project',
          keywords: ['ai', 'bills', 'legal', 'csv', 'openai', 'claude', 'grok'],
          action: () => drawerHandle.openProject('ai-doc-scanner'),
        }
      );
    }

    commands.push(
      {
        title: 'Open GitHub (kolavtz)',
        description: 'https://github.com/kolavtz',
        group: 'Social',
        keywords: ['github', 'code', 'repos'],
        action: () => window.open('https://github.com/kolavtz', '_blank', 'noopener,noreferrer'),
      },
      {
        title: 'Open LinkedIn (sauravreal)',
        description: 'https://www.linkedin.com/in/sauravreal/',
        group: 'Social',
        keywords: ['linkedin', 'network', 'profile'],
        action: () =>
          window.open('https://www.linkedin.com/in/sauravreal/', '_blank', 'noopener,noreferrer'),
      },
      {
        title: 'Copy Primary Email',
        description: 'sb@bhattaraisaurav.com.np',
        group: 'Action',
        keywords: ['email', 'copy', 'mail'],
        action: () =>
          safeCopy('sb@bhattaraisaurav.com.np').then(() =>
            showToast('Copied: sb@bhattaraisaurav.com.np')
          ),
      },
      {
        title: 'Download Contact Card (.vcf)',
        description: 'Save Saurav Bhattarai to your contacts',
        group: 'Action',
        keywords: ['vcard', 'contact', 'download', 'save'],
        action: downloadVCard,
      },
      {
        title: 'Toggle Light / Dark Theme',
        description: 'Switch between Quantum Obsidian and Crisp Light',
        group: 'Action',
        keywords: ['theme', 'dark', 'light', 'color'],
        action: () => toggleTheme(canvasHandle),
      },
      {
        title: 'Terms of Service',
        description: 'View terms governing use of this website',
        group: 'Legal',
        keywords: ['terms', 'tos', 'legal', 'policy'],
        action: () => {
          window.location.href = 'terms.html';
        },
      },
      {
        title: 'Privacy Policy',
        description: 'Zero tracking cookies & local-only preferences',
        group: 'Legal',
        keywords: ['privacy', 'data', 'cookies', 'legal'],
        action: () => {
          window.location.href = 'privacy.html';
        },
      }
    );

    return commands;
  }

  function bootstrap() {
    const canvasHandle = canvasModule ? canvasModule.init('quantum-canvas') : null;
    const isMainPage = Boolean(document.getElementById('projects'));

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => toggleTheme(canvasHandle));
    }

    const vcardBtn = document.getElementById('download-vcard-btn');
    if (vcardBtn) {
      vcardBtn.addEventListener('click', downloadVCard);
    }

    const printBtn = document.getElementById('hero-print-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    initMobileNav();
    initCopyButtons();
    initSkillFilter();
    const drawerHandle = initProjectDrawer();
    initContactForm();

    if (anim) {
      anim.initScrollChrome();
      anim.initActiveNavSpy();
      anim.initScrollReveals();
      anim.initCounters();
      anim.initSpotlightAndTilt();
      if (data && isMainPage) {
        anim.initCipherRole(data.PROFILE.roles);
      }
    }

    if (paletteModule) {
      paletteModule.create(buildCommands(isMainPage, canvasHandle, drawerHandle));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
