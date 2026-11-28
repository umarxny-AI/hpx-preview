// Handyman ProJEX Corp. home page preview. No dependencies.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- preview note
  const note = $('#previewNote');
  $('#previewClose')?.addEventListener('click', () => { note.hidden = true; });

  // ---- hero ticket: rules stay put, entries type in, boxes check, stamp lands
  const ticket = $('#ticket');
  if (ticket && !still) {
    const fields = $$('[data-type]', ticket).map(el => ({ el, text: el.textContent }));
    const steps = $$('.ticket-track li', ticket);
    const wait = ms => new Promise(r => setTimeout(r, ms));

    const type = async ({ el, text }) => {
      el.textContent = '';
      el.classList.add('on', 'caret');
      for (const ch of text) {
        el.textContent += ch;
        await wait(ch === ' ' ? 14 : 24);
      }
      el.classList.remove('caret');
    };

    const replay = $('#replay');
    let busy = false;
    let first = true;
    const run = async () => {
      if (busy) return;
      busy = true;
      replay.hidden = true;
      ticket.classList.remove('closed');
      fields.forEach(f => f.el.classList.remove('on'));
      steps.forEach(li => li.classList.remove('on'));
      ticket.classList.add('run');
      await wait(first ? 1150 : 350);
      first = false;
      for (const f of fields) { await type(f); await wait(70); }
      for (const li of steps) { await wait(210); li.classList.add('on'); }
      await wait(320);
      ticket.classList.add('closed');
      await wait(500);
      replay.hidden = false;
      busy = false;
    };
    replay.addEventListener('click', run);

    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); run(); }
    }, { threshold: 0.35 });
    io.observe(ticket);
  }

  // ---- trades finder
  const search = $('#tradeSearch');
  const groups = $$('#tradeList section');
  const items = $$('#tradeList li').map(li => ({ li, text: li.textContent }));
  const count = $('#tradeCount');
  const empty = $('#tradeEmpty');
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  search?.addEventListener('input', () => {
    const q = search.value.trim();
    const re = q ? new RegExp(esc(q), 'ig') : null;
    let shown = 0;
    for (const { li, text } of items) {
      const hit = !q || text.toLowerCase().includes(q.toLowerCase());
      li.hidden = !hit;
      li.textContent = text;
      if (hit) {
        shown++;
        if (re) li.innerHTML = text.replace(re, m => `<mark>${m}</mark>`);
      }
    }
    for (const g of groups) g.hidden = !$$('li', g).some(li => !li.hidden);
    empty.hidden = shown > 0;
    count.textContent = !q ? '21 trades, one vendor'
      : shown ? `${shown} ${shown === 1 ? 'trade matches' : 'trades match'} "${q}"` : '';
  });

  // ---- before / after
  const ba = $('#ba .ba-frame');
  const range = $('#ba .ba-range');
  range?.addEventListener('input', () => ba.style.setProperty('--pos', range.value + '%'));

  // ---- work order form (preview only: nothing is sent)
  const form = $('#woForm');
  const done = $('#woDone');
  const err = $('#woError');
  const photos = $('#woPhotos');
  const photosLabel = $('#woPhotosLabel');

  photos?.addEventListener('change', () => {
    const n = photos.files.length;
    photosLabel.textContent = n ? `${n} photo${n === 1 ? '' : 's'} added` : 'Add photos';
  });

  form?.addEventListener('input', e => e.target.closest('.fld')?.classList.remove('bad'));

  form?.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', form).filter(el => !el.checkValidity());
    $$('.fld.bad', form).forEach(f => f.classList.remove('bad'));
    if (bad.length) {
      bad.forEach(el => el.closest('.fld')?.classList.add('bad'));
      const first = bad[0];
      const label = first.closest('.fld').querySelector('span').childNodes[0].textContent.trim();
      err.textContent = bad.length === 1
        ? `Please fill in "${label}".`
        : `${bad.length} fields still need filling in, starting with "${label}".`;
      err.hidden = false;
      first.focus();
      return;
    }
    err.hidden = true;
    const d = new FormData(form);
    // a form can name its own summary rows: data-rows="Label:field,Label:field"
    const spec = form.dataset.rows
      ? form.dataset.rows.split(',').map(p => p.split(':'))
      : [['Company', 'company'], ['Sent by', 'name'], ['Site', 'site'], ['Trade', 'trade'],
         ['Priority', 'priority'], ['Reference', 'ref'], ['Not to exceed', 'nte']];
    const rows = [
      ...spec.map(([k, n]) => [k, d.get(n)]),
      ['Photos', photos.files.length ? String(photos.files.length) : ''],
    ].filter(([, v]) => v);
    const dl = $('#woSummary');
    dl.replaceChildren(...rows.map(([k, v]) => {
      const div = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      div.append(dt, dd);
      return div;
    }));
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  $('#woAgain')?.addEventListener('click', () => {
    form.reset();
    photosLabel.textContent = 'Add photos';
    done.hidden = true;
    form.hidden = false;
    $('input', form).focus();
  });
  // ---- 3D: sheets lean to the pointer and come apart on scroll; photo stacks lean too
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lean = (el, target, max) => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      target.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
      target.style.setProperty('--rx', (-y * max * 0.8).toFixed(2) + 'deg');
      target.style.setProperty('--fan', '1');
    });
    el.addEventListener('pointerleave', () => {
      target.style.setProperty('--ry', '0deg');
      target.style.setProperty('--rx', '0deg');
      target.style.setProperty('--fan', '0');
    });
  };
  const sheets = $('#sheets');
  if (!still && fine) {
    if (sheets) lean(sheets.parentElement, sheets, 9);
    $$('.head-stack').forEach(s => lean(s, s.querySelector('img'), 10));
  }

  // saw blade from the logo, drawn once
  const bladePath = $('#bladePath');
  if (bladePath) {
    const n = 30, step = (Math.PI * 2) / n, pts = [];
    for (let i = 0; i < n; i++) {
      const a = i * step;
      pts.push([Math.cos(a) * 98, Math.sin(a) * 98], [Math.cos(a + step * 0.82) * 84, Math.sin(a + step * 0.82) * 84]);
    }
    bladePath.setAttribute('d', 'M' + pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z');
  }

  if (!still && (sheets || bladePath)) {
    const blade = $('.blade');
    const hero = $('.hero');
    let ticking = false;
    let idle = 0;
    const frame = () => {
      ticking = false;
      const y = scrollY, vh = innerHeight;
      if (sheets) {
        const top = sheets.getBoundingClientRect().top + y;
        const start = Math.max(0, top - vh * 0.3);
        const x = Math.min(1, Math.max(0, (y - start) / (vh * 0.6)));
        sheets.style.setProperty('--x', x.toFixed(3));
      }
      if (blade) blade.style.setProperty('--spin', (y * 0.12 + idle).toFixed(2));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
    // slow idle turn while the hero is on screen
    if (blade && hero) {
      let on = true;
      new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(hero);
      const turn = () => {
        if (on) { idle += 0.03; blade.style.setProperty('--spin', (scrollY * 0.12 + idle).toFixed(2)); }
        requestAnimationFrame(turn);
      };
      requestAnimationFrame(turn);
    }
  }

  // ---- headlines build in word by word
  $$('h1').forEach(h => {
    if (!still) {
      const text = h.textContent.trim();
      const words = text.split(/\s+/);
      h.setAttribute('aria-label', text);
      h.replaceChildren(...words.flatMap((w, i) => {
        const o = document.createElement('span');
        o.className = 'w';
        o.setAttribute('aria-hidden', 'true');
        const inner = document.createElement('i');
        inner.textContent = w;
        inner.style.setProperty('--i', i);
        o.append(inner);
        return i < words.length - 1 ? [o, ' '] : [o];
      }));
    }
    h.classList.add('h-built');
  });

  // ---- rows draw in as they arrive
  if (!still && 'IntersectionObserver' in window) {
    const rows = $$('.lines li, .steps li, .file > div, .fam dl > div, .trades section, .svc, .shot, .ba, .tasks li, .door, .towns li');
    const seen = new Map();
    rows.forEach(el => {
      const n = seen.get(el.parentElement) || 0;
      seen.set(el.parentElement, n + 1);
      el.style.setProperty('--i', Math.min(n, 8));
      el.classList.add('rv');
    });
    const ro = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rows.forEach(el => ro.observe(el));
  }
})();
