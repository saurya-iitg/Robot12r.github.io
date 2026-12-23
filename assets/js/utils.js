/**
 * Pure utility helpers for Saurav Bhattarai's portfolio website.
 * Zero dependencies; compatible with browsers (file:// & http://) and Node.js.
 */
(function (root, factory) {
  const utils = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = utils;
  }
  if (root) {
    root.PortfolioUtils = utils;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const DEFAULT_CIPHER_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<=>';

  /**
   * Escape special HTML characters to prevent injection when rendering strings.
   * @param {unknown} value
   * @returns {string}
   */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Escape special characters for vCard 3.0 text fields.
   * @param {unknown} value
   * @returns {string}
   */
  function escapeVCardValue(value) {
    return String(value ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  /**
   * Build a downloadable vCard 3.0 string from verified profile & socials data.
   * @param {object} profile
   * @param {Array<object>} socials
   * @returns {string}
   */
  function buildVCard(profile, socials) {
    const safeProfile = profile || {};
    const safeSocials = Array.isArray(socials) ? socials : [];
    const nameParts = String(safeProfile.fullName || '').trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${escapeVCardValue(safeProfile.fullName || '')}`,
      `N:${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`,
    ];

    if (safeProfile.institution) {
      lines.push(`ORG:${escapeVCardValue(safeProfile.institution)}`);
    }
    if (safeProfile.degree) {
      lines.push(`TITLE:${escapeVCardValue(safeProfile.degree)}`);
    }
    if (safeProfile.phone) {
      lines.push(`TEL;TYPE=CELL:${escapeVCardValue(safeProfile.phone)}`);
    }
    if (safeProfile.primaryEmail) {
      lines.push(`EMAIL;TYPE=INTERNET,PREF:${escapeVCardValue(safeProfile.primaryEmail)}`);
    }
    if (safeProfile.academicEmail) {
      lines.push(`EMAIL;TYPE=INTERNET,WORK:${escapeVCardValue(safeProfile.academicEmail)}`);
    }

    for (const item of safeSocials) {
      if (item && item.external && item.url) {
        lines.push(`URL:${escapeVCardValue(item.url)}`);
      }
    }

    if (safeProfile.summary) {
      lines.push(`NOTE:${escapeVCardValue(safeProfile.summary)}`);
    }

    lines.push('END:VCARD');
    return lines.join('\r\n') + '\r\n';
  }

  /**
   * Compute a single frame of a quantum/cipher text reveal animation.
   * Characters before the settled index show the target character; remaining
   * non-space characters show glyphs sampled from charset.
   * @param {string} target
   * @param {number} progress Number in [0, 1]
   * @param {string} [charset]
   * @param {() => number} [rng] Optional RNG returning [0, 1)
   * @returns {string}
   */
  function computeCipherFrame(target, progress, charset = DEFAULT_CIPHER_CHARSET, rng = Math.random) {
    const text = String(target ?? '');
    if (text.length === 0) return '';
    const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
    if (clamped >= 1) return text;
    const settled = Math.floor(clamped * text.length);
    const pool = charset && charset.length > 0 ? charset : DEFAULT_CIPHER_CHARSET;

    let out = '';
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (i < settled || ch === ' ') {
        out += ch;
      } else {
        const idx = Math.floor(rng() * pool.length) % pool.length;
        out += pool[idx];
      }
    }
    return out;
  }

  /**
   * Case-insensitive substring search across specified object keys.
   * @param {Array<object>} items
   * @param {string} query
   * @param {Array<string>} keys
   * @returns {Array<object>}
   */
  function filterItemsByQuery(items, query, keys) {
    if (!Array.isArray(items)) return [];
    const normalized = String(query ?? '').trim().toLowerCase();
    if (!normalized) return items.slice();
    const searchKeys = Array.isArray(keys) && keys.length > 0 ? keys : ['label', 'title', 'keywords'];

    return items.filter((item) => {
      if (!item || typeof item !== 'object') return false;
      return searchKeys.some((key) => {
        const value = item[key];
        if (Array.isArray(value)) {
          return value.some((v) => String(v ?? '').toLowerCase().includes(normalized));
        }
        return String(value ?? '').toLowerCase().includes(normalized);
      });
    });
  }

  /**
   * Filter skill categories by filterGroup. Invalid or empty group returns all.
   * @param {Array<object>} categories
   * @param {string} filterGroup
   * @returns {Array<object>}
   */
  function filterSkillCategories(categories, filterGroup) {
    if (!Array.isArray(categories)) return [];
    const normalized = String(filterGroup ?? 'all').trim().toLowerCase();
    if (!normalized || normalized === 'all') return categories.slice();
    const matches = categories.filter(
      (cat) => cat && String(cat.filterGroup ?? '').toLowerCase() === normalized
    );
    return matches.length > 0 ? matches : categories.slice();
  }

  /**
   * Pragmatic email format validation for client-side contact form.
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    const trimmed = String(email ?? '').trim();
    if (!trimmed || trimmed.length > 254) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  }

  /**
   * Build a safe mailto: URI from contact form fields (no server storage).
   * @param {string} recipient
   * @param {{ name?: string, email?: string, subject?: string, message?: string }} fields
   * @returns {string}
   */
  function buildMailtoUrl(recipient, fields) {
    const safeTo = String(recipient ?? '').trim();
    if (!isValidEmail(safeTo)) {
      throw new Error('Invalid recipient email address');
    }
    const f = fields || {};
    const subject = String(f.subject ?? '').trim() || 'Portfolio Inquiry';
    const senderName = String(f.name ?? '').trim();
    const senderEmail = String(f.email ?? '').trim();
    const messageBody = String(f.message ?? '').trim();

    const bodyParts = [];
    if (messageBody) bodyParts.push(messageBody);
    const metaParts = [];
    if (senderName) metaParts.push(`From: ${senderName}`);
    if (senderEmail) metaParts.push(`Reply-To: ${senderEmail}`);
    if (metaParts.length > 0) {
      bodyParts.push('', '---', ...metaParts);
    }

    const params = [
      `subject=${encodeURIComponent(subject)}`,
      `body=${encodeURIComponent(bodyParts.join('\n'))}`,
    ];
    return `mailto:${safeTo}?${params.join('&')}`;
  }

  return Object.freeze({
    DEFAULT_CIPHER_CHARSET,
    escapeHtml,
    escapeVCardValue,
    buildVCard,
    computeCipherFrame,
    filterItemsByQuery,
    filterSkillCategories,
    isValidEmail,
    buildMailtoUrl,
  });
});
