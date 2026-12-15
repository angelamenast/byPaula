/**
 * Física 2D sencilla para el tablero: arrastrar, lanzar (con inercia),
 * rebotes con los bordes y choques entre alfajores.
 */
type Piece = { el: HTMLElement; x: number; y: number; vx: number; vy: number; rot: number; held: boolean; inBox: boolean };

export function initPlayground() {
  const board = document.querySelector<HTMLElement>('[data-board]');
  if (!board) return;
  const box = board.querySelector<HTMLElement>('[data-board-box]')!;
  const win = board.querySelector<HTMLElement>('[data-board-win]')!;
  const countEl = document.querySelector<HTMLElement>('[data-play-count]')!;
  const goal = Number(board.dataset.goal || 6);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, R = 30;
  const pieces: Piece[] = [...board.querySelectorAll<HTMLElement>('[data-piece]')].map((el) => ({
    el, x: 0, y: 0, vx: 0, vy: 0, rot: Math.random() * 360, held: false, inBox: false,
  }));

  const boxRect = () => ({ l: box.offsetLeft, t: box.offsetTop, r: box.offsetLeft + box.offsetWidth, b: box.offsetTop + box.offsetHeight });
  const insideBox = (p: Piece, pad = 0) => { const b = boxRect(); return p.x > b.l + pad && p.x < b.r - pad && p.y > b.t + pad && p.y < b.b - pad; };

  const measure = () => {
    const oldW = W || board.clientWidth, oldH = H || board.clientHeight;
    W = board.clientWidth; H = board.clientHeight;
    R = Math.max(22, Math.min(46, W * 0.06));
    board.style.setProperty('--size', `${R * 2}px`);
    pieces.forEach((p) => { p.x *= W / oldW; p.y *= H / oldH; });
  };

  const scatter = () => {
    const b = boxRect();
    pieces.forEach((p, i) => {
      let tries = 0;
      do {
        p.x = R + Math.random() * (W - R * 2);
        p.y = R + Math.random() * (H - R * 2);
        tries++;
      } while (tries < 80 && ((p.x > b.l - R && p.y > b.t - R) || pieces.slice(0, i).some((q) => Math.hypot(q.x - p.x, q.y - p.y) < R * 2.1)));
      p.vx = p.vy = 0; p.inBox = false;
    });
    win.hidden = true;
    box.classList.remove('is-full');
    update();
    kick();
  };

  let last = -1;
  const update = () => {
    const n = pieces.filter((p) => p.inBox).length;
    if (n !== last) {
      countEl.textContent = String(n);
      countEl.classList.remove('is-pop'); void countEl.offsetWidth; countEl.classList.add('is-pop');
      last = n;
    }
    if (n >= goal && win.hidden) {
      box.classList.add('is-full');
      setTimeout(() => (win.hidden = false), 350);
    }
  };

  const draw = () => {
    for (const p of pieces) p.el.style.transform = `translate(${p.x - R}px, ${p.y - R}px) rotate(${p.rot}deg) scale(${p.held ? 1.12 : p.inBox ? 0.92 : 1})`;
  };

  // Bucle de física (solo corre mientras algo se mueve)
  let running = false;
  const step = () => {
    let moving = false;
    for (const p of pieces) {
      if (!p.held) {
        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.93; p.vy *= 0.93;
        if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx) * 0.7; }
        if (p.x > W - R) { p.x = W - R; p.vx = -Math.abs(p.vx) * 0.7; }
        if (p.y < R) { p.y = R; p.vy = Math.abs(p.vy) * 0.7; }
        if (p.y > H - R) { p.y = H - R; p.vy = -Math.abs(p.vy) * 0.7; }
        p.rot += p.vx * 1.2;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.05) moving = true; else { p.vx = p.vy = 0; }
      }
    }
    // choques
    for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
      const a = pieces[i], b = pieces[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = R * 1.9;
      if (d > 0 && d < min) {
        const nx = dx / d, ny = dy / d, push = (min - d) / 2;
        if (!a.held) { a.x -= nx * push; a.y -= ny * push; }
        if (!b.held) { b.x += nx * push; b.y += ny * push; }
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          const k = -rel * 0.85;
          if (!a.held) { a.vx -= nx * k; a.vy -= ny * k; }
          if (!b.held) { b.vx += nx * k; b.vy += ny * k; }
        }
        moving = true;
      }
    }
    pieces.forEach((p) => { if (!p.held) p.inBox = insideBox(p, R * 0.25); });
    update();
    draw();
    if (moving || pieces.some((p) => p.held)) requestAnimationFrame(step); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(step); } };

  // Arrastre
  pieces.forEach((p) => {
    let lx = 0, ly = 0, lt = 0;
    p.el.addEventListener('pointerdown', (e) => {
      p.el.setPointerCapture(e.pointerId);
      p.held = true; p.el.classList.add('is-held');
      p.el.parentElement!.appendChild(p.el); // al frente
      board.appendChild(win);
      lx = e.clientX; ly = e.clientY; lt = performance.now();
      p.vx = p.vy = 0;
      kick();
    });
    p.el.addEventListener('pointermove', (e) => {
      if (!p.held) return;
      const now = performance.now(), dt = Math.max(now - lt, 1);
      const dx = e.clientX - lx, dy = e.clientY - ly;
      p.x = Math.min(W - R, Math.max(R, p.x + dx));
      p.y = Math.min(H - R, Math.max(R, p.y + dy));
      p.vx = (dx / dt) * 16; p.vy = (dy / dt) * 16;
      p.rot += dx * 0.4;
      box.classList.toggle('is-hot', insideBox(p));
      lx = e.clientX; ly = e.clientY; lt = now;
    });
    const drop = () => {
      if (!p.held) return;
      p.held = false; p.el.classList.remove('is-held'); box.classList.remove('is-hot');
      if (reduced) { p.vx = p.vy = 0; }
      const cap = 28; p.vx = Math.max(-cap, Math.min(cap, p.vx)); p.vy = Math.max(-cap, Math.min(cap, p.vy));
      kick();
    };
    p.el.addEventListener('pointerup', drop);
    p.el.addEventListener('pointercancel', drop);
    // Teclado: Enter mete el alfajor a la caja (accesibilidad)
    p.el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const b = boxRect();
      p.x = b.l + R + Math.random() * Math.max(b.r - b.l - R * 2, 1);
      p.y = b.t + R + Math.random() * Math.max(b.b - b.t - R * 2, 1);
      kick();
    });
  });

  document.querySelector('[data-play-reset]')?.addEventListener('click', scatter);

  new ResizeObserver(() => { measure(); draw(); }).observe(board);
  measure();
  scatter();
}
