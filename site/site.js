/* Vectr site: every animation here is a small drawing tool at work. No dependencies, no build step. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (name, attrs, parent) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const watch = (el, cb, threshold = 0.25) => {
    new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { threshold }).observe(el);
  };
  // Run `step` every `ms` while `el` is on screen and the visitor has not taken over.
  const autoplay = (el, ms, step, touched) => {
    if (reduce) return;
    let timer = 0;
    watch(el, (on) => {
      clearInterval(timer);
      if (on) timer = setInterval(() => { if (!touched()) step(); }, ms);
    });
  };

  /* ---- scroll reveal and counters ---- */
  $$('.section-head, .split > div, .pillars .card, .grid .card, .downloads .card, .limits li, .facts li, .cmp-list, .shots, .keys').forEach((e, i) => {
    e.classList.add('rv');
    e.style.setProperty('--d', `${(i % 4) * 0.08}s`);
  });
  const revealer = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    revealer.unobserve(e.target);
    const n = $('[data-count]', e.target) || (e.target.matches('[data-count]') ? e.target : null);
    if (n && !reduce) {
      const to = +n.dataset.count, pre = n.dataset.prefix || '', t0 = performance.now();
      const tick = (t) => {
        const k = clamp((t - t0) / 1100);
        n.textContent = pre + Math.round(to * ease(k));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }), { threshold: 0.15 });
  $$('.rv').forEach((e) => revealer.observe(e));

  /* ---- the page rail: a pen path drawn by scrolling ---- */
  const rail = $('.rail'), railInk = $('.rail-ink'), railDot = $('.rail-dot');
  const railLen = railInk.getTotalLength();
  const drawRail = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max) : 0;
    railInk.style.strokeDashoffset = 1 - p;
    const pt = railInk.getPointAtLength(p * railLen);
    const box = rail.getBoundingClientRect();
    railDot.style.transform = `translate(${(pt.x / 24) * box.width}px, ${(pt.y / 1000) * box.height}px)`;
  };

  /* ---- the pinned drawing scene ---- */
  const stage = $('#draw');
  const A = [[110, 255, 10, -55], [200, 105, 55, 0], [320, 150, 30, 50], [320, 290, -25, 40], [190, 345, -55, -5]];
  const segsG = $('#blob-segs'), handlesG = $('#blob-handles'), anchorsG = $('#blob-anchors');
  const segEls = [], lens = [], cum = [0], anchorEls = [], handleEls = [];
  let fillD = '';
  A.forEach((a, i) => {
    const b = A[(i + 1) % A.length];
    const c1 = [a[0] + a[2], a[1] + a[3]], c2 = [b[0] - b[2], b[1] - b[3]];
    const d = `M${a[0]} ${a[1]}C${c1} ${c2} ${b[0]} ${b[1]}`;
    fillD += (i ? '' : `M${a[0]} ${a[1]}`) + `C${c1} ${c2} ${b[0]} ${b[1]}`;
    const s = mk('path', { d }, segsG);
    const L = s.getTotalLength();
    s.style.strokeDasharray = L;
    s.style.strokeDashoffset = L;
    segEls.push(s); lens.push(L); cum.push(cum[i] + L);
    const g = mk('g', { opacity: 0 }, handlesG);
    mk('line', { x1: a[0] - a[2], y1: a[1] - a[3], x2: a[0] + a[2], y2: a[1] + a[3] }, g);
    [-1, 1].forEach((k) => mk('circle', { cx: a[0] + k * a[2], cy: a[1] + k * a[3], r: 4.5, fill: '#F3EEE8' }, g));
    handleEls.push(g);
    anchorEls.push(mk('rect', { x: a[0] - 6, y: a[1] - 6, width: 12, height: 12, fill: '#F3EEE8', stroke: '#A94A4A', 'stroke-width': 2, opacity: 0 }, anchorsG));
  });
  fillD += 'Z';
  const total = cum[cum.length - 1];
  const blobFill = $('#blob-fill');
  blobFill.setAttribute('d', fillD);
  const bb = blobFill.getBBox();
  const ell = $('#ell'), ellBox = $('#ell-box'), ellRect = $('#ell-rect'), ellH = $('#ell-h'), ellTag = $('#ell-tag'), ellTagT = $('#ell-tag-t');
  const grips = Array.from({ length: 8 }, () => mk('rect', { width: 8, height: 8 }, ellH));
  const ty = $('#ty'), caret = $('#caret'), nib = $('#nib'), cross = $('#cross');
  caret.style.display = 'none';
  const WORD = 'Vectr';
  const reactLines = [
    'function Path1() {', '  return <svg>', '    <path d="M110 255C…Z"', '     className="fill-[#A94A4A]"/>', '  </svg>', '}',
    'function Ellipse2() {', '  return <div className="absolute', '   size-[170px] rounded-full', '   bg-[#1B1B1F]" />', '}',
    'function Text3() {', '  return <p className="absolute', '   text-[54px]">Vectr</p>', '}',
  ];
  const reactEl = $('#react');
  const lineEls = reactLines.map((t) => { const s = document.createElement('span'); s.className = 'ln'; s.textContent = t; reactEl.appendChild(s); return s; });
  const win = $('.win'), layerEls = $$('#layers li[data-l]'), toolEls = $$('#palette button'), stepEls = $$('.steps li');
  const tabP = $('#tab-p'), tabR = $('#tab-r'), statusEl = $('#status');
  const props = { x: $('#px'), y: $('#py'), w: $('#pw'), h: $('#ph') };
  const STATUS = ['Pen · click and drag to set smooth anchors', 'Ellipse · drag to size, hold Shift for a circle', 'Type · click the artboard and start typing', 'Export React · one component per layer'];
  const TOOL = ['pen', 'ellipse', 'type', 'select'];
  const setProps = (x, y, w, h) => { props.x.textContent = Math.round(x); props.y.textContent = Math.round(y); props.w.textContent = Math.round(w); props.h.textContent = Math.round(h); };

  const render = (p) => {
    const phase = p < 0.46 ? 0 : p < 0.69 ? 1 : p < 0.88 ? 2 : 3;

    // Pen: the stroke draws segment by segment, anchors and handles appear as the pen reaches them.
    const len = ease(seg(p, 0.03, 0.36)) * total;
    segEls.forEach((s, i) => { s.style.strokeDashoffset = lens[i] - clamp(len - cum[i], 0, lens[i]); });
    let last = -1;
    anchorEls.forEach((a, i) => {
      const on = p > 0.03 && len >= cum[i] - 0.5;
      if (on) last = i;
      a.setAttribute('opacity', on ? 1 - seg(p, 0.46, 0.5) : 0);
    });
    handleEls.forEach((h, i) => h.setAttribute('opacity', i === last && p < 0.37 ? 1 : 0));
    blobFill.setAttribute('opacity', ease(seg(p, 0.36, 0.44)));
    const penOn = p > 0.03 && p < 0.38;
    nib.setAttribute('opacity', penOn ? 1 : 0);
    if (penOn) {
      let i = cum.findIndex((c, k) => k > 0 && len <= c) - 1;
      if (i < 0) i = A.length - 1;
      const pt = segEls[i].getPointAtLength(clamp(len - cum[i], 0, lens[i]));
      nib.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    }

    // Ellipse: a drag from the top-left corner, with the live size tag.
    const u = ease(seg(p, 0.5, 0.66)), w = 170 * u, x0 = 385, y0 = 85;
    ell.setAttribute('opacity', u > 0 ? 1 : 0);
    ell.setAttribute('cx', x0 + w / 2); ell.setAttribute('cy', y0 + w / 2); ell.setAttribute('rx', w / 2); ell.setAttribute('ry', w / 2);
    ellBox.setAttribute('opacity', u > 0 ? 1 - seg(p, 0.66, 0.7) : 0);
    ellRect.setAttribute('x', x0); ellRect.setAttribute('y', y0); ellRect.setAttribute('width', w); ellRect.setAttribute('height', w);
    [[0, 0], [.5, 0], [1, 0], [0, .5], [1, .5], [0, 1], [.5, 1], [1, 1]].forEach(([fx, fy], i) => {
      grips[i].setAttribute('x', x0 + fx * w - 4); grips[i].setAttribute('y', y0 + fy * w - 4);
    });
    ellTag.setAttribute('opacity', u > 0 && u < 1 ? 1 : 0);
    ellTag.setAttribute('transform', `translate(${x0 + w + 12} ${y0 + w + 10})`);
    ellTagT.textContent = `${Math.round(w)} × ${Math.round(w)}`;
    cross.setAttribute('opacity', u > 0 && p < 0.69 ? 1 : 0);
    cross.setAttribute('transform', `translate(${x0 + w} ${y0 + w})`);

    // Type: the word types itself, caret following.
    const n = p >= 0.86 ? WORD.length : Math.floor(seg(p, 0.7, 0.86) * WORD.length);
    ty.textContent = WORD.slice(0, n);
    const tw = n ? ty.getComputedTextLength() : 0;
    caret.style.display = p >= 0.7 && p < 0.88 ? '' : 'none';
    caret.setAttribute('x', 352 + tw + 3);

    // Panels follow the tool in use.
    const showP = phase < 3;
    win.classList.toggle('show-react', !showP);
    tabP.classList.toggle('on', showP); tabR.classList.toggle('on', !showP);
    const k = ease(seg(p, 0.03, 0.36));
    if (phase === 0) setProps(bb.x - 30, bb.y - 24, bb.width * k, bb.height * k);
    else if (phase === 1) setProps(x0 - 30, y0 - 24, w, w);
    else setProps(352 - 30, 330 - 24, tw || 0, n ? 54 : 0);
    layerEls.forEach((li) => {
      const l = +li.dataset.l, show = p >= [0.4, 0.62, 0.74][l];
      li.classList.toggle('in', show);
      li.classList.toggle('sel', show && l === Math.min(2, phase));
    });
    toolEls.forEach((b) => b.classList.toggle('on', b.dataset.tool === TOOL[phase]));
    stepEls.forEach((s, i) => { s.classList.toggle('on', i === phase); s.classList.toggle('done', i < phase); });
    statusEl.textContent = STATUS[phase];
    const shown = seg(p, 0.88, 0.98) * lineEls.length;
    lineEls.forEach((l, i) => l.classList.toggle('in', shown > i));
  };

  let lastP = -1;
  const frame = () => {
    const r = stage.getBoundingClientRect();
    const span = r.height - innerHeight;
    const p = reduce || span <= 0 ? 1 : clamp(-r.top / span);
    if (Math.abs(p - lastP) > 0.0005) { lastP = p; render(p); }
    drawRail();
  };
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  /* ---- Bézier playground ---- */
  const bez = $('#bez');
  const START = [[70, 270], [170, 50], [390, 50], [490, 270]];
  let pts = START.map((p) => p.slice()), touched = false;
  const bp = [0, 1, 2, 3].map((i) => $('#bp' + i));
  const bpath = $('#bpath'), bl1 = $('#bl1'), bl2 = $('#bl2'), bout = $('#bez-out');
  const drawBez = () => {
    const r = pts.map((p) => p.map(Math.round));
    bpath.setAttribute('d', `M${r[0]} C${r[1]} ${r[2]} ${r[3]}`);
    bl1.setAttribute('x1', pts[0][0]); bl1.setAttribute('y1', pts[0][1]); bl1.setAttribute('x2', pts[1][0]); bl1.setAttribute('y2', pts[1][1]);
    bl2.setAttribute('x1', pts[3][0]); bl2.setAttribute('y1', pts[3][1]); bl2.setAttribute('x2', pts[2][0]); bl2.setAttribute('y2', pts[2][1]);
    bp.forEach((e, i) => {
      if (e.tagName === 'rect') { e.setAttribute('x', pts[i][0] - 8); e.setAttribute('y', pts[i][1] - 8); }
      else { e.setAttribute('cx', pts[i][0]); e.setAttribute('cy', pts[i][1]); }
      e.setAttribute('aria-valuetext', `x ${Math.round(pts[i][0])}, y ${Math.round(pts[i][1])}`);
    });
    bout.textContent = `<path d="M${r[0].join(' ')} C${r[1].join(' ')}, ${r[2].join(' ')}, ${r[3].join(' ')}" />`;
  };
  const toSvg = (e) => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(bez.getScreenCTM().inverse());
    return [clamp(q.x, 12, 548), clamp(q.y, 12, 328)];
  };
  bp.forEach((el, i) => {
    el.addEventListener('pointerdown', (e) => { touched = true; el.setPointerCapture(e.pointerId); el.classList.add('drag'); e.preventDefault(); });
    el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) { pts[i] = toSvg(e); drawBez(); } });
    const up = () => el.classList.remove('drag');
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault(); touched = true;
      const s = e.shiftKey ? 16 : 4;
      pts[i] = [clamp(pts[i][0] + d[0] * s, 12, 548), clamp(pts[i][1] + d[1] * s, 12, 328)];
      drawBez();
    });
  });
  $('#bez-reset').addEventListener('click', () => { pts = START.map((p) => p.slice()); touched = true; drawBez(); });
  drawBez();
  // Until the visitor takes hold, the handles breathe so the curve reads as live.
  if (!reduce) {
    let on = false;
    watch(bez, (v) => { on = v; });
    const breathe = (t) => {
      if (on && !touched) {
        pts[1] = [START[1][0] + Math.sin(t / 900) * 34, START[1][1] + Math.cos(t / 700) * 26];
        pts[2] = [START[2][0] - Math.sin(t / 800) * 34, START[2][1] + Math.sin(t / 650) * 26];
        drawBez();
      }
      requestAnimationFrame(breathe);
    };
    requestAnimationFrame(breathe);
  }

  /* ---- Pathfinder ---- */
  const pfBtns = $$('#pf-buttons button'), pfRes = $$('.pf-res');
  const MODES = pfBtns.map((b) => b.dataset.mode);
  let pfTouched = false, pfi = 0;
  const setPf = (m) => {
    pfBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    pfRes.forEach((g) => g.classList.toggle('on', g.dataset.mode === m));
  };
  pfBtns.forEach((b) => b.addEventListener('click', () => { pfTouched = true; setPf(b.dataset.mode); }));
  setPf('unite');
  autoplay($('#pf'), 2400, () => { pfi = (pfi + 1) % MODES.length; setPf(MODES[pfi]); }, () => pfTouched);

  /* ---- shortcut keys ---- */
  const keyBtns = $$('#keys button'), readout = $('.key-readout'), keyUse = $('#key-use'), keyName = $('#key-name');
  const pressKey = (b) => {
    keyBtns.forEach((x) => x.classList.toggle('on', x === b));
    keyUse.setAttribute('href', '#' + b.dataset.i);
    keyName.textContent = b.dataset.name;
    readout.classList.remove('flip'); void readout.offsetWidth; readout.classList.add('flip');
  };
  keyBtns.forEach((b) => b.addEventListener('click', () => pressKey(b)));
  let keysVisible = false;
  watch($('#keys'), (v) => { keysVisible = v; }, 0.1);
  addEventListener('keydown', (e) => {
    if (!keysVisible || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = keyBtns.find((x) => x.dataset.k === e.key.toLowerCase());
    if (b) pressKey(b);
  });

  /* ---- layers to components ---- */
  const cTabs = $$('#cmp-layers button'), cPrev = $('#cmp-prev'), cCode = $('#cmp-code');
  let cTouched = false, ci = 0;
  const setC = (c) => {
    ci = c;
    cTabs.forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.c === c)));
    $$('[data-c]', cPrev).forEach((e) => e.classList.toggle('hot', +e.dataset.c === c));
    $$('.blk', cCode).forEach((e) => e.classList.toggle('hot', +e.dataset.c === c));
    cPrev.classList.add('dim'); cCode.classList.add('dim');
  };
  cTabs.forEach((b) => {
    b.addEventListener('click', () => { cTouched = true; setC(+b.dataset.c); });
    b.addEventListener('mouseenter', () => { cTouched = true; setC(+b.dataset.c); });
  });
  setC(0);
  autoplay($('#cmp-layers'), 2400, () => setC((ci + 1) % cTabs.length), () => cTouched);

  /* ---- hover physics: tilted screenshots, magnetic buttons, the anchor-square cursor ---- */
  if (fine && !reduce) {
    $$('.tilt').forEach((f) => {
      f.addEventListener('pointermove', (e) => {
        const r = f.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        f.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateZ(0)`;
      });
      f.addEventListener('pointerleave', () => { f.style.transform = ''; });
    });
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    const f = $('.follower');
    let tx = 0, tyy = 0, x = 0, y = 0;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; tyy = e.clientY;
      f.classList.add('on');
      f.classList.toggle('big', !!e.target.closest('a, button, .pt'));
    });
    document.addEventListener('pointerleave', () => f.classList.remove('on'));
    const follow = () => { x += (tx - x) * 0.22; y += (tyy - y) * 0.22; f.style.transform = `translate(${x}px, ${y}px)`; requestAnimationFrame(follow); };
    follow();
  }
})();
