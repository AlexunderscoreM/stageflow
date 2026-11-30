'use strict';
/* StageFlow — import a library into the cloud: a .zip of a StageFlow library folder
   (<Set>/set.json + *.stageflow segments, and rosters.json), or loose .stageflow files.
   Sets, segments (with their music and move clips) and rosters/dance styles are added to StageFlow Cloud. */
(function () {
  const api = window.__stageflow;
  const native = window.stageflowNative || null;
  const L = native && native.library;
  const $ = (s) => document.querySelector(s);

  // ---------------------------------------------------------------------------
  // Minimal zip reader (stored + deflate), using the browser's DecompressionStream
  // ---------------------------------------------------------------------------
  async function inflateRaw(bytes) {
    const ds = new DecompressionStream('deflate-raw');
    const out = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(out).arrayBuffer());
  }
  async function readZip(buf) {
    const b = new Uint8Array(buf), v = new DataView(buf);
    // end of central directory: scan back from the end (comment may follow)
    let eocd = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 22 - 65535); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('This isn’t a zip file.');
    const count = v.getUint16(eocd + 10, true);
    let p = v.getUint32(eocd + 16, true);
    const files = [];
    for (let k = 0; k < count; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new Error('The zip file is damaged.');
      const flags = v.getUint16(p + 8, true), method = v.getUint16(p + 10, true);
      const csize = v.getUint32(p + 20, true), nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true);
      const local = v.getUint32(p + 42, true);
      const name = new TextDecoder(flags & 0x800 ? 'utf-8' : 'utf-8').decode(b.subarray(p + 46, p + 46 + nlen)).replace(/\\/g, '/');
      p += 46 + nlen + xlen + clen;
      if (name.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(name)) continue;   // folders, Mac metadata, hidden files
      const lnl = v.getUint16(local + 26, true), lxl = v.getUint16(local + 28, true);
      const start = local + 30 + lnl + lxl;
      const raw = b.subarray(start, start + csize);
      files.push({ name, read: async () => (method === 0 ? raw : method === 8 ? inflateRaw(raw) : Promise.reject(new Error(`Unsupported compression in ${name}`))) });
    }
    return files;
  }
  const text = (bytes) => new TextDecoder('utf-8').decode(bytes);

  // ---------------------------------------------------------------------------
  // Turn files into { sets: [{ name, notes, order, segments: [{ name, file, text }] }], rosters }
  // ---------------------------------------------------------------------------
  async function collect(fileList) {
    const sets = new Map();   // folder → set
    let rosters = null;
    const setFor = (folder) => {
      if (!sets.has(folder)) sets.set(folder, { name: folder.split('/').pop() || 'Imported', notes: '', order: [], segments: [] });
      return sets.get(folder);
    };
    const add = async (path, read) => {
      const parts = path.split('/'), base = parts.pop(), folder = parts.join('/');
      if (/\.stageflow$/i.test(base)) {
        const t = text(await read());
        try { const o = JSON.parse(t); setFor(folder).segments.push({ name: o.name || base.replace(/\.stageflow$/i, ''), file: base, text: t }); }
        catch { throw new Error(`“${base}” isn’t a StageFlow segment (it couldn’t be read).`); }
      } else if (base === 'set.json') {
        try { const m = JSON.parse(text(await read())); const s = setFor(folder); if (m.name) s.name = m.name; s.notes = m.notes || ''; s.order = Array.isArray(m.order) ? m.order : []; } catch { /* ignore a broken set.json */ }
      } else if (base === 'rosters.json') {
        try { rosters = JSON.parse(text(await read())); } catch { /* ignore */ }
      }
    };
    for (const f of fileList) {
      if (/\.zip$/i.test(f.name)) { for (const z of await readZip(await f.arrayBuffer())) await add(z.name, z.read); }
      else await add(`Imported/${f.name}`, async () => new Uint8Array(await f.arrayBuffer()));
    }
    // loose segments at the top of a zip: one set named after the zip
    const out = [];
    for (const [folder, s] of sets) {
      if (!s.segments.length) continue;
      if (!folder) s.name = 'Imported';
      const rank = (g) => { const i = s.order.indexOf(g.file); return i < 0 ? 1e9 : i; };
      s.segments.sort((a, c) => rank(a) - rank(c) || a.name.localeCompare(c.name));
      out.push(s);
    }
    return { sets: out, rosters };
  }

  // ---------------------------------------------------------------------------
  // Upload
  // ---------------------------------------------------------------------------
  async function importInto(found, say) {
    const lib = await L.list();
    const taken = new Set(lib.sets.map((s) => s.name.toLowerCase()));
    let segs = 0;
    for (const [k, s] of found.sets.entries()) {
      // a set with the same name already in the cloud: keep both ("UIN (imported)", "UIN (imported 2)", …)
      let name = s.name;
      for (let n = 1; taken.has(name.toLowerCase()); n++) name = `${s.name} (imported${n > 1 ? ` ${n}` : ''})`;
      taken.add(name.toLowerCase());
      say(`Uploading “${name}” (${k + 1} of ${found.sets.length})…`);
      const { dir } = await L.createSet(name);
      if (s.notes) await L.updateSet({ dir, notes: s.notes });
      for (const g of s.segments) {
        say(`Uploading “${g.name}”…`);
        await L.createSegment({ dir, name: g.name, text: g.text });
        segs++;
      }
    }
    // rosters and dance styles: add the ones this account doesn't have yet
    let rostersAdded = 0;
    if (found.rosters && (found.rosters.rosters || found.rosters.styles)) {
      say('Adding rosters…');
      const cur = (await L.loadRosters()) || { rosters: [] };
      const ids = new Set((cur.rosters || []).map((r) => r.id)), sids = new Set((cur.styles || []).map((x) => x.id));
      const newR = (found.rosters.rosters || []).filter((r) => r && r.id && !ids.has(r.id));
      rostersAdded = newR.length;
      await L.saveRosters({ ...cur, rosters: [...(cur.rosters || []), ...newR], styles: [...(cur.styles || []), ...(found.rosters.styles || []).filter((x) => x && x.id && !sids.has(x.id))] });
      if (window.StageRoster) StageRoster.invalidate();
    }
    return { sets: found.sets.length, segments: segs, rosters: rostersAdded };
  }

  function pick() {
    return new Promise((resolve) => {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = '.zip,.stageflow,application/zip'; i.multiple = true; i.style.display = 'none';
      i.onchange = () => { resolve([...i.files]); i.remove(); };
      document.body.appendChild(i); i.click();
    });
  }
  async function run(files) {
    const btn = $('#btnImportLib');
    const label = btn && btn.querySelector('span');
    const say = (t) => { if (label) label.textContent = t; };
    const toast = (m, k) => (window.StageCloud && StageCloud.toast ? StageCloud.toast(m, k) : alert(m));
    if (btn) btn.disabled = true;
    try {
      files = files || await pick();
      if (!files.length) return;
      say('Reading…');
      const found = await collect(files);
      if (!found.sets.length && !found.rosters) throw new Error('No StageFlow sets or segments were found in that file.');
      const n = found.sets.reduce((a, s) => a + s.segments.length, 0);
      if (!confirm(`Import into StageFlow Cloud?\n\n${found.sets.map((s) => `• ${s.name}: ${s.segments.map((g) => g.name).join(', ')}`).join('\n')}${found.rosters ? `\n• Rosters: ${(found.rosters.rosters || []).map((r) => r.name).join(', ') || 'none'}` : ''}\n\n${n} segment${n === 1 ? '' : 's'}, with their music and move clips. Your team will see them.`)) return;
      const r = await importInto(found, say);
      toast(`Imported ${r.sets} set${r.sets === 1 ? '' : 's'} and ${r.segments} segment${r.segments === 1 ? '' : 's'}${r.rosters ? `, plus ${r.rosters} roster${r.rosters === 1 ? '' : 's'}` : ''}.`);
      if (window.StageDashboard) await StageDashboard.refresh();
    } catch (e) {
      toast(`Import failed: ${e.message}`, 'warn');
    } finally {
      if (btn) { btn.disabled = false; say('Import'); }
    }
  }

  window.StageImport = { run, collect, readZip };
  const b = $('#btnImportLib');
  if (b) {
    b.addEventListener('click', () => run());
    // only where the library is the cloud (web app, or desktop with a cloud project)
    if (!(native && (native.web || native.cloudOnly))) b.style.display = 'none';
  }
  // drop a zip or .stageflow files onto the dashboard
  const dash = document.getElementById('dashboard') || document.body;
  dash.addEventListener('dragover', (e) => { if (native && (native.web || native.cloudOnly) && api.state.view === 'dashboard' && [...(e.dataTransfer.items || [])].some((it) => it.kind === 'file')) e.preventDefault(); });
  dash.addEventListener('drop', (e) => {
    if (!(native && (native.web || native.cloudOnly)) || api.state.view !== 'dashboard') return;
    const fs = [...(e.dataTransfer.files || [])].filter((f) => /\.(zip|stageflow)$/i.test(f.name));
    if (!fs.length) return;
    e.preventDefault();
    run(fs);
  });
})();
