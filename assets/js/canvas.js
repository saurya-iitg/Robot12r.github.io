/**
 * Interactive Quantum-Lattice Canvas 2D background.
 * - DPR-aware (capped at 2x for crisp 60fps performance)
 * - Adapts particle count to viewport area
 * - Connects nearby nodes with faint glowing edges & reacts softly to pointer
 * - Automatically pauses on hidden tabs and renders a single static frame for
 *   prefers-reduced-motion users.
 */
(function (root) {
  'use strict';

  function initQuantumCanvas(canvasId) {
    const canvas = document.getElementById(canvasId || 'quantum-canvas');
    if (!canvas || !canvas.getContext) return null;

    const ctx = canvas.getContext('2d');
    const reducedMotionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let rafId = null;
    let isRunning = false;
    const pointer = { x: -9999, y: -9999, active: false };

    function getPalette() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      return isLight
        ? {
            nodeA: 'rgba(8, 145, 178, 0.55)',
            nodeB: 'rgba(79, 70, 229, 0.45)',
            lineRgb: '8, 145, 178',
            lineMaxAlpha: 0.14,
            pointerRgb: '79, 70, 229',
          }
        : {
            nodeA: 'rgba(34, 211, 238, 0.65)',
            nodeB: 'rgba(129, 140, 248, 0.55)',
            lineRgb: '34, 211, 238',
            lineMaxAlpha: 0.16,
            pointerRgb: '129, 140, 248',
          };
    }

    function createNodes() {
      const area = width * height;
      const count = Math.max(32, Math.min(82, Math.round(area / 21000)));
      const result = [];
      for (let i = 0; i < count; i += 1) {
        result.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          r: 1.4 + Math.random() * 1.9,
          alt: i % 3 === 0,
        });
      }
      return result;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes();
    }

    function drawFrame(step) {
      const colors = getPalette();
      const linkDist = Math.min(165, Math.max(110, width * 0.11));
      const pointerDist = 175;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        if (step) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;

          if (pointer.active) {
            const dx = n.x - pointer.x;
            const dy = n.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < pointerDist * pointerDist) {
              const dist = Math.sqrt(distSq);
              const force = ((pointerDist - dist) / pointerDist) * 0.018;
              n.vx += (dx / dist) * force;
              n.vy += (dy / dist) * force;
            }
          }

          // Gentle velocity damping so motion stays calm
          n.vx *= 0.996;
          n.vy *= 0.996;
          const speedSq = n.vx * n.vx + n.vy * n.vy;
          if (speedSq < 0.03) {
            n.vx += (Math.random() - 0.5) * 0.04;
            n.vy += (Math.random() - 0.5) * 0.04;
          }
          if (speedSq > 1.2) {
            const s = Math.sqrt(speedSq);
            n.vx = (n.vx / s) * 1.05;
            n.vy = (n.vy / s) * 1.05;
          }
        }

        // Connect neighboring nodes
        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * colors.lineMaxAlpha;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${colors.lineRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        // Pointer tether line
        if (pointer.active) {
          const pd = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (pd < pointerDist) {
            const pAlpha = (1 - pd / pointerDist) * 0.24;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${colors.pointerRgb}, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Node dot
        ctx.beginPath();
        ctx.fillStyle = n.alt ? colors.nodeB : colors.nodeA;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (!isRunning) return;
      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (reducedMotionQuery.matches || document.visibilityState === 'hidden') {
        drawFrame(false);
        return;
      }
      if (isRunning) return;
      isRunning = true;
      loop();
    }

    function stop() {
      isRunning = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        drawFrame(false);
      }, 150);
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );

    window.addEventListener('pointerleave', () => {
      pointer.active = false;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        stop();
      } else {
        start();
      }
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', () => {
        if (reducedMotionQuery.matches) {
          stop();
          drawFrame(false);
        } else {
          start();
        }
      });
    }

    resize();
    start();

    return { redraw: () => drawFrame(false), start, stop };
  }

  root.QuantumCanvas = { init: initQuantumCanvas };
})(typeof window !== 'undefined' ? window : globalThis);
