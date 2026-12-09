/**
 * KENTECH 에너지AI연구소 - 화면 동작
 */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMenu();
  initToTop();
  initPendingLinks();
  initReveal();
  initCounters();
  initManifesto();
  initSpotlight();
  initStory();
  document.querySelectorAll('canvas[data-flow]').forEach(initFlow);
});

/* ==========================================================================
   Header: 스크롤하면 흰색 유리 막대로 바뀜
   ========================================================================== */
function initHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* ==========================================================================
   전체 메뉴 (MENU 버튼)
   ========================================================================== */
function initMenu() {
  const menu = document.getElementById('fsMenu');
  const open = document.getElementById('menuOpen');
  const close = document.getElementById('menuClose');
  if (!menu || !open) return;
  const setOpen = (on) => {
    menu.classList.toggle('open', on);
    menu.setAttribute('aria-hidden', String(!on));
    open.setAttribute('aria-expanded', String(on));
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) setTimeout(() => close && close.focus(), 50);
    else open.focus({ preventScroll: true });
  };
  open.addEventListener('click', () => setOpen(true));
  if (close) close.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false);
  });
}

/* ==========================================================================
   Back To Top
   ========================================================================== */
function initToTop() {
  const btn = document.getElementById('toTop');
  if (!btn) return;
  const update = () => btn.classList.toggle('visible', window.scrollY > 600);
  update();
  window.addEventListener('scroll', update, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }));
}

/* ==========================================================================
   Pending Links (대상이 아직 없는 '#앵커' 링크)
   ========================================================================== */
function initPendingLinks() {
  document.addEventListener('click', (e) => {
    const a = /** @type {Element} */ (e.target).closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.length < 2 || href === '#main') return;
    if (document.getElementById(decodeURIComponent(href.slice(1)))) return;
    e.preventDefault();
    showToast('준비 중인 페이지입니다.');
  });
}

/* ==========================================================================
   Reveal on scroll
   ========================================================================== */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || REDUCED) return items.forEach((el) => el.classList.add('in'));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }),
    { rootMargin: '0px 0px -8% 0px' }
  );
  items.forEach((el) => io.observe(el));
}

/* ==========================================================================
   Counters (data-count 숫자가 화면에 들어오면 올라감)
   ========================================================================== */
function initCounters() {
  const items = document.querySelectorAll('[data-count]');
  if (!items.length || REDUCED || !('IntersectionObserver' in window)) return;
  const run = (el) => {
    const target = Number(el.dataset.count);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 1600);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      run(/** @type {HTMLElement} */ (entry.target));
      io.unobserve(entry.target);
    })
  );
  items.forEach((el) => io.observe(el));
}

/* ==========================================================================
   Manifesto: 스크롤에 따라 단어가 하나씩 진하게 (data-words, *강조* 는 파란색)
   ========================================================================== */
function initManifesto() {
  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map((w) => (w.startsWith('*') ? `<span class="w hl">${w.replace(/\*/g, '')}</span>` : `<span class="w">${w}</span>`))
      .join(' ');
    const spans = el.querySelectorAll('.w');
    if (REDUCED) return spans.forEach((s) => s.classList.add('on'));
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  });
}

/* ==========================================================================
   Bento 카드: 마우스를 따라 빛이 움직임
   ========================================================================== */
function initSpotlight() {
  document.querySelectorAll('.b-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ==========================================================================
   Story: 오른쪽 설명이 화면 가운데 오면 왼쪽 그림이 바뀜
   ========================================================================== */
function initStory() {
  const steps = document.querySelectorAll('.story-step');
  const panels = document.querySelectorAll('.story-visual .story-panel');
  if (!steps.length || !panels.length) return;
  const set = (i) => {
    panels.forEach((p, k) => p.classList.toggle('active', k === i));
    steps.forEach((s, k) => s.classList.toggle('active', k === i));
  };
  // 좁은 화면용: 각 설명 위에 해당 그림을 복제해 둔다 (CSS 가 화면 너비에 따라 보이거나 숨김)
  steps.forEach((step, i) => {
    if (!panels[i]) return;
    const mini = document.createElement('div');
    mini.className = 'mini story-frame';
    mini.setAttribute('aria-hidden', 'true');
    const clone = /** @type {HTMLElement} */ (panels[i].cloneNode(true));
    clone.classList.add('active');
    mini.appendChild(clone);
    step.insertBefore(mini, step.firstChild);
  });
  set(0);
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) set(Array.prototype.indexOf.call(steps, entry.target));
      }),
    { rootMargin: '-45% 0px -45% 0px' }
  );
  steps.forEach((s) => io.observe(s));
}

/* ==========================================================================
   Flow field: 에너지의 흐름처럼 움직이는 입자 (메인 첫 화면 · 서브 상단)
   - 각 입자는 위치에 따라 정해지는 흐름 방향을 따라 움직이며 꼬리를 남긴다.
   - 마우스 주변에서는 흐름이 살짝 휘어진다.
   ========================================================================== */
function initFlow(canvas) {
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;
  const isSub = canvas.dataset.flow === 'sub';
  const BG = [2, 11, 24];
  const COLORS = ['30, 185, 239', '0, 123, 200', '143, 220, 247', '60, 155, 224', '255, 255, 255'];
  let w = 0;
  let h = 0;
  let parts = [];
  let raf = 0;
  let visible = true;
  let t = Math.random() * 1000;
  const mouse = { x: -9999, y: -9999 };

  const field = (x, y) => {
    const s = isSub ? 0.0016 : 0.0013;
    return (
      Math.sin(x * s + t * 0.12) * 1.1 +
      Math.cos(y * s * 1.3 - t * 0.09) * 0.9 +
      Math.sin((x + y) * s * 0.6 + t * 0.05) * 0.7 -
      0.35
    );
  };

  const spawn = (p = {}) => {
    p.x = Math.random() * w;
    p.y = Math.random() * h;
    p.life = 0;
    p.max = 120 + Math.random() * 220;
    p.sp = 0.6 + Math.random() * 1.3;
    const r = Math.random();
    p.c = r < 0.42 ? COLORS[0] : r < 0.7 ? COLORS[1] : r < 0.88 ? COLORS[3] : r < 0.97 ? COLORS[2] : COLORS[4];
    p.a = 0.25 + Math.random() * 0.55;
    return p;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = `rgb(${BG})`;
    ctx.fillRect(0, 0, w, h);
    const density = isSub ? 2600 : 1500;
    const n = Math.round(Math.min(isSub ? 420 : 1100, (w * h) / density));
    parts = Array.from({ length: n }, () => spawn());
  };

  const step = () => {
    t += 0.016;
    ctx.fillStyle = `rgba(${BG}, ${isSub ? 0.08 : 0.06})`;
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1.1;
    for (const p of parts) {
      let ang = field(p.x, p.y) * Math.PI;
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 32000) ang += (1 - d2 / 32000) * 1.6;
      const nx = p.x + Math.cos(ang) * p.sp;
      const ny = p.y + Math.sin(ang) * p.sp;
      const fade = Math.sin((p.life / p.max) * Math.PI);
      ctx.strokeStyle = `rgba(${p.c}, ${p.a * fade})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      p.x = nx;
      p.y = ny;
      p.life++;
      if (p.life > p.max || p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) spawn(p);
    }
  };

  const loop = () => {
    step();
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const start = () => {
    if (!REDUCED && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
  };

  resize();
  if (REDUCED) for (let i = 0; i < 140; i++) step();
  else for (let i = 0; i < 60; i++) step();

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      resize();
      for (let i = 0; i < 60; i++) step();
    }, 150);
  });
  const host = canvas.parentElement;
  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  host.addEventListener('pointerleave', () => {
    mouse.x = mouse.y = -9999;
  });
  document.addEventListener('visibilitychange', start);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    }).observe(canvas);
  }
  start();
}

/* ==========================================================================
   Toast
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(/** @type {any} */ (toast).timer);
  /** @type {any} */ (toast).timer = setTimeout(() => toast.classList.remove('show'), 2400);
}
