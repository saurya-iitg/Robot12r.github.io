/**
 * Pure Vanilla JS Animations Controller:
 * - Scroll progress indicator & sticky header elevation
 * - Active nav section spy
 * - IntersectionObserver reveal choreography
 * - Animated numeric counters
 * - Cipher-scramble kinetic role text
 * - Card spotlight hover coordinates & subtle 3D tilt (fine pointers only)
 */
(function (root) {
  'use strict';

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function initScrollChrome() {
    const progressEl = document.getElementById('scroll-progress');
    const header = document.getElementById('site-header');
    let ticking = false;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressEl) {
        progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (header) {
        header.classList.toggle('is-scrolled', scrollTop > 16);
      }
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  function initActiveNavSpy() {
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (navLinks.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0.05 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  function initScrollReveals() {
    const targets = Array.from(document.querySelectorAll('.reveal'));
    if (targets.length === 0) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initCounters() {
    const counters = Array.from(document.querySelectorAll('[data-counter]'));
    if (counters.length === 0 || prefersReducedMotion()) return;

    function animateCounter(el) {
      const target = Number(el.getAttribute('data-counter'));
      if (!Number.isFinite(target)) return;
      const prefix = el.getAttribute('data-prefix') || '';
      const suffix = el.getAttribute('data-suffix') || '';
      const startValue = target > 1500 ? target - 20 : 0;
      const duration = 950;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (target - startValue) * eased);
        el.textContent = `${prefix}${current}${suffix}`;
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        }
      }

      window.requestAnimationFrame(tick);
    }

    if (typeof IntersectionObserver === 'undefined') {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.4 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  function initCipherRole(roles) {
    const el = document.getElementById('cipher-role');
    if (!el || !Array.isArray(roles) || roles.length === 0) return;

    const utils = root.PortfolioUtils;
    if (!utils || prefersReducedMotion()) {
      el.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let timerId = null;

    function scrambleTo(target) {
      const duration = 700;
      const start = performance.now();

      function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        el.textContent = utils.computeCipherFrame(target, progress);
        if (progress < 1) {
          window.requestAnimationFrame(frame);
        } else {
          timerId = window.setTimeout(() => {
            roleIndex = (roleIndex + 1) % roles.length;
            scrambleTo(roles[roleIndex]);
          }, 2600);
        }
      }

      window.requestAnimationFrame(frame);
    }

    timerId = window.setTimeout(() => {
      roleIndex = 1 % roles.length;
      scrambleTo(roles[roleIndex]);
    }, 2400);

    return () => window.clearTimeout(timerId);
  }

  function initSpotlightAndTilt() {
    const isFinePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer || prefersReducedMotion()) return;

    const cards = Array.from(document.querySelectorAll('.glass-card'));
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);

        if (card.hasAttribute('data-tilt')) {
          const rx = ((y / rect.height) - 0.5) * -5;
          const ry = ((x / rect.width) - 0.5) * 6;
          card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
        }
      });

      if (card.hasAttribute('data-tilt')) {
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      }
    });
  }

  root.PortfolioAnimations = {
    initScrollChrome,
    initActiveNavSpy,
    initScrollReveals,
    initCounters,
    initCipherRole,
    initSpotlightAndTilt,
  };
})(typeof window !== 'undefined' ? window : globalThis);
