/* Pocket Arcade mod tools: apply ROM-hack patches to a disc image in the browser,
   read cheat codes, and pack .bin + .cue files into one archive for the emulator.
   Supported patch formats: PPF 1/2/3, xdelta 3 (VCDIFF without secondary compression), BPS, IPS. */
(function () {
  'use strict';
  // T('English','Indonesia') comes from arcade/lang.js when the page loads it.
  const tr = (en, id) => typeof globalThis.T === 'function' ? globalThis.T(en, id) : en;
  const CRC = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
  function crc32(u8, prev) {
    let c = (prev === undefined ? 0 : prev) ^ 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  async function crcBlob(blob, onProgress) {
    const CH = 16 << 20; let c = 0;
    for (let i = 0; i < blob.size; i += CH) {
      c = crc32(new Uint8Array(await blob.slice(i, i + CH).arrayBuffer()), c);
      if (onProgress) onProgress(Math.min(1, (i + CH) / blob.size));
    }
    return c;
  }
  const ascii = (u8, a, b) => String.fromCharCode.apply(null, u8.subarray(a, b));
  function find(u8, str, from) {
    const s = Array.from(str, ch => ch.charCodeAt(0));
    outer: for (let i = from || 0; i <= u8.length - s.length; i++) {
      for (let j = 0; j < s.length; j++) if (u8[i + j] !== s[j]) continue outer;
      return i;
    }
    return -1;
  }
  function grow(out, size) { if (size <= out.length) return out; const n = new Uint8Array(size); n.set(out); return n; }

  /* ---------- IPS ---------- */
  function ips(src, p) {
    let o = 5, out = src;
    while (o + 3 <= p.length) {
      if (p[o] === 0x45 && p[o + 1] === 0x4F && p[o + 2] === 0x46) { o += 3; break; }
      const off = (p[o] << 16) | (p[o + 1] << 8) | p[o + 2]; o += 3;
      const len = (p[o] << 8) | p[o + 1]; o += 2;
      if (len === 0) { const rl = (p[o] << 8) | p[o + 1], v = p[o + 2]; o += 3; out = grow(out, off + rl); out.fill(v, off, off + rl); }
      else { out = grow(out, off + len); out.set(p.subarray(o, o + len), off); o += len; }
    }
    if (o + 3 <= p.length) { const t = (p[o] << 16) | (p[o + 1] << 8) | p[o + 2]; if (t < out.length) out = out.subarray(0, t); }
    return { parts: [out] };
  }

  /* ---------- BPS ---------- */
  function bps(src, p) {
    let o = 4;
    const num = () => { let d = 0, s = 1; for (;;) { const x = p[o++]; d += (x & 0x7f) * s; if (x & 0x80) break; s *= 128; d += s; } return d; };
    const ss = num(), ts = num(), ms = num(); o += ms;
    const out = new Uint8Array(ts), end = p.length - 12;
    let op = 0, sr = 0, tr = 0;
    while (o < end) {
      const d = num(), cmd = d % 4, len = Math.floor(d / 4) + 1;
      if (cmd === 0) { out.set(src.subarray(op, op + len), op); op += len; }
      else if (cmd === 1) { out.set(p.subarray(o, o + len), op); o += len; op += len; }
      else {
        const r = num(), delta = (r % 2 ? -1 : 1) * Math.floor(r / 2);
        if (cmd === 2) { sr += delta; out.set(src.subarray(sr, sr + len), op); sr += len; op += len; }
        else { tr += delta; for (let i = 0; i < len; i++) out[op++] = out[tr++]; }
      }
    }
    const dv = new DataView(p.buffer, p.byteOffset, p.byteLength);
    let warn = null;
    if (src.length !== ss || crc32(src) !== dv.getUint32(p.length - 12, true)) warn = 'This patch was made for a different version of the game (checksum does not match).';
    else if (crc32(out) !== dv.getUint32(p.length - 8, true)) warn = tr('The patched game failed its checksum.', 'Game hasil patch gagal dalam pemeriksaan checksum.');
    return { parts: [out], warn };
  }

  /* ---------- PPF 1.0 / 2.0 / 3.0 ---------- */
  function ppf(src, p) {
    const magic = ascii(p, 0, 5), v = magic === 'PPF10' ? 1 : magic === 'PPF20' ? 2 : magic === 'PPF30' ? 3 : 0;
    if (!v) throw new Error(tr('Unknown PPF version.', 'Versi PPF tidak dikenal.'));
    const dv = new DataView(p.buffer, p.byteOffset, p.byteLength);
    let o = 56, warn = null, check = false, undo = false, imgType = 0;
    if (v === 2) { check = true; if (dv.getUint32(56, true) !== src.length) warn = tr('This patch expects a different file size, so it may be for another version of the game.', 'Patch ini mengharapkan ukuran file yang berbeda, jadi mungkin untuk versi game yang lain.'); o = 60; }
    if (v === 3) { imgType = p[56]; check = p[57] === 1; undo = p[58] === 1; o = 60; }
    if (check) {
      const at = imgType === 1 ? 0x80A0 : 0x9320, blk = p.subarray(o, o + 1024); o += 1024;
      let ok = src.length >= at + 1024;
      for (let i = 0; ok && i < 1024; i++) if (src[at + i] !== blk[i]) ok = false;
      if (!ok) warn = 'This patch was made for a different version or region of the game (block check failed).';
    }
    let end = find(p, '@BEGIN_FILE_ID.DIZ', o); if (end < 0) end = p.length;
    let out = src;
    while (o < end) {
      let off;
      if (v === 3) { off = dv.getUint32(o, true) + dv.getUint32(o + 4, true) * 4294967296; o += 8; }
      else { off = dv.getUint32(o, true); o += 4; }
      const len = p[o++];
      out = grow(out, off + len); out.set(p.subarray(o, o + len), off); o += len;
      if (undo) o += len;
    }
    return { parts: [out], warn };
  }

  /* ---------- xdelta 3 / VCDIFF (RFC 3284) ---------- */
  let TABLE = null;
  function codeTable() {
    if (TABLE) return TABLE;
    const T = [], e = (t1, s1, m1, t2, s2, m2) => T.push([t1, s1, m1, t2 || 0, s2 || 0, m2 || 0]);
    e(2, 0, 0);
    for (let s = 0; s <= 17; s++) e(1, s, 0);
    for (let m = 0; m < 9; m++) { e(3, 0, m); for (let s = 4; s <= 18; s++) e(3, s, m); }
    for (let m = 0; m < 6; m++) for (let a = 1; a <= 4; a++) for (let c = 4; c <= 6; c++) e(1, a, 0, 3, c, m);
    for (let m = 6; m < 9; m++) for (let a = 1; a <= 4; a++) e(1, a, 0, 3, 4, m);
    for (let m = 0; m < 9; m++) e(3, 4, m, 1, 1, 0);
    return (TABLE = T);
  }
  function concat(chunks, total) { const all = new Uint8Array(total); let at = 0; for (const c of chunks) { all.set(c, at); at += c.length; } return all; }
  function vcdiff(src, p) {
    let o = 4;
    const hi = p[o++];
    if (hi & 1) throw new Error(tr('This xdelta patch uses secondary compression, which the browser patcher cannot read. Apply it on a computer with xdelta or Delta Patcher instead.', 'Patch xdelta ini memakai kompresi sekunder yang tidak bisa dibaca patcher browser. Terapkan di komputer dengan xdelta atau Delta Patcher.'));
    if (hi & 2) throw new Error(tr('This xdelta patch uses a custom code table, which is not supported.', 'Patch xdelta ini memakai tabel kode khusus yang tidak didukung.'));
    const num = () => { let v = 0, b; do { b = p[o++]; v = v * 128 + (b & 127); } while (b & 128); return v; };
    if (hi & 4) o += num();
    const tbl = codeTable(), chunks = []; let total = 0;
    while (o < p.length) {
      const wi = p[o++]; let segLen = 0, seg = null;
      if (wi & 3) {
        segLen = num(); const segPos = num();
        seg = wi & 1 ? src.subarray(segPos, segPos + segLen) : concat(chunks, total).subarray(segPos, segPos + segLen);
      }
      num(); const tLen = num(), di = p[o++];
      if (di) throw new Error(tr('This xdelta patch uses compressed sections, which the browser patcher cannot read.', 'Patch xdelta ini memakai bagian terkompresi yang tidak bisa dibaca patcher browser.'));
      const dataLen = num(), instLen = num(), addrLen = num();
      if (wi & 4) o += 4;
      const ptr = { d: o, i: o + dataLen, a: o + dataLen + instLen }, iEnd = ptr.a;
      o = ptr.a + addrLen;
      const rv = k => { let v = 0, b; do { b = p[ptr[k]++]; v = v * 128 + (b & 127); } while (b & 128); return v; };
      const out = new Uint8Array(tLen), near = [0, 0, 0, 0], same = new Array(768).fill(0);
      let t = 0, slot = 0;
      const addr = mode => {
        const here = segLen + t; let a;
        if (mode === 0) a = rv('a');
        else if (mode === 1) a = here - rv('a');
        else if (mode < 6) a = near[mode - 2] + rv('a');
        else a = same[(mode - 6) * 256 + p[ptr.a++]];
        near[slot] = a; slot = (slot + 1) % 4; same[a % 768] = a;
        return a;
      };
      while (ptr.i < iEnd) {
        const c = tbl[p[ptr.i++]];
        for (let h = 0; h < 2; h++) {
          const ty = c[h * 3]; if (!ty) continue;
          const sz = c[h * 3 + 1] || rv('i');
          if (ty === 1) { out.set(p.subarray(ptr.d, ptr.d + sz), t); ptr.d += sz; t += sz; }
          else if (ty === 2) { out.fill(p[ptr.d++], t, t + sz); t += sz; }
          else {
            const a = addr(c[h * 3 + 2]);
            if (a + sz <= segLen) { out.set(seg.subarray(a, a + sz), t); t += sz; }
            else for (let k = 0; k < sz; k++, t++) { const x = a + k; out[t] = x < segLen ? seg[x] : out[x - segLen]; }
          }
        }
      }
      chunks.push(out); total += tLen;
    }
    return { parts: chunks };
  }

  function detect(p) {
    if (p[0] === 0xD6 && p[1] === 0xC3 && p[2] === 0xC4) return 'xdelta';
    const m = ascii(p, 0, 5);
    if (m === 'PATCH') return 'IPS';
    if (m.startsWith('BPS1')) return 'BPS';
    if (m.startsWith('PPF')) return 'PPF';
    return null;
  }

  /* Returns { file, format, warn }. `file` keeps the original name so the emulator recognises it. */
  async function applyPatch(gameFile, patchFile) {
    const p = new Uint8Array(await patchFile.arrayBuffer()), fmt = detect(p);
    if (!fmt) throw new Error('"' + patchFile.name + tr('" is not a PPF, xdelta, BPS or IPS patch.', '" bukan patch PPF, xdelta, BPS, atau IPS.'));
    const src = new Uint8Array(await gameFile.arrayBuffer());
    const r = fmt === 'xdelta' ? vcdiff(src, p) : fmt === 'BPS' ? bps(src, p) : fmt === 'PPF' ? ppf(src, p) : ips(src, p);
    return { file: new File(r.parts, gameFile.name), format: fmt, warn: r.warn || null };
  }

  /* Cheat text: a name line followed by GameShark lines such as "800A1234 00FF". Blank line ends a cheat. */
  function parseCheats(text) {
    const list = []; let cur = null;
    for (const raw of String(text || '').split(/\r?\n/)) {
      const l = raw.trim();
      if (!l) { cur = null; continue; }
      const m = /^([0-9A-Fa-f]{8})[\s:-]*([0-9A-Fa-f]{4})$/.exec(l);
      if (m) {
        if (!cur) { cur = { desc: 'Cheat ' + (list.length + 1), lines: [] }; list.push(cur); }
        cur.lines.push(m[1].toUpperCase() + ' ' + m[2].toUpperCase());
      } else { cur = { desc: l.replace(/[:\s]+$/, '').slice(0, 60), lines: [] }; list.push(cur); }
    }
    return list.filter(c => c.lines.length).map(c => ({ desc: c.desc, code: c.lines.join('+') }));
  }

  /* Uncompressed .zip of several files, streamed from the originals (no copy in memory). */
  async function zipStore(files, onProgress) {
    const enc = new TextEncoder(), parts = [], cd = []; let off = 0, done = 0;
    const total = files.reduce((s, f) => s + f.size, 0) || 1;
    for (const f of files) {
      const crc = await crcBlob(f, x => onProgress && onProgress((done + x * f.size) / total));
      done += f.size;
      const nm = enc.encode(f.name), size = f.size;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, nm.length, true);
      parts.push(h.buffer, nm, f);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true);
      c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cd.push(c.buffer, nm);
      off += 30 + nm.length + size;
    }
    const cdSize = cd.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    return new File(parts.concat(cd, [e.buffer]), 'disc.zip');
  }

  window.PAmods = { applyPatch, parseCheats, zipStore, crc32, detect };
})();
