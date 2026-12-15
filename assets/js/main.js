/* =========================================================
   重力探勘實驗｜實地手記
   vanilla JS · no dependencies
   ========================================================= */
(() => {
  'use strict';

  const STATIONS = [
    { id: '0', label: '0', tag: '基準點', repeat: false,
      times: ['01:53:43', '01:54:13', '01:54:43', '01:55:13', '01:55:43'],
      values: [2446.4696, 2446.4776, 2446.4840, 2446.4901, 2446.4737] },
    { id: '2', label: '2', tag: '沿線測站', repeat: false,
      times: ['01:59:59', '02:00:29', '02:00:59', '02:01:29', '02:01:59'],
      values: [2446.4409, 2446.4409, 2446.4391, 2446.4399, 2446.4403] },
    { id: '4', label: '4', tag: '沿線測站', repeat: false,
      times: ['02:05:46', '02:06:16', '02:06:46', '02:07:16', '02:07:46'],
      values: [2446.4371, 2446.4356, 2446.4429, 2446.4447, 2446.4402] },
    { id: '6', label: '6', tag: '沿線測站', repeat: false,
      times: ['02:11:29', '02:11:59', '02:12:29', '02:12:59', '02:13:29'],
      values: [2446.4274, 2446.4249, 2446.4263, 2446.4272, 2446.4325] },
    { id: '8', label: '8', tag: '沿線測站', repeat: false,
      times: ['02:18:23', '02:18:53', '02:19:23', '02:19:53', '02:20:23'],
      values: [2446.4163, 2446.4266, 2446.4231, 2446.4249, 2446.4251] },
    { id: '10', label: '10', tag: '沿線測站', repeat: false,
      times: ['02:24:23', '02:24:53', '02:25:23', '02:25:53', '02:26:23'],
      values: [2446.4132, 2446.4195, 2446.4161, 2446.4223, 2446.4115] },
    { id: '12', label: '12', tag: '沿線測站', repeat: false,
      times: ['02:31:20', '02:31:50', '02:32:20', '02:32:50', '02:33:20'],
      values: [2446.4206, 2446.4077, 2446.4157, 2446.4101, 2446.4109] },
    { id: '14', label: '14', tag: '沿線測站', repeat: false,
      times: ['02:38:34', '02:39:04', '02:39:34', '02:40:04', '02:40:34'],
      values: [2446.3944, 2446.3890, 2446.4087, 2446.3996, 2446.3913] },
    { id: '16', label: '16', tag: '沿線測站', repeat: false,
      times: ['02:44:42', '02:45:12', '02:45:42', '02:46:12', '02:46:42'],
      values: [2446.3823, 2446.3723, 2446.3973, 2446.3746, 2446.3822] },
    { id: '18', label: '18', tag: '沿線測站', repeat: false,
      times: ['02:50:38', '02:51:08', '02:51:38', '02:52:08', '02:52:38'],
      values: [2446.3606, 2446.3646, 2446.3675, 2446.3691, 2446.3664] },
    { id: '20', label: '20', tag: '沿線測站', repeat: false,
      times: ['02:57:03', '02:57:33', '02:58:03', '02:58:33', '02:59:03'],
      values: [2446.3445, 2446.3405, 2446.3402, 2446.3469, 2446.3440] },
    { id: '22', label: '22', tag: '沿線測站', repeat: false,
      times: ['03:02:40', '03:03:10', '03:03:40', '03:04:10', '03:04:40'],
      values: [2446.3185, 2446.3095, 2446.3122, 2446.3220, 2446.3160] },
    { id: '24', label: '24', tag: '沿線測站', repeat: false,
      times: ['03:09:35', '03:10:05', '03:10:35', '03:11:05', '03:11:35'],
      values: [2446.3039, 2446.3039, 2446.3047, 2446.2996, 2446.3039] },
    { id: '26', label: '26', tag: '沿線測站', repeat: false,
      times: ['03:15:39', '03:16:09', '03:16:39', '03:17:09', '03:17:39'],
      values: [2446.2985, 2446.2932, 2446.2991, 2446.3022, 2446.2950] },
    { id: '0p', label: '0′', tag: '重複觀測 · 回到基準點', repeat: true,
      times: ['03:25:22', '03:25:52', '03:26:22', '03:26:52', '03:27:22'],
      values: [2446.4817, 2446.4802, 2446.4811, 2446.4829, 2446.4803] }
  ].map(st => {
    const mean = st.values.reduce((a, b) => a + b, 0) / st.values.length;
    const min = Math.min(...st.values);
    const max = Math.max(...st.values);
    return { ...st, mean, min, max, range: max - min };
  });

  const NS = 'http://www.w3.org/2000/svg';
  const byId = id => STATIONS.find(s => s.id === id) || STATIONS[0];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (v, d = 4) => v.toFixed(d);
  const shortTime = t => t.slice(0, 5);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const svgEl = (name, attrs = {}) => {
    const el = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };
  const svgText = (x, y, str, cls, attrs = {}) => {
    const t = svgEl('text', { x, y, class: cls, ...attrs });
    t.textContent = str;
    return t;
  };

  /* ---------- hero contours ---------- */

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function buildContours() {
    const host = document.getElementById('hero-contours');
    if (!host) return;
    const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
    const rand = mulberry32(20261202);
    const centers = [
      { cx: 878, cy: 128, r: 360, phase: rand() * 6, cls: '' },
      { cx: 58, cy: 610, r: 330, phase: rand() * 6, cls: 'secondary' }
    ];

    centers.forEach(({ cx, cy, r, phase, cls }) => {
      for (let ring = 0; ring < 7; ring++) {
        const R = r * (0.36 + ring * 0.11);
        const wob1 = 0.075 - ring * 0.004;
        const wob2 = 0.045;
        const p1 = phase + ring * 0.55;
        const p2 = phase * 0.6 + ring * 0.8;
        let d = '';
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const rr = R * (1 + wob1 * Math.sin(3 * a + p1) + wob2 * Math.sin(5 * a + p2));
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr * 0.82;
          d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        const path = svgEl('path', { d: d + 'Z', class: cls });
        path.setAttribute('stroke-width', ring % 3 === 0 ? '1.6' : '1');
        svg.appendChild(path);
      }
    });
    host.appendChild(svg);
  }

  /* ---------- nav & scroll ---------- */

  const nav = document.getElementById('site-nav');
  const hero = document.querySelector('.hero');
  const bar = document.getElementById('scroll-bar');
  const timeline = document.getElementById('timeline');
  const railFill = document.getElementById('timeline-fill');

  function updateScrollUI() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? clamp(window.scrollY / max, 0, 1) * 100 : 0}%`;

    if (nav) nav.classList.toggle('is-shown', window.scrollY > (hero ? hero.offsetHeight * 0.55 : 300));

    if (timeline && railFill) {
      const r = timeline.getBoundingClientRect();
      const anchor = window.innerHeight * 0.66;
      const p = clamp((anchor - r.top) / (r.height - 40), 0, 1);
      railFill.style.height = `${p * 100}%`;
    }
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => { updateScrollUI(); scrollTicking = false; });
  }

  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const navSections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && navSections.length) {
    const navObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    navSections.forEach(s => navObs.observe(s));
  }

  /* ---------- reveal & count up ---------- */

  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reducedMotion) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(el => obs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    if (!Number.isFinite(target)) return;
    if (reducedMotion) {
      el.textContent = prefix + target.toFixed(decimals);
      return;
    }
    const start = performance.now();
    const dur = 1100;
    const tick = now => {
      const p = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + target.toFixed(decimals);
    };
    requestAnimationFrame(tick);
  }

  const statEls = [...document.querySelectorAll('.stat-num')];
  if ('IntersectionObserver' in window) {
    const statObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        statObs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    statEls.forEach(el => statObs.observe(el));
  }

  /* ---------- instrument hotspots ---------- */

  const pins = [...document.querySelectorAll('.pin')];
  const parts = [...document.querySelectorAll('.part')];

  function activatePart(name, scroll = false) {
    pins.forEach(p => {
      const on = p.dataset.part === name;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', String(on));
    });
    let target = null;
    parts.forEach(p => {
      const on = p.dataset.part === name;
      p.classList.toggle('is-active', on);
      if (on) target = p;
    });
    if (scroll && target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
  }

  pins.forEach(pin => pin.addEventListener('click', () => activatePart(pin.dataset.part, true)));
  parts.forEach(part => part.addEventListener('click', () => activatePart(part.dataset.part, false)));
  activatePart('handle');

  /* ---------- station selection ---------- */

  let currentId = '0';
  const chipsHost = document.getElementById('station-chips');
  const detailMean = document.getElementById('detail-mean');
  const detailKicker = document.getElementById('detail-kicker');
  const detailMeta = document.getElementById('detail-meta');
  const detailTable = document.getElementById('detail-table');
  const detailChartHost = document.getElementById('detail-chart');
  const overviewHost = document.getElementById('overview-chart');
  const detailSection = document.getElementById('station-detail');

  if (chipsHost) {
    STATIONS.forEach(st => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.station = st.id;
      b.textContent = st.label;
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', `測站 ${st.label}，平均 ${fmt(st.mean)} mGal`);
      b.addEventListener('click', () => selectStation(st.id));
      chipsHost.appendChild(b);
    });
  }

  function updateDetail(st) {
    detailKicker.textContent = st.repeat ? '測站 0′ · 回到基準點' : `測站 ${st.label} · ${st.tag}`;
    detailMean.textContent = fmt(st.mean);
    detailMeta.textContent = `5 筆讀值 · 全距 ${fmt(st.range)} mGal · ${st.times[0]}–${st.times[4]}`;

    const minIdx = st.values.indexOf(st.min);
    const maxIdx = st.values.indexOf(st.max);
    let rows = '';
    st.values.forEach((v, i) => {
      const extreme = i === minIdx || i === maxIdx;
      const tag = i === maxIdx ? '<span class="extreme-tag">最大</span>' : i === minIdx ? '<span class="extreme-tag">最小</span>' : '';
      rows += `<tr class="${extreme ? 'is-extreme' : ''}"><td>${i + 1}</td><td>${st.times[i]}</td><td>${fmt(v)}${tag}</td></tr>`;
    });
    detailTable.innerHTML = `<table aria-label="測站 ${st.label} 的五筆讀值">
      <thead><tr><th>次序</th><th>時間</th><th>重力值（mGal）</th></tr></thead>
      <tbody>${rows}</tbody></table>`;

    [...chipsHost.children].forEach(chip => {
      const on = chip.dataset.station === st.id;
      chip.classList.toggle('is-active', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.tr-point').forEach(p => p.classList.toggle('is-active', p.dataset.station === st.id));

    renderDetailChart(st);
  }

  function selectStation(id, opts = {}) {
    const st = byId(id);
    currentId = st.id;
    updateDetail(st);
    renderOverview();
    if (opts.scroll && detailSection) {
      detailSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
  }

  /* ---------- charts ---------- */

  const roughDefs = id => `
    <defs>
      <filter id="${id}" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>`;

  function renderDetailChart(st) {
    if (!detailChartHost) return;
    const w = Math.max(260, detailChartHost.clientWidth || 380);
    const h = w < 380 ? 190 : 210;
    const l = 46, r = 16, t = 26, b = 34;
    const plotW = w - l - r;
    const plotH = h - t - b;

    let min = st.min, max = st.max;
    let pad = Math.max((max - min) * 0.35, 0.0025);
    if (max - min < 0.0002) pad = 0.004;
    const yMin = min - pad, yMax = max + pad;
    const x = i => l + (plotW * (i + 0.5)) / st.values.length;
    const y = v => t + ((yMax - v) / (yMax - yMin)) * plotH;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img',
      'aria-label': `測站 ${st.label} 的五筆重力讀值，平均 ${fmt(st.mean)} mGal`
    });
    svg.innerHTML = roughDefs('rough-detail');

    [0, 0.5, 1].forEach(p => {
      const v = yMin + (yMax - yMin) * p;
      svg.appendChild(svgEl('line', { x1: l, x2: w - r, y1: y(v), y2: y(v), class: 'chart-grid' }));
      svg.appendChild(svgText(l - 8, y(v) + 3, (v - 2446).toFixed(3), 'chart-tick', { 'text-anchor': 'end' }));
    });
    svg.appendChild(svgEl('line', { x1: l, x2: l, y1: t, y2: h - b, class: 'chart-axis', filter: 'url(#rough-detail)' }));
    svg.appendChild(svgEl('line', { x1: l, x2: w - r, y1: h - b, y2: h - b, class: 'chart-axis', filter: 'url(#rough-detail)' }));
    svg.appendChild(svgText(2, 12, 'mGal · 2446.xxx', 'chart-axis-title'));

    const pts = st.values.map((v, i) => [x(i), y(v)]);
    const lineD = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
    const areaD = `${lineD}L${pts[pts.length - 1][0].toFixed(1)} ${h - b}L${pts[0][0].toFixed(1)} ${h - b}Z`;
    svg.appendChild(svgEl('path', { d: areaD, class: 'chart-area' }));
    svg.appendChild(svgEl('path', { d: lineD, class: 'chart-line', filter: 'url(#rough-detail)' }));

    const meanY = y(st.mean);
    svg.appendChild(svgEl('line', { x1: l, x2: w - r, y1: meanY, y2: meanY, class: 'chart-mean' }));
    svg.appendChild(svgText(w - r - 2, meanY - 6, `平均 ${fmt(st.mean)}`, 'chart-mean-label', { 'text-anchor': 'end' }));

    pts.forEach((p, i) => {
      const g = svgEl('g', { class: 'chart-point' });
      const title = svgEl('title');
      title.textContent = `第 ${i + 1} 次 · ${st.times[i]} · ${fmt(st.values[i])} mGal`;
      g.appendChild(title);
      g.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: 8, class: 'chart-hit' }));
      g.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: 4.4, class: 'chart-dot' }));
      svg.appendChild(g);
      svg.appendChild(svgText(p[0], h - b + 16, String(i + 1), 'chart-tick', { 'text-anchor': 'middle' }));
    });

    svg.appendChild(svgText(l, h - 6, '讀值次序（間隔 30 秒）', 'chart-axis-title'));

    detailChartHost.replaceChildren(svg);
  }

  function renderOverview() {
    if (!overviewHost) return;
    const w = Math.max(280, overviewHost.clientWidth || 460);
    const h = clamp(w * 0.46 + 54, 250, 360);
    const l = w < 420 ? 42 : 52, r = w < 420 ? 12 : 18, t = 34, b = 36;
    const plotW = w - l - r;
    const plotH = h - t - b;

    const yMin = 2446.275, yMax = 2446.505;
    const n = STATIONS.length;
    const x = i => l + (plotW * i) / (n - 1);
    const y = v => t + ((yMax - v) / (yMax - yMin)) * plotH;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img',
      'aria-label': '各測站平均重力值折線圖，從 0 號站出發，沿線下降，最後回到 0′ 號站'
    });
    svg.innerHTML = roughDefs('rough-overview');

    const ticks = [];
    for (let v = 2446.28; v <= 2446.481; v += 0.04) ticks.push(v);
    ticks.forEach(v => {
      svg.appendChild(svgEl('line', { x1: l, x2: w - r, y1: y(v), y2: y(v), class: 'chart-grid' }));
      svg.appendChild(svgText(l - 7, y(v) + 3, (v - 2446).toFixed(2), 'chart-tick', { 'text-anchor': 'end' }));
    });
    svg.appendChild(svgEl('line', { x1: l, x2: l, y1: t, y2: h - b, class: 'chart-axis', filter: 'url(#rough-overview)' }));
    svg.appendChild(svgEl('line', { x1: l, x2: w - r, y1: h - b, y2: h - b, class: 'chart-axis', filter: 'url(#rough-overview)' }));
    svg.appendChild(svgText(2, 13, 'mGal · 2446.xx', 'chart-axis-title'));

    const solid = STATIONS.slice(0, 14).map((st, i) => [x(i), y(st.mean)]);
    const solidD = solid.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
    const areaD = `${solidD}L${solid[solid.length - 1][0].toFixed(1)} ${h - b}L${solid[0][0].toFixed(1)} ${h - b}Z`;
    svg.appendChild(svgEl('path', { d: areaD, class: 'chart-area' }));
    svg.appendChild(svgEl('path', { d: solidD, class: 'chart-line', filter: 'url(#rough-overview)' }));

    const lastSt = STATIONS[n - 1];
    svg.appendChild(svgEl('line', {
      x1: solid[solid.length - 1][0], y1: solid[solid.length - 1][1],
      x2: x(n - 1), y2: y(lastSt.mean),
      class: 'chart-line', 'stroke-dasharray': '5 5', 'stroke-width': '1.6', filter: 'url(#rough-overview)'
    }));

    const sel = byId(currentId);
    const selIdx = STATIONS.findIndex(s => s.id === sel.id);
    svg.appendChild(svgEl('line', { x1: x(selIdx), x2: x(selIdx), y1: t, y2: h - b, class: 'chart-guide' }));

    STATIONS.forEach((st, i) => {
      const cx = x(i), cy = y(st.mean);
      const g = svgEl('g', {
        class: 'chart-point', tabindex: '0', role: 'button',
        'aria-label': `測站 ${st.label}，平均 ${fmt(st.mean)} mGal`,
        'data-station': st.id
      });
      const title = svgEl('title');
      title.textContent = `測站 ${st.label} · 平均 ${fmt(st.mean)} mGal · ${shortTime(st.times[0])}–${shortTime(st.times[4])}`;
      g.appendChild(title);
      g.appendChild(svgEl('circle', { cx, cy, r: 13, class: 'chart-hit' }));
      const dot = svgEl('circle', {
        cx, cy, r: sel.id === st.id ? 6.2 : 4.6,
        class: `chart-dot${st.repeat ? ' is-repeat' : ''}${sel.id === st.id ? ' is-selected' : ''}`
      });
      g.appendChild(dot);
      g.addEventListener('click', () => selectStation(st.id));
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectStation(st.id); }
      });
      svg.appendChild(g);
      svg.appendChild(svgText(cx, h - b + 16, st.label, 'chart-tick', { 'text-anchor': 'middle' }));
    });

    svg.appendChild(svgText(x(0) + 6, y(STATIONS[0].mean) - 13, '出發', 'chart-annot'));
    svg.appendChild(svgText(x(n - 1) - 2, y(lastSt.mean) - 14, '回到 0′', 'chart-annot', { 'text-anchor': 'end' }));

    overviewHost.replaceChildren(svg);
  }

  /* ---------- traverse diagram ---------- */

  function buildTraverse() {
    const host = document.getElementById('traverse');
    if (!host) return;
    const W = 900, H = 236;
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '測線示意圖' });
    svg.innerHTML = roughDefs('rough-traverse');

    const map = STATIONS.filter(s => !s.repeat);
    const n = map.length;
    const pts = map.map((st, i) => {
      const cx = 68 + (764 * i) / (n - 1);
      const cy = 148 - 34 * (i / (n - 1)) + 7 * Math.sin(i * 1.1);
      return { st, cx, cy };
    });

    let d = `M${pts[0].cx} ${pts[0].cy}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const mx = (a.cx + b.cx) / 2;
      d += ` C${mx} ${a.cy - 10} ${mx} ${b.cy + 8} ${b.cx} ${b.cy}`;
    }
    svg.appendChild(svgEl('path', { d, class: 'tr-line', filter: 'url(#rough-traverse)' }));

    const last = pts[pts.length - 1];
    const baseX = pts[0].cx;
    const returnD = `M${last.cx} ${last.cy - 12} C 700 40, 420 34, 250 58 S 110 82, ${baseX} 84`;
    svg.appendChild(svgEl('path', {
      d: returnD, class: 'tr-return', 'marker-end': 'url(#arrow-end)'
    }));

    const defs = svg.querySelector('defs');
    defs.insertAdjacentHTML('beforeend', `
      <marker id="arrow-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 1 L9 5 L0 9" fill="none" stroke="#9a6748" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>`);

    svg.appendChild(svgText(470, 34, '測完 26 號，回到 0 號（閉合）', 'tr-return-label'));

    pts.forEach(({ st, cx, cy }) => {
      const g = svgEl('g', {
        class: 'tr-point', tabindex: '0', role: 'button',
        'data-station': st.id, 'aria-label': `測站 ${st.label}`
      });
      g.appendChild(svgEl('circle', { cx, cy, r: 17, class: 'chart-hit' }));
      g.appendChild(svgEl('circle', { cx, cy, r: 7, class: 'core' }));
      g.appendChild(svgText(cx, cy + 26, st.label, '', {}));
      g.addEventListener('click', () => selectStation(st.id, { scroll: true }));
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectStation(st.id, { scroll: true }); }
      });
      svg.appendChild(g);
    });

    const base = pts[0];
    const g = svgEl('g', {
      class: 'tr-point', tabindex: '0', role: 'button',
      'data-station': '0p', 'aria-label': '回到 0 號站，重複觀測'
    });
    g.appendChild(svgEl('circle', { cx: base.cx, cy: 84, r: 17, class: 'chart-hit' }));
    g.appendChild(svgEl('circle', { cx: base.cx, cy: 84, r: 6, class: 'core', 'stroke-dasharray': '2 2' }));
    g.appendChild(svgText(base.cx, 66, '0′', '', {}));
    g.addEventListener('click', () => selectStation('0p', { scroll: true }));
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectStation('0p', { scroll: true }); }
    });
    svg.appendChild(g);

    host.replaceChildren(svg);
  }

  /* ---------- csv ---------- */

  const csvBtn = document.getElementById('csv-btn');
  if (csvBtn) {
    csvBtn.addEventListener('click', () => {
      const header = ['測站', '讀值1', '讀值2', '讀值3', '讀值4', '讀值5', '平均', '全距',
        '時間1', '時間2', '時間3', '時間4', '時間5'];
      const lines = [header.join(',')];
      STATIONS.forEach(st => {
        lines.push([
          st.label,
          ...st.values.map(v => fmt(v)),
          fmt(st.mean), fmt(st.range),
          ...st.times
        ].join(','));
      });
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gravity-readings-2026-12-02.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      const original = csvBtn.innerHTML;
      csvBtn.innerHTML = '已下載 ✓';
      setTimeout(() => { csvBtn.innerHTML = original; }, 2200);
    });
  }

  /* ---------- lightbox ---------- */

  const LIGHTBOX = [
    {
      key: 'sheet-1', src: 'assets/img/data-sheet-1.jpg',
      title: '原始紀錄 · 第 1 頁',
      alt: '第一頁手寫重力紀錄，0 到 18 號測站',
      cap: '第 1 頁：0–18 號站（01:53–02:52）。每一列是同一測站的五筆重力值與對應時間；最右欄是記錄者姓名。'
    },
    {
      key: 'sheet-2', src: 'assets/img/data-sheet-2.jpg',
      title: '原始紀錄 · 第 2 頁',
      alt: '第二頁手寫重力紀錄，20 到 26 號測站以及回到 0 號站',
      cap: '第 2 頁：20–26 號站與回到 0 號的重複觀測（02:57–03:27）。最後一列 0 號是閉合觀測。'
    },
    {
      key: 'field', src: 'assets/img/field-setup.jpg',
      title: '現場照片 · 架設',
      alt: 'CG-6 架設在礫石步道上，操作人員站在旁邊',
      cap: '架設完成的 CG-6：三個腳座撐住機身，面板朝上方便讀值。'
    }
  ];

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbTitle = document.getElementById('lightbox-title');
  const lbZoom = document.getElementById('lb-zoom');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let lbIndex = 0;
  let lastFocus = null;

  const pageRegions = [...document.querySelectorAll('body > *')].filter(el => el !== lb && el.tagName !== 'SCRIPT');

  function setLightbox(i) {
    lbIndex = (i + LIGHTBOX.length) % LIGHTBOX.length;
    const item = LIGHTBOX[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbTitle.textContent = item.title;
    lbCap.textContent = `${item.cap}　（${lbIndex + 1} / ${LIGHTBOX.length}）`;
    lbImg.classList.remove('is-zoomed');
    lbZoom.textContent = '放大';
    lbZoom.setAttribute('aria-pressed', 'false');
    lb.scrollTop = 0;
    document.getElementById('lb-stage').scrollTo({ top: 0, left: 0 });
  }

  function openLightbox(key) {
    const i = LIGHTBOX.findIndex(item => item.key === key);
    if (i < 0) return;
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    pageRegions.forEach(el => { el.inert = true; });
    setLightbox(i);
    lbClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = '';
    pageRegions.forEach(el => { el.inert = false; });
    lbImg.removeAttribute('src');
    const back = lastFocus;
    if (back && typeof back.focus === 'function') {
      requestAnimationFrame(() => back.focus({ preventScroll: true }));
    }
  }

  document.querySelectorAll('[data-lightbox]').forEach(btn => {
    btn.addEventListener('click', () => openLightbox(btn.dataset.lightbox));
  });
  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => setLightbox(lbIndex - 1));
  lbNext.addEventListener('click', () => setLightbox(lbIndex + 1));
  lb.addEventListener('click', e => {
    if (e.target === lb) closeLightbox();
  });
  lbZoom.addEventListener('click', () => {
    const on = lbImg.classList.toggle('is-zoomed');
    lbZoom.textContent = on ? '縮小' : '放大';
    lbZoom.setAttribute('aria-pressed', String(on));
    if (on) {
      const stage = document.getElementById('lb-stage');
      requestAnimationFrame(() => {
        stage.scrollTo({
          left: (stage.scrollWidth - stage.clientWidth) / 2,
          top: (stage.scrollHeight - stage.clientHeight) / 2,
          behavior: reducedMotion ? 'auto' : 'smooth'
        });
      });
    }
  });
  lbImg.addEventListener('click', () => {
    if (lbImg.classList.contains('is-zoomed')) {
      lbImg.classList.remove('is-zoomed');
      lbZoom.textContent = '放大';
      lbZoom.setAttribute('aria-pressed', 'false');
    }
  });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') setLightbox(lbIndex - 1);
    else if (e.key === 'ArrowRight') setLightbox(lbIndex + 1);
  });

  /* ---------- responsive charts ---------- */

  let chartResize = 0;
  function onResize() {
    cancelAnimationFrame(chartResize);
    chartResize = requestAnimationFrame(() => {
      const st = byId(currentId);
      renderDetailChart(st);
      renderOverview();
    });
  }
  if ('ResizeObserver' in window && detailChartHost) {
    let lastW = 0;
    const ro = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      if (Math.abs(w - lastW) > 4) { lastW = w; onResize(); }
    });
    ro.observe(detailChartHost);
  } else {
    window.addEventListener('resize', onResize);
  }

  /* ---------- boot ---------- */

  buildContours();
  buildTraverse();
  selectStation('0');
  updateScrollUI();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateScrollUI);
  window.addEventListener('load', () => {
    onResize();
    updateScrollUI();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { onResize(); updateScrollUI(); });
    }
  });
})();
