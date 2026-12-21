/* Variant 2: window manager, Finder, papers, Notes, Terminal and Spotlight. */
{
  const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const phone = () => matchMedia('(max-width: 760px)').matches;
  const track = p => { try { window.goatcounter && window.goatcounter.count({ path: p, event: true }); } catch (e) {} };

  /* ---------- windows ---------- */
  const wins = Object.fromEntries($$('.win').map(w => [w.dataset.app, w]));
  const place = { about: [0.03, 64, 560, 470], projects: [0.42, 104, 690, 500], papers: [0.20, 150, 760, 480], terminal: [0.30, 190, 640, 380], photo: [0.62, 80, 300, null] };
  let z = 20;
  for (const [k, w] of Object.entries(wins)) {
    const [x, y, wd, h] = place[k] || [0.2, 100, 600, 420];
    w.style.left = Math.round(Math.max(12, Math.min(innerWidth - wd - 130, innerWidth * x))) + 'px';
    w.style.top = y + 'px'; w.style.width = wd + 'px'; if (h) w.style.height = h + 'px';
    w.hidden = true;
  }
  function focus(w) {
    $$('.win.focus').forEach(o => o.classList.remove('focus'));
    w.classList.add('focus'); w.style.zIndex = ++z;
    $('#mb-app').textContent = w.dataset.title || 'Finder';
  }
  function open(app) {
    const w = wins[app]; if (!w) return;
    w.hidden = false; w.classList.remove('min'); focus(w); dockState();
    if (app === 'terminal' && !phone()) setTimeout(() => $('#tin').focus(), 50);
    if (phone()) { document.body.classList.add('app-open'); w.scrollTop = 0; }
    track('open/' + app);
  }
  function close(w) { w.hidden = true; w.classList.remove('max', 'min'); dockState(); if (!$$('.win').some(x => !x.hidden)) document.body.classList.remove('app-open'); }
  function dockState() { $$('.dock [data-open]').forEach(b => { const w = wins[b.dataset.open]; b.classList.toggle('open', !!w && !w.hidden); }); }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open); return; }
    const a = e.target.closest('[data-act]'); if (a) { const w = a.closest('.win'); if (a.dataset.act === 'close') close(w); else if (a.dataset.act === 'min') { w.classList.add('min'); dockState(); } else w.classList.toggle('max'); return; }
  });
  document.addEventListener('pointerdown', e => { const w = e.target.closest('.win'); if (w) focus(w); }, true);

  /* drag by the title bar */
  $$('.wt').forEach(bar => {
    bar.addEventListener('dblclick', e => { if (!e.target.closest('button')) bar.parentElement.classList.toggle('max'); });
    bar.addEventListener('pointerdown', e => {
      if (phone() || e.button !== 0 || e.target.closest('button')) return;
      const w = bar.parentElement; if (w.classList.contains('max')) return;
      const sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop;
      bar.setPointerCapture(e.pointerId); bar.style.cursor = 'grabbing';
      const move = ev => { w.style.left = Math.min(innerWidth - 80, Math.max(-w.offsetWidth + 120, ev.clientX - sx)) + 'px'; w.style.top = Math.min(innerHeight - 60, Math.max(30, ev.clientY - sy)) + 'px'; };
      const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.style.cursor = ''; };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
    });
  });

  /* dock magnification */
  const dock = $('.dock');
  if (dock && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const icons = $$('.ic', dock);
    dock.addEventListener('pointermove', e => icons.forEach(ic => { const r = ic.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); const s = 50 + Math.max(0, 26 * (1 - d / 140)); ic.style.width = ic.style.height = s + 'px'; }));
    dock.addEventListener('pointerleave', () => icons.forEach(ic => ic.style.width = ic.style.height = ''));
  }

  /* desktop icons: one click selects, double click (or Enter) opens */
  $$('.dicon').forEach(d => d.addEventListener('click', e => {
    if (matchMedia('(pointer: fine)').matches && !d.classList.contains('sel') && e.detail === 1) { e.preventDefault(); e.stopPropagation(); $$('.dicon.sel').forEach(x => x.classList.remove('sel')); d.classList.add('sel'); return; }
  }, true));
  $$('.dicon').forEach(d => d.addEventListener('dblclick', () => { if (d.dataset.open) open(d.dataset.open); else location.href = d.href; }));

  /* ---------- Notes ---------- */
  $$('[data-note]').forEach(b => b.addEventListener('click', () => {
    $$('[data-note]').forEach(x => x.classList.toggle('on', x === b));
    $$('.note').forEach(n => n.hidden = n.id !== b.dataset.note);
  }));

  /* ---------- Finder: projects ---------- */
  const grid = $('#pgrid'), ql = $('#ql');
  grid.innerHTML = S.work.map((w, i) => `<button class="pfile" role="option" aria-selected="false" data-i="${i}"><i class="ic ic-folder"></i><span>${esc(w.name)}</span></button>`).join('');
  function show(i) {
    const w = S.work[i]; const main = (w.links || [])[0];
    $$('.pfile', grid).forEach(b => b.setAttribute('aria-selected', b.dataset.i == i));
    ql.innerHTML = `<i class="ic ic-folder"></i><h2>${main ? `<a href="${esc(main.url)}">${esc(w.title || w.name)}</a>` : esc(w.title || w.name)}${w.soon ? ' <small class="hint">coming soon</small>' : ''}</h2>
      <p>${esc(w.text)}</p><div class="tags">${(w.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
      <div class="btns">${(w.links || []).map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('')}</div>`;
    if (phone() && shown++) ql.scrollIntoView({ behavior: 'smooth', block: 'start' });
    track('project/' + w.name);
  }
  let shown = 0;
  grid.addEventListener('click', e => { const b = e.target.closest('.pfile'); if (b) show(+b.dataset.i); });
  grid.addEventListener('dblclick', e => { const b = e.target.closest('.pfile'); const l = b && (S.work[+b.dataset.i].links || [])[0]; if (l) location.href = l.url; });
  grid.addEventListener('keydown', e => { const b = e.target.closest('.pfile'); if (!b) return; const i = +b.dataset.i, n = S.work.length; const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : null; if (j !== null) { e.preventDefault(); show(j); grid.children[j].focus(); } });
  show(0);

  /* ---------- Finder: papers ---------- */
  $('#papers').innerHTML = S.papers.map(p => { const u = p.pdf || p.arxiv || p.url; const ex = ['code', 'models', 'video'].filter(k => p[k]).map(k => `<a class="extra" href="${esc(p[k])}">${k}</a>`).join(' ');
    return `<li><span>${u ? `<a href="${esc(u)}">${esc(p.title)}</a>` : esc(p.title)}${ex ? ' ' + ex : ''}</span><span class="v">${esc(p.venue)}</span><span class="y">${esc(p.year)}</span></li>`; }).join('');

  /* ---------- Terminal ---------- */
  const out = $('#tout'), tin = $('#tin'), hist = []; let hi = 0;
  const print = (h, c = '') => { const d = document.createElement('div'); d.className = 'row ' + c; d.innerHTML = h; out.appendChild(d); $('#tbody').scrollTop = 1e9; };
  const link = (u, t) => `<a href="${esc(u)}">${esc(t)}</a>`;
  const A = S.author;
  const cmds = {
    help: () => print('Commands: <b>whoami</b>, <b>ls</b>, <b>open</b> &lt;project|about|papers&gt;, <b>cat</b> &lt;project&gt;, <b>papers</b>, <b>cv</b>, <b>contact</b>, <b>neofetch</b>, <b>clear</b>'),
    whoami: () => print('Àlex R. Atrio. AI, end to end: research ▸ training ▸ evaluation ▸ agents ▸ product.\nSenior Deep Learning Scientist and project lead at Pi School, Rome. PhD in NLP, EPFL.'),
    ls: () => print(S.work.map(w => `<span class="vi">${esc(w.name)}/</span>`).join('  ') + '  about.txt  papers/  AlexRAtrio_CV.pdf'),
    cat: a => { const w = S.work.find(x => x.name === (a || '').replace(/\/$/, '')); if (!w) return print(`cat: ${esc(a || '')}: No such file`, 'err'); print(`<span class="vi">${esc(w.name)}/</span>\n${esc(w.text)}\n` + (w.links || []).map(l => link(l.url, l.label)).join('  ')); },
    open: a => { a = (a || '').replace(/\/$/, ''); if (wins[a]) return open(a); const i = S.work.findIndex(x => x.name === a); if (i < 0) return print(`open: ${esc(a)}: not found. Try ls`, 'err'); open('projects'); show(i); },
    papers: () => open('papers'),
    cv: () => { print('Opening ' + link(S.cv, 'AlexRAtrio_CV.pdf')); location.href = S.cv; },
    contact: () => print([link('mailto:' + A.email, A.email), link('https://github.com/' + A.github, 'GitHub'), link('https://scholar.google.com/citations?user=' + A.scholar, 'Scholar'), link('https://www.linkedin.com/in/' + A.linkedin, 'LinkedIn')].join('  ')),
    neofetch: () => print(`<span class="vi">alex</span>@<span class="c">rome</span>\n-----------\nOS: research ▸ product\nShell: zsh (simulated)\nProjects: ${S.work.length}\nPapers: ${S.papers.length}\nLanguages: Python, PyTorch, a bit of GDScript`),
    clear: () => out.innerHTML = '',
    sudo: () => print('Nice try.', 'err'), rm: () => print('Nice try. Nothing gets deleted here.', 'err'), exit: () => close(wins.terminal)
  };
  print('Type <b>help</b> to see what this terminal can do.');
  tin.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { if (hi > 0) tin.value = hist[--hi]; e.preventDefault(); return; }
    if (e.key === 'ArrowDown') { tin.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); e.preventDefault(); return; }
    if (e.key === 'Tab') { e.preventDefault(); const [c, a = ''] = tin.value.split(/\s+/); const pool = tin.value.includes(' ') ? S.work.map(w => w.name) : Object.keys(cmds); const m = pool.filter(x => x.startsWith(tin.value.includes(' ') ? a : c)); if (m.length === 1) tin.value = tin.value.includes(' ') ? c + ' ' + m[0] : m[0] + ' '; return; }
    if (e.key !== 'Enter') return;
    const line = tin.value.trim(); tin.value = ''; if (!line) return;
    hist.push(line); hi = hist.length;
    print(`<span class="g">➜</span>  <span class="c">~</span> ${esc(line)}`, 'echo');
    const [c, ...rest] = line.split(/\s+/); const f = cmds[c.toLowerCase()];
    if (f) f(rest.join(' ')); else print(`zsh: command not found: ${esc(c)}. Try help`, 'err');
    track('shell/' + (f ? c.toLowerCase() : 'not-found'));
  });
  $('#tbody').addEventListener('click', e => { if (!e.target.closest('a')) tin.focus(); });

  /* ---------- Spotlight ---------- */
  const spot = $('#spot'), sin = $('#spot-in'), sres = $('#spot-res'); let items = [], act = 0;
  const index = [
    ...['about', 'projects', 'papers', 'terminal'].map(a => ({ t: a[0].toUpperCase() + a.slice(1), k: 'App', go: () => open(a) })),
    ...S.work.map((w, i) => ({ t: w.title || w.name, k: 'Project', s: w.text + ' ' + (w.tags || []).join(' '), go: () => { open('projects'); show(i); } })),
    ...S.papers.map(p => ({ t: p.title, k: p.venue + ' ' + p.year, go: () => { const u = p.pdf || p.arxiv || p.url; if (u) location.href = u; } })),
    { t: 'CV (pdf)', k: 'File', go: () => location.href = S.cv },
    { t: 'GitHub', k: 'Link', go: () => location.href = 'https://github.com/' + S.author.github },
    { t: 'Google Scholar', k: 'Link', go: () => location.href = 'https://scholar.google.com/citations?user=' + S.author.scholar },
    { t: 'Email', k: 'Link', go: () => location.href = 'mailto:' + S.author.email }
  ];
  function renderSpot() {
    const q = sin.value.trim().toLowerCase();
    items = q ? index.filter(x => (x.t + ' ' + (x.s || '') + ' ' + x.k).toLowerCase().includes(q)).slice(0, 9) : index.slice(0, 6);
    act = 0; sres.innerHTML = items.map((x, i) => `<li data-i="${i}" class="${i ? '' : 'act'}">${esc(x.t)}<small>${esc(x.k)}</small></li>`).join('');
  }
  const openSpot = () => { spot.hidden = false; sin.value = ''; renderSpot(); sin.focus(); };
  const closeSpot = () => { spot.hidden = true; };
  $$('[data-spot]').forEach(b => b.addEventListener('click', openSpot));
  sin.addEventListener('input', renderSpot);
  sin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; $$('li', sres).forEach((l, i) => l.classList.toggle('act', i === act)); }
    if (e.key === 'Enter' && items[act]) { closeSpot(); items[act].go(); }
  });
  sres.addEventListener('click', e => { const l = e.target.closest('li'); if (l) { closeSpot(); items[+l.dataset.i].go(); } });
  spot.addEventListener('click', e => { if (e.target === spot) closeSpot(); });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); spot.hidden ? openSpot() : closeSpot(); }
    else if (e.key === 'Escape') { if (!spot.hidden) closeSpot(); else if (phone()) { const w = $$('.win').find(x => !x.hidden && x.classList.contains('focus')); if (w) close(w); } }
  });

  /* ---------- desktop: drag-select (lasso) and move icons, as in Finder ---------- */
  if (matchMedia('(pointer: fine)').matches) {
    const icons = $$('.dicon'), lasso = document.createElement('div');
    lasso.className = 'lasso'; document.body.appendChild(lasso);
    let justDragged = false;
    const isDesk = t => !t.closest('.win, .dock, .menubar, .dicon, .spot');
    const fix = () => {
      icons.forEach(d => { if (d.style.position !== 'fixed') { const r = d.getBoundingClientRect(); d.dataset.x = r.left; d.dataset.y = r.top; } });
      icons.forEach(d => { d.style.position = 'fixed'; d.style.left = d.dataset.x + 'px'; d.style.top = d.dataset.y + 'px'; });
      $('.icons').classList.add('free');
    };
    const follow = (move, done) => {
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); done(); };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    };
    document.addEventListener('pointerdown', e => {
      if (e.button !== 0 || phone() || !isDesk(e.target)) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY;
      icons.forEach(d => d.classList.remove('sel'));
      follow(ev => {
        const l = Math.min(x0, ev.clientX), t = Math.min(y0, ev.clientY), w = Math.abs(ev.clientX - x0), h = Math.abs(ev.clientY - y0);
        Object.assign(lasso.style, { display: 'block', left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' });
        icons.forEach(d => { const r = d.getBoundingClientRect(); d.classList.toggle('sel', r.left < l + w && r.right > l && r.top < t + h && r.bottom > t); });
      }, () => { lasso.style.display = 'none'; });
    });
    icons.forEach(d => d.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY;
      let moving = false, group = [], start = [];
      follow(ev => {
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!moving) {
          if (Math.hypot(dx, dy) < 5) return;
          moving = true; fix();
          if (!d.classList.contains('sel')) { icons.forEach(o => o.classList.remove('sel')); d.classList.add('sel'); }
          group = icons.filter(o => o.classList.contains('sel'));
          start = group.map(o => [+o.dataset.x, +o.dataset.y]);
        }
        group.forEach((o, i) => {
          o.style.left = Math.max(0, Math.min(innerWidth - 96, start[i][0] + dx)) + 'px';
          o.style.top = Math.max(32, Math.min(innerHeight - 100, start[i][1] + dy)) + 'px';
        });
      }, () => {
        if (!moving) return;
        group.forEach(o => { o.dataset.x = parseFloat(o.style.left); o.dataset.y = parseFloat(o.style.top); });
        justDragged = true; setTimeout(() => { justDragged = false; }, 0);
      });
    }));
    document.addEventListener('click', e => { if (justDragged && e.target.closest('.dicon')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }

  /* ---------- clock ---------- */
  const clock = $('#clock'); const tick = () => clock.textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Rome' }).format(new Date()).replace(',', '');
  tick(); setInterval(tick, 30000);

  /* start: About and Projects open on a computer, home screen on a phone */
  const start = location.hash.slice(1);
  if (wins[start]) open(start);
  else if (!phone()) open('about');
}
