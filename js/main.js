/* ==========================================================================
   main.js — interações do portfólio (sem dependências)
   ========================================================================== */
(() => {
  'use strict';

  const nav = document.getElementById('site-nav');
  const navToggle = document.getElementById('nav-toggle');
  const shareBtn = document.getElementById('share-btn');
  const toastEl = document.getElementById('toast');

  /* ---------- Menu mobile ---------- */
  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); navToggle.focus(); }
    });
  }

  /* ---------- Aviso curto (toast) ---------- */
  let toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3000);
  }

  /* ---------- Compartilhar: menu nativo quando existe, senão copia o link ---------- */
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const data = { title: document.title, url: window.location.href };
      if (navigator.share) {
        try { await navigator.share(data); return; }
        catch (err) { if (err && err.name === 'AbortError') return; }
      }
      try {
        await navigator.clipboard.writeText(data.url);
        toast('Link copiado.');
      } catch {
        toast('Não foi possível copiar. Copie o endereço na barra do navegador.');
      }
    });
  }

  /* ---------- Destaque do item de menu da seção visível ---------- */
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- Vídeo: não inicia sozinho para quem prefere menos movimento ---------- */
  const video = document.querySelector('.video-frame video');
  if (video && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }
})();
/* ==========================================================================
   Preview vivo e interativo do Mapa no Portal do index.html (#portal-canvas)
   Completamente isolado: só executa se #portal-canvas existir na página.
   ========================================================================== */
(() => {
  'use strict';
  const canvas = document.getElementById('portal-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LABELS = ['01 Gestão', '02 Jurimetria', '03 IA', '04 Cloud', '05 Direito', '06 Retórica'];
  const COLORS = ['#EAD092', '#5CD8B2', '#F09C7F', '#6AE0BA', '#E8B878', '#E9977A'];
  const LINKS = [[0, 1], [1, 4], [2, 3], [2, 4], [0, 4], [1, 5]];

  let w = 340, h = 340, dpr = 1, t = 0;
  let mouse = { x: 0, y: 0, active: false };

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    w = r.width; h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) - w / 2;
    mouse.y = (e.clientY - r.top) - h / 2;
    mouse.active = true;
  });
  canvas.addEventListener('pointerleave', () => { mouse.active = false; });

  function draw() {
    if (!reduce) t += 0.015;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2 + (mouse.active ? mouse.x * 0.04 : 0);
    const cy = h / 2 - 8 + (mouse.active ? mouse.y * 0.04 : 0);
    const orbitR = Math.min(w, h) * 0.31;

    // Anel orbital suave
    ctx.beginPath();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(234, 208, 146, 0.22)';
    ctx.lineWidth = 1;
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const pts = LABELS.map((label, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6 + Math.sin(t * 0.35) * 0.06;
      const breath = Math.sin(t * 1.1 + i * 1.1) * 5;
      return {
        x: cx + Math.cos(ang) * (orbitR + breath),
        y: cy + Math.sin(ang) * (orbitR + breath),
        label,
        color: COLORS[i]
      };
    });

    // Pontes de sinergia
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(240, 156, 127, 0.36)';
    ctx.lineWidth = 1.1;
    LINKS.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Raios do núcleo + sinapses viajando
    pts.forEach((p, i) => {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(234, 208, 146, 0.38)';
      ctx.lineWidth = 1.3;
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      const prog = (t * 0.36 + i * 0.17) % 1;
      const sx = cx + (p.x - cx) * prog;
      const sy = cy + (p.y - cy) * prog;
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.arc(sx, sy, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // 6 nós satélites
    pts.forEach((p) => {
      ctx.beginPath();
      ctx.fillStyle = '#14382F';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillStyle = '#F7F3EA';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(p.label, p.x, p.y + 16);
    });

    // Núcleo central
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 46);
    aura.addColorStop(0, 'rgba(234, 208, 146, 0.35)');
    aura.addColorStop(1, 'rgba(18, 48, 41, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = '#184439';
    ctx.strokeStyle = '#EAD092';
    ctx.lineWidth = 2;
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#EAD092';
    ctx.font = '700 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('COGNIVUS', cx, cy - 3);
    ctx.fillStyle = '#BFD2C9';
    ctx.font = '600 7.5px ui-monospace, Menlo, monospace';
    ctx.fillText('MAPA VIVO', cx, cy + 9);

    ctx.restore();
    if (!reduce) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();
