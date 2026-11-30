'use strict';
/* StageFlow — view rankings. Two areas of the stage count as "seen":
     ⊥  Judges' view: a band across the front of the stage plus a stem up the middle (upside-down T)
     ▼  Audience view: a triangle pointing at the audience: its point is in front of the stage (1 marker
        out by default) and it widens to the back
   Every dancer is scored moment by moment over the whole segment (moves included) and the scores are
   averaged: inside an area a dancer starts at full marks, which drop the farther they are from the
   front-centre point of the stage and drop a lot more while someone stands between them and the viewer
   (the judges look straight on from the front; the audience looks from the triangle's point). Outside the
   area, or off stage, counts as not seen. Dancers are then ranked against each other. */
(function () {
  const api = window.__stageflow;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEFAULT = { t: { barDepth: 0.25, barWidth: 0.75, stemWidth: 0.25 }, tri: { baseWidth: 1, apexOut: 1 },   // apexOut: markers in front of the front edge
    w: { dist: 0.5, behind: 0.6 } };   // dist: score lost at the farthest point from front centre; behind: lost when fully hidden behind someone
  const STEP = 0.1;   // seconds between samples
  const UI = { open: false, tab: localStorage.getItem('sf.rankTab') || 't', show: localStorage.getItem('sf.rankShow') !== '0', shape: false, sel: null };

  function shapes() {
    const v = (api.project.settings && api.project.settings.views) || {};
    return { t: { ...DEFAULT.t, ...(v.t || {}) }, tri: { ...DEFAULT.tri, ...(v.tri || {}) }, w: { ...DEFAULT.w, ...(v.w || {}) } };
  }
  /** Areas in stage units (x: −W/2 … W/2 left→right as the audience sees it, y: +D/2 = front edge). */
  function areas() {
    const S = api.project.stage, W = S.width, D = S.depth, sh = shapes();
    const front = D / 2, back = -D / 2;
    const bar = { x0: -W * sh.t.barWidth / 2, x1: W * sh.t.barWidth / 2, y0: front - D * sh.t.barDepth, y1: front };
    const stem = { x0: -W * sh.t.stemWidth / 2, x1: W * sh.t.stemWidth / 2, y0: back, y1: front };
    const marker = D / (S.rows || 1);
    const apexY = front + marker * sh.tri.apexOut, half = W * sh.tri.baseWidth / 2;   // point off the front of the stage, base along the back
    return {
      t: { bar, stem, inside: (p) => (p.x >= bar.x0 && p.x <= bar.x1 && p.y >= bar.y0 && p.y <= bar.y1) || (p.x >= stem.x0 && p.x <= stem.x1 && p.y >= stem.y0 && p.y <= stem.y1) },
      front: { x: 0, y: front }, maxDist: Math.hypot(W / 2, D), apex: { x: 0, y: apexY },
      tri: { pts: [{ x: -half, y: back }, { x: half, y: back }, { x: 0, y: apexY }],
        inside: (p) => { if (p.y < back || p.y > apexY) return false; const k = apexY - back > 1e-9 ? (apexY - p.y) / (apexY - back) : 1; return Math.abs(p.x) <= half * k + 1e-9; } }
    };
  }

  /** Seconds each dancer spends in each area, and per-formation shares for details. */
  /** How much of dancer i is hidden by others (0 = clear, 1 = fully behind someone), and the main blocker.
      view 't': judges look straight on from the front; view 'tri': audience looks from point `eye`. */
  function hiddenBy(i, all, view, eye, body) {
    const p = all[i].p;
    let clear = 1, worst = 0, who = null;
    for (let j = 0; j < all.length; j++) {
      if (j === i) continue;
      const q = all[j].p;
      let off, closer;
      if (view === 't') { off = Math.abs(q.x - p.x); closer = q.y > p.y + body * 0.25; }
      else {
        const vx = p.x - eye.x, vy = p.y - eye.y, L = Math.hypot(vx, vy) || 1;
        const along = ((q.x - eye.x) * vx + (q.y - eye.y) * vy) / L;         // distance of q along the sight line
        off = Math.abs((q.x - eye.x) * vy - (q.y - eye.y) * vx) / L;          // how far q is from the sight line
        closer = along > 0 && along < L - body * 0.25;
      }
      if (!closer || off >= body) continue;
      const cover = 1 - off / body;          // 1 = dead centre in front, 0 = just clear
      clear *= 1 - cover;
      if (cover > worst) { worst = cover; who = all[j].id; }
    }
    return { amount: 1 - clear, who };
  }

  /** Visibility per dancer over the segment, per view, plus per-formation shares and who blocks them. */
  function score() {
    const fs = api.formations();
    const S = api.project.stage;
    const A = areas(), sh = shapes(), dur = Math.max(0.1, fs.length ? fs[fs.length - 1].end : api.timelineDuration());   // from the start to the end of the last formation
    const body = S.unit === 'm' ? 0.6 : 2;   // a dancer's width for hiding someone behind them
    const ids = api.project.dancers.map((d) => d.id);
    const blank = () => ({ t: 0, tri: 0 });
    const res = new Map(ids.map((id) => [id, { t: 0, tri: 0, both: 0, inT: 0, inTri: 0, behindT: 0, behindTri: 0, blockers: {}, perF: fs.map(() => ({ ...blank(), n: 0 })) }]));
    let fi = 0;
    for (let time = 0; time < dur; time += STEP) {
      const dt = Math.min(STEP, dur - time), at = time + dt / 2;
      while (fi < fs.length - 1 && at >= fs[fi].end) fi++;   // formation whose block this moment belongs to (its move-in or hold)
      const blk = fi;
      const on = [];
      for (const id of ids) {
        res.get(id).perF[blk].n += dt;
        if (!(api.isOffStage && api.isOffStage(id, at))) on.push({ id, p: api.dancerPos(id, at) });
      }
      on.forEach((x, i) => {
        const r = res.get(x.id);
        const near = 1 - sh.w.dist * Math.min(1, Math.hypot(x.p.x - A.front.x, x.p.y - A.front.y) / A.maxDist);   // 1 at front centre
        const v = {};
        for (const [key, inside, eye] of [['t', A.t.inside(x.p), null], ['tri', A.tri.inside(x.p), A.apex]]) {
          if (!inside) { v[key] = 0; continue; }
          const h = hiddenBy(i, on, key, eye, body);
          v[key] = near * (1 - sh.w.behind * h.amount);
          r[key === 't' ? 'inT' : 'inTri'] += dt;
          if (h.amount > 0.3) { r[key === 't' ? 'behindT' : 'behindTri'] += dt; r.blockers[h.who] = (r.blockers[h.who] || 0) + dt; }
        }
        r.t += dt * v.t; r.tri += dt * v.tri; r.both += dt * (v.t + v.tri) / 2;
        r.perF[blk].t += dt * v.t; r.perF[blk].tri += dt * v.tri;
      });
    }
    return { dur, res, fs };
  }

  function rows(sc, key) {
    const list = api.project.dancers.map((d) => ({ d, sec: sc.res.get(d.id)[key], r: sc.res.get(d.id) }));
    list.sort((a, b) => b.sec - a.sec || a.d.name.localeCompare(b.d.name));
    const avg = list.reduce((s, x) => s + x.sec, 0) / (list.length || 1), top = list.length ? list[0].sec : 0;
    let rank = 0, prev = null;
    list.forEach((x, k) => { if (prev === null || Math.abs(x.sec - prev) > 0.05) rank = k + 1; x.rank = rank; prev = x.sec; x.vsAvg = avg > 0 ? (x.sec / avg - 1) * 100 : 0; x.ofTop = top > 0 ? x.sec / top : 0; });
    return { list, avg };
  }

  // ---------------------------------------------------------------------------
  // Panel
  // ---------------------------------------------------------------------------
  const TABS = { t: ['⊥', 'Judges'], tri: ['▼', 'Audience'], both: ['⊥▼', 'Both'] };
  function render() {
    const el = $('#rankPanel');
    if (!el || !UI.open) return;
    const sc = score(), key = UI.tab, { list, avg } = rows(sc, key), dur = sc.dur;
    const pct = (s) => `${Math.round((s / dur) * 100)}%`;
    const fmtS = (s) => `${api.fmtNum(s, 1)}s`;
    const sh = shapes();
    el.innerHTML = `
      <div class="rank-head" title="Drag to move"><b>View ranking</b><span class="muted small">${esc(api.project.name || '')} · ${fmtS(dur)}</span><button class="icon-btn sm" data-a="close" title="Close">✕</button></div>
      <div class="rank-tabs">${Object.entries(TABS).map(([k, [ic, nm]]) => `<button data-tab="${k}" class="${k === key ? 'on' : ''}"><span class="ic">${ic}</span>${nm}</button>`).join('')}</div>
      <div class="rank-sub muted small">${key === 'both' ? 'Average of the judges’ ⊥ and the audience ▼ scores.' : key === 't' ? 'Inside the upside-down T (front band + centre stem), seen straight on from the judges’ table.' : 'Inside the triangle pointing at the audience, seen from its point (1 marker in front of the stage).'} 100 = in the area, at front centre, nobody in front, the whole time; the score drops the farther back or to the side you are, and more while you are behind someone. Average ${Math.round((avg / dur) * 100)}.</div>
      <div class="rank-list">${list.map((x) => {
        const cls = x.vsAvg >= 15 ? 'up' : x.vsAvg <= -15 ? 'down' : '';
        return `<button class="rank-row ${UI.sel === x.d.id ? 'sel' : ''}" data-id="${x.d.id}">
          <span class="rk">${x.rank}</span><i style="background:${esc(x.d.color)}"></i><span class="nm">${esc(x.d.name)}</span>
          <span class="bar"><span style="width:${Math.round(x.ofTop * 100)}%;background:${esc(x.d.color)}"></span></span>
          <span class="val">${Math.round((x.sec / dur) * 100)}</span><span class="cmp ${cls}">${x.vsAvg >= 0 ? '+' : ''}${Math.round(x.vsAvg)}%</span></button>
          ${UI.sel === x.d.id ? `<div class="rank-detail">${detail(x, sc, key)}</div>` : ''}`;
      }).join('') || '<div class="muted small">No dancers yet.</div>'}</div>
      <div class="rank-foot">
        <label class="switch small"><input type="checkbox" data-a="show" ${UI.show ? 'checked' : ''}><i></i><span>Show areas on stage</span></label>
        <button class="text-btn" data-a="shape">${UI.shape ? 'Hide settings' : 'Adjust shapes & scoring…'}</button>
      </div>
      ${UI.shape ? `<div class="rank-shape">
        <div class="sh-title">⊥ Judges</div>
        ${slider('t.barDepth', 'Front band depth', sh.t.barDepth, 0.05, 0.6)}${slider('t.barWidth', 'Front band width', sh.t.barWidth, 0.2, 1)}${slider('t.stemWidth', 'Centre stem width', sh.t.stemWidth, 0.05, 0.6)}
        <div class="sh-title">▼ Audience</div>
        ${slider('tri.baseWidth', 'Width at the back', sh.tri.baseWidth, 0.2, 1)}${slider('tri.apexOut', 'Point in front of the stage', sh.tri.apexOut, 0, 3, 0.25, markerTxt)}
        <div class="sh-title">Scoring</div>
        ${slider('w.dist', 'Lost at the farthest spot', sh.w.dist, 0, 0.9)}${slider('w.behind', 'Lost when hidden behind someone', sh.w.behind, 0, 0.9)}
        <button class="text-btn" data-a="reset">Reset shapes and scoring</button></div>` : ''}`;
    el.querySelector('[data-a="close"]').onclick = () => toggle(false);
    el.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { UI.tab = b.dataset.tab; localStorage.setItem('sf.rankTab', UI.tab); render(); api.renderAll(); }; });
    el.querySelectorAll('.rank-row').forEach((b) => { b.onclick = () => {
      UI.sel = UI.sel === b.dataset.id ? null : b.dataset.id;
      api.state.selected = new Set(UI.sel ? [UI.sel] : []);
      api.renderAll();
    }; });
    el.querySelector('[data-a="show"]').onchange = (e) => { UI.show = e.target.checked; localStorage.setItem('sf.rankShow', UI.show ? '1' : '0'); api.renderAll(); };
    el.querySelector('[data-a="shape"]').onclick = () => { UI.shape = !UI.shape; render(); };
    el.querySelectorAll('input[type=range]').forEach((r) => {
      r.oninput = () => { setShape(r.dataset.k, +r.value, true); };
      r.onchange = () => { setShape(r.dataset.k, +r.value, false); };
    });
    const rs = el.querySelector('[data-a="reset"]');
    if (rs) rs.onclick = () => api.mutate(() => { if (api.project.settings) delete api.project.settings.views; });
    dragHead(el);
  }
  const pctTxt = (v) => `${Math.round(v * 100)}%`;
  const markerTxt = (v) => `${api.fmtNum(v, 2)} mk`;
  function slider(k, label, v, min, max, step = 0.05, fmt = pctTxt) {
    return `<label class="sh-row"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}"><em>${fmt(v)}</em></label>`;
  }
  let shapeBefore;   // shapes before a slider drag, so one undo puts them back
  function setShape(k, v, live) {
    const [g, f] = k.split('.');
    const st = api.project.settings;
    const apply = () => { st.views = st.views || {}; st.views[g] = { ...(st.views[g] || {}), [f]: v }; };
    if (shapeBefore === undefined) shapeBefore = JSON.stringify(st.views || null);
    if (live) { apply(); api.drawStage(); const em = $(`#rankPanel input[data-k="${k}"] + em`); if (em) em.textContent = k === 'tri.apexOut' ? markerTxt(v) : pctTxt(v); return; }
    const prev = JSON.parse(shapeBefore); shapeBefore = undefined;
    if (prev) st.views = prev; else delete st.views;
    api.mutate(apply);
  }
  /** Which formations someone is in / out of the area, for the clicked row. */
  function detail(x, sc, key) {
    const parts = sc.fs.map((f, k) => {
      const pf = x.r.perF[k]; if (!pf.n) return null;
      const share = key === 'both' ? (pf.t + pf.tri) / 2 / pf.n : pf[key] / pf.n;
      return { name: f.name, share };
    }).filter(Boolean);
    const inn = parts.filter((p) => p.share >= 0.6), out = parts.filter((p) => p.share < 0.15);
    const r = x.r, dur = sc.dur;
    const inA = key === 't' ? r.inT : key === 'tri' ? r.inTri : (r.inT + r.inTri) / 2;
    const beh = key === 't' ? r.behindT : key === 'tri' ? r.behindTri : (r.behindT + r.behindTri) / 2;
    const top = Object.entries(r.blockers).sort((a, b) => b[1] - a[1])[0];
    const who = top ? (api.project.dancers.find((d) => d.id === top[0]) || {}).name : null;
    return `<div><b>In the area:</b> ${Math.round((inA / dur) * 100)}% of the time · <b>behind someone:</b> ${Math.round((beh / dur) * 100)}%${who && beh > 0 ? ` (mostly ${esc(who)})` : ''}</div>
      <div><b>Well seen in:</b> ${inn.map((p) => esc(p.name)).join(', ') || 'none'}</div><div><b>Hardly seen in:</b> ${out.map((p) => esc(p.name)).join(', ') || 'none'}</div>`;
  }
  function dragHead(el) {
    const h = el.querySelector('.rank-head');
    h.onmousedown = (e) => {
      if (e.target.closest('button')) return;
      const r = el.getBoundingClientRect(), host = el.offsetParent.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      const mv = (ev) => { el.style.left = `${Math.max(0, ev.clientX - host.left - dx)}px`; el.style.top = `${Math.max(0, ev.clientY - host.top - dy)}px`; el.style.bottom = 'auto'; };
      const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
      window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
      e.preventDefault();
    };
  }
  function toggle(open = !UI.open) {
    UI.open = open;
    $('#rankPanel').classList.toggle('hidden', !open);
    $('#btnRank').classList.toggle('on', open);
    if (open) render();
    api.renderAll();
  }

  /** Called by the stage drawing: shade the areas (under the paths) while the panel is open. */
  function drawOverlay(layer, toScreen, svgEl) {
    if (!UI.open || !UI.show) return;
    const A = areas(), poly = (pts) => pts.map((p) => { const s = toScreen(p); return `${s.x},${s.y}`; }).join(' ');
    const rect = (r) => [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y0 }, { x: r.x1, y: r.y1 }, { x: r.x0, y: r.y1 }];
    const g = svgEl('g', { class: 'view-areas' }, layer);
    if (UI.tab !== 'tri') {
      // the ⊥ as one outline: front band + stem
      svgEl('polygon', { points: poly(rect(A.t.bar)), class: 'va-t' }, g);
      svgEl('polygon', { points: poly(rect({ ...A.t.stem, y1: A.t.bar.y0 })), class: 'va-t' }, g);
    }
    if (UI.tab !== 't') svgEl('polygon', { points: poly(A.tri.pts), class: 'va-tri' }, g);
  }

  let timer = null;
  function refresh() { if (!UI.open) return; clearTimeout(timer); timer = setTimeout(render, 120); }

  $('#btnRank').addEventListener('click', () => toggle());
  window.StageRank = { toggle, refresh, drawOverlay, score, areas, get open() { return UI.open; } };
})();
