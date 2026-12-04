'use strict';
/* StageFlow — dance formation designer (renderer). */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const $ = (sel) => document.querySelector(sel);
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const native = window.stageflowNative || null;
const PALETTE = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6',
  '#8b5cf6', '#ec4899', '#84cc16', '#06b6d4', '#f43f5e', '#a855f7', '#facc15', '#10b981'];
const COLOR_NAMES = { '#ef4444': 'Red', '#f97316': 'Orange', '#eab308': 'Yellow', '#22c55e': 'Green', '#14b8a6': 'Teal', '#3b82f6': 'Blue',
  '#8b5cf6': 'Violet', '#ec4899': 'Pink', '#84cc16': 'Lime', '#06b6d4': 'Cyan', '#f43f5e': 'Rose', '#a855f7': 'Purple', '#facc15': 'Gold', '#10b981': 'Emerald' };
const MIN_HOLD = 0.1;       // seconds a formation block must last
const DEFAULT_HOLD = 2;     // seconds
const DEFAULT_TRANS = 2;    // seconds

const svgIcon = (body, extra = '') => `<svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${extra}>${body}</svg>`;
const ICONS = {
  menu: svgIcon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  newFile: svgIcon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 12v6M9 15h6"/>'),
  open: svgIcon('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  save: svgIcon('<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8M7 21v-7h10v7"/>'),
  image: svgIcon('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
  undo: svgIcon('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
  redo: svgIcon('<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>'),
  help: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>'),
  trash: svgIcon('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  plus: svgIcon('<path d="M12 5v14M5 12h14"/>'),
  play: svgIcon('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
  pause: svgIcon('<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor" stroke="none"/>'),
  toStart: svgIcon('<path d="M6 5v14M19 5 9 12l10 7z" fill="currentColor"/>'),
  straight: svgIcon('<path d="M5 19 19 5"/>'),
  curve: svgIcon('<path d="M5 19C5 10 10 5 19 5"/>'),
  flip: svgIcon('<path d="M12 3v18M8 7 4 12l4 5M16 7l4 5-4 5"/>'),
  music: svgIcon('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  users: svgIcon('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>'),
  stage: svgIcon('<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M3 10.5h18M12 4v13M7 21h10"/>'),
  playhead: svgIcon('<path d="M12 3v18"/><path d="M8 3h8l-4 5z" fill="currentColor"/>'),
  cube: svgIcon('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  home: svgIcon('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
  download: svgIcon('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 19h16"/>'),
  panelLeft: svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'),
  panelRight: svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>'),
  shapes: svgIcon('<circle cx="7.5" cy="7.5" r="3.5"/><rect x="13" y="4" width="7" height="7" rx="1"/><path d="m7.5 13 4 7h-8z"/><path d="m16.5 13 3.5 3.5-3.5 3.5-3.5-3.5z"/>'),
  skeleton: svgIcon('<circle cx="12" cy="4.5" r="2"/><path d="M12 7v7M12 14l-3.5 6.5M12 14l3.5 6.5M6 9.5l6-1.5 6 1.5M6 9.5 4.5 14M18 9.5l1.5 4.5"/>'),
  chevronLeft: svgIcon('<path d="m14 6-6 6 6 6"/>'),
  chevronRight: svgIcon('<path d="m10 6 6 6-6 6"/>'),
  x: svgIcon('<path d="M6 6l12 12M18 6 6 18"/>'),
  video: svgIcon('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  file: svgIcon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  teach: svgIcon('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/><circle cx="8" cy="10" r="1.5" fill="currentColor"/><circle cx="14" cy="8" r="1.5" fill="currentColor"/><circle cx="16" cy="12" r="1.5" fill="currentColor"/>'),
  volume: svgIcon('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  folder: svgIcon('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  copy: svgIcon('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  edit: svgIcon('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  more: svgIcon('<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>'),
  rotate: svgIcon('<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>'),
  share: svgIcon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
  tap: svgIcon('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 10.5V9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4 15a1.5 1.5 0 0 1 2.5-1.7L9 16"/><path d="M5 4l1 1M15 4l-1 1M10.5 1.5v1"/>'),
  refresh: svgIcon('<path d="M20 11a8 8 0 0 0-14.7-4.3L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.7 4.3L20 16"/><path d="M20 20v-4h-4"/>'),
  phone: svgIcon('<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>'),
  cloud: svgIcon('<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/>'),
  layers: svgIcon('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>')
};

function fmtTime(t) {
  t = Math.max(0, t);
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}
function fmtNum(n, d = 2) { return String(Math.round(n * 10 ** d) / 10 ** d); }
function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    if (/^\d+$/.test(last)) return last.slice(0, 2);
    return (parts[0][0] + last[0]).toUpperCase();
  }
  return (parts[0] || '?').slice(0, 2).toUpperCase();
}
function mimeFromName(name) {
  const ext = String(name).split('.').pop().toLowerCase();
  return { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', m4a: 'audio/mp4', m4b: 'audio/mp4', mp4: 'audio/mp4', mov: 'video/quicktime',
    aac: 'audio/aac', flac: 'audio/flac', webm: 'audio/webm' }[ext] || 'audio/mpeg';
}
function easeFn(s) { return project.settings.easing === 'linear' ? s : s * s * (3 - 2 * s); }

// ---------------------------------------------------------------------------
// Project model
// ---------------------------------------------------------------------------
function defaultProject() {
  const dancers = [];
  const positions = {};
  for (let i = 0; i < 6; i++) {
    const d = { id: uid(), name: `Dancer ${i + 1}`, color: PALETTE[i % PALETTE.length], shape: 'circle' };
    dancers.push(d);
    positions[d.id] = { x: -10 + i * 4, y: 0 };
  }
  return {
    app: 'StageFlow',
    version: 1,
    name: 'Untitled segment',
    stage: { width: 40, depth: 30, unit: 'ft', columns: 8, rows: 4, subdivisions: 2, audience: 'bottom', callout: 'markers' },
    settings: { easing: 'smooth' },
    dancers,
    formations: [{ id: uid(), name: 'Formation 1', start: 0, end: 4, positions, paths: {} }],
    choreo: [],
    beats: [],          // tapped beat times (seconds), sorted
    beatOffset: 0,      // which count the first tapped beat is (0 = "1")
    beatZero: 0,        // index of the first tapped beat (beats filled in before it are pick-ups)
    phrases: [],        // times of beats that start a new 8-count at "1" (sections that don't land on an 8)
    audio: null
  };
}

function normFormation(f, i) {
  return {
    id: String(f.id || uid()),
    name: String(f.name ?? `Formation ${i + 1}`),
    start: Number(f.start) || 0,
    end: Number(f.end) || 0,
    positions: f.positions || {},
    paths: f.paths || {},
    timing: f.timing && typeof f.timing === 'object' ? Object.fromEntries(Object.entries(f.timing)
      .filter(([, v]) => v && Number.isFinite(Number(v.ds)) && Number.isFinite(Number(v.de)) && (Number(v.ds) || Number(v.de)))
      .map(([k, v]) => [String(k), { ds: Number(v.ds), de: Number(v.de) }])) : {},
    layers: Array.isArray(f.layers) ? f.layers.filter((l) => l && l.id).map((l, k) => ({
      id: String(l.id), name: String(l.name || `Layer ${k + 1}`),
      dancerIds: Array.isArray(l.dancerIds) ? l.dancerIds.map(String) : [],
      color: typeof l.color === 'string' && /^#[0-9a-f]{6}$/i.test(l.color) ? l.color : null,
      shape: SHAPES.includes(l.shape) ? l.shape : null,
      clipId: l.clipId ? String(l.clipId) : null, mirror: !!l.mirror, hidden: !!l.hidden
    })) : [],
    ...(f.draftId ? { draftId: String(f.draftId) } : {})
  };
}
function normalizeProject(p) {
  const d = defaultProject();
  const out = {
    app: 'StageFlow',
    version: 1,
    name: String(p.name || 'Untitled segment'),
    stage: Object.assign({}, d.stage, p.stage || {}),
    settings: Object.assign({}, d.settings, p.settings || {}),
    dancers: Array.isArray(p.dancers) ? p.dancers.map((x, i) => ({
      id: String(x.id || uid()), name: String(x.name ?? `Dancer ${i + 1}`), color: x.color || PALETTE[i % PALETTE.length],
      shape: SHAPES.includes(x.shape) ? x.shape : 'circle',
      gender: ['female', 'male', 'nonbinary'].includes(x.gender) ? x.gender : '',
      skill: Number.isInteger(x.skill) ? Math.max(0, Math.min(5, x.skill)) : 0,
      skills: x.skills && typeof x.skills === 'object' ? Object.fromEntries(Object.entries(x.skills).filter(([, v]) => Number.isInteger(v)).map(([k, v]) => [k, Math.max(0, Math.min(5, v))])) : {},
      height: Number(x.height) > 0.8 && Number(x.height) < 2.5 ? Number(x.height) : null,
      ...(x.memberId ? { memberId: String(x.memberId) } : {})
    })) : [],
    formations: Array.isArray(p.formations) ? p.formations.map(normFormation) : [],
    drafts: Array.isArray(p.drafts) ? p.drafts.filter((x) => x && x.id).map((x, k) => ({
      id: String(x.id), name: String(x.name || `Draft ${k + 1}`), enabled: !!x.enabled,
      start: Number(x.start) || 0, end: Number(x.end) || 0,
      formations: Array.isArray(x.formations) ? x.formations.map(normFormation) : [],
      hidden: Array.isArray(x.hidden) ? x.hidden.map(normFormation) : [],
      perm: x.perm && typeof x.perm === 'object' ? Object.fromEntries(Object.entries(x.perm).map(([a, b]) => [String(a), String(b)])) : null,
      T: Number.isFinite(Number(x.T)) && x.T !== null ? Number(x.T) : null
    })) : [],
    styles: Array.isArray(p.styles) ? p.styles.filter((x) => x && x.id).map((x) => ({ id: String(x.id), name: String(x.name || x.id) })) : [],
    beats: Array.isArray(p.beats) ? p.beats.map(Number).filter(Number.isFinite).sort((a, b) => a - b) : [],
    beatOffset: Number.isInteger(p.beatOffset) ? ((p.beatOffset % 8) + 8) % 8 : 0,
    beatZero: Number.isInteger(p.beatZero) && p.beatZero >= 0 ? p.beatZero : 0,
    phrases: Array.isArray(p.phrases) ? [...new Set(p.phrases.map(Number).filter((x) => Number.isFinite(x) && x >= 0))].sort((a, b) => a - b) : [],
    groups: Array.isArray(p.groups) ? p.groups.filter((g) => g && Array.isArray(g.dancerIds) && Number(g.end) > Number(g.start)).map((g, k) => ({
      id: String(g.id || uid()), name: String(g.name || `Group ${k + 1}`), track: Math.max(1, Math.round(Number(g.track) || 1)),
      dancerIds: g.dancerIds.map(String), start: Number(g.start), end: Number(g.end),
      inLen: Math.max(0, Number.isFinite(Number(g.inLen)) ? Number(g.inLen) : 2), outLen: Math.max(0, Number.isFinite(Number(g.outLen)) ? Number(g.outLen) : 2),
      positions: g.positions && typeof g.positions === 'object' ? Object.fromEntries(Object.entries(g.positions).filter(([, v]) => v && Number.isFinite(+v.x) && Number.isFinite(+v.y)).map(([k2, v]) => [String(k2), { x: +v.x, y: +v.y }])) : {}
    })) : [],
    choreoLayers: Array.isArray(p.choreoLayers) ? p.choreoLayers.filter((c) => c && c.clipId && Array.isArray(c.dancerIds)).map((c) => ({
      id: String(c.id || uid()), clipId: String(c.clipId), dancerIds: c.dancerIds.map(String), start: Math.max(0, Number(c.start) || 0),
      duration: Math.max(0.1, Number(c.duration) || 1), offset: Math.max(0, Number(c.offset) || 0), mirror: !!c.mirror
    })) : [],
    choreo: Array.isArray(p.choreo) ? p.choreo.filter((c) => c && c.clipId).map((c) => ({
      id: String(c.id || uid()), clipId: String(c.clipId), dancerIds: Array.isArray(c.dancerIds) ? c.dancerIds.map(String) : [],
      start: Math.max(0, Number(c.start) || 0), duration: Math.max(0.1, Number(c.duration) || 1), offset: Math.max(0, Number(c.offset) || 0), mirror: !!c.mirror,
      mirrorFor: c.mirrorFor && typeof c.mirrorFor === 'object' ? Object.fromEntries(Object.entries(c.mirrorFor).map(([k, v]) => [String(k), !!v])) : {},
      mirrorRanges: Array.isArray(c.mirrorRanges) ? c.mirrorRanges.filter((r) => r && Array.isArray(r.ids) && Number(r.end) > Number(r.start))
        .map((r) => ({ id: String(r.id || uid()), ids: r.ids.map(String), start: Number(r.start), end: Number(r.end) })) : [],
      turns: Array.isArray(c.turns) ? c.turns.filter((r) => r && Array.isArray(r.ids) && Number.isFinite(Number(r.at)) && Number.isFinite(Number(r.deg)))
        .map((r) => ({ id: String(r.id || uid()), ids: r.ids.map(String), at: Number(r.at), deg: ((Number(r.deg) % 360) + 360) % 360, len: Number(r.len) > 0 ? Number(r.len) : null })) : [],
      subs: Array.isArray(c.subs) ? c.subs.filter((r) => r && Array.isArray(r.ids) && Number.isFinite(Number(r.at)) && Number(r.len) > 0)
        .map((r) => ({ id: String(r.id || uid()), ids: r.ids.map(String), at: Number(r.at), len: Number(r.len), clipId: r.clipId ? String(r.clipId) : null, mirror: !!r.mirror, offset: Math.max(0, Number(r.offset) || 0) })) : []
    })) : [],
    audio: null
  };
  if (!out.formations.length) out.formations = d.formations.map((f) => ({ ...f, positions: {} }));
  out.formations.sort((a, b) => a.start - b.start);
  let prevEnd = 0;
  for (const f of out.formations) {
    f.start = Math.max(f.start, prevEnd);
    f.end = Math.max(f.end, f.start + MIN_HOLD);
    prevEnd = f.end;
    for (const dn of out.dancers) if (!f.positions[dn.id]) f.positions[dn.id] = { x: 0, y: 0 };
  }
  return out;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let project = defaultProject();
const state = {
  filePath: null,
  dirty: false,
  time: 0,
  playing: false,
  playWall: 0,
  playFrom: 0,
  selected: new Set(),
  pps: 60,                  // timeline pixels per second
  snap: true,
  timeStep: 0.1,           // timeline snap step in seconds (0 = off)
  viewMode: '2d',
  ripple: false,
  showNames: true,
  showPaths: true,
  audioData: null,          // { name, mime, data(base64) }
  audio: null,              // { el, url, peaks, peaksPerSec, duration }
  volume: 1,
  drag: null,
  hover: null,
  rotateMode: false,
  colorBy: 'own',           // 2D colours: 'own' | 'skill' | 'height' | 'gender'
  timeRef: localStorage.getItem('sf.timeRef') || 'seconds',   // show formation timing in 'seconds' or 'counts'
  tapping: null,
  rotateScope: 'this',      // rotate in: 'this' formation, 'after' (this and later), 'all'
  clips: [],                // pose clips from Choreo analysis { id, name, fps, duration, frames }
  selectedChoreo: null,
  selectedEdit: null,
  selectedGroup: null,
  selectedLayer: null,
  setName: null,            // dashboard set this segment belongs to
  view: 'dashboard'
};
const undoStack = [];
const redoStack = [];

function snapshot() { return JSON.stringify(project); }
function pushUndo() {
  undoStack.push(snapshot());
  if (undoStack.length > 300) undoStack.shift();
  redoStack.length = 0;
}
function restore(snap) {
  project = JSON.parse(snap);
  const ids = new Set(project.dancers.map((d) => d.id));
  for (const id of [...state.selected]) if (!ids.has(id)) state.selected.delete(id);
  markDirty();
  renderAll();
}
function undo() { if (!undoStack.length) return; redoStack.push(snapshot()); restore(undoStack.pop()); }
function redo() { if (!redoStack.length) return; undoStack.push(snapshot()); restore(redoStack.pop()); }
function mutate(fn) { pushUndo(); fn(); markDirty(); renderAll(); }
function markDirty() { state.dirty = true; updateTitle(); }

function updateTitle() {
  const name = project.name || (state.filePath ? state.filePath.split(/[\\/]/).pop() : 'Untitled');
  const t = state.view === 'dashboard' ? 'StageFlow' : `${state.dirty ? '• ' : ''}${name} — StageFlow`;
  $('#crumbSet').textContent = state.setName || 'No set';
  $('#crumbSeg').textContent = `${name}${state.dirty ? ' •' : ''}`;
  document.title = t;
  if (native) native.setTitle(t);
}

// ---------------------------------------------------------------------------
// Timeline maths
// ---------------------------------------------------------------------------
function formations() { return project.formations; }
function sortFormations() { project.formations.sort((a, b) => a.start - b.start); }

/** Where is time t? Returns {type:'hold', i} or {type:'trans', i (from), j (to), s} */
function locate(t) {
  const fs = formations();
  if (t <= fs[0].end) return { type: 'hold', i: 0 };
  for (let i = 0; i < fs.length; i++) {
    const f = fs[i];
    if (t >= f.start && t <= f.end) return { type: 'hold', i };
    const n = fs[i + 1];
    if (n && t > f.end && t < n.start) return { type: 'trans', i, j: i + 1, s: (t - f.end) / (n.start - f.end) };
  }
  return { type: 'hold', i: fs.length - 1, after: true };
}

function pathControl(a, b, path) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  return { x: mx + (path.dx || 0), y: my + (path.dy || 0) };
}
function bezier(a, c, b, s) {
  const u = 1 - s;
  return { x: u * u * a.x + 2 * u * s * c.x + s * s * b.x, y: u * u * a.y + 2 * u * s * c.y + s * s * b.y };
}
function posIn(f, id) { return f.positions[id] || { x: 0, y: 0 }; }

/** A dancer's own move into formation j (j ≥ 1): { s, e, own }. By default everyone moves together, from the end of
    formation j-1 to the start of j. f.timing[id] = { ds, de } shifts that dancer's leave / arrive times (seconds,
    relative to the formation's), so their move can start earlier or later than everyone else's, like trimming a clip. */
function moveTimes(fs, j, id) {
  const f = fs[j], o = f.timing && f.timing[id];
  if (!o) return { s: fs[j - 1].end, e: f.start, own: false };
  return { s: fs[j - 1].end + o.ds, e: f.start + o.de, own: true };
}
function hasOwnTiming(id, fs = formations()) { for (const f of fs) if (f.timing && f.timing[id]) return true; return false; }
/** Everyone's own move times for one dancer, made consistent (each move starts after the one before has ended). */
function ownMoves(id, fs = formations()) {
  const out = [null];
  let last = -Infinity;
  for (let j = 1; j < fs.length; j++) {
    const m = moveTimes(fs, j, id);
    const s0 = Math.max(m.s, last), e0 = Math.max(m.e, s0);
    out.push({ s: s0, e: e0, own: m.own });
    last = e0;
  }
  return out;
}
/* ---- Group formations: a formation for only some dancers, on its own track, that can start and end at any time.
   While it runs it takes over its dancers (moving in over inLen seconds before `start`, holding until `end`, then
   going back over outLen seconds to whatever the main formations — or another group — have them doing). Everyone
   else carries on. Where a dancer's groups overlap, the one that starts moving in latest wins. ---- */
const GROUP_IN = 2, GROUP_OUT = 2;
function groups() { return project.groups || (project.groups = []); }
function groupInStart(g) { return g.start - g.inLen; }
/** The group formation in charge of a dancer at time t (only groups that start moving in before `cutoff`). */
function groupAt(id, t, cutoff = Infinity) {
  let g = null;
  for (const q of groups()) {
    if (!q.dancerIds.includes(id) || !q.positions[id]) continue;
    const a = groupInStart(q);
    if (a >= cutoff || t < a || t > q.end + q.outLen) continue;
    if (!g || a > groupInStart(g) || (a === groupInStart(g) && q.track > g.track)) g = q;
  }
  return g;
}
function groupPos(id, t, cutoff = Infinity) {
  const g = groupAt(id, t, cutoff);
  if (!g) return basePos(id, t);
  const P = g.positions[id], a = groupInStart(g);
  if (t >= g.start && t <= g.end) return { ...P };
  const mix = (A, B, u) => { const k = easeFn(clamp(u, 0, 1)); return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k }; };
  // moving in: walk from wherever they were when it started; going back: walk to where the rest of the show has them
  if (t < g.start) return mix(groupPos(id, a, a), P, (t - a) / (g.inLen || 1e-6));
  return mix(P, groupPos(id, t, a), (t - g.end) / (g.outLen || 1e-6));
}
function dancerPos(id, t) { return project.groups && project.groups.length ? groupPos(id, t) : basePos(id, t); }
/** Position from the main formations only (with the dancer's own move timing). */
function basePos(id, t) {
  const fs = formations();
  if (fs.length > 1 && hasOwnTiming(id, fs)) {
    const mv = ownMoves(id, fs);
    for (let j = 1; j < fs.length; j++) {
      const m = mv[j];
      if (t < m.s) return { ...posIn(fs[j - 1], id) };
      if (t <= m.e && m.e > m.s) return between(fs, j, id, (t - m.s) / (m.e - m.s));
    }
    return { ...posIn(fs[fs.length - 1], id) };
  }
  const loc = locate(t);
  if (loc.type === 'hold') return { ...posIn(fs[loc.i], id) };
  return between(fs, loc.j, id, loc.s);
}
/** Position on the way from formation j-1 to j, u = 0–1 of the way through the move. */
function between(fs, j, id, u) {
  const a = posIn(fs[j - 1], id), b = posIn(fs[j], id);
  const s = easeFn(clamp(u, 0, 1));
  const path = fs[j].paths[id];
  if (path && path.curved) return bezier(a, pathControl(a, b, path), b, s);
  return { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s };
}

/** Formation being edited: the one on screen when the playhead is in its hold, or — while dancers are
    moving — the formation they are moving into (its end spots are shown and can be dragged). */
function activeFormation() {
  const loc = locate(state.time);
  return formations()[loc.type === 'hold' ? loc.i : loc.j] || null;
}
function isMoving() { return locate(state.time).type === 'trans'; }
/** Formation whose block the playhead is in (including its move-in part). */
function panelFormationIndex() {
  const loc = locate(state.time);
  return loc.type === 'trans' ? loc.j : loc.i;
}
/** Formation whose incoming paths are displayed / edited. */
function pathFormationIndex() {
  const loc = locate(state.time);
  if (loc.type === 'trans') return loc.j;
  return loc.i > 0 ? loc.i : -1;
}

function timelineDuration() {
  const fs = formations();
  const last = fs[fs.length - 1].end;
  return Math.max(30, last + 10, state.audio ? state.audio.duration + 2 : 0);
}

// ---------------------------------------------------------------------------
// Tapped beats: formations can be read and snapped in counts instead of seconds
// ---------------------------------------------------------------------------
function beats() { return project.beats || []; }
function hasBeats() { return beats().length >= 2; }
/** Fractional beat index at time t (0 = first tapped beat), extrapolating past both ends. */
function beatAt(t) {
  const b = beats(), n = b.length;
  if (n < 2) return null;
  if (t <= b[0]) return (t - b[0]) / (b[1] - b[0]);
  if (t >= b[n - 1]) return n - 1 + (t - b[n - 1]) / (b[n - 1] - b[n - 2]);
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (b[mid] <= t) lo = mid; else hi = mid; }
  return lo + (t - b[lo]) / (b[lo + 1] - b[lo]);
}
/** Time of a (fractional) beat index. */
function timeOfBeat(x) {
  const b = beats(), n = b.length;
  if (n < 2) return null;
  if (x <= 0) return b[0] + x * (b[1] - b[0]);
  if (x >= n - 1) return b[n - 1] + (x - (n - 1)) * (b[n - 1] - b[n - 2]);
  const i = Math.floor(x);
  return b[i] + (x - i) * (b[i + 1] - b[i]);
}
/** Plain count number of beat index k with no section restarts: 0 = "1·1" (the first tapped beat, shifted by the chosen starting count). */
function beatBase(k) { return k - (project.beatZero || 0) + (project.beatOffset || 0); }
/** Beat indexes where a section restarts the counting at "1" (from project.phrases, matched to the nearest beat). */
let phraseCache = { key: '', idx: [] };
function phraseIndexes() {
  const b = beats(), ph = project.phrases || [];
  const key = `${b.length}:${b[0]}:${b[b.length - 1]}:${ph.join(',')}`;
  if (phraseCache.key === key) return phraseCache.idx;
  const idx = [];
  if (b.length >= 2) for (const t of ph) {
    const k = Math.round(beatAt(t));
    if (Math.abs(timeOfBeat(k) - t) < 0.5 * (b[1] - b[0]) + 0.15 && !idx.includes(k)) idx.push(k);
  }
  idx.sort((a, c) => a - c);
  phraseCache = { key, idx };
  return idx;
}
/** Eight-count and beat (both from 1) of beat index k, honouring section restarts. */
function countOf(k) {
  const plain = (base) => ({ c: Math.floor(base / 8) + 1, b: ((base % 8) + 8) % 8 + 1 });
  const ps = phraseIndexes();
  if (!ps.length || k < ps[0]) return plain(beatBase(k));
  // walk the restarts: each one begins a new eight-count, numbered after the one before it
  let r = null, E = 0;
  for (const q of ps) {
    if (q > k) break;
    let prev;
    if (r == null) prev = plain(beatBase(q - 1));
    else { const d = q - 1 - r; prev = { c: E + Math.floor(d / 8), b: (d % 8) + 1 }; }
    const atQ = r == null ? plain(beatBase(q)) : { c: E + Math.floor((q - r) / 8), b: ((q - r) % 8) + 1 };
    E = atQ.b === 1 ? atQ.c : prev.c + 1;   // already a "1": numbering carries on; otherwise a new eight-count
    r = q;
  }
  const d = k - r;
  return { c: E + Math.floor(d / 8), b: (d % 8) + 1 };
}
/** "3·5" = 8-count 3, beat 5; "&" = the half beat after it; "≈" when not on a beat or half beat. */
function countLabel(t) {
  const p = beatAt(t);
  if (p == null) return fmtTime(t);
  const h = Math.round(p * 2) / 2;
  const { c, b } = countOf(Math.floor(h));
  return `${Math.abs(p - h) > 0.12 ? '≈' : ''}${c}·${b}${h % 1 ? '&' : ''}`;
}
function parseCount(str) {
  const m = /^\s*≈?\s*(-?\d+)\s*[·.:\-,/ ]\s*(\d)\s*(&|\+|and)?\s*$/i.exec(str);
  if (!m) return null;
  const c = parseInt(m[1], 10), b = parseInt(m[2], 10), half = m[3] ? 0.5 : 0;
  if (!phraseIndexes().length) return timeOfBeat((c - 1) * 8 + (b - 1) + half - (project.beatOffset || 0) + (project.beatZero || 0));
  // with section restarts, look for the beat that carries this count
  const n = beats().length;
  for (let k = -64; k < n + 64; k++) { const q = countOf(k); if (q.c === c && q.b === b) return timeOfBeat(k + half); }
  return null;
}
const useCounts = () => state.timeRef === 'counts' && hasBeats();
/** Time label in the chosen reference (counts when beats are tapped and counts are on). */
function fmtT(t) { return useCounts() ? countLabel(t) : fmtTime(t); }
function fmtLen(a, b) {
  if (useCounts()) { const n = Math.round((beatAt(b) - beatAt(a)) * 2) / 2; return `${fmtNum(n, 1)} ct${n === 1 ? '' : 's'}`; }
  return `${fmtNum(b - a)}s`;
}

/** Snap a time: magnet to the playhead (within 8px), else round to the chosen step. */
function snapTime(t, bypass) {
  t = Math.max(0, t);
  if (bypass) return t;
  if (Math.abs(t - state.time) * state.pps <= 8) return state.time;
  return roundStep(t);
}
function roundStep(t) {
  const step = state.timeStep;
  if ((step === 'beat' || step === 'half') && hasBeats()) {
    const q = step === 'half' ? 2 : 1;
    return Math.max(0, timeOfBeat(Math.round(beatAt(t) * q) / q));
  }
  return typeof step === 'number' && step ? Math.max(0, Math.round(t / step) * step) : Math.max(0, t);
}

// ---------------------------------------------------------------------------
// Playback
// ---------------------------------------------------------------------------
function setTime(t, { fromAudio = false } = {}) {
  const prevKey = `${panelFormationIndex()}:${isMoving()}`;
  const prevChoreo = choreoKey();
  state.time = clamp(t, 0, timelineDuration());
  if (!fromAudio && state.audio) {
    const a = state.audio.el;
    if (state.time < state.audio.duration) {
      if (Math.abs(a.currentTime - state.time) > 0.03) a.currentTime = state.time;
      if (state.playing && a.paused) a.play().catch(() => {});
    } else if (!a.paused) a.pause();
  }
  if (state.playing) { state.playWall = performance.now(); state.playFrom = state.time; }
  updateTimeDisplay();
  if (prevKey !== `${panelFormationIndex()}:${isMoving()}`) { renderFormationProps(); renderSelectionProps(); updateBlockClasses(); }
  else if (state.selected.size && prevChoreo !== choreoKey()) renderSelectionProps();
  if (pendingMirror && pendingMirror.f !== activeFormation()) hideMirrorChip();
  if (lastMove && lastMove.f !== activeFormation()) lastMove = null;
  if (!state.playing && window.StageBeats && StageBeats.refreshOne) StageBeats.refreshOne();
  drawStage();
  drawTimeline();
}

function play() {
  if (state.playing) return;
  state.follow = true;
  if (state.time >= timelineDuration() - 0.05) setTime(0);
  state.playing = true;
  state.playWall = performance.now();
  state.playFrom = state.time;
  if (state.audio && state.time < state.audio.duration) {
    state.audio.el.currentTime = state.time;
    state.audio.el.play().catch(() => {});
  }
  $('#btnPlay').innerHTML = ICONS.pause;
  requestAnimationFrame(tick);
}
function pause() {
  state.playing = false;
  if (state.audio) state.audio.el.pause();
  $('#btnPlay').innerHTML = ICONS.play;
}
function togglePlay() { state.playing ? pause() : play(); }
function tick() {
  if (!state.playing) return;
  const a = state.audio && state.audio.el;
  const audioDriving = a && !a.paused && !a.ended;
  const t = audioDriving ? a.currentTime : state.playFrom + (performance.now() - state.playWall) / 1000;
  if (t >= timelineDuration()) { setTime(timelineDuration()); pause(); return; }
  setTime(t, { fromAudio: true });
  if (state.follow !== false) followPlayhead();
  else {
    // the user scrolled away: leave the view alone until the playhead comes back into it
    const x = state.time * state.pps;
    if (x >= tlScroll.scrollLeft + 20 && x <= tlScroll.scrollLeft + tlScroll.clientWidth - 60) state.follow = true;
  }
  requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------
/** True when an M4A/MP4 holds Apple Lossless audio (which browsers and StageFlow can't play). */
function isAppleLossless(bytes) {
  const b = new Uint8Array(bytes), n = Math.min(b.length - 4, 4 * 1024 * 1024);
  for (let i = 0; i < n; i++) if (b[i] === 0x61 && b[i + 1] === 0x6c && b[i + 2] === 0x61 && b[i + 3] === 0x63) return true;   // 'alac'
  return false;
}
/** Load music. strict: if the file can't be played, keep the old music and throw a message saying why. */
async function setAudio(audioData, { strict = false } = {}) {
  if (strict && audioData) {
    const test = await (await fetch(`data:${audioData.mime};base64,${audioData.data}`)).arrayBuffer();
    const el = new Audio(URL.createObjectURL(new Blob([test], { type: audioData.mime })));
    const ok = await new Promise((r) => { el.onloadedmetadata = () => r(el.duration > 0); el.onerror = () => r(false); setTimeout(() => r(el.duration > 0), 4000); });
    URL.revokeObjectURL(el.src);
    if (!ok) {
      if (isAppleLossless(test)) throw new Error(`“${audioData.name}” is an Apple Lossless (ALAC) M4A, which StageFlow can’t play. In Apple Music or iTunes select the song → File → Convert → Create AAC Version (or export it as MP3), then load that file.`);
      throw new Error(`“${audioData.name}” couldn’t be played. Try an MP3, WAV, or an M4A/AAC version of the song.`);
    }
  }
  if (state.audio) {
    state.audio.el.pause();
    URL.revokeObjectURL(state.audio.url);
    state.audio = null;
  }
  state.audioData = audioData;
  project.audio = audioData ? { name: audioData.name } : null;
  if (!audioData) { renderAudioProps(); drawTimeline(); return; }
  const res = await fetch(`data:${audioData.mime};base64,${audioData.data}`);
  const bytes = await res.arrayBuffer();
  const blob = new Blob([bytes], { type: audioData.mime });
  const url = URL.createObjectURL(blob);
  const el = new Audio(url);
  el.volume = state.volume;
  el.preload = 'auto';
  let peaks = null, peaksPerSec = 100, duration = 0;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const buf = await ctx.decodeAudioData(bytes.slice(0));
    duration = buf.duration;
    const n = Math.ceil(duration * peaksPerSec);
    peaks = new Float32Array(n);
    const step = buf.sampleRate / peaksPerSec;
    const chans = [];
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) chans.push(buf.getChannelData(c));
    let max = 0;
    for (let i = 0; i < n; i++) {
      const s0 = Math.floor(i * step), s1 = Math.min(Math.floor((i + 1) * step), chans[0].length);
      let m = 0;
      for (const ch of chans) for (let s = s0; s < s1; s += 4) { const v = Math.abs(ch[s]); if (v > m) m = v; }
      peaks[i] = m; if (m > max) max = m;
    }
    if (max > 0) for (let i = 0; i < n; i++) peaks[i] /= max;
    ctx.close();
  } catch (err) {
    console.warn('Could not decode audio for waveform', err);
    await new Promise((r) => { el.addEventListener('loadedmetadata', r, { once: true }); setTimeout(r, 3000); });
    duration = el.duration || 0;
  }
  el.addEventListener('ended', () => { /* clock continues in tick() */ });
  state.audio = { el, url, peaks, peaksPerSec, duration };
  renderAudioProps();
  renderTimelineBlocks();
  drawTimeline();
}

async function loadAudioDialog() {
  let res = null;
  if (native) res = await native.openAudio();
  else res = await pickFile('#fileAudio', 'dataurl');
  if (!res) return;
  await loadMusic(res.name, res.data);
}
/** Put a picked or dropped music file into the segment (base64 data), with a clear message if it can't play. */
async function loadMusic(name, data) {
  try {
    await setAudio({ name, mime: mimeFromName(name), data }, { strict: true });
  } catch (e) { saveNotice(e.message, 'bad'); return false; }
  markDirty();
  saveNotice(`Music loaded: ${name}`, 'ok');
  return true;
}
// drop a music file onto the Music card or the music row of the timeline
const MUSIC_RE = /\.(mp3|wav|ogg|oga|opus|m4a|m4b|mp4|mov|aac|flac|webm)$/i;
for (const sel of ['#audioCard', '.row-wave']) {
  const zone = document.querySelector(sel);
  if (!zone) continue;
  zone.addEventListener('dragover', (e) => { if ([...(e.dataTransfer.items || [])].some((it) => it.kind === 'file')) { e.preventDefault(); zone.classList.add('drop-on'); } });
  zone.addEventListener('dragleave', () => zone.classList.remove('drop-on'));
  zone.addEventListener('drop', async (e) => {
    zone.classList.remove('drop-on');
    const f = [...(e.dataTransfer.files || [])].find((x) => MUSIC_RE.test(x.name) || /^audio\//.test(x.type));
    if (!f) return;
    e.preventDefault(); e.stopPropagation();
    const buf = new Uint8Array(await f.arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    await loadMusic(f.name, btoa(bin));
  });
}

// browser fallback file picker
function pickFile(sel, mode) {
  return new Promise((resolve) => {
    const input = $(sel);
    input.value = '';
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return resolve(null);
      const r = new FileReader();
      r.onload = () => {
        if (mode === 'dataurl') resolve({ name: file.name, data: String(r.result).split(',')[1] });
        else resolve({ filePath: file.name, text: r.result });
      };
      if (mode === 'dataurl') r.readAsDataURL(file); else r.readAsText(file);
    };
    input.click();
  });
}

// ---------------------------------------------------------------------------
// File operations
// ---------------------------------------------------------------------------
function serialize() {
  return JSON.stringify({ ...project, audio: state.audioData || null, clips: state.clips.map(packClip) });
}

/* Move clips hold tens of thousands of numbers. Saved as plain JSON a minute of video is several MB, which makes
   saving and cloud sync slow, so each track is stored as 16-bit numbers in base64 (about 3 times smaller) and
   expanded again on load. Files written before this still load as they are. */
function packTrack(arr) {
  if (!Array.isArray(arr) || arr.length < 8) return arr;
  let w = 0, max = 0;
  const nulls = [];
  for (let i = 0; i < arr.length; i++) {
    const f = arr[i];
    if (f == null) { nulls.push(i); continue; }
    const row = typeof f === 'number' ? [f] : f;
    if (!Array.isArray(row)) return arr;
    if (!w) w = row.length; else if (row.length !== w) return arr;
    for (const v of row) { if (typeof v !== 'number' || !isFinite(v)) return arr; const m = Math.abs(v); if (m > max) max = m; }
  }
  if (!w) return arr;
  const scale = Math.max(1e-4, max / 32000);
  const q = new Int16Array(arr.length * w);
  for (let i = 0; i < arr.length; i++) {
    const f = arr[i];
    if (f == null) continue;
    if (typeof f === 'number') q[i] = Math.round(f / scale);
    else for (let j = 0; j < w; j++) q[i * w + j] = Math.round(f[j] / scale);
  }
  const bytes = new Uint8Array(q.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return { $pk: 1, n: arr.length, w, flat: typeof arr.find((x) => x != null) === 'number', s: scale, nulls, d: btoa(bin) };
}
function unpackTrack(o) {
  if (!o || o.$pk !== 1 || typeof o.d !== 'string') return o;
  const bin = atob(o.d), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const q = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
  const nul = new Set(o.nulls || []), w = o.w, s = o.s, round = s < 1e-3 ? 1e4 : 1e3, out = new Array(o.n);
  for (let i = 0; i < o.n; i++) {
    if (nul.has(i)) { out[i] = null; continue; }
    if (o.flat) { out[i] = Math.round(q[i] * s * round) / round; continue; }
    const row = new Array(w);
    for (let j = 0; j < w; j++) row[j] = Math.round(q[i * w + j] * s * round) / round;
    out[i] = row;
  }
  return out;
}
function packClip(c) {
  if (!c || !Array.isArray(c.frames)) return c;
  return {
    ...c, frames: packTrack(c.frames), lift: packTrack(c.lift),
    hands: Array.isArray(c.hands) ? c.hands.map((h) => (h && Array.isArray(h.frames) ? { ...h, frames: packTrack(h.frames), w: packTrack(h.w) } : h)) : c.hands,
    head: c.head && Array.isArray(c.head.frames) ? { ...c.head, frames: packTrack(c.head.frames), w: packTrack(c.head.w) } : c.head
  };
}
function unpackClip(c) {
  if (!c || typeof c !== 'object') return c;
  try {
    return {
      ...c, frames: unpackTrack(c.frames), lift: unpackTrack(c.lift),
      hands: Array.isArray(c.hands) ? c.hands.map((h) => (h ? { ...h, frames: unpackTrack(h.frames), w: unpackTrack(h.w) } : h)) : c.hands,
      head: c.head ? { ...c.head, frames: unpackTrack(c.head.frames), w: unpackTrack(c.head.w) } : c.head
    };
  } catch (e) { console.error('Could not read move clip', c.name, e); return { ...c, frames: [] }; }
}

async function saveProject(saveAs = false, { auto = false } = {}) {
  const text = serialize();
  try {
    if (native) {
      const res = await native.saveProject({ filePath: state.filePath, text, saveAs, suggestedName: `${(project.name || 'Untitled').replace(/[<>:"/\\|?*]+/g, '')}.stageflow` });
      if (!res) return false;
      state.filePath = res.filePath;
      if (res.conflict && res.name) project.name = res.name;   // web: our edits were kept as their own segment
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = state.filePath || 'Untitled.stageflow';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      state.filePath = a.download;
    }
  } catch (e) {
    saveNotice(`Couldn’t save: ${e.message || e}. Your changes are still here — try again.`, 'bad');
    return false;
  }
  state.dirty = false;
  state.lastSavedAt = Date.now();
  updateTitle();
  if (window.StageCloud) StageCloud.afterSave();
  const where = String(state.filePath || '').startsWith('cloud:') ? 'to StageFlow Cloud — your team has it' : native ? 'to this computer' : '— downloaded';
  saveNotice(`${auto ? 'Auto-saved' : 'Saved'} ${where} · everything’s up to date`, 'ok');
  return true;
}
/** Small pop-up under the title bar: ok (green check) or bad. */
function saveNotice(msg, kind = 'ok') {
  let n = document.getElementById('saveNotice');
  if (!n) { n = document.createElement('div'); n.id = 'saveNotice'; document.body.appendChild(n); }
  n.className = `show ${kind}`;
  n.innerHTML = `<span class="ic">${kind === 'ok' ? '✓' : '!'}</span><span></span>`;
  n.lastChild.textContent = msg;
  clearTimeout(saveNotice.t);
  saveNotice.t = setTimeout(() => { n.className = kind; }, kind === 'ok' ? 2600 : 7000);
}
// Auto-save: every 5 minutes, if there are unsaved changes and the segment has somewhere to go
const AUTOSAVE_MS = Number(localStorage.getItem('sf.autosaveMs')) || 5 * 60 * 1000;   // the override is for testing
let autosaveWarned = false;
setInterval(async () => {
  if (state.view !== 'editor' || !state.dirty || state.drag || state.tapping) return;
  if ([...document.querySelectorAll('.modal')].some((m) => !m.classList.contains('hidden'))) return;
  if (!native || !state.filePath) {
    // never saved: a file needs a name and place first, so just remind once
    if (!autosaveWarned) { autosaveWarned = true; saveNotice('Not saved yet — press Ctrl+S once to choose where, then StageFlow saves every 5 minutes', 'bad'); }
    return;
  }
  await saveProject(false, { auto: true });
}, AUTOSAVE_MS);

async function confirmDiscard() {
  if (!state.dirty) return true;
  if (native) {
    const r = await native.confirmUnsaved();
    if (r === 'cancel') return false;
    if (r === 'save') return saveProject();
    return true;
  }
  return window.confirm('Discard unsaved changes?');
}

async function loadProjectText(text, filePath, opts = {}) {
  let data;
  try { data = JSON.parse(text); } catch (e) { alert('That file is not a valid StageFlow segment.'); return false; }
  pause();
  project = normalizeProject(data);
  if (!data.name && filePath) project.name = filePath.split(/[\\/]/).pop().replace(/\.(stageflow|json)$/i, '');
  state.clips = Array.isArray(data.clips) ? data.clips.filter(Boolean).map(unpackClip) : [];
  state.selectedChoreo = null;
  state.setName = opts.setName || null;
  showView('editor');
  undoStack.length = 0; redoStack.length = 0;
  state.selected.clear();
  state.filePath = filePath || null;
  state.time = 0;
  await setAudio(data.audio && data.audio.data ? data.audio : null);
  state.dirty = false;
  syncStageInputs();
  renderAll();
  setTime(0);
  requestAnimationFrame(() => zoomToFit());
  updateTitle();
  return true;
}
/** Zoom the timeline so the whole segment (all formations) fits. */
function zoomToFit() {
  const fs = formations(), end = Math.max(fs[fs.length - 1].end + 2, state.audio ? Math.min(state.audio.duration, fs[fs.length - 1].end + 20) : 0);
  if (tlScroll.clientWidth > 50) { setZoom((tlScroll.clientWidth - 20) / Math.max(5, end)); tlScroll.scrollLeft = 0; }
}

async function openProject() {
  if (!(await confirmDiscard())) return;
  const res = native ? await native.openProject() : await pickFile('#fileProject', 'text');
  if (res) await loadProjectText(res.text, res.filePath);
}

async function newProject() {
  if (!(await confirmDiscard())) return;
  pause();
  project = defaultProject();
  undoStack.length = 0; redoStack.length = 0;
  state.selected.clear();
  state.filePath = null;
  state.clips = [];
  state.setName = null;
  showView('editor');
  await setAudio(null);
  state.dirty = false;
  syncStageInputs();
  renderAll();
  setTime(0);
  updateTitle();
}

async function exportPng() {
  const f = activeFormation();
  const name = `${(f ? f.name : 'stage').replace(/[^\w\- ]+/g, '')}.png`;
  if (!native) { alert('Export to PNG is available in the desktop app.'); return; }
  const r = stageWrap.getBoundingClientRect();
  await native.captureStage({ rect: { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }, suggestedName: name });
}

// ---------------------------------------------------------------------------
// Dancer & formation operations
// ---------------------------------------------------------------------------
function addDancers(count) {
  mutate(() => {
    const S = project.stage;
    for (let k = 0; k < count; k++) {
      const n = project.dancers.length;
      const d = { id: uid(), name: `Dancer ${n + 1}`, color: PALETTE[n % PALETTE.length], shape: 'circle' };
      project.dancers.push(d);
      const p = offStageSpot();
      for (const f of formations()) f.positions[d.id] = { ...p };
      if (k === 0) state.selected.clear();
      state.selected.add(d.id);
    }
  });
}

/** A free spot in the wings for a new dancer: alternating stage left / right, filling from the front to the back
    (then further out), clear of anyone already standing in the wings in any formation. */
function offStageSpot() {
  const S = project.stage, mw = S.width / (S.columns || 1), md = S.depth / (S.rows || 1);
  const wing = S.wings == null ? 2 : Math.max(0, +S.wings || 0);
  const step = Math.max(mw, md) / Math.max(1, S.subdivisions || 2);
  const x0 = S.width / 2 + Math.max(mw * Math.max(wing, 1) / 2, mw * 0.75);
  const taken = [];
  for (const f of formations()) for (const k in f.positions) taken.push(f.positions[k]);
  const free = (p) => taken.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > step * 0.9);
  const snap = (v) => Math.round(v / step) * step;
  for (let col = 0; col < 6; col++) {
    for (let y = S.depth / 2 - step; y >= -S.depth / 2; y -= step) {
      for (const side of [-1, 1]) {
        const p = { x: side * snap(x0 + col * step), y: snap(y) };
        if (free(p)) return p;
      }
    }
  }
  return { x: -snap(x0), y: snap(S.depth / 2 - step) };
}

function deleteDancer(id) {
  const d = project.dancers.find((x) => x.id === id);
  if (!d || !window.confirm(`Remove ${d.name} from every formation?`)) return;
  mutate(() => {
    project.dancers = project.dancers.filter((x) => x.id !== id);
    for (const f of formations()) { delete f.positions[id]; delete f.paths[id]; }
    for (const g of groups()) { g.dancerIds = g.dancerIds.filter((x) => x !== id); delete g.positions[id]; }
    project.groups = groups().filter((g) => g.dancerIds.length);
    for (const L of choreoLayers()) L.dancerIds = L.dancerIds.filter((x) => x !== id);
    project.choreoLayers = choreoLayers().filter((L) => L.dancerIds.length);
    state.selected.delete(id);
  });
}

function nextFormationName() {
  let max = 0;
  for (const f of formations()) { const m = /^Formation (\d+)$/.exec(f.name); if (m) max = Math.max(max, +m[1]); }
  return `Formation ${Math.max(max, formations().length) + 1}`;
}

function addFormation() {
  mutate(() => {
    const fs = formations();
    const t = state.time;
    const positions = {};
    for (const d of project.dancers) positions[d.id] = dancerPos(d.id, t);
    let p = -1;
    for (let i = 0; i < fs.length; i++) if (fs[i].start <= t) p = i;
    let start;
    if (p === -1) start = t;
    else if (t <= fs[p].end) start = fs[p].end + DEFAULT_TRANS;
    else start = t;
    start = roundStep(start);
    const nf = { id: uid(), name: nextFormationName(), start, end: start + DEFAULT_HOLD, positions, paths: {}, ...(p >= 0 && fs[p].draftId ? { draftId: fs[p].draftId } : {}) };
    const next = fs[p + 1];
    if (next) {
      const minGap = p === -1 ? 0.5 : 1;
      const shift = nf.end + minGap - next.start;
      if (shift > 0) for (let i = p + 1; i < fs.length; i++) { fs[i].start += shift; fs[i].end += shift; }
    }
    fs.splice(p + 1, 0, nf);
    sortFormations();
    state.time = nf.start;
  });
  setTime(state.time);
  followPlayhead(true);
}

function deleteFormation() {
  const f = formations()[panelFormationIndex()];
  if (!f) return;
  if (formations().length <= 1) { alert('A project needs at least one formation.'); return; }
  mutate(() => { project.formations = formations().filter((x) => x !== f); });
  setTime(state.time);
}

let lastNav = null;   // { idx, at } — the formation the last arrow press jumped to
function gotoFormation(dir) {
  const fs = formations();
  const loc = locate(state.time);
  const now = performance.now();
  let idx;
  if (lastNav && now - lastNav.at < 900 && fs[lastNav.idx]) {
    // pressed again quickly: keep stepping from where the last press went (playback may have moved on)
    idx = lastNav.idx + (dir > 0 ? 1 : -1);
  } else if (dir > 0) idx = loc.type === 'trans' ? loc.j : loc.i + 1;
  else {
    // just after a formation's start (playback had only begun it) counts as being at its start → go to the one before
    const grace = state.playing ? 0.75 : 0.01;
    idx = loc.type === 'trans' ? loc.i : (state.time > fs[loc.i].start + grace ? loc.i : loc.i - 1);
  }
  idx = Math.max(0, Math.min(fs.length - 1, idx));
  lastNav = { idx, at: now };
  setTime(fs[idx].start);
  if (state.playing) { state.playFrom = state.time; state.playWall = now; }
  followPlayhead(true);
}

function targetIds() { return state.selected.size ? [...state.selected] : project.dancers.map((d) => d.id); }

function setCurve(mode) {
  const pi = pathFormationIndex();
  if (pi < 0) return;
  const fs = formations();
  const from = fs[pi - 1], to = fs[pi];
  mutate(() => {
    for (const id of targetIds()) {
      const cur = to.paths[id] || { curved: false, dx: 0, dy: 0 };
      if (mode === 'toggle') mode = cur.curved ? 'straight' : 'curved';
      if (mode === 'straight') to.paths[id] = { ...cur, curved: false };
      else if (mode === 'curved') {
        if (!cur.curved && !cur.dx && !cur.dy) {
          const a = posIn(from, id), b = posIn(to, id);
          const vx = b.x - a.x, vy = b.y - a.y;
          const len = Math.hypot(vx, vy);
          if (len < 0.01) { cur.dx = 0; cur.dy = -project.stage.depth / 8; }
          else { cur.dx = (-vy / len) * len * 0.4; cur.dy = (vx / len) * len * 0.4; }
        }
        to.paths[id] = { ...cur, curved: true };
      } else if (mode === 'flip') {
        if (cur.curved) to.paths[id] = { ...cur, dx: -cur.dx, dy: -cur.dy };
      }
    }
  });
}

function arrange(kind) {
  const f = activeFormation();
  if (!f) return;
  const ids = targetIds();
  if (!ids.length) return;
  mutate(() => {
    const ps = ids.map((id) => f.positions[id]);
    const avg = (k) => ps.reduce((s, p) => s + p[k], 0) / ps.length;
    if (kind === 'mirror') for (const p of ps) p.x = -p.x;
    if (kind === 'flipFB') for (const p of ps) p.y = -p.y;
    if (kind === 'row') { const y = avg('y'); for (const p of ps) p.y = y; }
    if (kind === 'col') { const x = avg('x'); for (const p of ps) p.x = x; }
    if (kind === 'spreadX' || kind === 'spreadY') {
      const k = kind === 'spreadX' ? 'x' : 'y';
      const sorted = [...ps].sort((a, b) => a[k] - b[k]);
      if (sorted.length < 2) return;
      const lo = sorted[0][k], hi = sorted[sorted.length - 1][k];
      sorted.forEach((p, i) => { p[k] = lo + ((hi - lo) * i) / (sorted.length - 1); });
    }
    if (kind === 'center') {
      const cx = avg('x');
      for (const p of ps) p.x -= cx;
    }
  });
}

// ---------------------------------------------------------------------------
// Stage (HTML + SVG rendering)
// ---------------------------------------------------------------------------
const SVGNS = 'http://www.w3.org/2000/svg';
const stageWrap = $('#stageWrap');
const stageSvg = $('#stageSvg');
const dancerLayer = $('#dancerLayer');
const layerGrid = $('#layerGrid');
const layerPaths = $('#layerPaths');
const layerOverlay = $('#layerOverlay');
let L = null; // layout
let gridKey = '';
const dancerEls = new Map();

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'star'];
function polygon(points) { return points.map((p) => p.map((v) => v.toFixed(3)).join(',')).join(' '); }
function regular(n, r, rot = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = rot + (i * 2 * Math.PI) / n; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return pts;
}
function shapeMarkup(shape) {
  switch (shape) {
    case 'square': return '<rect x="-0.8" y="-0.8" width="1.6" height="1.6" rx="0.22" />';
    case 'triangle': return `<polygon points="${polygon([[0, -0.98], [0.95, 0.72], [-0.95, 0.72]])}" stroke-linejoin="round" />`;
    case 'diamond': return `<polygon points="${polygon([[0, -1], [0.92, 0], [0, 1], [-0.92, 0]])}" stroke-linejoin="round" />`;
    case 'hexagon': return `<polygon points="${polygon(regular(6, 0.95))}" stroke-linejoin="round" />`;
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 0.48 : 1.02; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      return `<polygon points="${polygon(pts)}" stroke-linejoin="round" />`;
    }
    default: return '<circle r="0.9" />';
  }
}
/** Small standalone SVG of a shape, used for swatches and buttons. */
function shapeIcon(shape, color, size = 18) {
  return `<svg class="shape-icon" width="${size}" height="${size}" viewBox="-1.15 -1.15 2.3 2.3" style="fill:${color}">${shapeMarkup(shape)}</svg>`;
}

let areaCache = null;
function stageLayout() {
  const w = stageWrap.clientWidth, h = stageWrap.clientHeight;
  const S = project.stage;
  // the stage + off-stage wings + every spot in use; held still while something is being dragged
  if (!areaCache || !state.drag) areaCache = StageRender.stageArea(project);
  const A = areaCache;
  const padX = 44, padTop = 66, padBottom = 60;
  const aw = Math.max(50, w - padX * 2), ah = Math.max(50, h - padTop - padBottom);
  const scale = Math.min(aw / (A.maxX - A.minX), ah / (A.maxY - A.minY));
  const flip = S.audience === 'top' ? -1 : 1;
  const cx = w / 2;
  const cy = (flip > 0 ? padTop : padBottom) + ah / 2 - flip * ((A.minY + A.maxY) / 2) * scale;
  return { w, h, scale, flip, cx, cy, W: S.width, D: S.depth, A };
}
function toScreen(p) { return { x: L.cx + L.flip * p.x * L.scale, y: L.cy + L.flip * p.y * L.scale }; }
function toStage(x, y) { return { x: (x - L.cx) / (L.flip * L.scale), y: (y - L.cy) / (L.flip * L.scale) }; }
function dancerRadius() { return clamp(L.scale * 0.9, 13, 28); }
function gridStep() {
  const S = project.stage;
  return { x: S.width / S.columns / S.subdivisions, y: S.depth / S.rows / S.subdivisions };
}
function snapPoint(p) {
  const S = project.stage, g = gridStep();
  return {
    x: -S.width / 2 + Math.round((p.x + S.width / 2) / g.x) * g.x,
    y: -S.depth / 2 + Math.round((p.y + S.depth / 2) / g.y) * g.y
  };
}
function clampToArea(p) {
  // anywhere on screen (the view grows to take in new off-stage spots when you let go)
  const a = toStage(4, 4), b = toStage(L.w - 4, L.h - 4);
  return { x: clamp(p.x, Math.min(a.x, b.x), Math.max(a.x, b.x)), y: clamp(p.y, Math.min(a.y, b.y), Math.max(a.y, b.y)) };
}

function resizeCanvas(c) {
  const dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  }
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function svgEl(tag, attrs, parent, text) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

function rebuildGrid() {
  const S = project.stage;
  layerGrid.innerHTML = '';
  const tl = toScreen({ x: -S.width / 2, y: -S.depth / 2 });
  const br = toScreen({ x: S.width / 2, y: S.depth / 2 });
  const x0 = Math.min(tl.x, br.x), x1 = Math.max(tl.x, br.x), y0 = Math.min(tl.y, br.y), y1 = Math.max(tl.y, br.y);
  // off-stage area: wings at the sides and behind, with the grid carried on so entrances and exits line up
  const A = L.A, wa = toScreen({ x: A.minX, y: A.minY }), wb = toScreen({ x: A.maxX, y: A.maxY });
  const X0 = Math.min(wa.x, wb.x), X1 = Math.max(wa.x, wb.x), Y0 = Math.min(wa.y, wb.y), Y1 = Math.max(wa.y, wb.y);
  svgEl('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, rx: 8, class: 'wing-floor' }, layerGrid);
  {
    const sub = S.subdivisions || 1;
    let wm = '', wM = '';
    const pxw = (v) => Math.round(v) + 0.5;
    for (const g of StageRender.gridLines(A.minX, A.maxX, -S.width / 2, S.width / S.columns / sub, sub)) { const x = pxw(toScreen({ x: g.v, y: 0 }).x); if (g.major) wM += `M${x} ${Y0}V${Y1}`; else wm += `M${x} ${Y0}V${Y1}`; }
    for (const g of StageRender.gridLines(A.minY, A.maxY, -S.depth / 2, S.depth / S.rows / sub, sub)) { const y = pxw(toScreen({ x: 0, y: g.v }).y); if (g.major) wM += `M${X0} ${y}H${X1}`; else wm += `M${X0} ${y}H${X1}`; }
    if (wm) svgEl('path', { d: wm, class: 'wing-minor' }, layerGrid);
    if (wM) svgEl('path', { d: wM, class: 'wing-major' }, layerGrid);
    const fs = 10;
    if (x0 - X0 > 40) {
      const ty = (L.flip > 0 ? Y0 : Y1 - 18) + 13;
      svgEl('text', { x: (X0 + x0) / 2, y: ty, class: 'wing-label', 'text-anchor': 'middle', 'font-size': fs }, layerGrid, 'WING');
      svgEl('text', { x: (X1 + x1) / 2, y: ty, class: 'wing-label', 'text-anchor': 'middle', 'font-size': fs }, layerGrid, 'WING');
    }
  }
  svgEl('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 6, class: 'floor' }, layerGrid);
  const colW = (x1 - x0) / S.columns, rowH = (y1 - y0) / S.rows;
  let minor = '', major = '';
  const px = (v) => Math.round(v) + 0.5;
  for (let i = 1; i < S.columns * S.subdivisions; i++) {
    const x = px(x0 + (i * colW) / S.subdivisions);
    if (i % S.subdivisions === 0) major += `M${x} ${y0}V${y1}`; else minor += `M${x} ${y0}V${y1}`;
  }
  for (let i = 1; i < S.rows * S.subdivisions; i++) {
    const y = px(y0 + (i * rowH) / S.subdivisions);
    if (i % S.subdivisions === 0) major += `M${x0} ${y}H${x1}`; else minor += `M${x0} ${y}H${x1}`;
  }
  if (minor) svgEl('path', { d: minor, class: 'grid-minor' }, layerGrid);
  if (major) svgEl('path', { d: major, class: 'grid-major' }, layerGrid);
  const c = toScreen({ x: 0, y: 0 });
  svgEl('path', { d: `M${px(c.x)} ${y0}V${y1}M${x0} ${px(c.y)}H${x1}`, class: 'grid-center' }, layerGrid);
  svgEl('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 6, class: 'stage-border' }, layerGrid);

  const FY1 = Math.max(y1, Y1), FY0 = Math.min(y0, Y0), WX0 = Math.min(x0, X0);
  for (const g of StageRender.gridLines(A.minX, A.maxX, -S.width / 2, S.width / S.columns, 1)) {
    const p = toScreen({ x: g.v, y: 0 });
    const off = Math.abs(g.v) > S.width / 2 + 1e-6;
    svgEl('text', { x: p.x, y: L.flip > 0 ? FY1 + 16 : FY0 - 8, class: 'axis-label' + (off ? ' off' : ''), 'text-anchor': 'middle' }, layerGrid, StageRender.axisLabel(project, 'x', g.v));
  }
  for (let i = 0; i <= S.rows; i++) {
    const ys = -S.depth / 2 + (i * S.depth) / S.rows;
    const p = toScreen({ x: 0, y: ys });
    svgEl('text', { x: WX0 - 8, y: p.y + 4, class: 'axis-label', 'text-anchor': 'end' }, layerGrid, StageRender.axisLabel(project, 'y', ys));
  }
  const front = L.flip > 0 ? FY1 : FY0;
  svgEl('text', { x: L.cx, y: L.flip > 0 ? front + 42 : front - 32, class: 'audience-label', 'text-anchor': 'middle' }, layerGrid, 'AUDIENCE');
  svgEl('text', { x: L.cx, y: L.flip > 0 ? y0 - 6 : y1 + 16, class: 'upstage-label', 'text-anchor': 'middle' }, layerGrid,
    `UPSTAGE  ·  ${fmtNum(S.width)} × ${fmtNum(S.depth)} ${S.unit}`);
}

function skillOf(d) { return window.StageRoster ? StageRoster.effectiveSkill(d) : d.skill || 0; }
/** Colour used on the 2D stage: the dancer's own colour, or a scale for skill / height / gender. */
const SKILL_COLORS = ['#5f6368', '#f28b82', '#fbbc04', '#fdd663', '#81c995', '#34a853'];
const GENDER_COLORS = { female: '#f48fb1', male: '#64b5f6', nonbinary: '#ce93d8', '': '#9aa0a6' };
/** Formation whose block (move-in + hold) contains time t. */
function blockIndexAt(t) { const loc = locate(t); return loc.type === 'trans' ? loc.j : loc.i; }
/** A dancer's colour / shape at time t, after the layers of the formation on screen. */
function dancerLook(d, t = state.time) { return StageRender.lookOf(formations()[blockIndexAt(t)], d); }
/** Move clip a formation layer puts on this dancer at time t: plays from the start of the block (its move-in) to the block's end. */
function layerChoreo(id, t) {
  const fs = formations(), i = blockIndexAt(t), f = fs[i];
  if (!f || !f.layers || !f.layers.length) return null;
  let hit = null;
  for (const L of f.layers) if (!L.hidden && L.clipId && L.dancerIds.includes(id)) hit = L;
  if (!hit) return null;
  const start = i > 0 ? fs[i - 1].end : 0;
  if (t < start || t >= f.end) return null;
  return { start, duration: f.end - start, offset: 0, mirror: hit.mirror, clipId: hit.clipId, dancerIds: [id], layer: hit };
}
function displayColor(d) {
  const by = state.colorBy;
  if (by === 'skill') return SKILL_COLORS[skillOf(d)];
  if (by === 'gender') return GENDER_COLORS[d.gender || ''];
  if (by === 'height') {
    if (!d.height) return '#5f6368';
    const hs = project.dancers.map((x) => x.height).filter(Boolean);
    const lo = Math.min(...hs), hi = Math.max(...hs);
    const k = hi > lo ? (d.height - lo) / (hi - lo) : 0.5;
    return `hsl(${210 - k * 30}, 85%, ${78 - k * 46}%)`;  // light blue = shorter, deep blue = taller
  }
  return dancerLook(d).color;
}
function renderColorLegend() {
  const el = $('#colorLegend');
  const by = state.colorBy;
  if (by === 'skill') el.innerHTML = SKILL_COLORS.map((c, i) => `<span><i style="background:${c}"></i>${i ? i : '—'}</span>`).join('') + `<b>skill${window.StageRoster && StageRoster.currentStyle() ? ` · ${StageRoster.currentStyle().name.replace(/[<>&]/g, '')}` : ''}</b>`;
  else if (by === 'gender') el.innerHTML = [['female', 'F'], ['male', 'M'], ['nonbinary', 'NB'], ['', '—']].map(([g, t]) => `<span><i style="background:${GENDER_COLORS[g]}"></i>${t}</span>`).join('');
  else if (by === 'height') {
    const hs = project.dancers.map((x) => x.height).filter(Boolean);
    el.innerHTML = hs.length ? `<span><i style="background:hsl(210,85%,78%)"></i>${window.StageRoster ? StageRoster.formatHeight(Math.min(...hs)) : ''}</span><span><i style="background:hsl(180,85%,32%)"></i>${window.StageRoster ? StageRoster.formatHeight(Math.max(...hs)) : ''}</span><b>height</b>` : '<b>No heights set</b>';
  } else el.innerHTML = '';
  el.classList.toggle('show', by !== 'own');
}

/**
 * Names normally sit under each dancer. Where that would run into another dancer or name (a line of people
 * waiting in the wings, a tight cluster), the name moves beside the dancer, on the side away from centre.
 */
function placeNameLabels(size) {
  if (!state.showNames) return;
  const items = [];
  for (const d of project.dancers) {
    const rec = dancerEls.get(d.id);
    if (!rec) continue;
    const p = toScreen(dancerPos(d.id, state.time));
    const w = Math.min(160, d.name.length * 6.6 + 14), h = 18;
    items.push({ rec, x: p.x, y: p.y, w, h, keep: state.selected.has(d.id) || state.hover === d.id });
    rec.el.title = d.name;
  }
  const r = size / 2;
  const hitsToken = (bx0, by0, bx1, by1, self) => items.some((o) => o !== self && o.x + r > bx0 && o.x - r < bx1 && o.y + r > by0 && o.y - r < by1);
  const placed = [];
  const hitsLabel = (b) => placed.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
  // left to right, top to bottom, so the result doesn't flicker
  items.sort((a, b) => (b.keep - a.keep) || a.y - b.y || a.x - b.x);
  const overlapX = (b) => Math.max(0, ...placed.filter((q) => b[1] < q[3] && b[3] > q[1]).map((q) => Math.min(b[2], q[2]) - Math.max(b[0], q[0])));
  const clear = (b) => b[0] >= 2 && b[2] <= L.w - 2 && !hitsToken(...b, it0) && overlapX(b) < 10;
  let it0 = null;
  for (const it of items) {
    it0 = it;
    const below = [it.x - it.w / 2, it.y + r + 4, it.x + it.w / 2, it.y + r + 4 + it.h];
    let side = '', box = below;
    // a name only moves beside its dancer when it would sit on another dancer or mostly cover another name
    if (!clear(below)) {
      const sideBox = (dir) => dir === 'right' ? [it.x + r + 4, it.y - it.h / 2, it.x + r + 4 + it.w, it.y + it.h / 2] : [it.x - r - 4 - it.w, it.y - it.h / 2, it.x - r - 4, it.y + it.h / 2];
      const out = it.x >= L.cx ? 'right' : 'left', other = out === 'right' ? 'left' : 'right';
      if (clear(sideBox(out))) side = out; else if (clear(sideBox(other))) side = other;
      if (side) box = sideBox(side);
    }
    // nowhere tidy to put it (a tight crowd in a small view): hide it unless the dancer is selected or hovered
    const hide = !side && !clear(below) && !it.keep;
    it.rec.el.classList.toggle('lbl-hide', hide);
    if (hide) continue;
    placed.push(box);
    it.rec.el.classList.toggle('lbl-right', side === 'right');
    it.rec.el.classList.toggle('lbl-left', side === 'left');
  }
}
function ensureDancerEl(d) {
  let rec = dancerEls.get(d.id);
  if (!rec) {
    const el = document.createElement('div');
    el.className = 'dancer';
    el.innerHTML = '<div class="token"><svg viewBox="-1.15 -1.15 2.3 2.3"></svg><span class="ini"></span></div><span class="dname"></span>';
    dancerLayer.appendChild(el);
    rec = { el, svg: el.querySelector('svg'), ini: el.querySelector('.ini'), name: el.querySelector('.dname'), shape: null, label: null };
    dancerEls.set(d.id, rec);
  }
  return rec;
}

function drawStage() {
  renderTimingLane();
  L = stageLayout();
  const key = JSON.stringify([L.w, L.h, project.stage, L.A]);
  if (key !== gridKey) { gridKey = key; rebuildGrid(); }

  const fs = formations();
  const pi = pathFormationIndex();
  const R = dancerRadius();
  const handles = [];

  // ----- paths & ghosts (SVG) -----
  layerPaths.innerHTML = '';
  if (window.StageRank) StageRank.drawOverlay(layerPaths, toScreen, svgEl);   // judges / audience view areas
  if (state.showPaths && pi > 0) {
    const from = fs[pi - 1], to = fs[pi];
    const onlySel = state.selected.size > 0;
    for (const d of project.dancers) {
      const A = posIn(from, d.id), B = posIn(to, d.id);
      const a = toScreen(A), b = toScreen(B);
      const path = to.paths[d.id];
      const sel = state.selected.has(d.id);
      const dim = onlySel && !sel;
      const g = svgEl('g', { class: 'path-group' + (dim ? ' dim' : '') + (sel ? ' sel' : ''), style: `--c:${d.color}` }, layerPaths);
      svgEl('circle', { cx: a.x, cy: a.y, r: R * 0.75, class: 'ghost' }, g);
      let tangentFrom = a;
      let dAttr;
      if (path && path.curved) {
        const C = pathControl(A, B, path);
        const cS = toScreen(C);
        dAttr = `M${a.x} ${a.y}Q${cS.x} ${cS.y} ${b.x} ${b.y}`;
        tangentFrom = cS;
        const mid = toScreen(bezier(A, C, B, 0.5));
        if (!onlySel || sel) handles.push({ id: d.id, x: mid.x, y: mid.y, color: d.color });
      } else dAttr = `M${a.x} ${a.y}L${b.x} ${b.y}`;
      svgEl('path', { d: dAttr, class: 'travel' }, g);
      if (Math.hypot(b.x - a.x, b.y - a.y) > R * 2) {
        const ang = Math.atan2(b.y - tangentFrom.y, b.x - tangentFrom.x);
        const tx = b.x - Math.cos(ang) * (R + 3), ty = b.y - Math.sin(ang) * (R + 3);
        const p1 = [tx - Math.cos(ang - 0.45) * 9, ty - Math.sin(ang - 0.45) * 9];
        const p2 = [tx - Math.cos(ang + 0.45) * 9, ty - Math.sin(ang + 0.45) * 9];
        svgEl('polygon', { points: `${tx},${ty} ${p1} ${p2}`, class: 'arrow' }, g);
      }
    }
  }

  // ----- end spots while dancers are moving: where each one arrives (draggable) -----
  state.endSpots = null;
  const locNow = locate(state.time);
  if (locNow.type === 'trans') {
    const to = fs[locNow.j];
    state.endSpots = [];
    for (const d of project.dancers) {
      const q = toScreen(posIn(to, d.id));
      const sel = state.selected.has(d.id);
      const g = svgEl('g', { class: 'end-spot' + (sel ? ' sel' : '') + (state.hover === d.id ? ' hover' : ''), style: `--c:${displayColor(d)}` }, layerPaths);
      svgEl('circle', { cx: q.x, cy: q.y, r: R * 0.92 }, g);
      svgEl('text', { x: q.x, y: q.y + 4, 'text-anchor': 'middle' }, g, initials(d.name));
      state.endSpots.push({ id: d.id, x: q.x, y: q.y });
    }
  }

  // ----- dancers (HTML) -----
  const live = new Set();
  const size = R * 2;
  for (const d of project.dancers) {
    live.add(d.id);
    const rec = ensureDancerEl(d);
    const p = toScreen(dancerPos(d.id, state.time));
    const shape = dancerLook(d).shape;
    if (rec.shape !== shape) { rec.svg.innerHTML = shapeMarkup(shape); rec.shape = shape; rec.el.dataset.shape = shape; }
    const label = initials(d.name);
    if (rec.label !== label) { rec.ini.textContent = label; rec.label = label; }
    if (rec.name.textContent !== d.name) rec.name.textContent = d.name;
    rec.el.style.setProperty('--c', displayColor(d));
    rec.el.style.setProperty('--size', `${size}px`);
    rec.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    rec.el.classList.toggle('sel', state.selected.has(d.id));
    rec.el.classList.toggle('hover', state.hover === d.id);
    rec.el.classList.toggle('no-name', !state.showNames);
  }
  for (const [id, rec] of dancerEls) if (!live.has(id)) { rec.el.remove(); dancerEls.delete(id); }
  placeNameLabels(size);

  // ----- overlay: curve handles + marquee (SVG) -----
  layerOverlay.innerHTML = '';
  // curve handles live under the dancers so a moving dancer is never hidden by one
  for (const hdl of handles) svgEl('circle', { cx: hdl.x, cy: hdl.y, r: 6.5, class: 'curve-handle', style: `--c:${hdl.color}` }, layerPaths);
  state.handles = handles;
  drawRotateOverlay();
  if (state.drag && state.drag.type === 'marquee') {
    const m = state.drag;
    svgEl('rect', { x: Math.min(m.x0, m.x1), y: Math.min(m.y0, m.y1), width: Math.abs(m.x1 - m.x0), height: Math.abs(m.y1 - m.y0), class: 'marquee' }, layerOverlay);
  }

  // ----- status chips (HTML) -----
  const loc = locate(state.time);
  const status = $('#stageStatus');
  if (loc.type === 'hold') {
    status.innerHTML = '<span class="chip-dot"></span><b></b><span class="muted"></span><span class="caret">▾</span>';
    status.querySelector('b').textContent = fs[loc.i].name;
    status.querySelector('.muted').textContent = `${loc.i + 1} of ${fs.length}`;
  } else {
    status.innerHTML = '<span class="chip-dot moving"></span><b></b><span class="arrow-r">→</span><b></b><span class="muted"></span>';
    const bs = status.querySelectorAll('b');
    bs[0].textContent = fs[loc.i].name; bs[1].textContent = fs[loc.j].name;
    status.querySelector('.muted').textContent = `${Math.round(loc.s * 100)}%`;
  }
  status.insertAdjacentHTML('afterbegin', '<button class="pill-nav" data-d="-1" title="Previous formation (←)">‹</button>');
  status.insertAdjacentHTML('beforeend', '<button class="pill-nav" data-d="1" title="Next formation (→)">›</button>');
  const hint = $('#stageHint');
  hint.classList.toggle('show', loc.type === 'trans' && !state.playing);
}

// ---------------------------------------------------------------------------
// Rotate tool: turn a group (the selection, or the whole formation when nobody is selected)
// around its centre — in this formation, this and later ones, or every formation.
// ---------------------------------------------------------------------------
function rotateIds() {
  if (state.selected.size >= 2) return [...state.selected];
  if (state.selected.size === 0 && project.dancers.length >= 2) return project.dancers.map((d) => d.id);
  return [];
}
function groupCenter(f, ids) {
  const c = { x: 0, y: 0 };
  for (const id of ids) { c.x += f.positions[id].x; c.y += f.positions[id].y; }
  c.x /= ids.length; c.y /= ids.length;
  return c;
}
function selectionCenter(f) { return groupCenter(f, rotateIds()); }
function canRotate() { return !!activeFormation() && rotateIds().length >= 2; }
function rotateScopeFormations() {
  const fs = formations();
  const i = fs.indexOf(activeFormation());
  if (i < 0) return [];
  if (state.rotateScope === 'after') return fs.slice(i);
  if (state.rotateScope === 'all') return fs.slice();
  return [fs[i]];
}
function rotateWhoText() {
  const n = rotateIds().length;
  const who = state.selected.size ? `the ${n} selected dancers` : 'the whole formation';
  const where = state.rotateScope === 'after' ? ' in this and every later formation' : state.rotateScope === 'all' ? ' in every formation' : '';
  return who + where;
}
function setRotateMode(on) {
  state.rotateMode = on && canRotate();
  stageWrap.classList.toggle('rotating', state.rotateMode);
  const chip = $('#rotateChip');
  chip.classList.toggle('show', state.rotateMode);
  if (state.rotateMode) chip.innerHTML = `${ICONS.rotate}<span>Rotate mode — drag on the stage to turn ${rotateWhoText()} · they land on the grid (Alt = off grid) · Shift = free angle · Esc / R to finish</span>`;
  renderArrangeProps();
  drawStage();
}
function rotatePositions(f, starts, center, deg, snap = state.snap) {
  const a = (deg * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a);
  for (const id in starts) {
    const p = starts[id];
    const dx = p.x - center.x, dy = p.y - center.y;
    let q = { x: center.x + dx * cs - dy * sn, y: center.y + dx * sn + dy * cs };
    // land on the grid like a normal drag does (hold Alt while dragging to rotate freely)
    if (snap && deg) q = snapPoint(q);
    f.positions[id] = { x: Math.round(q.x * 1000) / 1000, y: Math.round(q.y * 1000) / 1000 };
  }
}
/** Snapshot of everything a rotation touches: each formation in scope, turning around its own group centre. */
function rotateItems() {
  const ids = rotateIds();
  return rotateScopeFormations().map((f) => {
    const starts = {};
    for (const id of ids) if (f.positions[id]) starts[id] = { ...f.positions[id] };
    return { f, starts, center: groupCenter(f, Object.keys(starts)) };
  });
}
function applyRotation(items, deg, snap = state.snap) { for (const it of items) rotatePositions(it.f, it.starts, it.center, deg, snap); }
/** Rotate by an exact angle (degrees, clockwise as seen on screen). */
function rotateSelection(deg) {
  if (!canRotate() || !deg) return;
  const items = rotateItems();
  mutate(() => applyRotation(items, deg));
}
function startRotateDrag(x, y) {
  const f = activeFormation();
  const center = selectionCenter(f);
  const cs = toScreen(center);
  state.drag = { type: 'rotate', items: rotateItems(), cs, a0: Math.atan2(y - cs.y, x - cs.x), deg: 0, undoPushed: false };
}
/** Ring + centre in rotate mode; otherwise a small grab handle above any selected group. */
function drawRotateOverlay() {
  state.rotHandle = null;
  const f = activeFormation();
  const dr = state.drag && state.drag.type === 'rotate' ? state.drag : null;
  if (!f || (!state.rotateMode && !dr && state.selected.size < 2)) return;
  const ids = rotateIds();
  if (ids.length < 2) return;
  const c = groupCenter(f, ids);
  const cs = dr ? dr.cs : toScreen(c);
  let r = 0;
  for (const id of ids) { const p = toScreen(f.positions[id]); r = Math.max(r, Math.hypot(p.x - cs.x, p.y - cs.y)); }
  r += dancerRadius() + 10;
  if (state.rotateMode || dr) {
    svgEl('circle', { cx: cs.x, cy: cs.y, r, class: 'rotate-ring' }, layerOverlay);
    svgEl('path', { d: `M${cs.x - 8} ${cs.y}H${cs.x + 8}M${cs.x} ${cs.y - 8}V${cs.y + 8}`, class: 'rotate-center' }, layerOverlay);
  }
  if (dr) {
    const a0 = dr.a0, a1 = dr.a0 + (dr.deg * Math.PI) / 180;
    const p0 = [cs.x + Math.cos(a0) * r, cs.y + Math.sin(a0) * r], p1 = [cs.x + Math.cos(a1) * r, cs.y + Math.sin(a1) * r];
    const large = Math.abs(dr.deg) > 180 ? 1 : 0, sweep = dr.deg > 0 ? 1 : 0;
    svgEl('path', { d: `M${cs.x} ${cs.y}L${p0[0]} ${p0[1]}A${r} ${r} 0 ${large} ${sweep} ${p1[0]} ${p1[1]}Z`, class: 'rotate-arc' }, layerOverlay);
    svgEl('line', { x1: cs.x, y1: cs.y, x2: p1[0], y2: p1[1], class: 'rotate-arm' }, layerOverlay);
    const n = dr.items.length;
    svgEl('text', { x: cs.x, y: cs.y - r - 10, class: 'rotate-label', 'text-anchor': 'middle' }, layerOverlay, `${Math.round(dr.deg)}°${n > 1 ? ` · ${n} formations` : ''}`);
    return;
  }
  // grab handle straight above the group (always available when 2+ dancers are selected)
  const above = cs.y - r - 18 >= 56;
  const hx = clamp(cs.x, 20, L.w - 20), hy = above ? cs.y - r - 18 : Math.min(L.h - 20, cs.y + r + 18);
  svgEl('line', { x1: cs.x, y1: above ? cs.y - r + 4 : cs.y + r - 4, x2: hx, y2: above ? hy + 8 : hy - 8, class: 'rotate-stem' }, layerOverlay);
  const g = svgEl('g', { class: 'rotate-handle', transform: `translate(${hx} ${hy})` }, layerOverlay);
  svgEl('title', {}, g, 'Drag to rotate the selected group (snaps to 15°, Shift = any angle)');
  svgEl('circle', { r: 11 }, g);
  svgEl('path', { d: 'M5.5 0A5.5 5.5 0 1 1 3.9 -3.9M5.5 -4.5V0H1', class: 'rotate-handle-ic' }, g);
  if (!state.rotateMode) svgEl('circle', { cx: cs.x, cy: cs.y, r: 3, class: 'rotate-dot' }, layerOverlay);
  state.rotHandle = { x: hx, y: hy };
}

// ---------------------------------------------------------------------------
// Mirror partners: when you move someone who stands opposite another dancer (same depth, other side
// of centre), offer to move the partner the mirrored way. Setting: ask / always / off.
// ---------------------------------------------------------------------------
function mirrorMode() { return localStorage.getItem('sf.autoMirror') || 'ask'; }
function setMirrorMode(m) { localStorage.setItem('sf.autoMirror', m); }
/** Pairs [moved, partner] in formation f, judged from the spots before the move. */
function findMirrorPartners(f, ids, before) {
  const g = gridStep();
  const tol = Math.max(0.25, Math.min(g.x, g.y) * 0.45);
  const moving = new Set(ids), used = new Set(), pairs = [];
  for (const id of ids) {
    const p = before[id];
    if (!p || Math.abs(p.x) < tol) continue;                // on the centre line: no partner
    let best = null, bd = Infinity;
    for (const d of project.dancers) {
      if (moving.has(d.id) || used.has(d.id)) continue;
      const q = f.positions[d.id];
      if (!q) continue;
      const dd = Math.hypot(q.x + p.x, q.y - p.y);
      if (dd <= tol && dd < bd) { bd = dd; best = d.id; }
    }
    if (best) { pairs.push([id, best]); used.add(best); }
  }
  return pairs;
}
function applyMirror(f, pairs) {
  for (const [a, b] of pairs) { const p = f.positions[a]; if (p) f.positions[b] = { x: -p.x, y: p.y }; }
}
let pendingMirror = null;
function hideMirrorChip() { pendingMirror = null; const c = $('#mirrorChip'); if (c) c.classList.remove('show'); }
/** Called after dancers were moved in formation f. before = their spots before the move (id → {x,y}). */
let lastMove = null;   // { f, ids, pairs } of the latest move: Tab mirrors it, even after the prompt has gone
function afterMove(f, ids, before, { inMutate = false } = {}) {
  const mode = mirrorMode();
  // keep the pairs while the same dancers keep being nudged
  let pairs;
  if (lastMove && lastMove.f === f && lastMove.ids.join() === ids.join()) pairs = lastMove.pairs;
  else pairs = findMirrorPartners(f, ids, before);
  lastMove = { f, ids, pairs };
  if (mode === 'off') return;
  if (!pairs.length) { hideMirrorChip(); return; }
  if (mode === 'always') {
    if (inMutate) applyMirror(f, pairs); else { applyMirror(f, pairs); markDirty(); }
    pendingMirror = { f, ids, pairs };
    showMirrorChip(pairs, true);
    return;
  }
  pendingMirror = { f, ids, pairs };
  showMirrorChip(pairs, false);
}
/** Tab: mirror the latest move for the partners (or, with no recent move, the selected dancers' nearest partners). */
function mirrorByTab() {
  const f = activeFormation();
  if (!f) return false;
  let pairs = lastMove && lastMove.f === f ? lastMove.pairs : null;
  if (!pairs || !pairs.length) {
    // no remembered move: partner = the closest dancer to each selected one's mirror spot (within about two grid squares)
    const g = gridStep(), tol = Math.max(g.x, g.y) * 2, sel = new Set(state.selected), used = new Set();
    pairs = [];
    for (const id of sel) {
      const p = f.positions[id]; if (!p || Math.abs(p.x) < g.x * 0.45) continue;
      let best = null, bd = Infinity;
      for (const d of project.dancers) {
        if (sel.has(d.id) || used.has(d.id)) continue;
        const q = f.positions[d.id]; if (!q) continue;
        const dd = Math.hypot(q.x + p.x, q.y - p.y);
        if (dd <= tol && dd < bd) { bd = dd; best = d.id; }
      }
      if (best) { pairs.push([id, best]); used.add(best); }
    }
  }
  if (!pairs.length) { flashNote('Nobody to mirror: move someone who has a partner on the other side of center, then press Tab'); return true; }
  mutate(() => applyMirror(f, pairs));
  pendingMirror = { f, ids: pairs.map((p) => p[0]), pairs };
  showMirrorChip(pairs, true);
  return true;
}
function showMirrorChip(pairs, done) {
  const c = $('#mirrorChip');
  const name = (id) => (project.dancers.find((d) => d.id === id) || {}).name || '?';
  const who = pairs.length === 1 ? name(pairs[0][1]) : `${pairs.length} partners`;
  c.innerHTML = done
    ? `<span>Mirrored for <b></b></span><button data-m="undo">Undo</button><button data-m="settings" title="Change in Arrange → Mirror partners">Settings</button>`
    : `<span>Mirror this for <b></b>?</span><button data-m="yes" class="on" title="Or press Tab">Mirror <kbd>Tab</kbd></button><button data-m="always">Always</button><button data-m="no" title="Don’t ask again (change in Arrange)">✕</button>`;
  c.querySelector('b').textContent = who;
  c.classList.remove('explain');
  if (!localStorage.getItem('sf.mirrorExplained')) {
    localStorage.setItem('sf.mirrorExplained', '1');
    c.insertAdjacentHTML('afterbegin', '<span class="mir-explain"></span>');
    c.classList.add('explain');
    c.querySelector('.mir-explain').textContent = `${pairs.length === 1 ? `${name(pairs[0][0])} and ${name(pairs[0][1])} are mirror partners` : 'These dancers have mirror partners'} (same depth, opposite sides of centre). `;
  }
  c.title = `Mirror partners stand at the same depth on opposite sides of centre. Set in Arrange → Mirror partners.\n${pairs.map(([a, b]) => `${name(a)} ↔ ${name(b)}`).join('\n')}`;
  c.onclick = (e) => {
    const m = e.target.dataset.m; if (!m) return;
    const pm = pendingMirror;
    if (m === 'yes' && pm) { mutate(() => applyMirror(pm.f, pm.pairs)); showMirrorChip(pm.pairs, true); return; }
    if (m === 'always' && pm) { setMirrorMode('always'); mutate(() => applyMirror(pm.f, pm.pairs)); showMirrorChip(pm.pairs, true); renderArrangeProps(); return; }
    if (m === 'no') { setMirrorMode('off'); renderArrangeProps(); flashNote('Won’t ask again — turn it back on in Arrange → Mirror partners'); }
    if (m === 'undo') undo();
    if (m === 'settings') setLeftTab('arrange');
    hideMirrorChip();
  };
  c.classList.add('show');
  clearTimeout(showMirrorChip.t);
  showMirrorChip.t = setTimeout(hideMirrorChip, done ? 4000 : 12000);
}

function hitDancer(x, y) {
  const R = dancerRadius() + 3;
  // while moving, the end spots come first: they are what gets edited
  for (const sp of state.endSpots || []) if (Math.hypot(sp.x - x, sp.y - y) <= R) return project.dancers.find((d) => d.id === sp.id);
  for (let i = project.dancers.length - 1; i >= 0; i--) {
    const d = project.dancers[i];
    const p = toScreen(dancerPos(d.id, state.time));
    if (Math.hypot(p.x - x, p.y - y) <= R) return d;
  }
  return null;
}
function hitHandle(x, y) {
  for (const h of state.handles || []) if (Math.hypot(h.x - x, h.y - y) <= 9) return h;
  return null;
}

function canvasPoint(e) {
  const r = stageWrap.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function selectionChanged() { if (state.rotateMode && !canRotate()) setRotateMode(false); renderDancerList(); renderSelectionProps(); renderFormationProps(); drawStage(); }

stageWrap.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  if (state.playing) pause();
  const { x, y } = canvasPoint(e);
  if (state.rotateMode) {
    if (!canRotate()) { setRotateMode(false); return; }
    startRotateDrag(x, y);
    return;
  }
  if (state.rotHandle && Math.hypot(x - state.rotHandle.x, y - state.rotHandle.y) <= 13 && canRotate()) {
    startRotateDrag(x, y);
    return;
  }
  const add = e.shiftKey || e.ctrlKey || e.metaKey;
  const d = hitDancer(x, y);
  const h = d ? null : hitHandle(x, y);
  if (h) {
    state.drag = { type: 'curve', id: h.id, pi: pathFormationIndex(), undoPushed: false };
    return;
  }
  if (d) {
    if (add) { state.selected.has(d.id) ? state.selected.delete(d.id) : state.selected.add(d.id); }
    else if (!state.selected.has(d.id)) { state.selected.clear(); state.selected.add(d.id); }
    const g = groupAt(d.id, state.time);
    const f = g || activeFormation();
    if (f && state.selected.has(d.id)) {
      const starts = {};
      // a dancer in a group formation right now moves their spot in that group; the others move in the main formation
      for (const id of state.selected) if ((groupAt(id, state.time) || null) === (g || null) && f.positions[id]) starts[id] = { ...f.positions[id] };
      // grabbed the moving dancer itself (not its dashed end spot) while dancers move: drop = their end spot
      const onSpot = (state.endSpots || []).some((sp) => sp.id === d.id && Math.hypot(sp.x - x, sp.y - y) <= dancerRadius() + 3);
      state.drag = { type: 'move', f, group: !!g, primary: d.id, starts, m0: toStage(x, y), px0: { x, y }, undoPushed: false, toCursor: !g && isMoving() && !onSpot };
    }
    if (pendingMirror) hideMirrorChip();
    selectionChanged();
    return;
  }
  state.drag = { type: 'marquee', x0: x, y0: y, x1: x, y1: y, add, base: new Set(add ? state.selected : []) };
  if (!add) state.selected.clear();
  selectionChanged();
});

stageWrap.addEventListener('mouseleave', () => { if (state.hover) { state.hover = null; drawStage(); } });

window.addEventListener('mousemove', (e) => {
  const dr = state.drag;
  if (!dr) {
    if (stageWrap.contains(e.target)) {
      const { x, y } = canvasPoint(e);
      const d = hitDancer(x, y);
      const onRot = state.rotHandle && Math.hypot(x - state.rotHandle.x, y - state.rotHandle.y) <= 13;
      stageWrap.style.cursor = onRot ? 'alias' : d ? 'grab' : hitHandle(x, y) ? 'move' : 'default';
      const hv = d ? d.id : null;
      if (hv !== state.hover) { state.hover = hv; drawStage(); }
    }
    return;
  }
  if (dr.type === 'rotate') {
    const { x, y } = canvasPoint(e);
    let deg = ((Math.atan2(y - dr.cs.y, x - dr.cs.x) - dr.a0) * 180) / Math.PI;
    while (deg > 180) deg -= 360;
    while (deg < -180) deg += 360;
    if (!e.shiftKey) deg = Math.round(deg / 15) * 15;
    if (!dr.undoPushed) { if (!deg) return; pushUndo(); dr.undoPushed = true; }
    dr.deg = deg;
    // screen and stage share orientation (audience at top is a 180° turn), so the angle carries over
    applyRotation(dr.items, deg, state.snap && !e.altKey);
    drawStage();
    return;
  }
  if (dr.type === 'move') {
    const { x, y } = canvasPoint(e);
    const m = toStage(x, y);
    let dx = m.x - dr.m0.x, dy = m.y - dr.m0.y;
    if (!dr.undoPushed) { if (Math.hypot(x - dr.px0.x, y - dr.px0.y) < 2) return; pushUndo(); dr.undoPushed = true; }
    const ps = dr.starts[dr.primary];
    // normally the grab offset is kept; a dancer grabbed mid-move lands exactly where you let go
    let target = clampToArea(dr.toCursor ? { x: m.x, y: m.y } : { x: ps.x + dx, y: ps.y + dy });
    if (state.snap && !e.altKey) target = snapPoint(target);
    dx = target.x - ps.x; dy = target.y - ps.y;
    for (const id in dr.starts) {
      const s = dr.starts[id];
      dr.f.positions[id] = clampToArea({ x: s.x + dx, y: s.y + dy });
    }
    stageWrap.style.cursor = 'grabbing';
    stageWrap.classList.add('dragging');
    drawStage();
  } else if (dr.type === 'curve') {
    const fs = formations();
    const from = fs[dr.pi - 1], to = fs[dr.pi];
    if (!from || !to) return;
    if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
    const { x, y } = canvasPoint(e);
    const hp = toStage(x, y);
    const a = posIn(from, dr.id), b = posIn(to, dr.id);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    // handle sits at bezier midpoint = M + 0.5*offset
    to.paths[dr.id] = { curved: true, dx: 2 * (hp.x - mx), dy: 2 * (hp.y - my) };
    drawStage();
  } else if (dr.type === 'marquee') {
    const { x, y } = canvasPoint(e);
    dr.x1 = x; dr.y1 = y;
    const rx0 = Math.min(dr.x0, dr.x1), rx1 = Math.max(dr.x0, dr.x1), ry0 = Math.min(dr.y0, dr.y1), ry1 = Math.max(dr.y0, dr.y1);
    state.selected = new Set(dr.base);
    for (const d of project.dancers) {
      const p = toScreen(dancerPos(d.id, state.time));
      if (p.x >= rx0 && p.x <= rx1 && p.y >= ry0 && p.y <= ry1) state.selected.add(d.id);
    }
    drawStage();
  } else if (dr.type === 'tl-block' || dr.type === 'tl-scrub' || dr.type === 'tl-clip' || dr.type === 'tl-edit' || dr.type === 'tl-timing' || dr.type === 'tl-group' || dr.type === 'tl-layer') {
    timelineDragMove(e);
  }
});

window.addEventListener('mouseup', () => {
  const dr = state.drag;
  if (!dr) return;
  state.drag = null;
  stageWrap.classList.remove('dragging');
  if (dr.undoPushed) markDirty();
  if (dr.type === 'tl-block') timelineDragEnd(dr);
  if (dr.type === 'tl-clip' && !dr.moved) { setTime(dr.c.start); setLeftTab('choreo'); }
  if (dr.type === 'move' && dr.undoPushed && !dr.group) { pendingMirror = null; afterMove(dr.f, Object.keys(dr.starts), dr.starts); }
  renderAll();
  if (dr.type === 'tl-edit' && !dr.moved) openEditPop(dr.c.id, dr.r.id);
  if (dr.type === 'tl-timing' && !dr.moved) { setTime(dr.base[dr.lead].s + 0.01); }
  if (dr.type === 'tl-layer' && !dr.moved) { if (state.time < dr.L.start || state.time >= dr.L.start + dr.L.duration) setTime(dr.L.start + 0.01); openLayerPop(dr.L.id); }
  if (dr.type === 'tl-layer' && dr.moved && window.StageChoreo) window.StageChoreo.render();
  if (dr.type === 'tl-group' && dr.moved) { placeGroupTrack(dr.g); compactGroupTracks(); renderGroupsLane(); }
  if (dr.type === 'tl-group' && !dr.moved) {
    const g = dr.g;
    if (state.time < groupInStart(g) || state.time > g.end + g.outLen) setTime(g.start + 0.01);
    state.selected = new Set(g.dancerIds); selectionChanged();
    openGroupPop(g.id);
  }
  if (dr.type === 'tl-timing' && dr.moved) renderTimelineBlocks();
});

stageWrap.addEventListener('dblclick', (e) => {
  const { x, y } = canvasPoint(e);
  const d = hitDancer(x, y);
  if (!d) return;
  setLeftTab('dancers');
  const input = document.querySelector(`#dancerList li[data-id="${d.id}"] input[type=text]`);
  if (input) { input.focus(); input.select(); }
});

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------
const tlScroll = $('#tlScroll');
const tlContent = $('#tlContent');
const tlTrack = $('#tlTrack');
const tlCanvas = $('#tlCanvas');
const ROW_RULER = 26, ROW_WAVE = 60;

function renderTimelineBlocks() {
  const fs = formations();
  const pps = state.pps;
  tlContent.style.width = `${Math.ceil(timelineDuration() * pps)}px`;
  tlTrack.innerHTML = '';
  const cur = panelFormationIndex();
  fs.forEach((f, i) => {
    const moveStart = i > 0 ? fs[i - 1].end : f.start;
    const moveDur = f.start - moveStart, holdDur = f.end - f.start;
    const moveW = moveDur * pps, holdW = holdDur * pps;
    const b = document.createElement('div');
    b.className = 'tl-block' + (i === cur ? ' active' : '') + (i === 0 ? ' first' : '') + (f.draftId ? ' draft' : '');
    b.dataset.id = f.id;
    b.style.left = `${moveStart * pps}px`;
    b.style.width = `${Math.max(4, moveW + holdW)}px`;
    b.title = `${f.name}\n` + (i > 0 ? `Movement: ${fmtT(moveStart)} → ${fmtT(f.start)} (${fmtLen(moveStart, f.start)})\n` : '') +
      `Hold: ${fmtT(f.start)} → ${fmtT(f.end)} (${fmtLen(f.start, f.end)})\nDrag the divider to set when dancers arrive, the right edge to set when they leave.\nDouble-click to rename.`;
    b.innerHTML = '<div class="seg-move"><span class="lbl"></span></div><div class="seg-hold"><span class="name"></span><span class="dur"></span></div>' +
      (i > 0 ? '<div class="h a" title="Arrival — drag to change how long the movement takes"></div>' : '<div class="h l" title="Start"></div>') +
      '<div class="h r" title="End — when the movement to the next formation starts"></div>';
    const mv = b.querySelector('.seg-move');
    mv.style.width = `${moveW}px`;
    if (moveW > 64) mv.querySelector('.lbl').textContent = `move ${fmtLen(moveStart, f.start)}`;
    else if (moveW > 30) mv.querySelector('.lbl').textContent = useCounts() ? fmtLen(moveStart, f.start) : `${fmtNum(moveDur, 1)}s`;
    b.querySelector('.name').textContent = `${i + 1}. ${f.name}`;
    if (holdW > 120) b.querySelector('.dur').textContent = useCounts() ? `${countLabel(f.start)} · ${fmtLen(f.start, f.end)}` : `${fmtNum(holdDur)}s`;
    if (i > 0) b.querySelector('.h.a').style.left = `${moveW - 5}px`;
    const nt = i > 0 ? Object.keys(f.timing || {}).filter((id) => project.dancers.some((d) => d.id === id)).length : 0;
    if (nt) {
      const tb = document.createElement('span'); tb.className = 'layer-badge timing-badge';
      tb.textContent = `⏱ ${nt}`;
      tb.title = `${nt} dancer${nt === 1 ? ' moves' : 's move'} in on their own timing: ` + Object.keys(f.timing).map(nameOfId).filter(Boolean).join(', ');
      b.querySelector('.seg-hold').insertBefore(tb, b.querySelector('.dur'));
    }
    const nl = (f.layers || []).filter((l) => !l.hidden).length;
    if (nl) {
      const lb = document.createElement('span'); lb.className = 'layer-badge';
      lb.textContent = `${nl} layer${nl === 1 ? "" : "s"}`; lb.title = (f.layers || []).filter((l) => !l.hidden).map((l) => l.name).join(', ');
      b.querySelector('.seg-hold').insertBefore(lb, b.querySelector('.dur'));
    }
    b.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.detail === 2) { e.stopPropagation(); renameFormation(f); return; }
      timelineBlockDown(e, f);
    });
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      const idx = formations().indexOf(f);
      const D = f.draftId ? draftById(f.draftId) : null;
      showMenu(e.clientX, e.clientY, timelineMenuItems(idx), `${idx + 1}. ${f.name}${D ? ` · ${D.name}` : ''} · ${fmtT(f.start)} – ${fmtT(f.end)}`);
    });
    tlTrack.appendChild(b);
  });
  renderDraftsLane();
  renderGroupsLane();
  renderTimingLane(true);
  renderChoreoTrack();
}

/* ---------- Groups lane: group formations, one row per track ---------- */
function renderGroupsLane() {
  const el = $('#tlGroups');
  if (!el) return;
  const list = groups();
  const tracks = list.reduce((m, g) => Math.max(m, g.track), 0);
  document.body.classList.toggle('has-groups', list.length > 0);
  document.body.style.setProperty('--groups-h', `${Math.max(1, tracks) * 24 + 4}px`);
  el.innerHTML = '';
  const pps = state.pps;
  for (const g of list) {
    const a = groupInStart(g), z = g.end + g.outLen;
    const b = document.createElement('div');
    b.className = 'tl-group' + (state.selectedGroup === g.id ? ' sel' : '');
    b.dataset.id = g.id;
    b.style.left = `${a * pps}px`; b.style.width = `${Math.max(12, (z - a) * pps)}px`;
    b.style.top = `${2 + (g.track - 1) * 24}px`;
    b.innerHTML = '<div class="g-in"></div><div class="g-hold"><span class="el"></span></div><div class="g-out"></div>' +
      '<div class="gh" data-h="in" title="Drag: when they start moving in"></div><div class="gh" data-h="start" title="Drag: when they arrive"></div>' +
      '<div class="gh" data-h="end" title="Drag: when they leave"></div><div class="gh" data-h="out" title="Drag: when they are back with everyone"></div>';
    b.querySelector('.g-in').style.width = `${g.inLen * pps}px`;
    b.querySelector('.g-hold').style.width = `${Math.max(4, (g.end - g.start) * pps)}px`;
    b.querySelector('.g-out').style.width = `${g.outLen * pps}px`;
    const hs = b.querySelectorAll('.gh');
    const hx = [0, g.inLen * pps, (g.end - a) * pps, (z - a) * pps];
    hs.forEach((h, k) => { h.style.left = `${hx[k] - 3}px`; });
    const who = g.dancerIds.length > 3 ? `${g.dancerIds.length} dancers` : g.dancerIds.map(nameOfId).join(', ');
    b.querySelector('.el').textContent = `${g.name} · ${who}`;
    b.title = `${g.name} — only ${g.dancerIds.map(nameOfId).join(', ')}\nMove in ${fmtT(a)} → arrive ${fmtT(g.start)} · hold to ${fmtT(g.end)} · back with everyone by ${fmtT(z)}\nEveryone else keeps doing the main formations.\nDrag to move · drag the lines to change when they move in, arrive, leave and get back · click to edit · right-click for more`;
    b.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      if (state.playing) pause();
      closeEditPop();
      state.selectedGroup = g.id; state.selectedEdit = null;
      const mode = e.target.dataset.h || 'move';
      state.drag = { type: 'tl-group', g, mode, x0: e.clientX, s0: g.start, e0: g.end, in0: g.inLen, out0: g.outLen, moved: false, undoPushed: false };
      for (const x of el.querySelectorAll('.tl-group.sel')) x.classList.remove('sel');
      b.classList.add('sel');
    });
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      state.selectedGroup = g.id;
      const sel = [...state.selected];
      showMenu(e.clientX, e.clientY, [
        { label: 'Edit…', action: () => openGroupPop(g.id) },
        { label: 'Go to it', action: () => { setTime(g.start + 0.01); followPlayhead(true); } },
        { label: `Select its ${g.dancerIds.length} dancer${g.dancerIds.length === 1 ? '' : 's'}`, action: () => { state.selected = new Set(g.dancerIds); selectionChanged(); } },
        { section: 'Who’s in it' },
        { label: 'Use the selected dancers', disabled: !sel.length, action: () => setGroupMembers(g.id, sel) },
        { label: 'Add the selected dancers', disabled: !sel.some((id) => !g.dancerIds.includes(id)), action: () => setGroupMembers(g.id, [...new Set([...g.dancerIds, ...sel])]) },
        { label: 'Take the selected dancers out', disabled: !sel.some((id) => g.dancerIds.includes(id)) || sel.filter((id) => g.dancerIds.includes(id)).length >= g.dancerIds.length, action: () => setGroupMembers(g.id, g.dancerIds.filter((id) => !sel.includes(id))) },
        { sep: true },
        { label: 'Duplicate (straight after it)', action: () => { const n = { ...g, id: uid(), name: `${g.name} (copy)`, dancerIds: [...g.dancerIds], positions: JSON.parse(JSON.stringify(g.positions)), start: g.end + g.inLen, end: g.end + g.inLen + (g.end - g.start) }; mutate(() => { groups().push(n); placeGroupTrack(n); }); } },
        { label: 'Delete', key: 'Delete', danger: true, action: () => deleteGroup(g.id) }
      ], `${g.name} · ${fmtT(g.start)} – ${fmtT(g.end)}`);
    });
    el.appendChild(b);
  }
}
/** Put a group on the lowest track where it doesn't overlap another group (in time, including moving in and back). */
function placeGroupTrack(g) {
  const a = groupInStart(g), z = g.end + g.outLen;
  for (let k = 1; k < 50; k++) {
    if (!groups().some((q) => q !== g && q.track === k && groupInStart(q) < z - 1e-6 && q.end + q.outLen > a + 1e-6)) { g.track = k; return; }
  }
}
function compactGroupTracks() {
  const used = [...new Set(groups().map((g) => g.track))].sort((x, y) => x - y);
  for (const g of groups()) g.track = used.indexOf(g.track) + 1;
}
function groupDragMove(e) {
  const dr = state.drag, g = dr.g;
  const dx = e.clientX - dr.x0;
  if (!dr.moved && Math.abs(dx) < 3) return;
  if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
  dr.moved = true;
  const dt = dx / state.pps, MIN = 0.2, sn = (v) => snapTime(v, e.shiftKey);
  const R = (v) => Math.round(v * 1000) / 1000;
  if (dr.mode === 'move') {
    const start = Math.max(dr.in0, sn(dr.s0 + dt));
    g.start = R(start); g.end = R(start + dr.e0 - dr.s0);
  } else if (dr.mode === 'in') g.inLen = R(clamp(dr.s0 - sn(dr.s0 - dr.in0 + dt), 0, dr.s0));
  else if (dr.mode === 'start') { const st = clamp(sn(dr.s0 + dt), dr.s0 - dr.in0, dr.e0 - MIN); g.start = R(st); g.inLen = R(st - (dr.s0 - dr.in0)); }
  else if (dr.mode === 'end') g.end = R(clamp(sn(dr.e0 + dt), g.start + MIN, Infinity));
  else g.outLen = R(clamp(sn(dr.e0 + dr.out0 + dt) - g.end, 0, 120));
  renderGroupsLane();
  drawStage();
}
function setGroupMembers(gid, ids) {
  const g = groups().find((x) => x.id === gid);
  if (!g || !ids.length) return;
  mutate(() => {
    for (const id of ids) if (!g.positions[id]) g.positions[id] = { ...dancerPos(id, g.start) };
    g.dancerIds = ids.filter((id) => project.dancers.some((d) => d.id === id));
    for (const id of Object.keys(g.positions)) if (!g.dancerIds.includes(id)) delete g.positions[id];
  });
}
function deleteGroup(gid) {
  closeEditPop();
  mutate(() => { project.groups = groups().filter((g) => g.id !== gid); compactGroupTracks(); });
  if (state.selectedGroup === gid) state.selectedGroup = null;
}
/** Give some dancers their own formation from the playhead: they move in, hold, and go back, while everyone else carries on. */
function newGroupFormation(ids = [...state.selected]) {
  ids = ids.filter((id) => project.dancers.some((d) => d.id === id));
  if (!ids.length) { flashNote('Select the dancers who get their own formation first (click them, or drag a box around them).'); return; }
  const t0 = roundStep(state.time);
  let n = groups().length + 1;
  while (groups().some((g) => g.name === `Group ${n}`)) n++;
  const g = { id: uid(), name: `Group ${n}`, track: 1, dancerIds: ids, inLen: GROUP_IN, outLen: GROUP_OUT, start: t0 + GROUP_IN, end: t0 + GROUP_IN + 4, positions: {} };
  for (const id of ids) g.positions[id] = { ...dancerPos(id, g.start) };
  mutate(() => { groups().push(g); placeGroupTrack(g); });
  state.selectedGroup = g.id;
  state.selected = new Set(ids);
  setTime(g.start + 0.01);
  followPlayhead(true);
  selectionChanged();
  flashNote(`${g.name}: drag ${ids.length === 1 ? nameOfId(ids[0]) : 'these dancers'} to their spots. Only they change; everyone else keeps going. Drag the bar in the Groups row to change when.`);
  openGroupPop(g.id);
}
/** The editor for a group formation (opens on click): name, who, and when. */
function openGroupPop(gid) {
  closeEditPop();
  const pop = document.createElement('div'); pop.className = 'pop edit-pop group-pop';
  pop.addEventListener('mousedown', (e) => e.stopPropagation());
  pop.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeEditPop(); });
  document.body.appendChild(pop);
  const find = () => groups().find((x) => x.id === gid);
  const change = (fn) => { const g = find(); if (!g) return; mutate(() => fn(g)); build(); };
  function build() {
    const g = find();
    if (!g) { closeEditPop(); return; }
    pop.innerHTML = '';
    const head = document.createElement('div'); head.className = 'pop-title ep-head';
    head.innerHTML = '<span>Group formation</span><button class="x" title="Close">✕</button>';
    head.lastChild.onclick = closeEditPop;
    pop.appendChild(head);
    const name = document.createElement('input'); name.type = 'text'; name.value = g.name; name.className = 'ep-name';
    name.addEventListener('change', () => { const v = name.value.trim(); if (v) change((x) => { x.name = v; }); });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') name.blur(); });
    pop.appendChild(name);
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'muted small ep-note', textContent: 'Only these dancers do this formation. Everyone else keeps doing the main formations, and these dancers go back to them afterwards.' }));
    const timeIn = (label, val, set) => {
      const w = document.createElement('label'); w.className = 'mir-time';
      w.innerHTML = '<span></span><input type="text">';
      w.firstChild.textContent = label;
      const i = w.lastChild; i.value = fmtT(val);
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
      i.addEventListener('change', () => { const v = useCounts() ? parseCount(i.value) : parseFloat(i.value); if (v != null && Number.isFinite(v)) set(v); else build(); });
      return w;
    };
    const r1 = document.createElement('div'); r1.className = 'mir-row ep-times';
    r1.append(timeIn('Move in', groupInStart(g), (v) => change((x) => { x.inLen = clamp(x.start - v, 0, x.start); })),
      timeIn('Arrive', g.start, (v) => change((x) => { const a = groupInStart(x); x.start = clamp(v, a, x.end - 0.2); x.inLen = x.start - a; })));
    const r2 = document.createElement('div'); r2.className = 'mir-row ep-times';
    r2.append(timeIn('Leave', g.end, (v) => change((x) => { x.end = Math.max(x.start + 0.2, v); })),
      timeIn('Back by', g.end + g.outLen, (v) => change((x) => { x.outLen = Math.max(0, v - x.end); })));
    pop.append(r1, r2);
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Who' }));
    const who = document.createElement('div'); who.className = 'ep-who';
    for (const d of project.dancers) {
      const on = g.dancerIds.includes(d.id);
      who.appendChild(btn(d.name, () => { const ids = on ? g.dancerIds.filter((x) => x !== d.id) : [...g.dancerIds, d.id]; if (ids.length) { setGroupMembers(gid, ids); build(); } },
        { cls: 'ep-chip' + (on ? ' on' : ''), title: on ? 'Click to take them out of this group formation' : 'Click to add them' }));
    }
    pop.appendChild(who);
    const foot = document.createElement('div'); foot.className = 'ep-foot';
    foot.append(btn('Go to it', () => { setTime(g.start + 0.01); followPlayhead(true); state.selected = new Set(g.dancerIds); selectionChanged(); }, { cls: 'text-btn' }),
      btn('Delete', () => deleteGroup(gid), { cls: 'text-btn danger' }));
    pop.appendChild(foot);
    place();
  }
  function place() {
    const bar = document.querySelector(`.tl-group[data-id="${gid}"]`);
    const rc = bar ? bar.getBoundingClientRect() : { left: innerWidth / 2 - 150, top: innerHeight - 220 };
    pop.style.left = `${clamp(rc.left + 10, 8, innerWidth - pop.offsetWidth - 8)}px`;
    pop.style.top = `${clamp(rc.top - pop.offsetHeight - 6, 8, innerHeight - pop.offsetHeight - 8)}px`;
  }
  build();
  renderGroupsLane();
  place();
}

/* ---------- Timing lane: the selected dancers' own moves, trimmed and slid like clips in a video editor ---------- */
let timingKey = '';
function renderTimingLane(force) {
  const el = $('#tlTiming');
  if (!el) return;
  const ids = [...state.selected].filter((id) => project.dancers.some((d) => d.id === id));
  const fs = formations();
  // only when asked for (right-click → Fine-tune their move timing) or when they already have their own timing
  if (!ids.length) state.showTiming = false;
  const show = ids.length > 0 && fs.length > 1 && (state.showTiming || ids.some((id) => hasOwnTiming(id, fs)));
  const key = show ? JSON.stringify([ids, state.pps, fs.map((f) => [f.start, f.end, ids.map((id) => f.timing && f.timing[id])]), state.selTimingJ]) : '';
  if (!force && key === timingKey) return;
  timingKey = key;
  document.body.classList.toggle('has-timing', show);
  el.innerHTML = '';
  if (!show) return;
  const lbl = $('#tlTimingLbl');
  if (lbl) { lbl.textContent = ids.length === 1 ? nameOfId(ids[0]) : `${ids.length} selected`; lbl.title = `When ${ids.length === 1 ? nameOfId(ids[0]) : 'the selected dancers'} move. Drag a bar to move earlier or later than everyone else, drag its ends to change how long the move takes.`; }
  const pps = state.pps;
  const lead = ids[0], mv = ownMoves(lead, fs);
  const all = ids.map((id) => ownMoves(id, fs));
  for (let j = 1; j < fs.length; j++) {
    const m = mv[j];
    const differs = all.some((x) => Math.abs(x[j].s - m.s) > 1e-3 || Math.abs(x[j].e - m.e) > 1e-3);
    const own = all.some((x) => x[j].own);
    const b = document.createElement('div');
    b.className = 'tl-timing' + (own ? ' own' : '') + (differs ? ' mixed' : '') + (state.selTimingJ === j ? ' sel' : '');
    b.style.left = `${m.s * pps}px`;
    b.style.width = `${Math.max(8, (m.e - m.s) * pps)}px`;
    b.innerHTML = '<div class="eh l"></div><span class="el"></span><div class="eh r"></div>';
    b.querySelector('.el').textContent = `→ ${fs[j].name}`;
    const d = m.s - fs[j - 1].end, a = m.e - fs[j].start;
    const rel = (x, early, late) => (Math.abs(x) < 1e-3 ? 'with everyone' : `${fmtNum(Math.abs(x), 2)}s ${x < 0 ? early : late}`);
    b.title = `${ids.length === 1 ? nameOfId(lead) : `${ids.length} selected`} → ${fs[j].name}\nLeave ${fmtT(m.s)} (${rel(d, 'early', 'late')}) · arrive ${fmtT(m.e)} (${rel(a, 'early', 'late')})` +
      (differs ? '\nThe selected dancers have different timings here; dragging shifts each of them by the same amount.' : '') +
      '\nDrag to move earlier or later · drag an end to change when they leave or arrive · right-click to reset';
    b.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      if (state.playing) pause();
      state.selTimingJ = j;
      const mode = e.target.classList.contains('l') ? 'l' : e.target.classList.contains('r') ? 'r' : 'move';
      const base = {};
      for (const id of ids) { const o = ownMoves(id, fs); base[id] = { s: o[j].s, e: o[j].e, lo: o[j - 1] ? o[j - 1].e : 0, hi: o[j + 1] ? o[j + 1].s : Infinity }; }
      state.drag = { type: 'tl-timing', j, ids, mode, x0: e.clientX, base, lead, moved: false, undoPushed: false };
      for (const x of el.querySelectorAll('.tl-timing.sel')) x.classList.remove('sel');
      b.classList.add('sel');
    });
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      const who = ids.length === 1 ? nameOfId(lead) : `the ${ids.length} selected`;
      showMenu(e.clientX, e.clientY, [
        { label: 'Go to the start of this move', action: () => { setTime(m.s + 0.01); followPlayhead(true); } },
        { label: `Move with everyone again`, disabled: !own, title: 'Leave and arrive at the formation’s own times', action: () => mutate(() => { for (const id of ids) if (fs[j].timing) delete fs[j].timing[id]; }) },
        { label: `Reset all of ${who}’s timings`, action: () => mutate(() => { for (const f of fs) for (const id of ids) if (f.timing) delete f.timing[id]; }) },
        { sep: true },
        { label: 'Leave with everyone, keep when they arrive', disabled: !own, action: () => mutate(() => { for (const id of ids) setOwnTiming(fs, j, id, fs[j - 1].end, ownMoves(id, fs)[j].e); }) },
        { label: 'Arrive with everyone, keep when they leave', disabled: !own, action: () => mutate(() => { for (const id of ids) setOwnTiming(fs, j, id, ownMoves(id, fs)[j].s, fs[j].start); }) }
      ], `${who} → ${fs[j].name}`);
    });
    el.appendChild(b);
  }
}
/** Set a dancer's own leave / arrive times for the move into formation j (dropped when it matches everyone's). */
function setOwnTiming(fs, j, id, s, e) {
  const f = fs[j];
  const ds = Math.round((s - fs[j - 1].end) * 1000) / 1000, de = Math.round((e - f.start) * 1000) / 1000;
  f.timing ||= {};
  if (Math.abs(ds) < 1e-3 && Math.abs(de) < 1e-3) delete f.timing[id];
  else f.timing[id] = { ds, de };
}
function timingDragMove(e) {
  const dr = state.drag;
  const dx = e.clientX - dr.x0;
  if (!dr.moved && Math.abs(dx) < 3) return;
  if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
  dr.moved = true;
  const fs = formations(), j = dr.j, MIN = 0.1;
  const L = dr.base[dr.lead];
  // snap the edge being dragged for the lead dancer, then shift everyone selected by the same amount
  let delta;
  if (dr.mode === 'move') delta = snapTime(L.s + dx / state.pps, e.shiftKey) - L.s;
  else if (dr.mode === 'l') delta = snapTime(L.s + dx / state.pps, e.shiftKey) - L.s;
  else delta = snapTime(L.e + dx / state.pps, e.shiftKey) - L.e;
  for (const id of dr.ids) {
    const B = dr.base[id];
    let s = B.s, en = B.e;
    if (dr.mode === 'move') { const len = B.e - B.s; s = clamp(B.s + delta, B.lo, Math.max(B.lo, B.hi - len)); en = s + len; }
    else if (dr.mode === 'l') s = clamp(B.s + delta, B.lo, B.e - MIN);
    else en = clamp(B.e + delta, B.s + MIN, B.hi);
    setOwnTiming(fs, j, id, s, en);
  }
  renderTimingLane(true);
  drawStage();
}

// ---------- Choreo lane (pose clips placed on dancers) ----------
function clipById(id) { return state.clips.find((c) => c.id === id); }
function renderChoreoTrack() {
  const el = $('#tlChoreo');
  el.innerHTML = '';
  const pps = state.pps;
  const items = [...project.choreo].sort((a, b) => a.start - b.start);
  const laneEnds = [];
  const lane = new Map();
  for (const c of items) {
    let l = laneEnds.findIndex((end) => end <= c.start + 1e-6);
    if (l < 0) { l = laneEnds.length; laneEnds.push(0); }
    laneEnds[l] = c.start + c.duration;
    lane.set(c.id, l);
  }
  const lanes = Math.max(1, laneEnds.length);
  // each clip's edits stack in rows under its name; the row grows to fit them
  const editRows = new Map(), laneRows = Array(lanes).fill(0);
  for (const c of items) {
    const ends = [], rows = new Map();
    for (const e of choreoEdits(c).map((x) => ({ ...x, sp: editSpan(c, x.kind, x.r) })).sort((x, y) => x.sp[0] - y.sp[0])) {
      let k = ends.findIndex((end) => end <= e.sp[0] + 1e-6);
      if (k < 0) { k = ends.length; ends.push(0); }
      ends[k] = e.sp[1]; rows.set(e.r.id, k);
    }
    editRows.set(c.id, rows);
    laneRows[lane.get(c.id)] = Math.max(laneRows[lane.get(c.id)], ends.length);
  }
  const ROW = 13, HEAD = 17;
  const anyEdits = laneRows.some(Boolean);
  const laneH = laneRows.map((n) => (n ? HEAD + Math.min(n, 6) * ROW + 2 : anyEdits || lanes > 1 ? 20 : 26));
  const laneTop = laneH.map((_, l) => 3 + laneH.slice(0, l).reduce((x, y) => x + y, 0));
  // choreo layers: their own lanes under the placed moves
  const layers = [...choreoLayers()].sort((a, b) => a.start - b.start), layEnds = [], layLane = new Map();
  for (const L of layers) { let k = layEnds.findIndex((e) => e <= L.start + 1e-6); if (k < 0) { k = layEnds.length; layEnds.push(0); } layEnds[k] = L.start + L.duration; layLane.set(L.id, k); }
  const LAYER_H = 20, layTop = (items.length ? laneTop[lanes - 1] + laneH[lanes - 1] : 3) + 2;
  document.body.style.setProperty('--choreo-h', `${Math.max(30, layTop + layEnds.length * LAYER_H + 3)}px`);
  for (const L of layers) {
    const clip = clipById(L.clipId);
    const b = document.createElement('div');
    b.className = 'tl-clip tl-layer' + (state.selectedLayer === L.id ? ' sel' : '') + (clip ? '' : ' missing');
    b.dataset.id = L.id;
    b.style.left = `${L.start * pps}px`; b.style.width = `${Math.max(10, L.duration * pps)}px`;
    b.style.top = `${layTop + layLane.get(L.id) * LAYER_H}px`; b.style.height = `${LAYER_H - 2}px`;
    const who = L.dancerIds.length > 3 ? `${L.dancerIds.length} dancers` : L.dancerIds.map(nameOfId).join(', ');
    b.innerHTML = '<div class="h l"></div><span class="lbl"></span><div class="h r"></div>';
    b.querySelector('.lbl').textContent = `◆ ${clip ? clip.name : 'Missing clip'}${L.mirror ? ' (mirrored)' : ''} · ${who}`;
    b.title = `Choreo layer: ${clip ? clip.name : 'Missing clip'} (video ${fmtNum(L.offset, 1)}–${fmtNum(L.offset + L.duration, 1)} s)\n${fmtT(L.start)} – ${fmtT(L.start + L.duration)} · ${L.dancerIds.map(nameOfId).join(', ')}\nThey go straight back to their usual move when it ends.\nDrag to move · drag the left end to trim the start of the video, the right end to trim its end · click to edit`;
    b.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      if (state.playing) pause();
      closeEditPop();
      state.selectedLayer = L.id; state.selectedEdit = null; state.selectedGroup = null; state.selectedChoreo = null;
      const mode = e.target.classList.contains('l') ? 'l' : e.target.classList.contains('r') ? 'r' : 'move';
      state.drag = { type: 'tl-layer', L, mode, x0: e.clientX, s0: L.start, d0: L.duration, o0: L.offset, moved: false, undoPushed: false };
      for (const x of el.querySelectorAll('.tl-clip.sel')) x.classList.remove('sel');
      b.classList.add('sel');
    });
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      state.selectedLayer = L.id;
      const sel = [...state.selected].filter((id) => project.dancers.some((d) => d.id === id));
      showMenu(e.clientX, e.clientY, [
        { label: 'Edit…', action: () => openLayerPop(L.id) },
        { label: 'Go to its start', action: () => { setTime(L.start + 0.01); followPlayhead(true); } },
        { label: `Select its ${L.dancerIds.length} dancer${L.dancerIds.length === 1 ? '' : 's'}`, action: () => { state.selected = new Set(L.dancerIds); selectionChanged(); } },
        { label: 'Put it on the selected dancers', disabled: !sel.length, action: () => mutate(() => { L.dancerIds = sel; }) },
        { label: L.mirror ? 'Un-mirror' : 'Mirror', action: () => mutate(() => { L.mirror = !L.mirror; }) },
        { label: 'Duplicate (straight after it)', action: () => mutate(() => { choreoLayers().push({ ...L, id: uid(), dancerIds: [...L.dancerIds], start: L.start + L.duration }); }) },
        { sep: true },
        { label: 'Delete', key: 'Delete', danger: true, action: () => deleteChoreoLayer(L.id) }
      ], `Choreo layer · ${fmtT(L.start)} – ${fmtT(L.start + L.duration)}`);
    });
    el.appendChild(b);
  }
  if (!items.length && !layers.length) {
    const hint = document.createElement('div');
    hint.className = 'tl-choreo-hint';
    hint.textContent = 'Move clips you place on dancers (Choreo tab) appear here';
    el.appendChild(hint);
  }
  for (const c of items) {
    const clip = clipById(c.clipId);
    const b = document.createElement('div');
    b.className = 'tl-clip' + (state.selectedChoreo === c.id ? ' sel' : '') + (clip ? '' : ' missing') + (editRows.get(c.id).size ? ' has-edits' : '');
    b.style.left = `${c.start * pps}px`;
    b.style.width = `${Math.max(6, c.duration * pps)}px`;
    b.style.top = `${laneTop[lane.get(c.id)]}px`;
    b.style.height = `${laneH[lane.get(c.id)] - 2}px`;
    const names = c.dancerIds.map((id) => (project.dancers.find((d) => d.id === id) || {}).name).filter(Boolean);
    b.title = `${clip ? clip.name : 'Missing clip'}\n${fmtTime(c.start)} – ${fmtTime(c.start + c.duration)}\nOn: ${names.join(', ') || 'nobody'}\nDrag to move · drag the left edge to trim the start, the right edge to trim the end · Delete to remove`;
    b.innerHTML = '<div class="h l"></div><span class="lbl"></span><div class="h r"></div>';
    b.querySelector('.lbl').textContent = `${clip ? clip.name : 'Missing clip'} · ${names.length} dancer${names.length === 1 ? '' : 's'}`;
    const rows = editRows.get(c.id);
    for (const { kind, r } of choreoEdits(c)) {
      const [s0, e0] = editSpan(c, kind, r);
      const s1 = clamp(s0, 0, c.duration), e1 = clamp(e0, s1, c.duration);
      const k = rows.get(r.id);
      if (k >= 6) continue;
      const m = document.createElement('div');
      m.className = `tl-edit k-${kind}` + (state.selectedEdit === r.id ? ' sel' : '');
      m.dataset.cid = c.id; m.dataset.eid = r.id;
      m.style.left = `${s1 * pps}px`; m.style.width = `${Math.max(10, (e1 - s1) * pps)}px`;
      m.style.top = `${HEAD + k * ROW}px`;
      m.innerHTML = '<div class="eh l"></div><span class="el"></span><div class="eh r"></div>';
      m.querySelector('.el').textContent = editLabel(c, kind, r);
      m.title = `${EDIT_NAMES[kind]} · ${fmtT(c.start + s1)} – ${kind === 'turn' && r.len == null ? 'end of the move' : fmtT(c.start + e1)}\n${editLabel(c, kind, r)}\nDrag to move · drag an end to make it longer or shorter · click to edit · right-click for more`;
      m.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        if (e.button !== 0) return;
        if (state.playing) pause();
        closeEditPop();
        state.selectedEdit = r.id; state.selectedChoreo = c.id;
        const mode = e.target.classList.contains('l') ? 'l' : e.target.classList.contains('r') ? 'r' : 'move';
        state.drag = { type: 'tl-edit', c, kind, r, mode, x0: e.clientX, span0: [s1, e1], off0: r.offset || 0, moved: false, undoPushed: false };
        for (const x of el.querySelectorAll('.tl-edit.sel')) x.classList.remove('sel');
        m.classList.add('sel');
      });
      m.addEventListener('contextmenu', (e) => {
        e.preventDefault(); e.stopPropagation();
        state.selectedEdit = r.id; state.selectedChoreo = c.id;
        for (const x of el.querySelectorAll('.tl-edit.sel')) x.classList.remove('sel');
        m.classList.add('sel');
        showMenu(e.clientX, e.clientY, [
          { label: 'Edit…', action: () => openEditPop(c.id, r.id) },
          { label: 'Go to its start', action: () => { setTime(c.start + s1 + 0.01); followPlayhead(true); } },
          { label: `Select ${r.ids.length === 1 ? 'that dancer' : `those ${r.ids.length} dancers`}`, action: () => { state.selected = new Set(r.ids); selectionChanged(); } },
          { label: 'Duplicate', action: () => { mutate(() => { c[EDIT_LISTS[kind]].push({ ...r, id: uid(), ids: [...r.ids] }); }); } },
          { sep: true },
          { label: 'Delete', key: 'Delete', danger: true, action: () => removeEdit(c.id, r.id) }
        ], EDIT_NAMES[kind]);
      });
      b.appendChild(m);
    }
    b.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      if (state.playing) pause();
      state.selectedChoreo = c.id;
      state.selected = new Set(c.dancerIds);
      state.selectedEdit = null; state.selectedGroup = null; state.selectedLayer = null; closeEditPop();
      const hm = e.target.classList.contains('h') ? (e.target.classList.contains('r') ? 'r' : 'l') : 'move';
      state.drag = { type: 'tl-clip', c, mode: hm, x0: e.clientX, s0: c.start, d0: c.duration, off0: c.offset || 0, mr0: (c.mirrorRanges || []).map((r) => [r.start, r.end]), at0: [...(c.turns || []), ...(c.subs || [])].map((r) => [r, r.at]), moved: false, undoPushed: false };
      renderChoreoTrack(); renderDancerList(); renderSelectionProps(); drawStage();
      if (window.StageChoreo) window.StageChoreo.render();
    });
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation();
      const picked = c.dancerIds.filter((id) => state.selected.has(id));   // who was selected before the right-click
      const forIds = picked.length ? picked : [...c.dancerIds];
      state.selectedChoreo = c.id; state.selected = new Set(c.dancerIds);
      renderChoreoTrack(); renderDancerList(); renderSelectionProps(); drawStage();
      showMenu(e.clientX, e.clientY, [
        { label: 'Go to its start', action: () => { setTime(c.start + 0.01); followPlayhead(true); } },
        { label: `Select its ${names.length} dancer${names.length === 1 ? '' : 's'}`, action: () => { state.selected = new Set(c.dancerIds); selectionChanged(); } },
        { label: 'Change who does it or mirror it…', action: () => { setTime(Math.max(state.time, c.start + 0.01)); showProps('choreo'); } },
        { label: 'Add at the playhead', sub: [
          { section: `For ${forIds.length < c.dancerIds.length ? (forIds.length === 1 ? (project.dancers.find((d) => d.id === forIds[0]) || {}).name : `the ${forIds.length} selected`) : 'everyone in it'}` },
          { label: 'Mirror for a stretch', action: () => addEdit(c, 'mirror', forIds) },
          { label: 'Turn to face another way', action: () => addEdit(c, 'turn', forIds) },
          { label: 'Swap in a different move', action: () => addEdit(c, 'sub', forIds) }
        ] },
        { label: 'Rename the move clip…', disabled: !clip, action: () => askText('Rename move clip', clip.name, { ok: 'Rename' }).then((v) => { if (v && v.trim()) { clip.name = v.trim(); markDirty(); renderChoreoTrack(); if (window.StageChoreo) window.StageChoreo.render(); } }) },
        { label: 'Show in the Choreo tab', action: () => setLeftTab('choreo') },
        { sep: true },
        { label: 'Remove from the timeline', key: 'Delete', danger: true, action: () => removeChoreo(c.id) }
      ], clip ? clip.name : 'Move clip');
    });
    el.appendChild(b);
  }
}
function choreoDragMove(e) {
  const dr = state.drag;
  const dx = e.clientX - dr.x0;
  if (!dr.moved && Math.abs(dx) < 3) return;
  if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
  dr.moved = true;
  const dt = dx / state.pps;
  const clip = clipById(dr.c.clipId);
  if (dr.mode === 'move') {
    dr.c.start = snapTime(dr.s0 + dt, e.shiftKey);
    const d = dr.c.start - dr.s0;   // mirrored stretches are in timeline time: they move with the clip
    (dr.c.mirrorRanges || []).forEach((r, k) => { if (dr.mr0[k]) { r.start = dr.mr0[k][0] + d; r.end = dr.mr0[k][1] + d; } });
  }
  else if (dr.mode === 'l') {
    // trim the start: skip into the video by the same amount, the end stays where it is
    const s = clamp(snapTime(dr.s0 + dt, e.shiftKey), dr.s0 - dr.off0, dr.s0 + dr.d0 - 0.2);
    const d = s - dr.s0;
    dr.c.start = s; dr.c.offset = Math.round((dr.off0 + d) * 1000) / 1000; dr.c.duration = dr.d0 - d;
    for (const [r, at] of dr.at0) r.at = at - d;   // turns and swaps keep their place in the music
  }
  else {
    const max = clip ? clip.duration - dr.c.offset : Infinity;
    dr.c.duration = clamp(snapTime(dr.s0 + dr.d0 + dt, e.shiftKey) - dr.c.start, 0.2, max);
  }
  renderChoreoTrack();
  drawStage();
}
/** Dragging an edit bar: the middle moves it, the ends make it longer or shorter (snapping like everything else). */
function editDragMove(e) {
  const dr = state.drag, c = dr.c, r = dr.r;
  const dx = e.clientX - dr.x0;
  if (!dr.moved && Math.abs(dx) < 3) return;
  if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
  dr.moved = true;
  const dt = dx / state.pps, MIN = 0.2;
  const snapRel = (x) => snapTime(c.start + x, e.shiftKey) - c.start;
  let [s, en] = dr.span0;
  const toEnd = dr.kind === 'turn' && r.len == null;
  if (dr.mode === 'move') {
    if (toEnd) { r.at = Math.round(clamp(snapRel(s + dt), 0, c.duration - MIN) * 1000) / 1000; renderChoreoTrack(); return; }
    const L = Math.min(en - s, c.duration);
    s = clamp(snapRel(s + dt), 0, c.duration - L); en = s + L;
  } else if (dr.mode === 'l') {
    s = clamp(snapRel(s + dt), 0, en - MIN);
    if (dr.kind === 'sub') r.offset = Math.max(0, Math.round((dr.off0 + s - dr.span0[0]) * 1000) / 1000);   // trims the start of the swapped move
  } else en = clamp(snapRel(en + dt), s + MIN, c.duration);
  setEditSpan(c, dr.kind, r, s, en);
  renderChoreoTrack();
}
/** Add an edit to placement c at the playhead, for the selected dancers in it (or everyone in it), then open it. */
function addEdit(c, kind, forIds) {
  const sel = c.dancerIds.filter((id) => state.selected.has(id));
  const ids = forIds && forIds.length ? [...forIds] : sel.length ? sel : [...c.dancerIds];
  const rel = state.time >= c.start && state.time < c.start + c.duration - 0.25 ? Math.round((state.time - c.start) * 100) / 100 : 0;
  const len = Math.min(c.duration - rel, 4);
  const r = { id: uid(), ids };
  if (kind === 'mirror') Object.assign(r, { start: c.start + rel, end: c.start + rel + len });
  else if (kind === 'turn') Object.assign(r, { at: rel, len: null, deg: 180 });
  else Object.assign(r, { at: rel, len, clipId: (state.clips.find((x) => x.id !== c.clipId) || {}).id || null, mirror: false, offset: 0 });
  mutate(() => { (c[EDIT_LISTS[kind]] ||= []).push(r); });
  state.selectedEdit = r.id;
  renderChoreoTrack();
  openEditPop(c.id, r.id);
}
function closeEditPop() { for (const p of document.querySelectorAll('.edit-pop')) p.remove(); }
/** The little editor that opens when you click an edit bar: when, who, and what it does. */
function openEditPop(cid, eid) {
  closeEditPop();
  const pop = document.createElement('div'); pop.className = 'pop edit-pop';
  pop.addEventListener('mousedown', (e) => e.stopPropagation());
  pop.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeEditPop(); });
  document.body.appendChild(pop);
  const change = (fn) => { const f = findEdit(cid, eid); if (!f) return; mutate(() => fn(f)); build(); };
  const nm = (id) => (project.dancers.find((d) => d.id === id) || {}).name || '?';
  function build() {
    const f = findEdit(cid, eid);
    if (!f) { closeEditPop(); return; }
    const { c, kind, r } = f;
    state.selectedEdit = eid;
    pop.innerHTML = '';
    const head = document.createElement('div'); head.className = 'pop-title ep-head';
    head.innerHTML = '<span></span><button class="x" title="Close">✕</button>';
    head.firstChild.textContent = EDIT_NAMES[kind];
    head.lastChild.onclick = closeEditPop;
    pop.appendChild(head);
    // when
    const [s, en] = editSpan(c, kind, r);
    const row = document.createElement('div'); row.className = 'mir-row ep-times';
    const timeIn = (label, val, set, endLabel) => {
      const w = document.createElement('label'); w.className = 'mir-time';
      w.innerHTML = '<span></span><input type="text">';
      w.firstChild.textContent = label;
      const i = w.lastChild; i.value = endLabel || fmtT(val);
      i.title = useCounts() ? 'A count like 3·5, or seconds' : 'Seconds';
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
      i.addEventListener('change', () => { const v = useCounts() ? parseCount(i.value) : parseFloat(i.value); if (v != null && Number.isFinite(v)) set(v); else build(); });
      return w;
    };
    row.append(
      timeIn('From', c.start + s, (v) => change((g) => { const [, e1] = editSpan(g.c, g.kind, g.r); setEditSpan(g.c, g.kind, g.r, clamp(v - g.c.start, 0, e1 - 0.2), e1); })),
      timeIn('To', c.start + en, (v) => change((g) => { const [s1] = editSpan(g.c, g.kind, g.r); setEditSpan(g.c, g.kind, g.r, s1, clamp(v - g.c.start, s1 + 0.2, g.c.duration)); }), kind === 'turn' && r.len == null ? 'End' : null));
    pop.appendChild(row);
    // who
    const who = document.createElement('div'); who.className = 'ep-who';
    const all = btn('Everyone', () => change((g) => { g.r.ids = [...g.c.dancerIds]; }), { cls: 'ep-chip' + (r.ids.length === c.dancerIds.length ? ' on' : '') });
    who.appendChild(all);
    for (const id of c.dancerIds) {
      who.appendChild(btn(nm(id), () => change((g) => {
        if (g.r.ids.includes(id)) { if (g.r.ids.length > 1) g.r.ids = g.r.ids.filter((x) => x !== id); }
        else g.r.ids.push(id);
      }), { cls: 'ep-chip' + (r.ids.includes(id) ? ' on' : ''), title: r.ids.includes(id) ? 'Click to leave them out' : 'Click to include them' }));
    }
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Who' }));
    pop.appendChild(who);
    // what
    if (kind === 'turn') {
      pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Face' }));
      const wrap = document.createElement('div'); wrap.className = 'face-wrap';
      wrap.append(facingGrid([r.deg], r.ids.length, (deg) => change((g) => { g.r.deg = deg; })),
        Object.assign(document.createElement('div'), { className: 'muted small', textContent: `${facingName(r.deg)}. Arrows match the stage view; ↓ is toward the audience.` }));
      pop.appendChild(wrap);
      if (r.len != null) pop.appendChild(btn('Keep facing this way to the end of the move', () => change((g) => { g.r.len = null; }), { cls: 'tonal wide ep-btn' }));
    } else if (kind === 'sub') {
      pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Do instead' }));
      const line = document.createElement('div'); line.className = 'ep-line';
      const sl = document.createElement('select');
      sl.innerHTML = '<option value="">No choreo (just stand)</option>' + state.clips.map((x) => `<option value="${x.id}">${String(x.name || 'Clip').replace(/[<>&"]/g, '')}</option>`).join('');
      sl.value = r.clipId || '';
      sl.addEventListener('change', () => change((g) => { g.r.clipId = sl.value || null; g.r.offset = 0; }));
      const mb = btn('Mirror', () => change((g) => { g.r.mirror = !g.r.mirror; }), { cls: 'mirror-btn' + (r.mirror ? ' on' : ''), title: 'Do the swapped move mirrored (left and right swapped)', disabled: !r.clipId });
      line.append(sl, mb);
      pop.appendChild(line);
    } else {
      pop.appendChild(Object.assign(document.createElement('div'), { className: 'muted small ep-note', textContent: 'Their move flips left ↔ right between these times, then switches back.' }));
    }
    const foot = document.createElement('div'); foot.className = 'ep-foot';
    foot.append(btn('Go to start', () => { setTime(c.start + s + 0.01); followPlayhead(true); }, { cls: 'text-btn' }),
      btn('Delete', () => removeEdit(cid, eid), { cls: 'text-btn danger' }));
    pop.appendChild(foot);
    place();
  }
  function place() {
    const bar = document.querySelector(`.tl-edit[data-eid="${eid}"]`);
    const rc = bar ? bar.getBoundingClientRect() : { left: innerWidth / 2 - 140, top: innerHeight - 200 };
    pop.style.left = `${clamp(rc.left, 8, innerWidth - pop.offsetWidth - 8)}px`;
    pop.style.top = `${clamp(rc.top - pop.offsetHeight - 6, 8, innerHeight - pop.offsetHeight - 8)}px`;
  }
  build();
  renderChoreoTrack();
  place();
}
document.addEventListener('mousedown', (e) => { if (!e.target.closest('.edit-pop, .tl-edit, .tl-group, .tl-layer, .ctx-menu')) closeEditPop(); });
/** A 3 × 3 grid of arrows for picking which way to face (they match the 2D stage view). */
function facingGrid(curDegs, count, onPick) {
  const flip = project.stage.audience === 'top' ? -1 : 1;
  const grid = document.createElement('div'); grid.className = 'face-grid';
  FACINGS.forEach((f) => {
    if (!f) {
      const c = document.createElement('div'); c.className = 'face-me';
      c.textContent = count === 1 ? '●' : String(count);
      grid.appendChild(c); return;
    }
    // screen arrow → stage direction (stage +y is toward the audience; the 2D view is turned 180° when the audience is at the top)
    const deg = ((Math.round(Math.atan2(f[0] * flip, f[1] * flip) * 180 / Math.PI)) + 360) % 360;
    const cur = curDegs.map((d) => ((Math.round(d) % 360) + 360) % 360);
    const b = btn('', () => onPick(deg), { cls: 'face-btn' + (cur.every((c) => c === deg) ? ' on' : cur.includes(deg) ? ' part' : ''), title: `Face ${facingName(deg).replace(/^The /, 'the ')}` });
    b.innerHTML = `<svg viewBox="-10 -10 20 20" width="16" height="16"><path d="M0 -7 L5 1 L1.6 1 L1.6 7 L-1.6 7 L-1.6 1 L-5 1 Z" fill="currentColor" transform="rotate(${Math.atan2(f[0], -f[1]) * 180 / Math.PI})"/></svg>`;
    grid.appendChild(b);
  });
  return grid;
}

/** How far inside the stage area a dancer is at time t (negative = outside), in stage units. */
function stageInset(id, t = state.time) {
  const S = project.stage, p = dancerPos(id, t);
  return Math.min(S.width / 2 - Math.abs(p.x), S.depth / 2 - Math.abs(p.y));
}
/** Margin past the stage edge (about 2 ft / 0.6 m) where a move fades out; further out counts as off stage. */
function offStageMargin() { return project.stage.unit === 'm' ? 0.6 : 2; }
/** True when the dancer is off the stage area at time t (in the wings, or past the front or back). Off-stage dancers do no choreo. */
function isOffStage(id, t = state.time) { return stageInset(id, t) < -offStageMargin(); }
/** 0–1: how much of a move a dancer near the edge performs (fades out as they walk off, in as they walk on). */
function onStageWeight(id, t = state.time) { const m = offStageMargin(); return clamp((stageInset(id, t) + m) / m, 0, 1); }
/** Is this dancer mirrored in this placement? (each dancer can differ from the placement's default) */
function choreoMirror(a, id) { return a.mirrorFor && id in a.mirrorFor ? !!a.mirrorFor[id] : !!a.mirror; }
/** How mirrored a dancer's move is at time t (0 = as recorded, 1 = mirrored). Mirrored stretches flip the
    dancer's usual choice for that stretch only; the switch blends over a fifth of a second so it doesn't snap. */
const MIRROR_BLEND = 0.2;
function choreoMirrorAt(a, id, t) {
  const base = choreoMirror(a, id) ? 1 : 0;
  let flip = 0;
  for (const r of a.mirrorRanges || []) {
    if (!r.ids.includes(id)) continue;
    const k = Math.min(Math.max((t - r.start) / MIRROR_BLEND + 0.5, 0), 1) * Math.min(Math.max((r.end - t) / MIRROR_BLEND + 0.5, 0), 1);
    flip = Math.max(flip, k);
  }
  return base ? 1 - flip : flip;
}
/** Turning a dancer during a move: a placement's `turns` are { ids, at (seconds from the placement's start), deg, len }.
    deg is the way they face: 0 = the audience, 90 = stage left (their left), 180 = upstage, 270 = stage right.
    A turn lasts len seconds (null = to the end of the move); where turns overlap the later one wins, and outside
    every turn they face the audience. The dancer turns over TURN_BLEND seconds the shorter way round. */
const TURN_BLEND = 0.4;
function angDiff(a, b) { return ((b - a) % 360 + 540) % 360 - 180; }
function turnsFor(a, id) { return (a.turns || []).filter((r) => r.ids.includes(id)).sort((x, y) => x.at - y.at); }
/** The way a dancer faces in this placement at time t, in degrees (0 = the audience). */
function turnStep(list, rel) {
  let v = 0, best = -Infinity;
  for (const r of list) if (r.at <= rel + 1e-9 && (r.len == null || rel < r.at + r.len - 1e-9) && r.at >= best) { best = r.at; v = r.deg; }
  return v;
}
function choreoFacingAt(a, id, t) {
  const rel = t - a.start, list = turnsFor(a, id);
  if (!list.length) return 0;
  const events = [...new Set(list.flatMap((r) => (r.len == null ? [r.at] : [r.at, r.at + r.len])))].sort((x, y) => x - y);
  let deg = 0;
  for (const e of events) {
    if (e > rel) break;
    const k = e <= 0 ? 1 : Math.min(1, (rel - e) / TURN_BLEND);
    deg += angDiff(deg, turnStep(list, e)) * k * k * (3 - 2 * k);
  }
  return deg;
}
/** Swapped moves: a placement's `subs` are { ids, at, len, clipId (null = no choreo), mirror, offset }: those dancers
    do another move (or none) for that stretch, blending over SUB_BLEND seconds at each end. Later ones win.
    Returns { s, k } (k = 0–1, how far into the swap) or null. */
const SUB_BLEND = 0.3;
function choreoSubAt(a, id, t) {
  const rel = t - a.start;
  let best = null, bk = 0;
  for (const s of a.subs || []) {
    if (!s.ids.includes(id)) continue;
    const k = clamp((rel - s.at) / SUB_BLEND + 0.5, 0, 1) * clamp((s.at + s.len - rel) / SUB_BLEND + 0.5, 0, 1);
    if (k > 0 && (!best || s.at >= best.at)) { best = s; bk = k; }
  }
  return best ? { s: best, k: bk } : null;
}
/** What a dancer actually does at time t: { a (placement), sub, clipId, mirror } or null. */
function effectiveChoreo(id, t = state.time) {
  const a = choreoAt(id, t);
  if (!a) return null;
  const hit = choreoSubAt(a, id, t);
  if (hit && hit.k >= 0.5) return { a, sub: hit.s, clipId: hit.s.clipId, mirror: hit.s.mirror };
  return { a, sub: null, clipId: a.clipId, mirror: choreoMirror(a, id) };
}

/* ---- Choreo layers: a trimmed part of a move clip put on any dancers, over whatever move they're doing.
   While it runs they do the layer; when it ends they go straight back to their usual move. Later starts win. ---- */
function choreoLayers() { return project.choreoLayers || (project.choreoLayers = []); }
function choreoLayerAt(id, t = state.time) {
  let best = null;
  for (const L of choreoLayers()) if (L.dancerIds.includes(id) && t >= L.start && t < L.start + L.duration && (!best || L.start >= best.start)) best = L;
  return best;
}
/** Put a move clip on the selected dancers as a layer, starting at the playhead (the whole clip; trim it after). */
function addChoreoLayer(clipId, ids = [...state.selected]) {
  const clip = clipById(clipId);
  ids = ids.filter((id) => project.dancers.some((d) => d.id === id));
  if (!clip) return;
  if (!ids.length) { flashNote('Select the dancers who should do this layer first (click them, or drag a box on the stage).'); return; }
  const L = { id: uid(), clipId, dancerIds: ids, start: Math.round(state.time * 100) / 100, duration: Math.round(clip.duration * 100) / 100, offset: 0, mirror: false };
  mutate(() => { choreoLayers().push(L); });
  state.selectedLayer = L.id;
  if (state.viewMode === '2d') setViewMode('split');
  renderChoreoTrack();
  openLayerPop(L.id);
  flashNote('Choreo layer added. Set which part of the video to use and who does it; drag its ends on the timeline to trim.');
}
function deleteChoreoLayer(lid) {
  closeEditPop();
  mutate(() => { project.choreoLayers = choreoLayers().filter((L) => L.id !== lid); });
  if (state.selectedLayer === lid) state.selectedLayer = null;
  if (window.StageChoreo) window.StageChoreo.render();
}
function layerDragMove(e) {
  const dr = state.drag, L = dr.L, clip = clipById(L.clipId);
  const dx = e.clientX - dr.x0;
  if (!dr.moved && Math.abs(dx) < 3) return;
  if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
  dr.moved = true;
  const dt = dx / state.pps, R = (v) => Math.round(v * 1000) / 1000, MIN = 0.2;
  const clipLen = clip ? clip.duration : Infinity;
  if (dr.mode === 'move') L.start = R(Math.max(0, snapTime(dr.s0 + dt, e.shiftKey)));
  else if (dr.mode === 'l') {
    // trim the start of the video: the layer starts later and skips that much of the clip
    const ns = clamp(snapTime(dr.s0 + dt, e.shiftKey), dr.s0 - dr.o0, dr.s0 + dr.d0 - MIN);
    L.start = R(ns); L.offset = R(dr.o0 + ns - dr.s0); L.duration = R(dr.d0 - (ns - dr.s0));
  } else L.duration = R(clamp(snapTime(dr.s0 + dr.d0 + dt, e.shiftKey) - dr.s0, MIN, clipLen - dr.o0));
  renderChoreoTrack();
}
/** Editor for a choreo layer: which clip, which part of its video, when, who, mirrored. */
function openLayerPop(lid) {
  closeEditPop();
  const pop = document.createElement('div'); pop.className = 'pop edit-pop layer-pop';
  pop.addEventListener('mousedown', (e) => e.stopPropagation());
  pop.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeEditPop(); });
  document.body.appendChild(pop);
  const find = () => choreoLayers().find((x) => x.id === lid);
  const change = (fn) => { const L = find(); if (!L) return; mutate(() => fn(L)); if (window.StageChoreo) window.StageChoreo.render(); build(); };
  function build() {
    const L = find();
    if (!L) { closeEditPop(); return; }
    state.selectedLayer = lid;
    const clip = clipById(L.clipId);
    const clipLen = clip ? clip.duration : L.offset + L.duration;
    pop.innerHTML = '';
    const head = document.createElement('div'); head.className = 'pop-title ep-head';
    head.innerHTML = '<span>Choreo layer</span><button class="x" title="Close">✕</button>';
    head.lastChild.onclick = closeEditPop;
    pop.appendChild(head);
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'muted small ep-note', textContent: 'While it runs, these dancers do this move instead of their usual one, and go straight back to it when it ends.' }));
    const line = document.createElement('div'); line.className = 'ep-line';
    const sl = document.createElement('select');
    sl.innerHTML = state.clips.map((x) => `<option value="${x.id}">${String(x.name || 'Clip').replace(/[<>&"]/g, '')}</option>`).join('') + (clip ? '' : '<option value="">Missing clip</option>');
    sl.value = clip ? L.clipId : '';
    sl.addEventListener('change', () => { const c = clipById(sl.value); if (c) change((x) => { x.clipId = c.id; x.offset = Math.min(x.offset, Math.max(0, c.duration - 0.2)); x.duration = Math.min(x.duration, c.duration - x.offset); }); });
    const mb = btn('Mirror', () => change((x) => { x.mirror = !x.mirror; }), { cls: 'mirror-btn' + (L.mirror ? ' on' : ''), title: 'Do the move mirrored (left and right swapped)' });
    line.append(sl, mb);
    pop.appendChild(line);
    const num = (label, val, set, title) => {
      const w = document.createElement('label'); w.className = 'mir-time'; w.title = title || '';
      w.innerHTML = '<span></span><input type="text">';
      w.firstChild.textContent = label;
      const i = w.lastChild; i.value = fmtNum(val, 2);
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
      i.addEventListener('change', () => { const v = parseFloat(i.value); if (Number.isFinite(v)) set(v); else build(); });
      return w;
    };
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: `Part of the video (seconds, of ${fmtNum(clipLen, 1)} s)` }));
    const r1 = document.createElement('div'); r1.className = 'mir-row ep-times';
    r1.append(num('From', L.offset, (v) => change((x) => { const endV = x.offset + x.duration; x.offset = clamp(v, 0, endV - 0.2); x.duration = endV - x.offset; }), 'Where in the video the layer starts'),
      num('To', L.offset + L.duration, (v) => change((x) => { x.duration = clamp(v, x.offset + 0.2, clipLen) - x.offset; }), 'Where in the video the layer ends'));
    pop.appendChild(r1);
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'On the timeline' }));
    const r2 = document.createElement('div'); r2.className = 'mir-row ep-times';
    const ti = document.createElement('label'); ti.className = 'mir-time';
    ti.innerHTML = '<span>Starts</span><input type="text">';
    const tin = ti.lastChild; tin.value = fmtT(L.start);
    tin.addEventListener('keydown', (e) => { if (e.key === 'Enter') tin.blur(); });
    tin.addEventListener('change', () => { const v = useCounts() ? parseCount(tin.value) : parseFloat(tin.value); if (v != null && Number.isFinite(v)) change((x) => { x.start = Math.max(0, v); }); else build(); });
    ti.appendChild(btn(ICONS.playhead, () => change((x) => { x.start = Math.round(state.time * 100) / 100; }), { html: true, cls: 'icon-btn sm', title: 'Start at the playhead' }));
    const ends = Object.assign(document.createElement('div'), { className: 'muted small', textContent: `Ends ${fmtT(L.start + L.duration)} (${fmtNum(L.duration, 1)} s)` });
    r2.append(ti, ends);
    pop.appendChild(r2);
    pop.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Who' }));
    const who = document.createElement('div'); who.className = 'ep-who';
    who.appendChild(btn('Selected dancers', () => { const ids = [...state.selected].filter((id) => project.dancers.some((d) => d.id === id)); if (ids.length) change((x) => { x.dancerIds = ids; }); else flashNote('Select some dancers first.'); }, { cls: 'ep-chip', title: 'Use the dancers selected on the stage' }));
    for (const d of project.dancers) {
      const on = L.dancerIds.includes(d.id);
      who.appendChild(btn(d.name, () => change((x) => { if (on) { if (x.dancerIds.length > 1) x.dancerIds = x.dancerIds.filter((y) => y !== d.id); } else x.dancerIds.push(d.id); }),
        { cls: 'ep-chip' + (on ? ' on' : ''), title: on ? 'Click to take them off this layer' : 'Click to add them' }));
    }
    pop.appendChild(who);
    const foot = document.createElement('div'); foot.className = 'ep-foot';
    foot.append(btn('Go to start', () => { setTime(L.start + 0.01); followPlayhead(true); }, { cls: 'text-btn' }),
      btn('Delete', () => deleteChoreoLayer(lid), { cls: 'text-btn danger' }));
    pop.appendChild(foot);
    renderChoreoTrack();
    place();
  }
  function place() {
    const bar = document.querySelector(`.tl-layer[data-id="${lid}"]`);
    const rc = bar ? bar.getBoundingClientRect() : { left: innerWidth / 2 - 150, top: innerHeight - 220 };
    pop.style.left = `${clamp(rc.left + 10, 8, innerWidth - pop.offsetWidth - 8)}px`;
    pop.style.top = `${clamp(rc.top - pop.offsetHeight - 6, 8, innerHeight - pop.offsetHeight - 8)}px`;
  }
  build();
}

/* ---- choreo edits as bars on the timeline: mirrored stretches, turns (facing) and swapped moves ---- */
const EDIT_LISTS = { mirror: 'mirrorRanges', turn: 'turns', sub: 'subs' };
/** All the edits on a placement, as { kind, r }. */
function choreoEdits(c) { return Object.entries(EDIT_LISTS).flatMap(([kind, key]) => (c[key] || []).map((r) => ({ kind, r }))); }
/** [start, end] of an edit in seconds from the start of its placement. */
function editSpan(c, kind, r) {
  if (kind === 'mirror') return [r.start - c.start, r.end - c.start];
  if (kind === 'turn') return [Math.max(0, r.at), r.len == null ? c.duration : r.at + r.len];
  return [r.at, r.at + r.len];
}
function setEditSpan(c, kind, r, s, e) {
  const R = (x) => Math.round(x * 1000) / 1000;
  if (kind === 'mirror') { r.start = R(c.start + s); r.end = R(c.start + e); }
  else if (kind === 'turn') { r.at = R(s); r.len = e >= c.duration - 1e-3 ? null : R(e - s); }
  else { r.at = R(s); r.len = R(e - s); }
}
/** Make an edit apply to exactly these dancers (of the ones it has), splitting the others off into a copy. */
function isolateEdit(c, kind, r, ids) {
  const inter = r.ids.filter((x) => ids.includes(x));
  if (inter.length === r.ids.length) return r;
  r.ids = r.ids.filter((x) => !ids.includes(x));
  const n = { ...r, id: uid(), ids: inter };
  c[EDIT_LISTS[kind]].push(n);
  return n;
}
function findEdit(cid, eid) {
  const c = project.choreo.find((x) => x.id === cid);
  if (!c) return null;
  const e = choreoEdits(c).find((x) => x.r.id === eid);
  return e ? { c, ...e } : null;
}
function removeEdit(cid, eid) {
  const f = findEdit(cid, eid);
  if (!f) return;
  closeEditPop();
  mutate(() => { f.c[EDIT_LISTS[f.kind]] = f.c[EDIT_LISTS[f.kind]].filter((x) => x !== f.r); });
  if (state.selectedEdit === eid) state.selectedEdit = null;
}
const EDIT_NAMES = { mirror: 'Mirrored stretch', turn: 'Facing', sub: 'Swapped move' };
const FACE_ARROWS = ['↓', '↘', '→', '↗', '↑', '↖', '←', '↙'];
function faceArrow(deg) { const flip = project.stage.audience === 'top' ? 4 : 0; return FACE_ARROWS[(Math.round((((deg % 360) + 360) % 360) / 45) + flip) % 8]; }
function editWho(c, r) {
  const nm = (id) => (project.dancers.find((d) => d.id === id) || {}).name || '?';
  if (r.ids.length === c.dancerIds.length && c.dancerIds.length > 1) return 'everyone';
  return r.ids.length > 3 ? `${r.ids.slice(0, 2).map(nm).join(', ')} +${r.ids.length - 2}` : r.ids.map(nm).join(', ');
}
function editLabel(c, kind, r) {
  if (kind === 'mirror') return `↔ Mirrored · ${editWho(c, r)}`;
  if (kind === 'turn') return `${faceArrow(r.deg)} ${facingName(r.deg, true)} · ${editWho(c, r)}`;
  const clip = r.clipId && clipById(r.clipId);
  return `⇄ ${r.clipId ? (clip ? clip.name : 'Missing clip') : 'No choreo'}${r.mirror ? ' (mirrored)' : ''} · ${editWho(c, r)}`;
}
/** The turn a dancer has at exactly this moment of the placement (within a frame), if any. */
function turnAtTime(a, id, t) { return turnsFor(a, id).find((r) => Math.abs(a.start + Math.max(0, r.at) - t) < 0.02) || null; }
const FACINGS = [
  [-1, -1, 'Upstage, toward stage right', 'Back right'], [0, -1, 'Upstage (back to the audience)', 'Back'], [1, -1, 'Upstage, toward stage left', 'Back left'],
  [-1, 0, 'Stage right (their right)', 'Stage right'], null, [1, 0, 'Stage left (their left)', 'Stage left'],
  [-1, 1, 'Front, toward stage right', 'Front right'], [0, 1, 'The audience', 'Front'], [1, 1, 'Front, toward stage left', 'Front left']
];
function facingName(deg, short) {
  deg = ((Math.round(deg) % 360) + 360) % 360;
  const f = FACINGS.find((x) => x && ((Math.round(Math.atan2(x[0], x[1]) * 180 / Math.PI) + 360) % 360) === deg);
  return f ? f[short ? 3 : 2] : `${deg}°`;
}

/** The placement (move clip on the timeline) a dancer performs at time t, or null. */
/** The move a dancer is doing at time t. When moves overlap on the same dancer, the one that starts latest is on top. */
function choreoAt(id, t = state.time) {
  let best = null;
  for (const a of project.choreo) if (t >= a.start && t < a.start + a.duration && a.dancerIds.includes(id) && (!best || a.start >= best.start)) best = a;
  return best;
}
function choreoKey() {
  const t = state.time;
  return project.choreo.filter((a) => t >= a.start && t < a.start + a.duration).map((a) => a.id).join(',') + '|' +
    [...state.selected].map((id) => (choreoLayerAt(id, t) || {}).id || '').join('') + [...state.selected].map((id) => { const a = choreoAt(id, t); const e = a && a.subs && a.subs.length ? effectiveChoreo(id, t) : null; return (isOffStage(id, t) ? 'o' : 'i') + (a && a.turns && a.turns.length ? Math.round(choreoFacingAt(a, id, t) / 45) : '') + (e && e.sub ? e.sub.id : ''); }).join('');
}
/** Give the selected dancers a different move (or none) at the playhead, keeping the same section of music. */
function setDancersChoreo(ids, clipId, mirror) {
  const t = state.time;
  const inA = new Map();
  for (const id of ids) { const a = choreoAt(id, t); if (a) { if (!inA.has(a)) inA.set(a, []); inA.get(a).push(id); } }
  mutate(() => {
    // dancers already in a move: a different move becomes a "swapped move" bar on that clip (whole move; drag its ends to shorten it)
    for (const [a, mine] of inA) {
      const rel = t - a.start, done = new Set();
      a.subs ||= [];
      for (const s0 of a.subs.filter((s) => rel >= s.at && rel < s.at + s.len && s.ids.some((x) => mine.includes(x)))) {
        const s = isolateEdit(a, 'sub', s0, mine);
        s.ids.forEach((x) => done.add(x));
        if ((clipId || null) === a.clipId) a.subs = a.subs.filter((x) => x !== s);
        else { s.clipId = clipId || null; s.offset = 0; }
      }
      const rest = mine.filter((x) => !done.has(x));
      if (!rest.length || (clipId || null) === a.clipId) continue;
      if (clipId && rest.length === a.dancerIds.length && !a.subs.length) { a.clipId = clipId; continue; }
      a.subs.push({ id: uid(), ids: rest, at: 0, len: a.duration, clipId: clipId || null, mirror: rest.every((x) => choreoMirror(a, x)), offset: 0 });
    }
    for (const id of ids) {
      if ([...inA.values()].some((m) => m.includes(id)) || !clipId) continue;
      const cur = null;   // not doing a move here yet
      // join a placement of that clip already running here, or start one where the old move started
      let b = project.choreo.find((a) => a.clipId === clipId && t >= a.start && t < a.start + a.duration);
      if (!b) {
        const clip = clipById(clipId);
        const start = cur ? cur.start : Math.round(t * 100) / 100;
        b = { id: uid(), clipId, dancerIds: [], start, duration: cur ? cur.duration : (clip ? clip.duration : 4), offset: cur ? cur.offset : 0, mirror: !!mirror, mirrorFor: {} };
        project.choreo.push(b);
      }
      b.dancerIds.push(id);
      (b.mirrorFor ||= {})[id] = mirror != null ? !!mirror : (cur ? choreoMirror(cur, id) : b.mirror);
    }
    project.choreo = project.choreo.filter((a) => a.dancerIds.length);
  });
  if (window.StageChoreo) window.StageChoreo.render();
}
function renderChoreoProps(el, sel) {
  if (!sel.length) return;
  el.appendChild(Object.assign(document.createElement('div'), { className: 'muted small', textContent: 'What they do at the playhead:' }));
  if (!state.clips.length) {
    const t = document.createElement('div'); t.className = 'muted small';
    t.textContent = 'Make a move clip in the Choreo tab first, then choose here what each dancer does.';
    el.appendChild(t); return;
  }
  const opts = `<option value="">No choreo</option>` + state.clips.map((c) => `<option value="${c.id}">${String(c.name || 'Clip').replace(/[<>&"]/g, '')}</option>`).join('');
  const rows = document.createElement('div'); rows.className = 'choreo-rows';
  const row = (label, ids, off) => {
    const r = document.createElement('div'); r.className = 'choreo-row' + (off ? ' off' : '');
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = label;
    r.appendChild(nm);
    if (off) {
      const o = document.createElement('span'); o.className = 'muted small'; o.textContent = 'Off stage · no choreo';
      r.appendChild(o); rows.appendChild(r); return;
    }
    const cur = ids.map((id) => effectiveChoreo(id));
    const cid = (e) => (e && e.clipId) || '';
    const same = cur.every((e) => cid(e) === cid(cur[0]));
    const sl = document.createElement('select');
    sl.innerHTML = (same ? '' : '<option value="__mixed">Mixed</option>') + opts;
    sl.value = same ? cid(cur[0]) : '__mixed';
    sl.title = 'Changing the move for dancers already in one adds a “swapped move” bar on that clip in the timeline: drag its ends to choose how long';
    sl.addEventListener('change', () => { if (sl.value !== '__mixed') setDancersChoreo(ids, sl.value || null, null); });
    const mirrored = cur.map((e) => !!(e && e.mirror));
    const mb = document.createElement('button'); mb.textContent = 'Mirror';
    mb.className = 'mirror-btn' + (mirrored.every(Boolean) && cur.some(Boolean) ? ' on' : mirrored.some(Boolean) ? ' part' : '');
    mb.title = 'Do this move mirrored (left and right swapped)';
    mb.disabled = !cur.some((e) => e && e.clipId);
    mb.onclick = () => {
      const to = !mirrored.every(Boolean);
      mutate(() => { ids.forEach((id, k) => { const e = cur[k]; if (!e) return; if (e.sub) isolateEdit(e.a, 'sub', e.sub, [id]).mirror = to; else (e.a.mirrorFor ||= {})[id] = to; }); });
      if (window.StageChoreo) window.StageChoreo.render();
    };
    r.append(sl, mb);
    rows.appendChild(r);
  };
  const onIds = sel.filter((d) => !isOffStage(d.id)).map((d) => d.id);
  if (sel.length > 1 && onIds.length > 1) row(`All ${onIds.length} on stage`, onIds, false);
  for (const d of sel) row(d.name, [d.id], isOffStage(d.id));
  el.appendChild(rows);
  const onLayer = [...new Set(sel.map((d) => choreoLayerAt(d.id)).filter(Boolean))];
  for (const L of onLayer) {
    const c = clipById(L.clipId), mine = sel.filter((d) => L.dancerIds.includes(d.id));
    const n = document.createElement('div'); n.className = 'layer-note';
    n.innerHTML = '<span></span><button class="text-btn">Edit</button>';
    n.firstChild.textContent = `◆ ${mine.length === 1 ? mine[0].name : `${mine.length} of them`} ${mine.length === 1 ? 'is' : 'are'} on a choreo layer (${c ? c.name : 'missing clip'}) until ${fmtT(L.start + L.duration)}, then back to the move above.`;
    n.lastChild.onclick = () => openLayerPop(L.id);
    el.appendChild(n);
  }
  renderFacing(el, sel);
  renderMirrorStretches(el, sel);
  el.appendChild(howTo('Who can do choreo?', 'Each dancer on stage can do any move clip, mirrored or not. Dancers off the stage area (more than ' + offStageMargin() + ' ' + project.stage.unit + ' past the edge, e.g. in the wings) never do choreo; the move fades out as they walk off and back in as they walk on.'));
}

/** The turns for the part of placement a after time T (when it's split there): each dancer keeps the way they face at T. */
function splitTurns(a, T) {
  const rel = T - a.start, out = [];
  for (const r of a.turns || []) {
    if (r.at >= rel) out.push({ ...r, id: uid(), ids: [...r.ids], at: r.at - rel });
    else if (r.len == null || r.at + r.len > rel) out.push({ ...r, id: uid(), ids: [...r.ids], at: 0, len: r.len == null ? null : r.at + r.len - rel });
  }
  return out;
}
/** The swapped moves for the part of placement a after T (a swap running across T keeps playing from where it was). */
function splitSubs(a, T) {
  const rel = T - a.start, out = [];
  for (const r of a.subs || []) {
    if (r.at >= rel) out.push({ ...r, id: uid(), ids: [...r.ids], at: r.at - rel });
    else if (r.at + r.len > rel) out.push({ ...r, id: uid(), ids: [...r.ids], at: 0, len: r.at + r.len - rel, offset: (r.offset || 0) + rel - r.at });
  }
  return out;
}
/** Turn the selected dancers to face another way during their move, from the start of the move or from the playhead. */
function renderFacing(el, sel) {
  const t = state.time;
  const ids = sel.map((d) => d.id).filter((id) => !isOffStage(id, t) && choreoAt(id, t));
  const nameOf = (id) => (project.dancers.find((d) => d.id === id) || {}).name || '?';
  const box = document.createElement('div'); box.className = 'face-box';
  box.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Facing' }));
  if (!ids.length) {
    box.appendChild(Object.assign(document.createElement('div'), { className: 'muted small', textContent: 'Put the playhead where the selected dancers are doing a move clip, then pick which way they face.' }));
    el.appendChild(box); return;
  }
  const from = state.turnFrom || 'start';
  const seg = document.createElement('div'); seg.className = 'seg face-from';
  for (const [k, label, tip] of [['start', 'Whole move', 'Face this way for the whole move (later turns still apply)'], ['here', 'From here', 'Turn at the playhead and stay that way until the next turn or the end of the move']]) {
    const b = btn(label, () => { state.turnFrom = k; renderSelectionProps(); }, { cls: from === k ? 'on' : '', title: tip });
    seg.appendChild(b);
  }
  box.appendChild(seg);
  const cur = ids.map((id) => choreoFacingAt(choreoAt(id, t), id, t));
  const grid = facingGrid(cur, ids.length, (deg) => setFacing(ids, deg, from));
  const wrap = document.createElement('div'); wrap.className = 'face-wrap';
  const side = document.createElement('div'); side.className = 'muted small';
  side.textContent = (from === 'start' ? 'Pick the way to face for their whole move. ' : `Pick the way to turn at ${fmtT(t)}. `) + 'Arrows match the stage view: ↓ is toward the audience.';
  wrap.append(grid, side);
  box.appendChild(wrap);
  // turns that involve the selected dancers
  const plac = [...new Set(ids.map((id) => choreoAt(id, t)))];
  const list = [];
  for (const a of plac) for (const r of a.turns || []) if (r.ids.some((id) => ids.includes(id))) list.push({ a, r });
  if (list.length) {
    const ul = document.createElement('div'); ul.className = 'mir-list';
    for (const { a, r } of list.sort((x, y) => x.a.start + x.r.at - y.a.start - y.r.at)) {
      const it = document.createElement('div'); it.className = 'mir-item face-item';
      it.innerHTML = '<button class="go"></button><button class="x" title="Remove this turn">✕</button>';
      it.querySelector('.go').textContent = `${r.at <= 0 && r.len == null ? 'Whole move' : fmtT(a.start + r.at) + (r.len == null ? '' : ' – ' + fmtT(a.start + r.at + r.len))} → ${facingName(r.deg, true)} · ${r.ids.map(nameOf).join(', ')}`;
      it.querySelector('.go').title = `Go to this turn (face ${facingName(r.deg).replace(/^The /, 'the ')})`;
      it.querySelector('.go').onclick = () => setTime(a.start + Math.max(0, r.at) + 0.01);
      it.querySelector('.x').onclick = () => mutate(() => { a.turns = a.turns.filter((x) => x !== r); });
      ul.appendChild(it);
    }
    box.appendChild(ul);
  }
  el.appendChild(box);
}
/** Set which way these dancers face in their move: for the whole move (from = 'start') or from the playhead on. */
function setFacing(ids, deg, from) {
  const t = state.time;
  mutate(() => {
    for (const id of ids) {
      const a = choreoAt(id, t);
      if (!a) continue;
      const at = from === 'start' ? 0 : Math.round(Math.max(0, t - a.start) * 1000) / 1000;
      if (from === 'start') a.turns = (a.turns || []).map((r) => (r.ids.includes(id) && r.at <= 0.02 ? { ...r, ids: r.ids.filter((x) => x !== id) } : r)).filter((r) => r.ids.length);
      a.turns = (a.turns || []).map((r) => {
        if (!r.ids.includes(id) || Math.abs(r.at - at) > 0.02 && !(at === 0 && r.at <= 0)) return r;
        return { ...r, ids: r.ids.filter((x) => x !== id) };            // replace this dancer's turn at the same moment
      }).filter((r) => r.ids.length);
      const prev = choreoFacingAt({ ...a, turns: (a.turns || []).filter((r) => r.at < at - 0.02) }, id, a.start + at);
      if (at > 0 && Math.abs(angDiff(prev, deg)) < 1) continue;          // already facing that way here
      if (at === 0 && deg === 0) continue;                                // facing the audience is the default
      const same = a.turns.find((r) => Math.abs(r.at - at) <= 0.02 && r.deg === deg);
      if (same) same.ids.push(id); else a.turns.push({ id: uid(), ids: [id], at, deg, len: null });
    }
  });
  flashNote(`${ids.length === 1 ? (project.dancers.find((d) => d.id === ids[0]) || {}).name : `${ids.length} dancers`} face ${facingName(deg).replace(/^The /, 'the ')}${from === 'start' ? ' for the whole move' : ' from ' + fmtT(t)}`);
  if (window.StageChoreo) window.StageChoreo.render();
}

/** Mirror the selected dancers' move for part of the time only (the placement stays one piece). */
function renderMirrorStretches(el, sel) {
  const t = state.time;
  const ids = sel.map((d) => d.id).filter((id) => choreoAt(id, t));
  const plac = [...new Set(ids.map((id) => choreoAt(id, t)))];
  const nameOf = (id) => (project.dancers.find((d) => d.id === id) || {}).name || '?';
  const box = document.createElement('div'); box.className = 'mir-box';
  box.appendChild(Object.assign(document.createElement('div'), { className: 'sub-title', textContent: 'Mirror for a stretch only' }));
  if (!plac.length) {
    box.appendChild(Object.assign(document.createElement('div'), { className: 'muted small', textContent: 'Put the playhead where the selected dancers are doing a move clip.' }));
    el.appendChild(box); return;
  }
  // the stretch being set up: from the playhead to the end of this formation (or the end of the move)
  const fs = formations(), f = fs[panelFormationIndex()];
  const clipEnd = Math.min(...plac.map((a) => a.start + a.duration));
  if (!state.mirDraft || state.mirDraft.key !== plac.map((a) => a.id).join()) {
    state.mirDraft = { key: plac.map((a) => a.id).join(), from: roundStep(t), to: Math.min(clipEnd, Math.max(f ? f.end : t + 2, roundStep(t) + 0.5)) };
  }
  const D = state.mirDraft;
  const timeInput = (label, key) => {
    const w = document.createElement('label'); w.className = 'mir-time';
    w.innerHTML = '<span></span><input type="text">';
    w.firstChild.textContent = label;
    const i = w.lastChild;
    i.value = fmtT(D[key]);
    i.title = useCounts() ? 'A count like 3·5 (8-count 3, beat 5), or press the pin to use the playhead' : 'Seconds, or press the pin to use the playhead';
    i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); e.stopPropagation(); });
    i.addEventListener('change', () => { const v = useCounts() ? parseCount(i.value) : parseFloat(i.value); if (v != null && Number.isFinite(v)) D[key] = Math.max(0, v); i.value = fmtT(D[key]); });
    const pin = btn(ICONS.playhead, () => { D[key] = state.time; i.value = fmtT(D[key]); }, { html: true, cls: 'icon-btn sm', title: 'Use the playhead time' });
    w.appendChild(pin);
    return w;
  };
  const rowT = document.createElement('div'); rowT.className = 'mir-row';
  rowT.append(timeInput('From', 'from'), timeInput('To', 'to'));
  box.appendChild(rowT);
  const add = btn(`Mirror ${ids.length === 1 ? nameOf(ids[0]) : `these ${ids.length}`} for this stretch`, () => {
    const a0 = Math.min(D.from, D.to), b0 = Math.max(D.from, D.to);
    if (b0 - a0 < 0.05) { flashNote('Set a “To” time after the “From” time'); return; }
    mutate(() => {
      for (const a of plac) {
        const mine = ids.filter((id) => a.dancerIds.includes(id) && choreoAt(id, t) === a);
        const s0 = Math.max(a0, a.start), e0 = Math.min(b0, a.start + a.duration);
        if (!mine.length || e0 - s0 < 0.05) continue;
        (a.mirrorRanges ||= []).push({ id: uid(), ids: mine, start: Math.round(s0 * 1000) / 1000, end: Math.round(e0 * 1000) / 1000 });
      }
    });
    flashNote(`Mirrored ${fmtT(Math.min(D.from, D.to))} – ${fmtT(Math.max(D.from, D.to))} only; the rest of the move is unchanged`);
  }, { cls: 'tonal wide', title: 'Only these dancers, only between these times. Their move flips left ↔ right there and switches back after; the clip itself isn’t split or replaced.' });
  add.style.marginTop = '6px';
  box.appendChild(add);
  // existing stretches that involve the selected dancers
  const list = [];
  for (const a of plac) for (const r of a.mirrorRanges || []) if (r.ids.some((id) => ids.includes(id))) list.push({ a, r });
  if (list.length) {
    const ul = document.createElement('div'); ul.className = 'mir-list';
    for (const { a, r } of list.sort((x, y) => x.r.start - y.r.start)) {
      const it = document.createElement('div'); it.className = 'mir-item';
      it.innerHTML = '<button class="go"></button><button class="x" title="Remove this stretch">✕</button>';
      it.querySelector('.go').textContent = `↔ ${fmtT(r.start)} – ${fmtT(r.end)} · ${r.ids.map(nameOf).join(', ')}`;
      it.querySelector('.go').title = 'Go to the start of this stretch';
      it.querySelector('.go').onclick = () => setTime(r.start + 0.01);
      it.querySelector('.x').onclick = () => mutate(() => { a.mirrorRanges = a.mirrorRanges.filter((x) => x !== r); });
      ul.appendChild(it);
    }
    box.appendChild(ul);
  }
  el.appendChild(box);
}

function removeChoreo(id) {
  mutate(() => { project.choreo = project.choreo.filter((c) => c.id !== id); });
  if (state.selectedChoreo === id) state.selectedChoreo = null;
  if (window.StageChoreo) window.StageChoreo.render();
}

function updateBlockClasses() {
  const cur = formations()[panelFormationIndex()];
  for (const el of tlTrack.querySelectorAll('.tl-block')) el.classList.toggle('active', !!cur && el.dataset.id === cur.id);
}

function timeFromEvent(e) {
  const r = tlScroll.getBoundingClientRect();
  return (e.clientX - r.left + tlScroll.scrollLeft) / state.pps;
}

function timelineBlockDown(e, f) {
  state.selectedGroup = null; state.selectedLayer = null;
  if (e.button !== 0) return;
  e.stopPropagation();
  if (state.playing) pause();
  const cl = e.target.classList;
  const mode = cl.contains('a') ? 'a' : cl.contains('l') ? 'l' : cl.contains('r') ? 'r' : 'move';
  const fs = formations();
  const i = fs.indexOf(f);
  state.drag = {
    type: 'tl-block', f, i, mode, x0: e.clientX, s0: f.start, e0: f.end,
    later: fs.slice(i + 1).map((g) => ({ g, s: g.start, e: g.end })),
    undoPushed: false, moved: false
  };
}

function timelineDragMove(e) {
  const dr = state.drag;
  if (dr.type === 'tl-scrub') { setTime(timeFromEvent(e)); return; }
  if (dr.type === 'tl-clip') { choreoDragMove(e); return; }
  if (dr.type === 'tl-edit') { editDragMove(e); return; }
  if (dr.type === 'tl-timing') { timingDragMove(e); return; }
  if (dr.type === 'tl-group') { groupDragMove(e); return; }
  if (dr.type === 'tl-layer') { layerDragMove(e); return; }
  const dxPx = e.clientX - dr.x0;
  if (!dr.moved && Math.abs(dxPx) < 3) return;
  if (!dr.undoPushed) { pushUndo(); dr.undoPushed = true; }
  dr.moved = true;
  const fs = formations();
  const f = dr.f, i = dr.i;
  const dt = dxPx / state.pps;
  const prevEnd = i > 0 ? fs[i - 1].end : 0;
  const ripple = state.ripple !== e.altKey; // Alt temporarily inverts "push later formations"
  const nextStart = !ripple && dr.later.length ? dr.later[0].s : Infinity;
  const bypass = e.shiftKey;
  let shift = 0;
  if (dr.mode === 'a' || dr.mode === 'l') {
    f.start = clamp(snapTime(dr.s0 + dt, bypass), prevEnd, f.end - MIN_HOLD);
  } else if (dr.mode === 'r') {
    f.end = clamp(snapTime(dr.e0 + dt, bypass), f.start + MIN_HOLD, nextStart);
    if (ripple) shift = f.end - dr.e0;
  } else {
    const len = dr.e0 - dr.s0;
    f.start = clamp(snapTime(dr.s0 + dt, bypass), prevEnd, nextStart - len);
    f.end = f.start + len;
    if (ripple) shift = f.end - dr.e0;
  }
  for (const l of dr.later) { l.g.start = l.s + shift; l.g.end = l.e + shift; }
  renderTimelineBlocks();
  renderFormationProps();
  drawTimeline();
  drawStage();
}

function timelineDragEnd(dr) {
  if (!dr.moved) setTime(dr.mode === 'r' ? dr.f.end : dr.f.start);
}

function startScrub(e) {
  if (e.button !== 0) return;
  if (state.playing) pause();
  state.drag = { type: 'tl-scrub' };
  setTime(timeFromEvent(e));
}
tlContent.addEventListener('mousedown', startScrub);

tlScroll.addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    const tAt = timeFromEvent(e);
    const px = e.clientX - tlScroll.getBoundingClientRect().left;
    setZoom(state.pps * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
    tlScroll.scrollLeft = tAt * state.pps - px;
  } else if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    tlScroll.scrollLeft += e.deltaY;
  }
}, { passive: false });
tlScroll.addEventListener('scroll', drawTimeline);

function setZoom(pps) {
  state.pps = clamp(pps, 10, 400);
  $('#zoom').value = String(Math.round(state.pps));
  renderTimelineBlocks();
  drawTimeline();
}

// scrolling the timeline yourself (wheel, trackpad, scroll bar, touch) stops it from following the playhead
for (const ev of ['wheel', 'touchmove']) tlScroll.addEventListener(ev, () => { if (state.playing) state.follow = false; }, { passive: true });
tlScroll.addEventListener('mousedown', (e) => {
  const r = tlScroll.getBoundingClientRect();
  if (e.clientY > r.top + tlScroll.clientHeight || e.clientX > r.left + tlScroll.clientWidth) state.follow = false;   // on the scroll bar
  else state.follow = true;                                                                                         // clicked into the timeline
});
function followPlayhead(center) {
  const x = state.time * state.pps;
  const vw = tlScroll.clientWidth;
  if (center) { if (x < tlScroll.scrollLeft || x > tlScroll.scrollLeft + vw) tlScroll.scrollLeft = x - vw / 3; return; }
  if (x > tlScroll.scrollLeft + vw - 40) tlScroll.scrollLeft = x - 60;
  else if (x < tlScroll.scrollLeft) tlScroll.scrollLeft = x - 20;
}

function drawTimeline() {
  const vp = tlScroll;
  tlCanvas.style.width = `${vp.clientWidth}px`;
  tlCanvas.style.height = `${vp.clientHeight}px`;
  const ctx = resizeCanvas(tlCanvas);
  const w = vp.clientWidth, h = vp.clientHeight;
  const sl = vp.scrollLeft, pps = state.pps;
  ctx.clearRect(0, 0, w, h);
  const t0 = sl / pps, t1 = (sl + w) / pps;

  // ruler bg
  ctx.fillStyle = '#232426';
  ctx.fillRect(0, 0, w, ROW_RULER);
  ctx.fillStyle = '#1b1c1e';
  ctx.fillRect(0, ROW_RULER, w, ROW_WAVE);
  ctx.strokeStyle = '#3c3f43';
  ctx.beginPath(); ctx.moveTo(0, ROW_RULER + 0.5); ctx.lineTo(w, ROW_RULER + 0.5);
  ctx.moveTo(0, ROW_RULER + ROW_WAVE + 0.5); ctx.lineTo(w, ROW_RULER + ROW_WAVE + 0.5); ctx.stroke();

  // waveform
  const A = state.audio;
  if (A && A.peaks) {
    const mid = ROW_RULER + ROW_WAVE / 2;
    ctx.fillStyle = 'rgba(124,172,248,0.8)';
    for (let x = 0; x < w; x++) {
      const ta = (sl + x) / pps, tb = (sl + x + 1) / pps;
      if (ta > A.duration) break;
      const ia = Math.floor(ta * A.peaksPerSec), ib = Math.max(ia + 1, Math.floor(tb * A.peaksPerSec));
      let m = 0;
      for (let i = ia; i < ib && i < A.peaks.length; i++) if (A.peaks[i] > m) m = A.peaks[i];
      const hh = Math.max(0.5, m * (ROW_WAVE / 2 - 4));
      ctx.fillRect(x, mid - hh, 1, hh * 2);
    }
    const endX = A.duration * pps - sl;
    if (endX < w) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(Math.max(0, endX), ROW_RULER, w, ROW_WAVE); }
  } else {
    ctx.fillStyle = '#5f6368';
    ctx.font = '12px Segoe UI, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('No music — load an MP3 or WAV in the Music panel', 12, ROW_RULER + ROW_WAVE / 2);
  }

  // tapped beats: a tick per beat on the music row, 8-count numbers on the downbeats
  if (hasBeats()) {
    const b = beats();
    const spacing = ((b[b.length - 1] - b[0]) / (b.length - 1)) * pps;
    ctx.font = '600 10px Segoe UI, sans-serif'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    const first = Math.max(-64, Math.floor(beatAt(t0)) - 1), last = Math.ceil(beatAt(t1)) + 1;
    for (let k = first; k <= last; k++) {
      const tb = timeOfBeat(k);
      if (tb < 0) continue;
      const x = Math.round(tb * pps - sl) + 0.5;
      if (x < -2 || x > w + 2) continue;
      const tapped = k >= 0 && k < b.length;
      const cb = countOf(k), n = cb.b - 1;   // 0 = count "1"
      const down = n === 0, restart = down && phraseIndexes().includes(k);
      ctx.strokeStyle = restart ? '#f28b82' : down ? 'rgba(253,214,99,.9)' : tapped ? 'rgba(253,214,99,.45)' : 'rgba(253,214,99,.18)';
      ctx.lineWidth = down ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(x, ROW_RULER + (down ? 0 : 14)); ctx.lineTo(x, ROW_RULER + ROW_WAVE); ctx.stroke();
      if (down && (spacing * 8 > 22 || restart)) { ctx.fillStyle = restart ? '#f28b82' : '#fdd663'; ctx.fillText(String(cb.c), x + 3, ROW_RULER + 2); }
      else if (spacing > 16) { ctx.fillStyle = 'rgba(253,214,99,.7)'; ctx.font = '9px Segoe UI, sans-serif'; ctx.fillText(String(n + 1), x + 2, ROW_RULER + 3); ctx.font = '600 10px Segoe UI, sans-serif'; }
    }
    ctx.lineWidth = 1;
  }
  // taps being recorded right now
  if (state.tapping) {
    ctx.fillStyle = '#f28b82';
    for (const tt of state.tapping.taps) { const x = tt * pps - sl; if (x >= -3 && x <= w + 3) ctx.fillRect(Math.round(x) - 1, ROW_RULER, 3, ROW_WAVE); }
  }

  // ruler ticks
  const steps = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120];
  const major = steps.find((s) => s * pps >= 70) || 120;
  const minor = steps.slice().reverse().find((s) => s < major && s * pps >= 10 && (major / s) % 1 < 1e-9) || major;
  ctx.strokeStyle = '#5f6368';
  ctx.fillStyle = '#9aa0a6';
  ctx.font = '10px Segoe UI, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.beginPath();
  for (let t = Math.floor(t0 / minor) * minor; t <= t1; t += minor) {
    const x = Math.round(t * pps - sl) + 0.5;
    const isMajor = Math.abs(t / major - Math.round(t / major)) < 1e-6;
    ctx.moveTo(x, ROW_RULER); ctx.lineTo(x, ROW_RULER - (isMajor ? 10 : 5));
    if (isMajor) {
      const m = Math.floor(t / 60 + 1e-9), s = t - m * 60;
      const label = major < 1 ? `${m}:${s.toFixed(1).padStart(4, '0')}` : `${m}:${String(Math.round(s)).padStart(2, '0')}`;
      ctx.fillText(label, x + 3, 3);
    }
  }
  ctx.stroke();

  // playhead
  const px = Math.round(state.time * pps - sl) + 0.5;
  if (px >= -1 && px <= w + 1) {
    ctx.strokeStyle = '#f28b82';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    ctx.fillStyle = '#f28b82';
    ctx.beginPath(); ctx.moveTo(px - 6, 0); ctx.lineTo(px + 6, 0); ctx.lineTo(px, 8); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1;
  }
}

// ---------------------------------------------------------------------------
// Side panels
// ---------------------------------------------------------------------------
const workspace = $('#workspace');
function setPanel(side, open) {
  workspace.classList.toggle(`${side}-open`, open);
  $(side === 'left' ? '#btnToggleLeft' : '#btnToggleRight').classList.toggle('on', open);
  localStorage.setItem(`sf.${side}Open`, open ? '1' : '0');
  requestAnimationFrame(() => { drawStage(); drawTimeline(); });
}
function setLeftTab(name, { open = true } = {}) {
  for (const t of document.querySelectorAll('.rail-btn[data-tab]')) t.classList.toggle('active', t.dataset.tab === name);
  for (const p of document.querySelectorAll('.tab-page')) p.classList.toggle('active', p.dataset.page === name);
  state.leftTab = name;
  if (open) setPanel('left', true);
}
for (const t of document.querySelectorAll('.rail-btn[data-tab]')) {
  t.addEventListener('click', () => {
    // clicking the active icon folds the panel away, like VS Code
    if (t.dataset.tab === state.leftTab && workspace.classList.contains('left-open')) setPanel('left', false);
    else setLeftTab(t.dataset.tab);
  });
}
$('#railCollapse').addEventListener('click', () => setPanel('left', !workspace.classList.contains('left-open')));
for (const b of document.querySelectorAll('.close-panel')) b.addEventListener('click', () => setPanel('left', false));
$('#btnToggleLeft').addEventListener('click', () => setPanel('left', !workspace.classList.contains('left-open')));
$('#btnToggleRight').addEventListener('click', () => setPanel('right', !workspace.classList.contains('right-open')));
$('#btnCloseRight').addEventListener('click', () => setPanel('right', false));
state.leftTab = 'dancers';

function renderDancerList() {
  const ul = $('#dancerList');
  ul.innerHTML = '';
  $('#dancerCount').textContent = project.dancers.length;
  for (const d of project.dancers) {
    const li = document.createElement('li');
    li.dataset.id = d.id;
    if (state.selected.has(d.id)) li.classList.add('sel');
    const sw = document.createElement('span');
    sw.className = 'swatch';
    sw.innerHTML = shapeIcon(d.shape || 'circle', d.color, 18);
    const name = document.createElement('input');
    name.type = 'text'; name.value = d.name; name.spellcheck = false;
    name.addEventListener('change', () => { const v = name.value.trim() || d.name; mutate(() => { d.name = v; }); if (window.StageRoster) StageRoster.pushToRoster([d.id]); });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') name.blur(); e.stopPropagation(); });
    const del = document.createElement('button');
    del.className = 'icon-btn del'; del.title = 'Remove dancer';
    del.innerHTML = ICONS.trash;
    del.addEventListener('click', (e) => { e.stopPropagation(); deleteDancer(d.id); });
    const rb = document.createElement('button');
    rb.className = 'icon-btn roster-pick' + (window.StageRoster && StageRoster.isPlaceholder(d) ? ' hint' : '') + (d.memberId ? ' linked' : '');
    rb.title = d.memberId ? 'Linked to the roster — click to assign someone else' : 'Assign a name from a roster';
    rb.innerHTML = ICONS.users;
    rb.addEventListener('mousedown', (e) => e.stopPropagation());
    rb.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!window.StageRoster) return;
      const r = rb.getBoundingClientRect();
      showMenu(r.left, r.bottom + 4, await StageRoster.pickerItems(d.id), `Who is ${d.name}?`);
    });
    const meta = document.createElement('span');
    meta.className = 'dmeta';
    meta.textContent = [skillOf(d) ? '★'.repeat(skillOf(d)) : '', d.height && window.StageRoster ? StageRoster.formatHeight(d.height) : ''].filter(Boolean).join(' · ');
    li.append(sw, name, meta, rb, del);
    li.addEventListener('contextmenu', async (e) => {
      e.preventDefault();
      if (!state.selected.has(d.id)) { state.selected = new Set([d.id]); selectionChanged(); }
      const ids = [...state.selected], f = formations()[panelFormationIndex()];
      const roster = window.StageRoster ? await StageRoster.pickerItems(d.id) : [];
      showMenu(e.clientX, e.clientY, [
        ids.length === 1 ? { label: 'Rename', action: () => { const inp = $(`#dancerList li[data-id="${d.id}"] input`); if (inp) { inp.focus(); inp.select(); } } } : null,
        ids.length === 1 && roster.length ? { label: 'Assign a person from a roster', sub: roster } : null,
        { label: 'Colour & shape…', action: () => showProps('look') },
        { label: 'Profile (gender, skill, height)…', action: () => showProps('profile') },
        { label: 'Their moves in 3D…', action: () => showProps('choreo') },
        { sep: true },
        { label: ids.length === 1 ? 'Copy their spot' : `Copy the ${ids.length} spots`, key: 'Ctrl+C', action: () => copySpots(f, ids, false) },
        { sep: true },
        { label: ids.length === 1 ? `Remove ${d.name} from the segment` : `Remove the ${ids.length} selected from the segment`, danger: true,
          action: () => { if (ids.length === 1) deleteDancer(d.id); else if (confirm(`Remove ${ids.length} dancers from this segment?`)) for (const id of ids) deleteDancer(id); } }
      ], ids.length === 1 ? d.name : `${ids.length} dancers`);
    });
    li.addEventListener('mousedown', (e) => {
      if (e.button === 2) { e.preventDefault(); return; }   // right-click: menu, not text editing
      if (e.target.closest('.del')) return;
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        state.selected.has(d.id) ? state.selected.delete(d.id) : state.selected.add(d.id);
      } else { state.selected.clear(); state.selected.add(d.id); }
      for (const el of ul.children) el.classList.toggle('sel', state.selected.has(el.dataset.id));
      renderSelectionProps(); drawStage();
    });
    ul.appendChild(li);
  }
}

function numField(label, value, onChange, opts = {}) {
  const l = document.createElement('label');
  l.className = 'field';
  const span = document.createElement('span');
  span.textContent = label;
  const i = document.createElement('input');
  i.type = 'number'; i.step = opts.step || '0.1';
  if (opts.min != null) i.min = opts.min;
  i.value = fmtNum(value, 2);
  i.addEventListener('change', () => { const v = parseFloat(i.value); if (Number.isFinite(v)) onChange(v); else i.value = fmtNum(value, 2); });
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); e.stopPropagation(); });
  l.append(span, i);
  return l;
}
function btn(text, onClick, opts = {}) {
  const b = document.createElement('button');
  if (opts.html) b.innerHTML = text; else b.textContent = text;
  if (opts.title) b.title = opts.title;
  if (opts.cls) b.className = opts.cls;
  if (opts.disabled) b.disabled = true;
  b.addEventListener('click', onClick);
  return b;
}
/** A small "How it works" fold for longer explanations, so panels stay short. */
function howTo(summary, text) {
  const d = document.createElement('details'); d.className = 'how';
  const s = document.createElement('summary'); s.textContent = summary;
  const p = document.createElement('p'); p.textContent = text;
  d.append(s, p);
  return d;
}
function sectionTitle(text) {
  const h = document.createElement('div');
  h.className = 'sub-title';
  h.textContent = text;
  return h;
}

/** Change a formation's end; with "push later formations" on, everything after moves too. */
function setFormationEnd(i, v) {
  const fs = formations(), f = fs[i];
  v = Math.max(v, f.start + MIN_HOLD);
  if (state.ripple) {
    const shift = v - f.end;
    for (let k = i + 1; k < fs.length; k++) { fs[k].start += shift; fs[k].end += shift; }
    f.end = v;
  } else f.end = Math.min(v, i < fs.length - 1 ? fs[i + 1].start : Infinity);
}
function setFormationArrive(i, v) {
  const fs = formations(), f = fs[i];
  f.start = clamp(v, i > 0 ? fs[i - 1].end : 0, f.end - MIN_HOLD);
}

function updateTimeDisplay() {
  $('#timeDisplay').textContent = useCounts() ? countLabel(state.time) : fmtTime(state.time);
  $('#timeSub').textContent = useCounts() ? fmtTime(state.time) : hasBeats() ? countLabel(state.time) : '';
}

function timeRow(label, value, onSet, help) {
  const row = document.createElement('div');
  row.className = 'time-row';
  row.title = help || '';
  const l = document.createElement('span'); l.textContent = label;
  const i = document.createElement('input');
  if (useCounts()) {
    // counts: type "3·5" (8-count 3, beat 5) or "3-5&"; the exact time is shown underneath
    i.type = 'text'; i.value = countLabel(value); i.title = `${fmtTime(value)} — type a count like 3·5 or 3-5&`;
    i.addEventListener('change', () => { const v = parseCount(i.value); if (v != null) mutate(() => onSet(v)); else i.value = countLabel(value); });
  } else {
    i.type = 'number'; i.step = '0.01'; i.min = '0';
    i.value = value.toFixed(2);
    i.addEventListener('change', () => { const v = parseFloat(i.value); if (Number.isFinite(v)) mutate(() => onSet(v)); else i.value = value.toFixed(2); });
  }
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); e.stopPropagation(); });
  const b = btn(ICONS.playhead, () => mutate(() => onSet(state.time)), { html: true, cls: 'icon-btn sm', title: 'Set to playhead time' });
  row.append(l, i, b);
  return row;
}

function renderFormationProps() {
  const el = $('#formationProps');
  el.innerHTML = '';
  const fs = formations();
  const loc = locate(state.time);
  const i = panelFormationIndex(), f = fs[i];
  $('#btnDeleteFormation').disabled = fs.length <= 1;

  const nameL = document.createElement('label');
  nameL.className = 'field';
  const nspan = document.createElement('span');
  nspan.textContent = `Name · ${i + 1} of ${fs.length}`;
  const name = document.createElement('input');
  name.type = 'text'; name.value = f.name; name.spellcheck = false;
  name.addEventListener('change', () => { const v = name.value.trim(); if (v) mutate(() => { f.name = v; }); });
  name.addEventListener('keydown', (e) => { if (e.key === 'Enter') name.blur(); e.stopPropagation(); });
  nameL.append(nspan, name);
  el.appendChild(nameL);

  if (f.draftId && draftById(f.draftId)) {
    const D = draftById(f.draftId);
    const dn = document.createElement('div'); dn.className = 'draft-note';
    dn.innerHTML = '<span></span><button class="text-btn" data-a="off">Back to original</button><button class="text-btn" data-a="keep">Keep</button>';
    dn.querySelector('span').textContent = `Part of “${D.name}” (in use)`;
    dn.querySelector('[data-a="off"]').onclick = () => toggleDraft(D, false);
    dn.querySelector('[data-a="keep"]').onclick = () => keepDraft(D);
    el.appendChild(dn);
  }
  if (loc.type === 'trans') {
    const st = document.createElement('div');
    st.className = 'moving-note';
    st.textContent = `Dancers are moving into this formation (${Math.round(loc.s * 100)}%). The dashed outlines on stage are where they end up: drag them (or the moving dancers) to change this formation.`;
    el.appendChild(st);
  }

  el.appendChild(sectionTitle(useCounts() ? 'Timing (counts · 8-count·beat)' : 'Timing (seconds)'));
  const prev = i > 0 ? fs[i - 1] : null;
  if (prev) {
    el.appendChild(timeRow('Movement starts', prev.end, (v) => { prev.end = clamp(v, prev.start + MIN_HOLD, f.start); },
      'When dancers leave the previous formation'));
  }
  el.appendChild(timeRow(prev ? 'Arrive' : 'Start', f.start, (v) => setFormationArrive(i, v), 'When dancers reach this formation'));
  el.appendChild(timeRow('End', f.end, (v) => setFormationEnd(i, v), 'When dancers start moving to the next formation'));
  if (prev) {
    const ar = btn(state.selected.size >= 2 ? `Auto route the ${state.selected.size} selected` : 'Auto route (shortest paths)', () => autoRoute(i, [...state.selected]),
      { cls: 'tonal wide', title: 'Reassign who goes to which spot so everyone travels the shortest way from the previous formation (paths never cross). Dancers who trade spots trade their whole track — spots, paths, layers and move clips — for the rest of the segment. With dancers selected, only they trade.' });
    ar.style.marginTop = '8px';
    el.appendChild(ar);
  }

  const g = document.createElement('div');
  g.className = 'grid2';
  g.style.marginTop = '8px';
  if (useCounts()) {
    // lengths in counts (beats), rounded to half counts
    const cts = (a, b) => Math.round((beatAt(b) - beatAt(a)) * 2) / 2;
    if (prev) g.appendChild(numField('Move length (counts)', cts(prev.end, f.start), (v) => mutate(() => setFormationArrive(i, timeOfBeat(beatAt(prev.end) + Math.max(0, v)))), { step: '0.5', min: 0 }));
    g.appendChild(numField('Hold length (counts)', cts(f.start, f.end), (v) => mutate(() => setFormationEnd(i, timeOfBeat(beatAt(f.start) + Math.max(0.5, v)))), { step: '0.5', min: 0 }));
  } else {
    if (prev) g.appendChild(numField('Move length', f.start - prev.end, (v) => mutate(() => setFormationArrive(i, prev.end + Math.max(0, v))), { step: '0.01', min: 0 }));
    g.appendChild(numField('Hold length', f.end - f.start, (v) => mutate(() => setFormationEnd(i, f.start + Math.max(MIN_HOLD, v))), { step: '0.01', min: 0 }));
  }
  el.appendChild(g);
  if (i < fs.length - 1) {
    const rn = document.createElement('div'); rn.className = 'muted small'; rn.style.marginTop = '4px';
    rn.textContent = state.ripple ? 'Push later formations is on: changing the hold moves every later formation too.'
      : 'Later formations stay put, so the move into the next one gets longer or shorter. To move them too, turn on “Push later formations” on the timeline bar.';
    el.appendChild(rn);
  }
  if (useCounts()) {
    const t = document.createElement('div'); t.className = 'muted small';
    t.textContent = `Exact times: ${prev ? `moves ${fmtTime(prev.end)} → ` : ''}arrives ${fmtTime(f.start)}, ends ${fmtTime(f.end)}`;
    el.appendChild(t);
  }
  renderLayers($('#layersProps'), f, i);
}

/** "Layers" for one formation: a group of dancers that looks or moves differently in this formation only. */
function renderLayers(el, f, fi) {
  el.innerHTML = '';
  const nL = (f.layers || []).length;
  $('#layersNote').textContent = nL ? `${nL} in “${f.name}”` : `“${f.name}” only`;
  el.appendChild(howTo('What is a layer?', 'A layer changes a group of dancers for this formation only: a different colour or shape (a costume change), or a different move clip in 3D (their own choreo for this section). Their own settings come back in the next formation.'));
  const nSel = state.selected.size;
  const add = btn(nSel ? `New layer from ${nSel} selected` : 'Select dancers, then add a layer', async () => {
    const ids = [...state.selected];
    const name = await askText('Layer name', `Layer ${(f.layers || []).length + 1}`, { ok: 'Create', hint: `${ids.length} dancer${ids.length === 1 ? '' : 's'} · ${f.name} only` });
    if (!name) return;
    mutate(() => { (f.layers = f.layers || []).push({ id: uid(), name: name.trim(), dancerIds: ids, color: null, shape: null, clipId: null, mirror: false, hidden: false }); });
  }, { cls: 'filled wide', disabled: !nSel });
  add.style.margin = '8px 0';
  el.appendChild(add);

  const byId = new Map(project.dancers.map((d) => [d.id, d]));
  for (const L of f.layers || []) {
    const card = document.createElement('div');
    card.className = 'layer-card' + (L.hidden ? ' off' : '');
    const head = document.createElement('div'); head.className = 'layer-head';
    const eye = btn(L.hidden ? '◌' : '●', () => mutate(() => { L.hidden = !L.hidden; }), { title: L.hidden ? 'Show this layer' : 'Hide this layer (dancers use their own look)', cls: 'icon-btn' });
    const nm = document.createElement('b'); nm.textContent = L.name; nm.title = 'Double-click to rename';
    nm.addEventListener('dblclick', async () => { const v = await askText('Rename layer', L.name, { ok: 'Rename' }); if (v && v.trim()) mutate(() => { L.name = v.trim(); }); });
    const members = L.dancerIds.filter((id) => byId.has(id));
    const count = document.createElement('span'); count.className = 'muted small'; count.textContent = `${members.length} dancer${members.length === 1 ? '' : 's'}`;
    const del = btn('✕', () => mutate(() => { f.layers = f.layers.filter((x) => x !== L); }), { title: 'Delete layer', cls: 'icon-btn' });
    head.append(eye, nm, count, del);
    card.appendChild(head);

    const who = document.createElement('div'); who.className = 'layer-who';
    who.textContent = members.map((id) => byId.get(id).name).join(', ') || 'No dancers';
    card.appendChild(who);

    const acts = document.createElement('div'); acts.className = 'layer-acts';
    acts.append(
      btn('Select', () => { state.selected = new Set(members); selectionChanged(); }, { title: 'Select the dancers in this layer' }),
      btn('Set to selection', () => mutate(() => { L.dancerIds = [...state.selected]; }), { title: 'Make this layer the currently selected dancers', disabled: !nSel }),
      btn('+ / − selected', () => mutate(() => {
        const set = new Set(L.dancerIds); const all = [...state.selected].every((id) => set.has(id));
        for (const id of state.selected) all ? set.delete(id) : set.add(id);
        L.dancerIds = [...set];
      }), { title: 'Add the selected dancers, or remove them if they are all already in it', disabled: !nSel })
    );
    card.appendChild(acts);

    // colour
    const cRow = document.createElement('div'); cRow.className = 'layer-row';
    const cl = document.createElement('span'); cl.textContent = 'Colour';
    const sw = document.createElement('div'); sw.className = 'layer-swatches';
    const none = btn('Own', () => mutate(() => { L.color = null; }), { cls: 'sw-own' + (!L.color ? ' on' : ''), title: 'Keep each dancer\'s own colour' });
    sw.appendChild(none);
    for (const c of PALETTE.slice(0, 8)) {
      const b = document.createElement('button'); b.className = 'sw' + (L.color && L.color.toLowerCase() === c.toLowerCase() ? ' on' : '');
      b.style.background = c; b.title = COLOR_NAMES[c] || c; b.addEventListener('click', () => mutate(() => { L.color = c; }));
      sw.appendChild(b);
    }
    const ci = document.createElement('input'); ci.type = 'color'; ci.value = L.color || '#ffffff'; ci.title = 'Custom colour';
    ci.addEventListener('input', () => { L.color = ci.value; drawStage(); });
    ci.addEventListener('change', () => { const v = ci.value; mutate(() => { L.color = v; }); });
    sw.appendChild(ci);
    cRow.append(cl, sw);
    card.appendChild(cRow);

    // shape
    const sRow = document.createElement('label'); sRow.className = 'layer-row';
    const sl = document.createElement('span'); sl.textContent = 'Shape';
    const ss = document.createElement('select');
    ss.innerHTML = `<option value="">Own shape</option>` + SHAPES.map((x) => `<option value="${x}">${x[0].toUpperCase() + x.slice(1)}</option>`).join('');
    ss.value = L.shape || '';
    ss.addEventListener('change', () => mutate(() => { L.shape = ss.value || null; }));
    sRow.append(sl, ss);
    card.appendChild(sRow);

    // move clip (3D)
    const mRow = document.createElement('label'); mRow.className = 'layer-row';
    const ml = document.createElement('span'); ml.textContent = 'Move (3D)';
    const ms = document.createElement('select');
    ms.innerHTML = `<option value="">Same as everyone</option>` + state.clips.map((c) => `<option value="${c.id}">${String(c.name || 'Clip').replace(/[<>&"]/g, '')}</option>`).join('');
    ms.value = L.clipId && clipById(L.clipId) ? L.clipId : '';
    ms.disabled = !state.clips.length;
    ms.title = state.clips.length ? 'Plays from the start of this block\'s move-in until the block ends' : 'Make a move clip in the Choreo tab first';
    ms.addEventListener('change', () => mutate(() => { L.clipId = ms.value || null; }));
    mRow.append(ml, ms);
    card.appendChild(mRow);
    if (L.clipId) {
      const mir = document.createElement('label'); mir.className = 'switch small';
      mir.innerHTML = `<input type="checkbox" ${L.mirror ? 'checked' : ''}/><i></i><span>Mirror the move</span>`;
      mir.querySelector('input').addEventListener('change', (e) => mutate(() => { L.mirror = e.target.checked; }));
      card.appendChild(mir);
    }
    el.appendChild(card);
  }
}

/** Apply a dancer property to the selection; live=true previews without an undo step. */
let liveOriginal = null;
function setSelectedProp(key, value, live = false) {
  const ds = project.dancers.filter((d) => state.selected.has(d.id));
  if (!ds.length) return;
  if (live) {
    if (!liveOriginal) liveOriginal = { key, values: ds.map((d) => [d, d[key]]) };
    for (const d of ds) d[key] = value;
    drawStage();
    for (const d of ds) {
      const sw = document.querySelector(`#dancerList li[data-id="${d.id}"] .swatch`);
      if (sw) sw.innerHTML = shapeIcon(d.shape || 'circle', d.color, 18);
    }
    return;
  }
  if (liveOriginal) { for (const [d, v] of liveOriginal.values) d[liveOriginal.key] = v; liveOriginal = null; }
  mutate(() => { for (const d of ds) d[key] = value; });
  if (window.StageRoster) StageRoster.pushToRoster(ds.map((d) => d.id));
}

/** Colour + shape for the selected dancers — in Properties → Selected dancers. */
function renderDancerAppearance() {
  const el = $('#dancerAppearance');
  el.innerHTML = '';
  const n = state.selected.size;
  const sel = project.dancers.filter((d) => state.selected.has(d.id));

  const appear = document.createElement('div');
  appear.className = 'appearance' + (n ? '' : ' disabled');
  const commonColor = sel.length && sel.every((d) => d.color.toLowerCase() === sel[0].color.toLowerCase()) ? sel[0].color.toLowerCase() : null;
  const commonShape = sel.length && sel.every((d) => (d.shape || 'circle') === (sel[0].shape || 'circle')) ? (sel[0].shape || 'circle') : null;

  const c1 = document.createElement('div'); c1.className = 'block';
  c1.appendChild(sectionTitle('Colour'));
  const sw = document.createElement('div');
  sw.className = 'swatches';
  for (const c of PALETTE) {
    const b = document.createElement('button');
    b.className = 'color-swatch' + (commonColor === c ? ' on' : '');
    b.style.setProperty('--c', c);
    b.title = COLOR_NAMES[c] || c;
    b.disabled = !n;
    b.addEventListener('click', () => setSelectedProp('color', c));
    sw.appendChild(b);
  }
  const custom = document.createElement('label');
  custom.className = 'color-swatch custom' + (commonColor && !PALETTE.includes(commonColor) ? ' on' : '');
  custom.title = 'Custom colour';
  const ci = document.createElement('input');
  ci.type = 'color';
  ci.value = commonColor || '#ffffff';
  ci.disabled = !n;
  ci.addEventListener('input', () => setSelectedProp('color', ci.value, true));
  ci.addEventListener('change', () => setSelectedProp('color', ci.value));
  custom.appendChild(ci);
  if (commonColor) custom.style.setProperty('--c', commonColor);
  sw.appendChild(custom);
  c1.appendChild(sw);
  appear.appendChild(c1);

  const c2 = document.createElement('div'); c2.className = 'block';
  c2.appendChild(sectionTitle('Shape'));
  const shapes = document.createElement('div');
  shapes.className = 'shapes';
  const iconColor = commonColor || '#c4c7c5';
  for (const s of SHAPES) {
    shapes.appendChild(btn(shapeIcon(s, iconColor, 22), () => setSelectedProp('shape', s),
      { html: true, cls: 'shape-btn' + (commonShape === s ? ' on' : ''), title: s[0].toUpperCase() + s.slice(1), disabled: !n }));
  }
  c2.appendChild(shapes);
  appear.appendChild(c2);
  el.appendChild(appear);
  if (window.StageRoster) StageRoster.renderEditor();
}

function renderArrangeProps() {
  renderDancerAppearance();
  const el = $('#arrangeProps');
  el.innerHTML = '';
  const n = state.selected.size;
  const act = activeFormation();
  $('#selCount').textContent = n ? `${n} selected` : '';

  const cr = document.createElement('div'); cr.className = 'card';
  cr.appendChild(Object.assign(document.createElement('div'), { className: 'card-title', textContent: 'Rotate' }));
  const rOk = canRotate();
  const t = document.createElement('div'); t.className = 'muted small'; t.style.marginBottom = '8px';
  t.textContent = !act ? 'Put the playhead in the solid part of a formation to rotate.'
    : n === 1 ? 'Select two or more dancers (or none, to turn the whole formation).'
    : n ? `Turns the ${n} selected dancers around the centre of their group. Or drag the round handle above them on stage.`
    : 'Nobody selected: turns the whole formation around its centre.';
  cr.appendChild(t);
  const scope = document.createElement('label'); scope.className = 'field'; scope.style.marginBottom = '8px';
  scope.innerHTML = '<span>Rotate in</span><select><option value="this">This formation</option><option value="after">This and all later formations</option><option value="all">Every formation</option></select>';
  const ss = scope.querySelector('select');
  ss.value = state.rotateScope;
  ss.addEventListener('change', () => { state.rotateScope = ss.value; if (state.rotateMode) setRotateMode(true); else renderArrangeProps(); });
  cr.appendChild(scope);
  if (state.rotateScope !== 'this') {
    const nf = rotateScopeFormations().length;
    const w = document.createElement('div'); w.className = 'muted small'; w.style.margin = '-2px 0 8px';
    w.textContent = `Each of the ${nf} formation${nf === 1 ? '' : 's'} turns around its own group centre.`;
    cr.appendChild(w);
  }
  cr.appendChild(btn(`${ICONS.rotate}<span>${state.rotateMode ? 'Done rotating' : 'Rotate by dragging'}</span>`, () => setRotateMode(!state.rotateMode),
    { html: true, cls: 'filled wide' + (state.rotateMode ? ' on' : ''), disabled: !rOk && !state.rotateMode, title: 'Then drag anywhere on the stage (R)' }));
  const rr = document.createElement('div'); rr.className = 'rotate-row';
  const ang = document.createElement('input'); ang.type = 'number'; ang.step = '1'; ang.value = '90'; ang.disabled = !rOk; ang.title = 'Degrees, clockwise';
  ang.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') rotateSelection(parseFloat(ang.value) || 0); });
  rr.append(ang, Object.assign(document.createElement('span'), { className: 'muted small', textContent: '°' }),
    btn('↻ Apply', () => rotateSelection(parseFloat(ang.value) || 0), { cls: 'tonal', disabled: !rOk, title: 'Rotate clockwise by this angle' }),
    btn('↺', () => rotateSelection(-(parseFloat(ang.value) || 0)), { cls: 'tonal', disabled: !rOk, title: 'Rotate counter-clockwise by this angle' }));
  cr.appendChild(rr);
  const quick = document.createElement('div'); quick.className = 'quick-angles';
  for (const a of [-90, -45, -15, 15, 45, 90, 180]) quick.appendChild(btn(`${a > 0 ? '+' : ''}${a}°`, () => rotateSelection(a), { disabled: !rOk, title: a > 0 ? 'Clockwise' : 'Counter-clockwise' }));
  cr.appendChild(quick);
  el.appendChild(cr);

  const c3 = document.createElement('div'); c3.className = 'card';
  c3.appendChild(Object.assign(document.createElement('div'), { className: 'card-title', textContent: 'Layout' }));
  if (!act) {
    const t = document.createElement('div'); t.className = 'muted small'; t.style.marginBottom = '8px';
    t.textContent = 'Put the playhead in the solid part of a formation to use these.';
    c3.appendChild(t);
  } else if (!n) {
    const t = document.createElement('div'); t.className = 'muted small'; t.style.marginBottom = '8px';
    t.textContent = 'No one selected: layout tools apply to everyone.';
    c3.appendChild(t);
  }
  const grid = document.createElement('div');
  grid.className = 'btn-grid';
  const dis = !act;
  grid.appendChild(btn('Mirror left ↔ right', () => arrange('mirror'), { disabled: dis }));
  grid.appendChild(btn('Flip front ↔ back', () => arrange('flipFB'), { disabled: dis }));
  grid.appendChild(btn('Line up in a row', () => arrange('row'), { disabled: dis, title: 'Put on the same horizontal line' }));
  grid.appendChild(btn('Line up in a column', () => arrange('col'), { disabled: dis, title: 'Put on the same vertical line' }));
  grid.appendChild(btn('Space evenly ↔', () => arrange('spreadX'), { disabled: dis, title: 'Space evenly left ↔ right' }));
  grid.appendChild(btn('Space evenly ↕', () => arrange('spreadY'), { disabled: dis }));
  grid.appendChild(btn('Center left ↔ right', () => arrange('center'), { disabled: dis }));
  c3.appendChild(grid);
  el.appendChild(c3);

  const fi = panelFormationIndex(), nF = formations().length;
  const cR = document.createElement('div'); cR.className = 'card';
  cR.appendChild(Object.assign(document.createElement('div'), { className: 'card-title', textContent: 'Auto route' }));
  cR.appendChild(Object.assign(document.createElement('div'), { className: 'muted small', textContent: n >= 2 ? `Only the ${n} selected dancers trade spots.` : 'Everyone may trade spots so each dancer takes the shortest way.' }));
  const rg = document.createElement('div'); rg.className = 'btn-grid'; rg.style.marginTop = '8px';
  rg.appendChild(btn('Into this formation', () => autoRoute(fi, [...state.selected]), { disabled: fi < 1, title: 'Shortest paths from the previous formation into this one. Dancers who trade spots trade their whole track for the rest of the segment.' }));
  rg.appendChild(btn('Whole segment', () => autoRouteAll([...state.selected]), { disabled: nF < 2, title: 'Shortest paths through every formation' }));
  cR.appendChild(rg);
  el.appendChild(cR);

  const c4 = document.createElement('div'); c4.className = 'card';
  c4.appendChild(Object.assign(document.createElement('div'), { className: 'card-title', textContent: 'Mirror partners' }));
  const mp = document.createElement('label'); mp.className = 'field';
  mp.innerHTML = `<span>When you move someone who has a mirror partner</span><select>
    <option value="ask">Ask to mirror it for the partner</option><option value="always">Mirror it automatically</option><option value="off">Do nothing</option></select>`;
  const sel = mp.querySelector('select'); sel.value = mirrorMode();
  sel.addEventListener('change', () => { setMirrorMode(sel.value); hideMirrorChip(); });
  c4.appendChild(mp);
  c4.appendChild(howTo('What is a mirror partner?', 'A mirror partner stands at the same depth on the other side of center. Moving one (drag or W A S D) can move the other the mirrored way. Press Tab to mirror your last move.'));
  el.appendChild(c4);
}

function renderSelectionProps() {
  renderArrangeProps();
  const el = $('#selectionProps');
  el.innerHTML = '';
  const n = state.selected.size;
  const act = activeFormation();
  const pi = pathFormationIndex();
  const sel = project.dancers.filter((d) => state.selected.has(d.id));
  $('#selBadge').textContent = n ? String(n) : '';
  $('#rightPanel').classList.toggle('has-sel', n > 0);
  for (const f of document.querySelectorAll('.sel-card .fold.sub')) f.classList.toggle('hidden', !n && f.dataset.fold !== 'path');

  const who = document.createElement('div');
  who.className = 'muted small';
  who.textContent = n ? (n === 1 ? sel[0].name : sel.map((d) => d.name).join(', ')) : 'Nobody selected. Click a dancer on the stage or in the Dancers list (Shift/Ctrl-click or drag a box for several).';
  el.appendChild(who);

  if (n === 1 && act) {
    const p = act.positions[sel[0].id];
    el.appendChild(sectionTitle('Position'));
    const g = document.createElement('div');
    g.className = 'grid2';
    g.appendChild(numField(`X (${project.stage.unit})`, p.x, (v) => mutate(() => { p.x = v; })));
    g.appendChild(numField(`Y (${project.stage.unit}, + = front)`, p.y, (v) => mutate(() => { p.y = v; })));
    el.appendChild(g);
    const co = document.createElement('div'); co.className = 'callout-line';
    const cs = StageRender.callout(project, p);
    co.textContent = `${cs.short} · ${cs.long}`;
    el.appendChild(co);
  }

  const ch = $('#choreoProps'); ch.innerHTML = '';
  renderChoreoProps(ch, sel);

  const pe = $('#pathProps'); pe.innerHTML = '';
  pe.parentElement.querySelector('summary').textContent = pi > 0 ? `Path into “${formations()[pi].name}”` : 'Path';
  if (pi <= 0) {
    const t = document.createElement('div'); t.className = 'muted small'; t.textContent = 'The first formation has no incoming path.';
    pe.appendChild(t);
  }
  const seg = document.createElement('div');
  seg.className = 'seg';
  let allCurved = pi > 0, allStraight = pi > 0;
  if (pi > 0) for (const id of targetIds()) { const c = !!(formations()[pi].paths[id] || {}).curved; if (c) allStraight = false; else allCurved = false; }
  seg.appendChild(btn(`${ICONS.straight}<span>Straight</span>`, () => setCurve('straight'), { html: true, disabled: pi <= 0, cls: allStraight ? 'on' : '', title: 'Move in a straight line' }));
  seg.appendChild(btn(`${ICONS.curve}<span>Curved</span>`, () => setCurve('curved'), { html: true, disabled: pi <= 0, cls: allCurved ? 'on' : '', title: 'Move along a curve — drag the round handle on stage to shape it (C)' }));
  seg.appendChild(btn(`${ICONS.flip}<span>Flip</span>`, () => setCurve('flip'), { html: true, disabled: pi <= 0, title: 'Bend the curve the other way' }));
  pe.appendChild(seg);
  if (!n && pi > 0) {
    const t = document.createElement('div'); t.className = 'muted small'; t.textContent = 'Nobody selected: these apply to everyone.';
    pe.appendChild(t);
  }
}

function renderAudioProps() {
  $('#audioName').textContent = state.audioData ? state.audioData.name : 'No music loaded';
  $('#audioMeta').textContent = state.audioData && state.audio ? `Length ${fmtTime(state.audio.duration)}` : 'MP3, M4A, WAV, AAC, OGG, FLAC or MP4 — or drop a file here';
  $('#audioCard').classList.toggle('empty', !state.audioData);
  $('#btnRemoveAudio').disabled = !state.audioData;
}

function syncStageInputs() {
  const S = project.stage;
  $('#stWidth').value = S.width; $('#stDepth').value = S.depth; $('#stUnit').value = S.unit;
  $('#stAudience').value = S.audience; $('#stCols').value = S.columns; $('#stRows').value = S.rows; $('#stSub').value = S.subdivisions;
  $('#optEasing').value = project.settings.easing;
  for (const u of document.querySelectorAll('.unit')) u.textContent = S.unit;
  const g = gridStep();
  $('#gridInfo').textContent = `Each small square is ${fmtNum(g.x)} × ${fmtNum(g.y)} ${S.unit}`;
  $('#stCallout').value = S.callout || 'markers';
  const wg = S.wings == null ? 2 : S.wings;
  $('#stWings').value = wg;
  $('#wingInfo').textContent = wg ? `${wg} marker${wg === 1 ? '' : 's'} (${fmtNum(wg * S.width / S.columns)} ${S.unit}) of grid past each side, plus one marker behind. Dancers you place further out widen the view automatically.` : 'Only the stage is shown (plus any dancer placed off it).';
  $('#calloutInfo').textContent = (S.callout || 'markers') === 'markers'
    ? `1 marker = ${fmtNum(S.width / S.columns)} ${S.unit} across, ${fmtNum(S.depth / S.rows)} ${S.unit} deep. "2 markers right of center · 1 marker from the front" is written (+2, 1).`
    : `Spots are written as ${S.unit} from center and from the front, e.g. (+4, 6).`;
}

function renderAll() {
  syncStageInputs();
  renderDancerList();
  renderFormationProps();
  renderSelectionProps();
  renderAudioProps();
  renderTimelineBlocks();
  drawTimeline();
  drawStage();
  $('#btnUndo').disabled = !undoStack.length;
  $('#btnRedo').disabled = !redoStack.length;
  updateTimeDisplay();
  renderColorLegend();
  if (window.StageChoreo) window.StageChoreo.render();
  if (window.StageBeats) window.StageBeats.render();
  if (window.StageRank) window.StageRank.refresh();
}

/** In-app text prompt (window.prompt is not available in Electron). Resolves to the trimmed text or null. */
function askText(title, value = '', { ok = 'OK', hint = '' } = {}) {
  return new Promise((resolve) => {
    const m = $('#promptModal');
    $('#promptTitle').textContent = title;
    $('#promptHint').textContent = hint;
    const input = $('#promptInput');
    input.value = value;
    $('#promptOk').textContent = ok;
    m.classList.remove('hidden');
    setTimeout(() => { input.focus(); input.select(); }, 30);
    const finish = (v) => { m.classList.add('hidden'); cleanup(); resolve(v); };
    const onOk = () => finish(input.value.trim() || null);
    const onCancel = () => finish(null);
    const onKey = (e) => { e.stopPropagation(); if (e.key === 'Enter') onOk(); if (e.key === 'Escape') onCancel(); };
    const onBg = (e) => { if (e.target === m) onCancel(); };
    function cleanup() {
      $('#promptOk').removeEventListener('click', onOk); $('#promptCancel').removeEventListener('click', onCancel);
      input.removeEventListener('keydown', onKey); m.removeEventListener('mousedown', onBg);
    }
    $('#promptOk').addEventListener('click', onOk); $('#promptCancel').addEventListener('click', onCancel);
    input.addEventListener('keydown', onKey); m.addEventListener('mousedown', onBg);
  });
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
function bindStageInput(sel, key, { int = false, min = 1, max = 1000 } = {}) {
  $(sel).addEventListener('change', (e) => {
    let v = e.target.value;
    if (e.target.type === 'number') {
      v = int ? parseInt(v, 10) : parseFloat(v);
      if (!Number.isFinite(v)) { syncStageInputs(); return; }
      v = clamp(v, min, max);
    }
    mutate(() => { project.stage[key] = v; });
  });
}
bindStageInput('#stWidth', 'width', { min: 1, max: 1000 });
bindStageInput('#stDepth', 'depth', { min: 1, max: 1000 });
bindStageInput('#stUnit', 'unit');
bindStageInput('#stAudience', 'audience');
bindStageInput('#stCols', 'columns', { int: true, min: 1, max: 64 });
bindStageInput('#stRows', 'rows', { int: true, min: 1, max: 64 });
bindStageInput('#stSub', 'subdivisions', { int: true, min: 1, max: 16 });
bindStageInput('#stCallout', 'callout');
bindStageInput('#stWings', 'wings', { int: true, min: 0, max: 8 });
for (const b of document.querySelectorAll('[data-step]')) {
  b.addEventListener('click', () => {
    const input = $(b.dataset.target);
    input.value = (parseFloat(input.value) || 0) + parseFloat(b.dataset.step);
    input.dispatchEvent(new Event('change'));
  });
}
$('#optEasing').addEventListener('change', (e) => mutate(() => { project.settings.easing = e.target.value; }));
for (const el of document.querySelectorAll('.panel input')) {
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter') el.blur(); e.stopPropagation(); });
}

for (const d of document.querySelectorAll('details.fold[data-fold]')) {
  const k = `sf.fold.${d.dataset.fold}`, v = localStorage.getItem(k);
  if (v != null) d.open = v === '1';
  d.addEventListener('toggle', () => localStorage.setItem(k, d.open ? '1' : '0'));
}
$('#btnDisplay').onclick = (e) => { e.stopPropagation(); $('#displayPop').classList.toggle('hidden'); $('#btnDisplay').classList.toggle('on', !$('#displayPop').classList.contains('hidden')); };
window.addEventListener('mousedown', (e) => { if (!e.target.closest('#displayPop, #btnDisplay')) { $('#displayPop').classList.add('hidden'); $('#btnDisplay').classList.remove('on'); } }, true);
$('#btnMenu').onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(); showMenu(Math.round(r.left), Math.round(r.bottom + 4), appMenuItems()); };
$('#btnSave').onclick = () => saveProject(false);
$('#btnExport').onclick = () => window.StageExport && window.StageExport.open();
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;
$('#btnHelp').onclick = () => $('#helpModal').classList.remove('hidden');
for (const b of document.querySelectorAll('[data-close]')) b.addEventListener('click', () => $('#' + b.dataset.close).classList.add('hidden'));
for (const m of document.querySelectorAll('.modal')) m.addEventListener('mousedown', (e) => { if (e.target === m && !m.dataset.busy) m.classList.add('hidden'); });
$('#btnAddDancer').onclick = () => addDancers(clamp(parseInt($('#addCount').value, 10) || 1, 1, 50));
$('#btnSelectAll').onclick = () => { state.selected = new Set(project.dancers.map((d) => d.id)); selectionChanged(); };
$('#btnSelectNone').onclick = () => { state.selected.clear(); selectionChanged(); };
$('#btnLoadAudio').onclick = loadAudioDialog;
$('#btnRemoveAudio').onclick = () => { if (confirm('Remove the music from this project?')) { setAudio(null); markDirty(); renderTimelineBlocks(); } };
function setVolume(v) {
  state.volume = clamp(Math.round(v * 100) / 100, 0, 1);
  if (state.audio) state.audio.el.volume = state.volume;
  $('#volume').value = String(state.volume);
  const pct = `${Math.round(state.volume * 100)}%`;
  $('#volumeLabel').textContent = pct;
  $('#volChip').textContent = pct;
  localStorage.setItem('sf.volume', String(state.volume));
}
$('#volume').addEventListener('input', (e) => setVolume(parseFloat(e.target.value)));
setVolume(parseFloat(localStorage.getItem('sf.volume') ?? '1'));
$('#btnPlay').onclick = togglePlay;
$('#btnZoomFit').onclick = () => zoomToFit();
$('#btnToStart').onclick = () => { setTime(0); tlScroll.scrollLeft = 0; };
$('#btnAddFormation').onclick = addFormation;
$('#btnAddGroup').onclick = () => newGroupFormation();
$('#btnDeleteFormation').onclick = deleteFormation;
$('#zoom').addEventListener('input', (e) => {
  const center = (tlScroll.scrollLeft + tlScroll.clientWidth / 2) / state.pps;
  setZoom(parseFloat(e.target.value));
  tlScroll.scrollLeft = center * state.pps - tlScroll.clientWidth / 2;
});
$('#optSnap').addEventListener('change', (e) => { state.snap = e.target.checked; });
$('#optTimeRef').value = state.timeRef;
$('#optTimeRef').addEventListener('change', (e) => { state.timeRef = e.target.value; localStorage.setItem('sf.timeRef', state.timeRef); renderAll(); });
$('#optTimeStep').addEventListener('change', (e) => { const v = e.target.value; state.timeStep = v === 'beat' || v === 'half' ? v : parseFloat(v) || 0; });
$('#optRipple').addEventListener('change', (e) => { state.ripple = e.target.checked; });
$('#optColorBy').addEventListener('change', (e) => { state.colorBy = e.target.value; renderColorLegend(); drawStage(); });
$('#optNames').addEventListener('change', (e) => { state.showNames = e.target.checked; drawStage(); });
$('#optPaths').addEventListener('change', (e) => { state.showPaths = e.target.checked; drawStage(); });

function isTyping() {
  const a = document.activeElement;
  return a && (a.tagName === 'INPUT' && !['checkbox', 'range', 'color', 'button'].includes(a.type) || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT');
}

function nudgeSelected(dxDir, dyDir, fine) {
  const f = activeFormation();
  if (!f || !state.selected.size) return false;
  const g = gridStep();
  const sx = fine ? 0.1 : g.x, sy = fine ? 0.1 : g.y;
  const flip = project.stage.audience === 'top' ? -1 : 1;
  const ids = [...state.selected];
  const before = Object.fromEntries(ids.map((id) => [id, { ...f.positions[id] }]));
  mutate(() => {
    for (const id of ids) { const p = f.positions[id]; p.x += dxDir * sx * flip; p.y += dyDir * sy * flip; }
    afterMove(f, ids, before, { inMutate: true });
  });
  return true;
}

// ---------------------------------------------------------------------------
// Copy & paste spots and formations — works across formations, segments and sets (kept in localStorage)
// ---------------------------------------------------------------------------
const CLIP_KEY = 'sf.clipboard';
let clipMem = null;
function readClip() {
  if (clipMem) return clipMem;
  try { clipMem = JSON.parse(localStorage.getItem(CLIP_KEY) || 'null'); } catch { clipMem = null; }
  return clipMem;
}
function writeClip(c) { clipMem = c; try { localStorage.setItem(CLIP_KEY, JSON.stringify(c)); } catch { /* full: keep in memory */ } }

/** Small notice at the bottom of the stage. */
function flashNote(msg) {
  let n = document.getElementById('editorNote');
  if (!n) { n = document.createElement('div'); n.id = 'editorNote'; document.body.appendChild(n); }
  n.textContent = msg; n.classList.add('show');
  clearTimeout(flashNote.t); flashNote.t = setTimeout(() => n.classList.remove('show'), 2600);
}

/** Copy the spots of some dancers (or everyone = the whole formation) in formation f. */
function copySpots(f, ids, whole) {
  if (!f) return;
  const items = ids.map((id) => {
    const d = project.dancers.find((x) => x.id === id); if (!d) return null;
    const p = f.positions[id] || dancerPos(id, f.start);
    return { id: d.id, memberId: d.memberId || null, name: d.name, color: d.color, shape: d.shape, gender: d.gender || '', height: d.height || null, skills: d.skills || null, x: p.x, y: p.y,
      path: f.paths && f.paths[id] ? { ...f.paths[id] } : null };
  }).filter(Boolean);
  if (!items.length) return;
  writeClip({ kind: whole ? 'formation' : 'dancers', name: f.name, segment: project.name, stage: { width: project.stage.width, depth: project.stage.depth }, items, at: Date.now() });
  flashNote(whole ? `Copied “${f.name}” (${items.length} dancers) — paste with Ctrl+V into any formation or segment` : `Copied ${items.length} dancer${items.length > 1 ? 's' : ''}' spots from “${f.name}”`);
  if (state.view === 'editor') renderFormationProps();
}
/** Find the dancer in this segment a copied one belongs to: same dancer, same roster member, then same name. */
function matchDancer(it) {
  return project.dancers.find((d) => d.id === it.id) || (it.memberId && project.dancers.find((d) => d.memberId === it.memberId)) ||
    project.dancers.find((d) => d.name.trim().toLowerCase() === String(it.name).trim().toLowerCase()) || null;
}
/** Put the copied spots onto formation f. Dancers this segment doesn't have yet are added. mirror flips left/right. */
function pasteSpotsInto(f, { mirror = false, inMutate = false } = {}) {
  const c = readClip();
  if (!c || !f) return 0;
  const added = [], moved = [];
  const run = () => {
    for (const it of c.items) {
      let d = matchDancer(it);
      const p = { x: mirror ? -it.x : it.x, y: it.y };
      if (!d) {
        d = { id: uid(), name: it.name, color: it.color || PALETTE[project.dancers.length % PALETTE.length], shape: SHAPES.includes(it.shape) ? it.shape : 'circle',
          ...(it.gender ? { gender: it.gender } : {}), ...(it.height ? { height: it.height } : {}), ...(it.skills ? { skills: it.skills } : {}), ...(it.memberId ? { memberId: it.memberId } : {}) };
        project.dancers.push(d);
        // a new dancer waits in the wings in the other formations
        const S = project.stage, side = added.length % 2 ? 1 : -1;
        for (const g of formations()) g.positions[d.id] = { x: side * (S.width / 2 + (project.stage.unit === 'm' ? 1.5 : 5)), y: S.depth / 2 - (1 + Math.floor(added.length / 2)) * (S.depth / 8) };
        added.push(d.id);
      } else moved.push(d.id);
      f.positions[d.id] = p;
      if (it.path && f !== formations()[0]) f.paths[d.id] = mirror && it.path.curved ? { ...it.path, dx: -it.path.dx } : { ...it.path };
    }
    state.selected = new Set([...moved, ...added]);
  };
  if (inMutate) run(); else mutate(run);
  flashNote(`Pasted ${moved.length + added.length} spot${moved.length + added.length === 1 ? '' : 's'} into “${f.name}”${mirror ? ' (mirrored)' : ''}${added.length ? ` · added ${added.length} new dancer${added.length > 1 ? 's' : ''} (they wait in the wings in other formations)` : ''}`);
  return moved.length + added.length;
}
/** New formation right after formation index i (shifting later ones if needed), with the given spots. */
function insertFormationAfter(i, positions, name) {
  const fs = formations();
  const prev = fs[i];
  const start = roundStep(prev.end + DEFAULT_TRANS);
  const nf = { id: uid(), name: name || nextFormationName(), start, end: start + DEFAULT_HOLD, positions: {}, paths: {}, layers: [], ...(prev.draftId ? { draftId: prev.draftId } : {}) };
  for (const d of project.dancers) nf.positions[d.id] = { ...(positions[d.id] || prev.positions[d.id] || dancerPos(d.id, prev.end)) };
  const next = fs[i + 1];
  if (next) { const shift = nf.end + 1 - next.start; if (shift > 0) for (let k = i + 1; k < fs.length; k++) { fs[k].start += shift; fs[k].end += shift; } }
  fs.splice(i + 1, 0, nf);
  sortFormations();
  state.time = nf.start;
  return nf;
}
function pasteAsNewFormation(i) {
  const c = readClip(); if (!c) return;
  const fs = formations();
  mutate(() => {
    const nf = insertFormationAfter(i, fs[i].positions, c.kind === 'formation' ? `${c.name} (copy)` : null);
    pasteSpotsInto(nf, { inMutate: true });
  });
  setTime(state.time); followPlayhead(true);
}
/** Put some dancers (default: everyone) back on their spots from another formation. */
function resetSpots(f, from, ids) {
  if (!f || !from) return;
  ids = ids && ids.length ? ids : project.dancers.map((d) => d.id);
  mutate(() => { for (const id of ids) if (from.positions[id]) { f.positions[id] = { ...from.positions[id] }; } });
  flashNote(`${ids.length === project.dancers.length ? 'Everyone' : `${ids.length} dancer${ids.length > 1 ? 's' : ''}`} back on their spots from “${from.name}”`);
}
function flipSpots(f, ids, axis) {
  ids = ids && ids.length ? ids : project.dancers.map((d) => d.id);
  mutate(() => { for (const id of ids) { const p = f.positions[id]; if (p) p[axis] = -p[axis]; } });
}
// ---------------------------------------------------------------------------
// Auto route: decide who goes to which spot of a formation so the total travel from the previous
// formation is as short as possible (optimal assignment; straight paths then never cross). Dancers who
// trade spots trade their whole track for the rest of the segment: spots, paths, layers, move clips.
// ---------------------------------------------------------------------------
/** Minimum-cost assignment (Hungarian algorithm). cost[r][c], square. Returns col for each row. */
function assignMin(cost) {
  const n = cost.length, INF = 1e18;
  const u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), way = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0;
    const minv = new Float64Array(n + 1).fill(INF), used = new Uint8Array(n + 1);
    do {
      used[j0] = 1;
      const i0 = p[j0]; let delta = INF, j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const res = new Array(n);
  for (let j = 1; j <= n; j++) res[p[j] - 1] = j - 1;
  return res;
}
/** Work out the best spots for formation i. Returns { take: Map(dancer → dancer whose track they take), before, after, longest… }. */
function planAutoRoute(i, onlyIds) {
  const fs = formations(), prev = fs[i - 1], f = fs[i];
  if (!prev || !f) return null;
  const ids = (onlyIds && onlyIds.length >= 2 ? onlyIds : project.dancers.map((d) => d.id)).filter((id) => prev.positions[id] && f.positions[id]);
  if (ids.length < 2) return null;
  const dist = (a, s) => Math.hypot(f.positions[s].x - prev.positions[a].x, f.positions[s].y - prev.positions[a].y);
  // a hair of preference for keeping your own spot, so equal choices never cause pointless trades
  const cost = ids.map((a) => ids.map((s) => dist(a, s) - (a === s ? 1e-6 : 0)));
  const col = assignMin(cost);
  const take = new Map();
  let before = 0, after = 0, longBefore = 0, longAfter = 0;
  ids.forEach((a, r) => {
    const s = ids[col[r]];
    if (s !== a) take.set(a, s);
    const d0 = dist(a, a), d1 = dist(a, s);
    before += d0; after += d1; longBefore = Math.max(longBefore, d0); longAfter = Math.max(longAfter, d1);
  });
  return { i, take, before, after, longBefore, longAfter, count: ids.length };
}
/** Apply a plan: from formation i to the end of the segment, each dancer a takes over the track of take.get(a). */
function applyAutoRoute(plan) {
  if (!plan || !plan.take.size) return;
  const fs = formations(), T = fs[plan.i - 1].end;          // the move into formation i starts here
  const mapId = (id) => { for (const [a, s] of plan.take) if (s === id) return a; return id; };   // old owner of a track → new owner
  for (let k = plan.i; k < fs.length; k++) {
    const f = fs[k], pos = {}, paths = {};
    for (const [a, s] of plan.take) { pos[a] = f.positions[s]; if (f.paths && f.paths[s]) paths[a] = f.paths[s]; }
    for (const [a] of plan.take) {
      f.positions[a] = pos[a];
      if (k === plan.i || !paths[a]) delete f.paths[a]; else f.paths[a] = paths[a];   // into formation i: straight, shortest
    }
    for (const L of f.layers || []) L.dancerIds = L.dancerIds.map(mapId);
  }
  // move clips placed on dancers from the move into formation i onwards (a placement running across it is split there)
  const add = [];
  for (const a of project.choreo) {
    if (!a.dancerIds.some((id) => mapId(id) !== id)) continue;
    const remap = (pl) => {
      pl.dancerIds = pl.dancerIds.map(mapId);
      if (pl.mirrorFor) pl.mirrorFor = Object.fromEntries(Object.entries(pl.mirrorFor).map(([id, m]) => [mapId(id), m]));
      for (const r of pl.mirrorRanges || []) r.ids = r.ids.map(mapId);
      for (const r of pl.turns || []) r.ids = r.ids.map(mapId);
      for (const r of pl.subs || []) r.ids = r.ids.map(mapId);
    };
    if (a.start >= T - 1e-6) remap(a);
    else if (a.start + a.duration > T + 1e-6) {
      const b = { ...a, id: uid(), start: T, offset: (a.offset || 0) + (T - a.start), duration: a.start + a.duration - T, dancerIds: [...a.dancerIds], mirrorFor: { ...(a.mirrorFor || {}) }, mirrorRanges: (a.mirrorRanges || []).map((r) => ({ ...r, ids: [...r.ids] })), turns: splitTurns(a, T), subs: splitSubs(a, T) };
      a.duration = T - a.start;
      remap(b); add.push(b);
    }
  }
  project.choreo.push(...add);
}
function autoRoute(i, onlyIds, { quiet = false } = {}) {
  const plan = planAutoRoute(i, onlyIds);
  const fs = formations(), unit = project.stage.unit;
  if (!plan) { if (!quiet) flashNote('Auto route needs a formation before this one and at least two dancers.'); return null; }
  if (!plan.take.size) { if (!quiet) flashNote(`“${fs[i].name}” already has the shortest paths — nobody needs to trade spots.`); return plan; }
  mutate(() => applyAutoRoute(plan));
  if (!quiet) {
    const pct = plan.before > 0 ? Math.round((1 - plan.after / plan.before) * 100) : 0;
    flashNote(`Auto route into “${fs[i].name}”: ${plan.take.size} dancers trade spots · total travel ${fmtNum(plan.before, 1)} → ${fmtNum(plan.after, 1)} ${unit} (−${pct}%) · longest ${fmtNum(plan.longBefore, 1)} → ${fmtNum(plan.longAfter, 1)} ${unit}. Their tracks carry on to the end of the segment. Ctrl+Z undoes it.`);
  }
  return plan;
}
/** Every formation in turn (each step already carries its trades forward). One undo step. */
function autoRouteAll(onlyIds) {
  const fs = formations();
  if (fs.length < 2) { flashNote('Auto route needs at least two formations.'); return; }
  let trades = 0, before = 0, after = 0;
  mutate(() => {
    for (let i = 1; i < fs.length; i++) {
      const plan = planAutoRoute(i, onlyIds);
      if (!plan) continue;
      before += plan.before; after += plan.after; trades += plan.take.size;
      applyAutoRoute(plan);
    }
  });
  const pct = before > 0 ? Math.round((1 - after / before) * 100) : 0;
  flashNote(trades ? `Auto routed every formation: ${trades} spot trades · total travel ${fmtNum(before, 1)} → ${fmtNum(after, 1)} ${project.stage.unit} (−${pct}%). Ctrl+Z undoes it.` : 'Every formation already has the shortest paths.');
}

// ---------------------------------------------------------------------------
// Drafts: an alternative version of part of the timeline. A draft has its own formations and covers a
// stretch of time; switched on (its checkbox), its formations take the place of the originals in that
// stretch. When the draft ends, dancers carry on along the original timeline: each original spot is
// taken by the dancer who ends the draft on it (or, if the spots differ, by the closest one), and those
// trades carry through the rest of the segment. Switching the draft off undoes all of it.
// While a draft is on, its formations live in project.formations (tagged draftId) and the originals are
// kept in draft.hidden; while off, its formations wait in draft.formations.
// ---------------------------------------------------------------------------
const drafts = () => (project.drafts ||= []);
const draftById = (id) => drafts().find((d) => d.id === id) || null;
const cloneF = (f, draftId) => ({ ...JSON.parse(JSON.stringify(f)), id: uid(), ...(draftId ? { draftId } : {}) });
/** The time a draft covers right now. */
function draftSpan(D) {
  const fsx = D.enabled ? formations().filter((f) => f.draftId === D.id) : D.formations;
  let a = D.start, b = D.end;
  for (const f of fsx) { a = Math.min(a, f.start); b = Math.max(b, f.end); }
  return { start: a, end: b };
}
/** Relabel tracks from time T on: every dancer a takes over the track of take[a] (spots, paths, layers, move clips). */
function relabelFrom(T, take, skipDraftId) {
  const pairs = Object.entries(take).filter(([a, s]) => a !== s);
  if (!pairs.length) return;
  const mapId = (id) => { for (const [a, s] of pairs) if (s === id) return a; return id; };
  const targets = [...formations().filter((f) => f.start >= T - 1e-6 && f.draftId !== skipDraftId)];
  for (const D of drafts()) if (D.id !== skipDraftId) for (const f of D.enabled ? D.hidden : D.formations) if (f.start >= T - 1e-6) targets.push(f);
  for (const f of targets) {
    const pos = {}, paths = {};
    for (const [a, s] of pairs) { pos[a] = f.positions[s]; paths[a] = f.paths && f.paths[s]; }
    for (const [a] of pairs) { if (pos[a]) f.positions[a] = pos[a]; if (paths[a]) f.paths[a] = paths[a]; else if (f.paths) delete f.paths[a]; }
    for (const L of f.layers || []) L.dancerIds = L.dancerIds.map(mapId);
  }
  const add = [];
  for (const c of project.choreo) {
    if (!c.dancerIds.some((id) => mapId(id) !== id)) continue;
    const remap = (pl) => { pl.dancerIds = pl.dancerIds.map(mapId); if (pl.mirrorFor) pl.mirrorFor = Object.fromEntries(Object.entries(pl.mirrorFor).map(([id, m]) => [mapId(id), m])); for (const r of pl.mirrorRanges || []) r.ids = r.ids.map(mapId); for (const r of pl.turns || []) r.ids = r.ids.map(mapId); for (const r of pl.subs || []) r.ids = r.ids.map(mapId); };
    if (c.start >= T - 1e-6) remap(c);
    else if (c.start + c.duration > T + 1e-6) {
      const b = { ...c, id: uid(), start: T, offset: (c.offset || 0) + (T - c.start), duration: c.start + c.duration - T, dancerIds: [...c.dancerIds], mirrorFor: { ...(c.mirrorFor || {}) }, mirrorRanges: (c.mirrorRanges || []).map((r) => ({ ...r, ids: [...r.ids] })), turns: splitTurns(c, T), subs: splitSubs(c, T) };
      c.duration = T - c.start; remap(b); add.push(b);
    }
  }
  project.choreo.push(...add);
}
/** Who takes which original track after the draft. The draft's last formation is compared with where the
    original timeline has everyone at that point (the last formation the draft replaced): a dancer standing
    on an original spot takes that spot's track; if the spots differ, each spot goes to the closest dancer. */
function matchAfterDraft(D) {
  const fs = formations();
  const mine = fs.filter((f) => f.draftId === D.id);
  if (!mine.length) return { take: {}, T: null };
  const last = mine[mine.length - 1];
  const next = fs.find((f) => f.start >= last.end - 1e-6 && f.draftId !== D.id);
  if (!next) return { take: {}, T: null };                       // the draft runs to the end: nothing to hand back
  const hid = (D.hidden || []).slice().sort((a, b) => a.start - b.start);
  const ref = hid.length ? hid[hid.length - 1] : next;           // the original spots at the point the draft ends
  const ids = project.dancers.map((d) => d.id).filter((id) => last.positions[id] && ref.positions[id]);
  const cost = ids.map((a) => ids.map((s) => Math.hypot(ref.positions[s].x - last.positions[a].x, ref.positions[s].y - last.positions[a].y) - (a === s ? 1e-6 : 0)));
  const col = ids.length ? assignMin(cost) : [];
  const take = {};
  ids.forEach((a, r) => { if (ids[col[r]] !== a) take[a] = ids[col[r]]; });
  return { take, T: last.end };
}
function enableDraftRaw(D) {
  const sp = draftSpan(D);
  // originals in the draft's stretch step aside
  D.hidden = formations().filter((f) => !f.draftId && f.start >= sp.start - 1e-6 && f.start < sp.end - 1e-6);
  project.formations = formations().filter((f) => !D.hidden.includes(f)).concat(D.formations.map((f) => ({ ...f, draftId: D.id })));
  D.formations = [];
  sortFormations();
  D.enabled = true;
  const m = matchAfterDraft(D);
  D.perm = m.take; D.T = m.T;
  if (m.T != null) relabelFrom(m.T, m.take, D.id);
}
function disableDraftRaw(D) {
  if (D.perm && D.T != null) {
    const inv = {}; for (const [a, s] of Object.entries(D.perm)) inv[s] = a;
    relabelFrom(D.T, inv, D.id);
  }
  D.formations = formations().filter((f) => f.draftId === D.id);
  project.formations = formations().filter((f) => f.draftId !== D.id).concat(D.hidden || []);
  D.hidden = []; D.perm = null; D.T = null;
  const sp = draftSpan(D); D.start = sp.start; D.end = sp.end;
  sortFormations();
  D.enabled = false;
}
/** Switch a draft on or off. Later drafts that are on are lifted off and put back so every hand-off stays right. */
function setDraftEnabled(D, on) {
  if (!!D.enabled === !!on) return;
  const later = drafts().filter((x) => x !== D && x.enabled && draftSpan(x).start >= draftSpan(D).start).sort((a, b) => draftSpan(b).start - draftSpan(a).start);
  for (const x of later) disableDraftRaw(x);
  if (on) {
    const sp = draftSpan(D);
    for (const x of drafts()) if (x !== D && x.enabled) { const o = draftSpan(x); if (o.start < sp.end - 1e-6 && sp.start < o.end - 1e-6) disableDraftRaw(x); }   // only one draft per stretch
    enableDraftRaw(D);
  } else disableDraftRaw(D);
  for (const x of later.reverse()) {
    const o = draftSpan(x), sp = draftSpan(D);
    if (!(on && o.start < sp.end - 1e-6 && sp.start < o.end - 1e-6)) enableDraftRaw(x);
  }
}
function toggleDraft(D, on = !D.enabled) {
  mutate(() => setDraftEnabled(D, on));
  setTime(state.time);
  flashNote(on ? `Using draft “${D.name}”${D.perm && Object.keys(D.perm).length ? ` — afterwards ${Object.keys(D.perm).length} dancers take over the tracks closest to where the draft leaves them` : ''}` : `Draft “${D.name}” off — back to the original`);
}
/** New draft from formations i..j (or, with no formations, a fresh one starting at time t). Starts switched on. */
function createDraft({ i = null, j = null, t = null } = {}) {
  const fs = formations();
  const n = drafts().length + 1;
  let D;
  mutate(() => {
    D = { id: uid(), name: `Draft ${n}`, enabled: false, start: 0, end: 0, formations: [], hidden: [], perm: null, T: null };
    if (i != null) {
      const src = fs.slice(i, (j ?? i) + 1).filter((f) => !f.draftId);
      D.start = src[0].start; D.end = src[src.length - 1].end;
      D.formations = src.map((f) => ({ ...cloneF(f, D.id), name: f.name }));
    } else {
      const start = roundStep(Math.max(0, t));
      const positions = {}; for (const d of project.dancers) positions[d.id] = dancerPos(d.id, start);
      D.start = start; D.end = start + DEFAULT_HOLD;
      D.formations = [{ id: uid(), name: `${D.name} · 1`, start, end: start + DEFAULT_HOLD, positions, paths: {}, layers: [], draftId: D.id }];
    }
    drafts().push(D);
    setDraftEnabled(D, true);
    state.time = D.formations.length ? D.formations[0].start : D.start;
    const first = formations().find((f) => f.draftId === D.id);
    if (first) state.time = first.start;
  });
  setTime(state.time); followPlayhead(true);
  flashNote(`Made “${D.name}” (green). Change it freely — untick it in the Drafts row to go back to the original, or right-click → Keep draft.`);
}
/** Make a draft the real timeline (the originals it replaced are dropped). */
function keepDraft(D) {
  mutate(() => {
    setDraftEnabled(D, true);
    for (const f of formations()) if (f.draftId === D.id) delete f.draftId;
    project.drafts = drafts().filter((x) => x !== D);
  });
  setTime(state.time);
  flashNote(`Kept “${D.name}” — it’s now the timeline`);
}
function deleteDraft(D) {
  if (!confirm(`Delete “${D.name}”? The original formations come back.`)) return;
  mutate(() => { setDraftEnabled(D, false); project.drafts = drafts().filter((x) => x !== D); });
  setTime(state.time);
}
async function renameDraft(D) {
  const n = await askText('Rename draft', D.name, { ok: 'Rename' });
  if (n && n.trim()) mutate(() => { D.name = n.trim(); });
}
function renderDraftsLane() {
  const el = $('#tlDrafts');
  if (!el) return;
  const list = drafts();
  document.body.classList.toggle('has-drafts', list.length > 0);
  el.innerHTML = '';
  const pps = state.pps;
  for (const D of list) {
    const sp = draftSpan(D);
    const fsx = D.enabled ? formations().filter((f) => f.draftId === D.id) : D.formations;
    // line the bar up with the green blocks, including the move into the draft's first formation
    let from = sp.start;
    if (D.enabled) { const all = formations(), k = all.findIndex((f) => f.draftId === D.id); if (k > 0) from = Math.min(from, all[k - 1].end); }
    const b = document.createElement('div');
    b.className = 'tl-draft' + (D.enabled ? ' on' : '');
    b.style.left = `${from * pps}px`;
    b.style.width = `${Math.max(90, (sp.end - from) * pps)}px`;
    b.title = `${D.name} · ${fsx.length} formation${fsx.length === 1 ? '' : 's'} · ${fmtTime(sp.start)} – ${fmtTime(sp.end)}\n${D.enabled ? 'In use: its formations replace the originals here (green blocks).' : 'Not in use: the original formations play.'}\nTick to use it · click to go to it · double-click to rename · right-click for more`;
    b.innerHTML = `<label class="tl-draft-check"><input type="checkbox" ${D.enabled ? 'checked' : ''}></label><span class="nm"></span><span class="ct"></span>`;
    b.querySelector('.nm').textContent = D.name;
    b.querySelector('.ct').textContent = `${fsx.length} formation${fsx.length === 1 ? '' : 's'}`;
    const cb = b.querySelector('input');
    cb.addEventListener('mousedown', (e) => e.stopPropagation());
    cb.addEventListener('change', () => toggleDraft(D, cb.checked));
    b.addEventListener('mousedown', (e) => { if (e.button !== 0 || e.target === cb) return; e.stopPropagation(); setTime(sp.start + 0.01); });
    b.addEventListener('dblclick', (e) => { e.stopPropagation(); renameDraft(D); });
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); showMenu(e.clientX, e.clientY, draftMenuItems(D), `${D.name} · ${D.enabled ? 'in use' : 'not in use'}`); });
    el.appendChild(b);
  }
}
function draftMenuItems(D) {
  return [
    { label: D.enabled ? 'Stop using this draft (back to the original)' : 'Use this draft', action: () => toggleDraft(D) },
    { label: 'Go to the draft', action: () => { setTime(draftSpan(D).start + 0.01); followPlayhead(true); } },
    D.enabled ? { label: 'Re-match dancers after the draft', action: () => { mutate(() => { setDraftEnabled(D, false); setDraftEnabled(D, true); }); setTime(state.time); flashNote('Dancers re-matched to the closest original spots after the draft'); } } : null,
    { sep: true },
    { label: 'Keep this draft (replace the original)', action: () => keepDraft(D) },
    { label: 'Rename draft…', action: () => renameDraft(D) },
    { label: 'Delete draft', danger: true, action: () => deleteDraft(D) }
  ];
}

/** Swap two dancers' spots and paths in formation i and every formation after it. */
function swapRest(i, ids) {
  if (ids.length !== 2) return;
  const [a, b] = ids, fs = formations();
  mutate(() => {
    for (let k = i; k < fs.length; k++) {
      const f = fs[k];
      const pa = f.positions[a]; f.positions[a] = f.positions[b]; f.positions[b] = pa;
      if (f.paths) { const qa = f.paths[a], qb = f.paths[b]; if (qb) f.paths[a] = qb; else delete f.paths[a]; if (qa) f.paths[b] = qa; else delete f.paths[b]; }
    }
  });
  const n = (id) => (project.dancers.find((d) => d.id === id) || {}).name;
  flashNote(`${n(a)} and ${n(b)} swapped in ${fs.length - i} formation${fs.length - i > 1 ? 's' : ''}`);
}
function swapTwo(f, ids) {
  if (ids.length !== 2) return;
  mutate(() => { const [a, b] = ids; const pa = f.positions[a]; f.positions[a] = f.positions[b]; f.positions[b] = pa; });
}

// ---------- context menu ----------
// items: { label, action, key, disabled, danger } · { sep } · { section } · { label, sub: [items] } (opens to the side)
let ctxMenu = null;
function closeMenu() { for (const m of document.querySelectorAll('.ctx-menu')) m.remove(); ctxMenu = null; }
function buildMenu(items, title, depth) {
  const m = document.createElement('div');
  m.className = 'ctx-menu' + (depth ? ' sub' : '');
  if (title) { const h = document.createElement('div'); h.className = 'ctx-title'; h.textContent = title; m.appendChild(h); }
  let open = null;   // the submenu open from this menu
  const closeSub = () => { if (open) { open.close(); open = null; } };
  // drop empty sections and doubled separators
  const list = [];
  items.filter(Boolean).forEach((it, k, arr) => {
    if (it.section) { const nx = arr.slice(k + 1).find((x) => !x.sep); if (!nx || nx.section) return; }
    if (it.sep && (!list.length || list[list.length - 1].sep || k === arr.length - 1)) return;
    list.push(it);
  });
  for (const it of list) {
    if (it.sep) { const hr = document.createElement('div'); hr.className = 'ctx-sep'; m.appendChild(hr); continue; }
    if (it.section) { const h = document.createElement('div'); h.className = 'ctx-sec'; h.textContent = it.section; m.appendChild(h); continue; }
    const b = document.createElement('button');
    b.innerHTML = '<span></span><kbd></kbd>';
    b.querySelector('span').textContent = it.label;
    b.querySelector('kbd').textContent = it.sub ? '›' : (it.key || '').replace('Ctrl+', /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl+');
    const subItems = it.sub ? it.sub.filter(Boolean) : null;
    b.disabled = !!it.disabled || (subItems && !subItems.some((x) => x.label && !x.disabled));
    if (it.danger) b.classList.add('danger');
    if (it.title) b.title = it.title;
    if (subItems) {
      b.classList.add('has-sub');
      const openSub = () => {
        if (b.disabled || (open && open.btn === b)) return;
        closeSub();
        const sm = buildMenu(subItems, null, depth + 1);
        document.body.appendChild(sm);
        const r = b.getBoundingClientRect(), sr = sm.getBoundingClientRect();
        const right = r.right + 2 + sr.width <= window.innerWidth - 6;
        sm.style.left = `${right ? r.right + 2 : Math.max(6, r.left - sr.width - 2)}px`;
        sm.style.top = `${Math.max(6, Math.min(r.top - 5, window.innerHeight - sr.height - 6))}px`;
        b.classList.add('open');
        open = { btn: b, el: sm, close: () => { sm.__close && sm.__close(); sm.remove(); b.classList.remove('open'); } };
      };
      b.addEventListener('mouseenter', openSub);
      b.addEventListener('click', openSub);
    } else {
      b.addEventListener('mouseenter', closeSub);
      b.addEventListener('click', () => { closeMenu(); it.action(); });
    }
    m.appendChild(b);
  }
  m.__close = closeSub;
  return m;
}
function showMenu(x, y, items, title) {
  closeMenu();
  const m = buildMenu(items, title, 0);
  document.body.appendChild(m);
  const r = m.getBoundingClientRect();
  m.style.left = `${Math.max(6, Math.min(x, window.innerWidth - r.width - 6))}px`;
  m.style.top = `${Math.max(6, Math.min(y, window.innerHeight - r.height - 6))}px`;
  ctxMenu = m;
}
window.addEventListener('mousedown', (e) => { if (ctxMenu && !e.target.closest('.ctx-menu')) closeMenu(); }, true);
window.addEventListener('keydown', (e) => { if (ctxMenu && e.key === 'Escape') { e.stopPropagation(); closeMenu(); } }, true);
window.addEventListener('blur', closeMenu);
window.addEventListener('resize', closeMenu);

/** Open the right panel on one of the "Selected dancers" groups. */
function showProps(fold) {
  setPanel('right', true);
  const d = document.querySelector(`details.fold[data-fold="${fold}"]`);
  if (d) { d.open = true; requestAnimationFrame(() => d.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); }
}
function nameOfId(id) { return (project.dancers.find((d) => d.id === id) || {}).name || '?'; }
$('#stageStatus').addEventListener('mousedown', (e) => e.stopPropagation());
$('#stageStatus').addEventListener('click', (e) => {
  const nav = e.target.closest('.pill-nav');
  if (nav) { gotoFormation(+nav.dataset.d); return; }
  const fs = formations(), cur = panelFormationIndex(), r = $('#stageStatus').getBoundingClientRect();
  showMenu(r.left, r.bottom + 4, fs.map((f, k) => ({ label: `${k === cur ? '✓ ' : ''}${k + 1}. ${f.name}`, key: fmtT(f.start), action: () => { setTime(f.start + 0.01); followPlayhead(true); } })), 'Go to formation');
});
function renameFormation(f) { askText('Rename formation', f.name, { ok: 'Rename' }).then((n) => { if (n && n.trim()) mutate(() => { f.name = n.trim(); }); }); }
function duplicateFormation(i) { const f = formations()[i]; mutate(() => { insertFormationAfter(i, f.positions, `${f.name} (copy)`); }); setTime(state.time); followPlayhead(true); }
function newFormationAfter(i) { const f = formations()[i]; mutate(() => { insertFormationAfter(i, f.positions); }); setTime(state.time); followPlayhead(true); }
function deleteFormationObj(f) { mutate(() => { project.formations = formations().filter((x) => x !== f); }); setTime(state.time); }
/** Paste ▸ submenu for formation i. */
function pasteSub(i) {
  const f = formations()[i], c = readClip();
  const what = c ? (c.kind === 'formation' ? `“${c.name}”` : `${c.items.length} dancer${c.items.length > 1 ? 's' : ''}`) : '';
  if (!c) return null;
  return { label: `Paste ${what}`, sub: [
    { label: 'Here', key: 'Ctrl+V', action: () => pasteSpotsInto(f) },
    { label: 'Here, mirrored left ↔ right', action: () => pasteSpotsInto(f, { mirror: true }) },
    { label: 'As a new formation after this', key: 'Ctrl+Shift+V', action: () => pasteAsNewFormation(i) }
  ] };
}
const DRAFT_TIP = 'A draft is an alternative version of part of the routine. Tick it on or off on the timeline to compare it with the original.';
/** Draft items for formation i (make one, or manage the one it belongs to). */
function draftItemsFor(i) {
  const fs = formations(), f = fs[i];
  const D = f.draftId ? draftById(f.draftId) : null;
  if (D) return [
    { section: `Draft · ${D.name}` },
    { label: 'Stop using this draft (back to the original)', action: () => toggleDraft(D, false) },
    { label: 'Keep this draft (replace the original)', action: () => keepDraft(D) },
    { label: 'Rename draft…', action: () => renameDraft(D) },
    { label: 'Delete draft', danger: true, action: () => deleteDraft(D) }
  ];
  const lastMain = (() => { let j = i; while (j + 1 < fs.length && !fs[j + 1].draftId) j++; return j; })();
  return [
    { section: 'Draft' },
    lastMain > i ? { label: 'Make a draft (try another version)', sub: [
      { label: `Of this formation only`, action: () => createDraft({ i }) },
      { label: `From here to “${fs[lastMain].name}” (${lastMain - i + 1} formations)`, action: () => createDraft({ i, j: lastMain }) }
    ], title: DRAFT_TIP } : { label: 'Make a draft of this formation', title: DRAFT_TIP, action: () => createDraft({ i }) }
  ];
}

/** Stage right-click menu for formation i. ids = the selected dancers (empty = the whole formation).
 *  Same order as every other menu: the dancers → moving them → copy & paste → the formation. */
function formationMenuItems(i, ids) {
  const fs = formations(), f = fs[i], prev = fs[i - 1], next = fs[i + 1];
  const n = ids.length;
  const who = n ? (n === 1 ? nameOfId(ids[0]) : `${n} dancers`) : 'everyone';
  const pi = pathFormationIndex(), rOk = canRotate();
  return [
    n ? { section: n === 1 ? nameOfId(ids[0]) : `${n} selected dancers` } : null,
    n === 1 ? { label: 'Rename…', action: () => { const d = project.dancers.find((x) => x.id === ids[0]); askText('Rename dancer', d.name, { ok: 'Rename' }).then((v) => { if (v && v.trim()) { mutate(() => { d.name = v.trim(); }); if (window.StageRoster) StageRoster.pushToRoster([d.id]); } }); } } : null,
    n ? { label: 'Colour & shape…', action: () => showProps('look') } : null,
    n ? { label: 'Profile (gender, skill, height)…', action: () => showProps('profile') } : null,
    n ? { label: 'Their moves in 3D…', title: 'Which move clip they do at the playhead, mirrored or not', action: () => showProps('choreo') } : null,
    n ? { label: 'Fine-tune when they move…', title: 'Shows a Timing row for them in the timeline: slide or trim their moves between the main formations', action: () => { state.showTiming = true; renderTimingLane(true); } } : null,
    n ? { label: 'Give them their own formation from here…', title: 'A group formation: only these dancers move to new spots, starting at the playhead, while everyone else carries on', action: () => newGroupFormation(ids) } : null,
    n ? { label: 'Give them a different look here…', title: 'A layer: a colour, shape or move just for this formation (e.g. a costume change)', action: () => { showProps('layers'); const b = [...document.querySelectorAll('#layersProps button')].find((x) => /New layer/.test(x.textContent)); if (b) b.click(); } } : null,
    n ? { label: n === 1 ? `Remove ${who} from the segment` : `Remove the ${n} from the segment`, danger: true, action: () => { if (n === 1) deleteDancer(ids[0]); else if (confirm(`Remove ${n} dancers from this segment?`)) for (const id of ids) deleteDancer(id); } } : null,
    !n ? { label: 'Select everyone', key: 'Ctrl+A', action: () => { state.selected = new Set(project.dancers.map((d) => d.id)); selectionChanged(); } } : null,
    { section: n ? `Move ${who}` : 'Move everyone' },
    { label: 'Mirror left ↔ right', action: () => flipSpots(f, ids, 'x') },
    { label: 'Flip front ↔ back', action: () => flipSpots(f, ids, 'y') },
    { label: 'Line up', disabled: !activeFormation(), sub: [
      { label: 'In a row (same depth)', action: () => arrange('row') },
      { label: 'In a column', action: () => arrange('col') },
      { label: 'Space evenly left ↔ right', action: () => arrange('spreadX') },
      { label: 'Space evenly front ↕ back', action: () => arrange('spreadY') },
      { label: 'Center left ↔ right', action: () => arrange('center') }
    ] },
    { label: 'Rotate', disabled: !rOk, sub: [
      { label: '90° clockwise', action: () => rotateSelection(90) },
      { label: '90° counter-clockwise', action: () => rotateSelection(-90) },
      { label: '180°', action: () => rotateSelection(180) },
      { label: 'By dragging…', key: 'R', action: () => setRotateMode(true) }
    ] },
    { label: 'Reset to', sub: [
      { label: prev ? `The previous formation (“${prev.name}”)` : 'The previous formation', disabled: !prev, action: () => resetSpots(f, prev, ids) },
      { label: next ? `The next formation (“${next.name}”)` : 'The next formation', disabled: !next, action: () => resetSpots(f, next, ids) }
    ] },
    n === 2 ? { label: 'Swap these two', sub: [
      { label: 'In this formation only', action: () => swapTwo(f, ids) },
      { label: `From here to the end (${fs.length - i} formations)`, disabled: !next, action: () => swapRest(i, ids) }
    ] } : null,
    { label: 'Path in', disabled: pi <= 0, title: pi <= 0 ? 'The first formation has no incoming path' : '', sub: [
      { label: 'Straight', action: () => setCurve('straight') },
      { label: 'Curved', key: 'C', action: () => setCurve('curved') },
      { label: 'Bend the curve the other way', action: () => setCurve('flip') }
    ] },
    autoRouteSub(i, ids),
    { section: 'Copy & paste' },
    n ? { label: `Copy ${n === 1 ? `${who}'s spot` : `the ${n} dancers' spots`}`, key: 'Ctrl+C', action: () => copySpots(f, ids, false) } : null,
    { label: 'Copy the whole formation', key: n ? '' : 'Ctrl+C', action: () => copySpots(f, project.dancers.map((d) => d.id), true) },
    pasteSub(i),
    ...formationSection(i)
  ];
}
/** Auto route ▸ (same everywhere). */
function autoRouteSub(i, ids = []) {
  const fs = formations();
  return { label: 'Auto route (shortest paths)', title: 'Swap who goes to which spot so everyone travels the shortest way', sub: [
    { label: 'Into this formation', disabled: i < 1, action: () => autoRoute(i, ids) },
    { label: 'Through the whole segment', disabled: fs.length < 2, action: () => autoRouteAll(ids) }
  ] };
}
/** The formation's own actions, then drafts, then delete (same at the end of every formation menu). */
function formationSection(i) {
  const fs = formations(), f = fs[i];
  return [
    { section: `Formation “${f.name}”` },
    { label: 'Rename…', action: () => renameFormation(f) },
    { label: 'Duplicate', key: 'Ctrl+D', action: () => duplicateFormation(i) },
    { label: 'New formation after this', action: () => newFormationAfter(i) },
    ...draftItemsFor(i),
    { sep: true },
    { label: 'Delete formation', danger: true, disabled: fs.length <= 1, action: () => deleteFormationObj(f) }
  ];
}

/** Right-click menu for a formation block in the timeline (same order as the stage menu). */
function timelineMenuItems(i) {
  const fs = formations(), f = fs[i], prev = fs[i - 1], next = fs[i + 1];
  return [
    { label: 'Go to this formation', action: () => { setTime(f.start + 0.01); followPlayhead(true); } },
    { section: 'Move everyone in it' },
    { label: 'Mirror left ↔ right', action: () => flipSpots(f, [], 'x') },
    { label: 'Flip front ↔ back', action: () => flipSpots(f, [], 'y') },
    { label: 'Reset to', sub: [
      { label: prev ? `The previous formation (“${prev.name}”)` : 'The previous formation', disabled: !prev, action: () => resetSpots(f, prev, []) },
      { label: next ? `The next formation (“${next.name}”)` : 'The next formation', disabled: !next, action: () => resetSpots(f, next, []) }
    ] },
    autoRouteSub(i, []),
    { section: 'Copy & paste' },
    { label: 'Copy the whole formation', key: 'Ctrl+C', action: () => copySpots(f, project.dancers.map((d) => d.id), true) },
    pasteSub(i),
    ...formationSection(i)
  ];
}
/** Right-click on empty timeline space (after the formations, or the ruler / music rows). */
function emptyTimelineMenuItems(t) {
  const c = readClip();
  const fs = formations();
  const loc = locate(t);
  const inside = t <= fs[fs.length - 1].end + 1e-6;
  const i = loc.type === 'trans' ? loc.j : loc.i;
  return [
    { label: `Move the playhead here (${fmtT(t)})`, action: () => setTime(t) },
    { section: 'Formations' },
    { label: 'New formation here', key: 'N', action: () => { setTime(t); addFormation(); } },
    { label: 'Paste as a new formation here', disabled: !c, action: () => { setTime(t); pasteAsNewFormation(inside ? i : fs.length - 1); } },
    { label: 'Import formations from a PDF…', action: () => $('#btnImportPdf').click() },
    { section: 'Music & beats' },
    { label: state.audioData ? 'Replace the music…' : 'Load music…', action: loadAudioDialog },
    { label: 'Tap beats…', action: () => { setLeftTab('music'); $('#btnTapBeats').click(); } },
    { section: 'Draft (try an alternative)' },
    inside && !fs[i].draftId
      ? { label: `Make a draft of “${fs[i].name}”`, action: () => createDraft({ i }) }
      : { label: 'Make a draft starting here', action: () => createDraft({ t }) },
    ...drafts().map((D) => ({ label: `${D.enabled ? '✓ Using' : 'Use'} “${D.name}”`, action: () => toggleDraft(D) }))
  ];
}
tlScroll.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.tl-block, .tl-draft, .tl-clip')) return;
  e.preventDefault();
  const t = Math.max(0, timeFromEvent(e));
  showMenu(e.clientX, e.clientY, emptyTimelineMenuItems(t), fmtT(t));
});

stageWrap.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const { x, y } = canvasPoint(e);
  const d = hitDancer(x, y);
  if (d && !state.selected.has(d.id)) { state.selected = new Set([d.id]); selectionChanged(); }
  const i = panelFormationIndex();
  const f = formations()[i];
  if (!f) return;
  showMenu(e.clientX, e.clientY, formationMenuItems(i, [...state.selected]), `${i + 1}. ${f.name}${isMoving() ? ' · dancers moving here' : ''}`);
});

// Ctrl+C / Ctrl+V arrive as copy / paste events (from the keyboard or the Edit menu)
const editorClipOk = (e) => state.view === 'editor' && !isTyping() && ![...document.querySelectorAll('.modal')].some((m) => !m.classList.contains('hidden')) &&
  !(window.getSelection && String(window.getSelection()).length && !e.fromKey);
document.addEventListener('copy', (e) => {
  if (!editorClipOk(e)) return;
  const f = formations()[panelFormationIndex()];
  const ids = [...state.selected];
  copySpots(f, ids.length ? ids : project.dancers.map((d) => d.id), !ids.length);
  e.preventDefault();
  try { e.clipboardData.setData('text/plain', `StageFlow: ${ids.length ? `${ids.length} dancers' spots` : `formation “${f.name}”`}`); } catch { /* ignore */ }
});
let pasteAsNew = false;
document.addEventListener('paste', (e) => {
  if (!editorClipOk(e)) return;
  e.preventDefault();
  const i = panelFormationIndex();
  if (pasteAsNew) { pasteAsNew = false; pasteAsNewFormation(i); return; }
  if (!readClip()) { flashNote('Nothing copied yet — select dancers (or nobody, for the whole formation) and press Ctrl+C'); return; }
  pasteSpotsInto(formations()[i]);
});

window.addEventListener('keydown', (e) => {
  if (state.tapping && window.StageBeats && window.StageBeats.onKey(e)) return;
  const mod = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();
  const modalOpen = [...document.querySelectorAll('.modal')].some((m) => !m.classList.contains('hidden'));
  if (e.key === 'Escape' && modalOpen) { for (const m of document.querySelectorAll('.modal')) if (!m.dataset.busy) m.classList.add('hidden'); return; }
  if (mod && k === 'h') { e.preventDefault(); window.StageDashboard && window.StageDashboard.show(); return; }
  if (state.view !== 'editor' || modalOpen) return;
  if (mod) {
    if (k === 's') { e.preventDefault(); saveProject(e.shiftKey); return; }
    if (k === 'o') { e.preventDefault(); openProject(); return; }
    if (k === 'n') { e.preventDefault(); newProject(); return; }
    if (k === 'e') { e.preventDefault(); window.StageExport && window.StageExport.open(); return; }
    if (isTyping()) return; // let text fields handle their own undo / select-all
    if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (k === 'y') { e.preventDefault(); redo(); return; }
    if (k === 'a') { e.preventDefault(); state.selected = new Set(project.dancers.map((d) => d.id)); selectionChanged(); return; }
    if (k === 'v' && e.shiftKey) { e.preventDefault(); pasteAsNewFormation(panelFormationIndex()); return; }
    if (k === 'd') { e.preventDefault(); const i = panelFormationIndex(), f = formations()[i]; mutate(() => { insertFormationAfter(i, f.positions, `${f.name} (copy)`); }); setTime(state.time); followPlayhead(true); return; }
    return;
  }
  if (isTyping()) return;
  // W A S D — move the selected dancer(s) in the current formation
  const wasd = { w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0] }[k];
  if (wasd && !e.altKey) { e.preventDefault(); nudgeSelected(wasd[0], wasd[1], e.shiftKey); return; }
  if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey) { if (mirrorByTab()) e.preventDefault(); return; }
  if (e.key === ' ') { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); togglePlay(); }
  else if (e.key === 'Escape') { if (state.rotateMode) setRotateMode(false); else { state.selected.clear(); selectionChanged(); } }
  else if (k === 'r') { if (canRotate() || state.rotateMode) { setLeftTab('arrange'); setRotateMode(!state.rotateMode); } }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); gotoFormation(-1); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); gotoFormation(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); setVolume(state.volume + 0.05); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); setVolume(state.volume - 0.05); }
  else if (k === 'n') addFormation();
  else if (k === 'g') newGroupFormation();
  else if (k === 'c') setCurve('toggle');
  else if (k === 'v') setViewMode(state.viewMode === '2d' ? '3d' : state.viewMode === '3d' ? 'split' : '2d');
  else if (e.key === '[') gotoFormation(-1);
  else if (e.key === ']') gotoFormation(1);
  else if (e.key === 'Home') { setTime(0); tlScroll.scrollLeft = 0; }
  else if (e.key === 'Delete' && state.selectedLayer && choreoLayers().some((L) => L.id === state.selectedLayer)) { deleteChoreoLayer(state.selectedLayer); }
  else if (e.key === 'Delete' && state.selectedGroup && groups().some((g) => g.id === state.selectedGroup)) { deleteGroup(state.selectedGroup); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedEdit && state.selectedChoreo && findEdit(state.selectedChoreo, state.selectedEdit)) { removeEdit(state.selectedChoreo, state.selectedEdit); }
  else if (e.key === 'Delete' && state.selectedChoreo) { removeChoreo(state.selectedChoreo); }
});

/** The ☰ menu (same on desktop and web). */
function appMenuItems() {
  const ed = state.view === 'editor';
  const desk = native && !native.web;
  const left = workspace.classList.contains('left-open'), right = workspace.classList.contains('right-open');
  return [
    { section: 'File' },
    { label: 'Dashboard (all sets)', key: 'Ctrl+H', action: () => runMenu('home') },
    { label: 'New segment', key: 'Ctrl+N', action: () => runMenu('new') },
    { label: 'Open a segment file…', key: 'Ctrl+O', action: () => runMenu('open') },
    { label: 'Save', key: 'Ctrl+S', disabled: !ed, action: () => runMenu('save') },
    { label: desk ? 'Save a copy as…' : 'Download a copy…', key: 'Ctrl+Shift+S', disabled: !ed, action: () => runMenu('saveAs') },
    { label: 'Import', disabled: !ed, sub: [
      { label: 'Music…', action: () => runMenu('loadAudio') },
      { label: 'Formations from a PDF…', action: () => runMenu('importPdf') },
      { label: 'A dance video (move clip)…', action: () => { setLeftTab('choreo'); $('#btnLoadVideo').click(); } }
    ] },
    { label: 'Export & share…', key: 'Ctrl+E', disabled: !ed, action: () => runMenu('export') },
    { label: 'Dancer view (see it as a dancer)', disabled: !ed, action: () => $('#btnDancerView').click() },
    { section: 'Edit' },
    { label: 'Undo', key: 'Ctrl+Z', disabled: !ed, action: () => runMenu('undo') },
    { label: 'Redo', key: 'Ctrl+Shift+Z', disabled: !ed, action: () => runMenu('redo') },
    { label: state.selected.size ? `Copy the ${state.selected.size} selected dancers' spots` : 'Copy the formation', key: 'Ctrl+C', disabled: !ed, action: () => { const f = formations()[panelFormationIndex()]; const ids = [...state.selected]; copySpots(f, ids.length ? ids : project.dancers.map((d) => d.id), !ids.length); } },
    { label: 'Paste into this formation', key: 'Ctrl+V', disabled: !ed || !readClip(), action: () => pasteSpotsInto(formations()[panelFormationIndex()]) },
    { label: 'Select all dancers', key: 'Ctrl+A', disabled: !ed, action: () => { state.selected = new Set(project.dancers.map((d) => d.id)); selectionChanged(); } },
    { section: 'Segment' },
    { label: 'Stage size & grid…', disabled: !ed, action: () => setLeftTab('stage') },
    { label: 'Music & beats…', disabled: !ed, action: () => setLeftTab('music') },
    { section: 'View' },
    { label: 'Stage view', disabled: !ed, sub: [
      { label: `${state.viewMode === '2d' ? '✓ ' : ''}2D`, action: () => setViewMode('2d') },
      { label: `${state.viewMode === '3d' ? '✓ ' : ''}3D`, action: () => setViewMode('3d') },
      { label: `${state.viewMode === 'split' ? '✓ ' : ''}Split (2D + 3D)`, action: () => setViewMode('split') }
    ] },
    { label: `${state.showNames ? '✓ ' : ''}Show names on stage`, disabled: !ed, action: () => { $('#optNames').click(); } },
    { label: `${state.snap ? '✓ ' : ''}Snap dancers to the grid`, disabled: !ed, action: () => { $('#optSnap').click(); } },
    { label: 'Fit the whole segment in the timeline', disabled: !ed, action: zoomToFit },
    { label: `${left ? 'Hide' : 'Show'} the tools panel (left)`, disabled: !ed, action: () => setPanel('left', !left) },
    { label: `${right ? 'Hide' : 'Show'} the properties panel (right)`, disabled: !ed, action: () => setPanel('right', !right) },
    { section: 'Help' },
    { label: 'How to use StageFlow & shortcuts', action: () => runMenu('help') }
  ];
}
function runMenu(action) {
    const typing = isTyping();
    switch (action) {
      case 'new': newProject(); break;
      case 'open': openProject(); break;
      case 'save': saveProject(false); break;
      case 'saveAs': saveProject(true); break;
      case 'loadAudio': loadAudioDialog(); break;
      case 'exportPng': exportPng(); break;
      case 'export': if (state.view === 'editor' && window.StageExport) window.StageExport.open(); break;
      case 'home': window.StageDashboard && window.StageDashboard.show(); break;
      case 'importPdf': if (state.view === 'editor') $('#btnImportPdf').click(); break;
      case 'undo': typing ? document.execCommand('undo') : undo(); break;
      case 'redo': typing ? document.execCommand('redo') : redo(); break;
      case 'help': $('#helpModal').classList.remove('hidden'); break;
      case 'view2d': setViewMode('2d'); break;
      case 'view3d': setViewMode('3d'); break;
      case 'viewSplit': setViewMode('split'); break;
      case 'toggleLeft': setPanel('left', !workspace.classList.contains('left-open')); break;
      case 'toggleRight': setPanel('right', !workspace.classList.contains('right-open')); break;
    }
}
if (native) {
  document.body.classList.add(`platform-${native.platform}`);
  native.onMenu(runMenu);
  native.onOpenFile(async ({ filePath, text }) => {
    if (state.view === 'dashboard' || await confirmDiscard()) loadProjectText(text, filePath);
  });
  native.onCloseRequested(async () => {
    if (state.view === 'dashboard' || await confirmDiscard()) native.confirmClose();
  });
} else {
  document.body.classList.add('platform-web');
  window.addEventListener('beforeunload', (e) => { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } });
}

/** Switch between the dashboard and the segment editor. */
function showView(view) {
  state.view = view;
  document.body.classList.toggle('show-dashboard', view === 'dashboard');
  document.body.classList.toggle('show-editor', view === 'editor');
  if (view === 'dashboard') pause();
  updateTitle();
  requestAnimationFrame(() => { drawStage(); drawTimeline(); });
}

function setViewMode(mode) {
  state.viewMode = mode;
  const area = $('#stageArea');
  area.classList.remove('mode-2d', 'mode-3d', 'mode-split');
  area.classList.add(`mode-${mode}`);
  for (const b of document.querySelectorAll('[data-view]')) b.classList.toggle('on', b.dataset.view === mode);
  drawStage();
}
for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => setViewMode(b.dataset.view));

// restore panel state
setPanel('left', localStorage.getItem('sf.leftOpen') !== '0');
setPanel('right', localStorage.getItem('sf.rightOpen') !== '0');

// inject toolbar icons
$('#btnPlay').innerHTML = ICONS.play;
for (const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin', ICONS[el.dataset.icon] || '');

new ResizeObserver(() => { drawStage(); drawTimeline(); }).observe(stageWrap);
new ResizeObserver(() => drawTimeline()).observe(tlScroll);

// expose for automated tests / debugging
window.__stageflow = {
  get project() { return project; }, state, setTime, addFormation, setAudio, loadProjectText, serialize, locate, dancerPos, markDirty, setViewMode,
  skillOf, hasBeats, beatAt, timeOfBeat, countLabel, countOf, phraseIndexes, parseCount, fmtT, updateTimeDisplay,
  mutate, pause, play, togglePlay, renderAll, showView, saveProject, newProject, confirmDiscard, defaultProject, normalizeProject, exportPng,
  askText, formations, activeFormation, panelFormationIndex, timelineDuration, fmtTime, fmtNum, uid, ICONS, btn, setLeftTab, setPanel, setVolume,
  removeChoreo, clipById, choreoAt, choreoLayerAt, addChoreoLayer, openLayerPop, deleteChoreoLayer, choreoLayers, groups, newGroupFormation, offStageSpot, renderChoreoTrack, pushUndo, isOffStage, onStageWeight, choreoMirror, choreoMirrorAt, choreoFacingAt, choreoSubAt, dancerLook, layerChoreo, blockIndexAt,
  drawStage: () => drawStage(), saveNotice,
  renderChoreoUI: () => window.StageChoreo && window.StageChoreo.render()
};

renderAll();
showView(native ? 'dashboard' : 'editor');
