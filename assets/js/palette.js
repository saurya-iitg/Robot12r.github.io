/**
 * Accessible Command Palette (Ctrl+K / Cmd+K)
 * Provides instant keyboard-first navigation across sections, projects, socials,
 * legal pages, theme toggle, and vCard download.
 */
(function (root) {
  'use strict';

  function createCommandPalette(commands) {
    const backdrop = document.getElementById('palette-backdrop');
    const input = document.getElementById('palette-input');
    const list = document.getElementById('palette-list');
    const openBtn = document.getElementById('open-palette-btn');

    if (!backdrop || !input || !list) return null;

    const utils = root.PortfolioUtils;
    let filtered = commands.slice();
    let selectedIndex = 0;
    let lastFocus = null;

    function isOpen() {
      return backdrop.classList.contains('is-open');
    }

    function render() {
      list.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'palette-empty';
        empty.textContent = 'No matching commands found. Try "Quantum", "GitHub", or "Privacy".';
        list.appendChild(empty);
        return;
      }

      filtered.forEach((cmd, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `palette-item${index === selectedIndex ? ' is-selected' : ''}`;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', index === selectedIndex ? 'true' : 'false');

        const main = document.createElement('span');
        main.className = 'palette-item-main';

        const title = document.createElement('span');
        title.className = 'palette-item-title';
        title.textContent = cmd.title;

        const desc = document.createElement('span');
        desc.className = 'palette-item-desc';
        desc.textContent = cmd.description || '';

        main.appendChild(title);
        if (cmd.description) main.appendChild(desc);

        const group = document.createElement('span');
        group.className = 'palette-item-group';
        group.textContent = cmd.group || '';

        btn.appendChild(main);
        btn.appendChild(group);

        btn.addEventListener('mouseenter', () => {
          selectedIndex = index;
          updateHighlight();
        });

        btn.addEventListener('click', () => {
          execute(cmd);
        });

        list.appendChild(btn);
      });
    }

    function updateHighlight() {
      const items = list.querySelectorAll('.palette-item');
      items.forEach((el, idx) => {
        const active = idx === selectedIndex;
        el.classList.toggle('is-selected', active);
        el.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function execute(cmd) {
      close();
      if (cmd && typeof cmd.action === 'function') {
        cmd.action();
      }
    }

    function open() {
      if (isOpen()) return;
      lastFocus = document.activeElement;
      input.value = '';
      filtered = commands.slice();
      selectedIndex = 0;
      render();
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      window.setTimeout(() => input.focus(), 20);
    }

    function close() {
      if (!isOpen()) return;
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }

    input.addEventListener('input', () => {
      filtered = utils
        ? utils.filterItemsByQuery(commands, input.value, ['title', 'description', 'group', 'keywords'])
        : commands.slice();
      selectedIndex = 0;
      render();
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    if (openBtn) {
      openBtn.addEventListener('click', open);
    }

    document.addEventListener('keydown', (e) => {
      const isModifierK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (isModifierK) {
        e.preventDefault();
        if (isOpen()) close();
        else open();
        return;
      }

      if (!isOpen()) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedIndex = (selectedIndex + 1) % filtered.length;
          updateHighlight();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
          updateHighlight();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          execute(filtered[selectedIndex]);
        }
      }
    });

    return { open, close, isOpen };
  }

  root.CommandPalette = { create: createCommandPalette };
})(typeof window !== 'undefined' ? window : globalThis);
