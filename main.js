(() => {
  // Footer year
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Nav state
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Thread motif: gentle parallax drift (skipped for reduced motion)
  const threaded = document.querySelectorAll('.threaded');
  if (threaded.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    const drift = () => {
      const vh = window.innerHeight;
      threaded.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 around centre
        el.style.setProperty('--ty', (p * -60).toFixed(1) + 'px');
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  // Brochure downloads: record the lead, then release the PDF
  const modal = document.getElementById('dlModal');
  if (modal) {
    const form = document.getElementById('dlForm');
    const title = document.getElementById('dlTitle');
    const status = document.getElementById('dlStatus');
    const submit = document.getElementById('dlSubmit');
    let current = null;
    const KEY = 'dnatics.lead';
    const say = (msg, cls) => { status.textContent = msg; status.className = 'dl-status' + (cls ? ' ' + cls : ''); };

    document.querySelectorAll('.bro').forEach(b => b.addEventListener('click', () => {
      current = { id: b.dataset.id, name: b.dataset.name, file: b.dataset.file };
      title.textContent = current.name;
      say('');
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || '{}');
        ['first', 'last', 'company', 'email'].forEach(k => { if (s[k] && !form.elements[k].value) form.elements[k].value = s[k]; });
      } catch (e) {}
      if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
      form.elements[form.elements.first.value ? 'email' : 'first'].focus();
    }));
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!current) return;
      const data = Object.fromEntries(new FormData(form).entries());
      let bad = null;
      ['first', 'last', 'company', 'email'].forEach(k => {
        const el = form.elements[k];
        const ok = k === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((data[k] || '').trim()) : (data[k] || '').trim().length > 0;
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = el;
      });
      if (bad) { say('Please complete every field with a valid work email.', 'err'); bad.focus(); return; }

      submit.disabled = true; say('Preparing your download...');
      try {
        const r = await fetch('/api/download', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brochure: current.id, first: data.first, last: data.last, company: data.company, email: data.email, website: data.website })
        });
        if (!r.ok) {
          let msg = 'Something went wrong. Please try again.';
          try { msg = (await r.json()).error || msg; } catch (e) {}
          throw new Error(msg);
        }
        const url = URL.createObjectURL(await r.blob());
        const a = document.createElement('a');
        a.href = url; a.download = current.file; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        try { localStorage.setItem(KEY, JSON.stringify({ first: data.first, last: data.last, company: data.company, email: data.email })); } catch (e) {}
        say('Thank you. Your download has started.', 'ok');
        setTimeout(() => { if (modal.open) modal.close(); }, 1800);
      } catch (err) {
        say(err.message, 'err');
      } finally {
        submit.disabled = false;
      }
    });
  }

  // Product modules: tabs
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => { p.hidden = k !== i; });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); pick((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  });

  // Hero: quiet neural field
  const canvas = document.getElementById('field');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, pts = [], mouse = { x: -999, y: -999 };
  const ACCENT = '43,76,255';

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (w * h) / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      r: Math.random() * 1.4 + .8
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) {
          ctx.strokeStyle = `rgba(10,10,10,${(1 - d / 150) * .09})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 190) {
        ctx.strokeStyle = `rgba(${ACCENT},${(1 - md / 190) * .55})`;
        ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = md < 190 ? `rgba(${ACCENT},.9)` : 'rgba(10,10,10,.28)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  const hero = canvas.parentElement;
  hero.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  window.addEventListener('resize', resize);
  resize(); frame();
})();
