window.GDLevels = (function () {
  const DIFF_NAMES_RU = ['Легко', 'Сложно', 'Про', 'Вызов богов'];
  const DIFF_NAMES = DIFF_NAMES_RU.slice();
  function _tr(s) { return (typeof window !== 'undefined' && window.GDI18n) ? window.GDI18n.tr(s) : s; }
  function applyLanguage() {
    for (let i = 0; i < DIFF_NAMES_RU.length; i++) DIFF_NAMES[i] = _tr(DIFF_NAMES_RU[i]);
  }
  applyLanguage();

  const tdAscii = new TextDecoder('ascii');
  const tdUtf8 = new TextDecoder('utf-8', { fatal: true });
  let td1251 = null;
  try { td1251 = new TextDecoder('windows-1251'); } catch (_) {}
  const tdLatin = new TextDecoder('latin1');
  const teUtf8 = new TextEncoder();

  function encodeTapeRLE(tape) {
    if (!tape || tape.length < 2) return new Uint8Array(0);
    const totalTicks = tape.length >> 1;
    const out = [];
    let prevCode = -1;
    let runLen = 0;
    for (let i = 0; i < totalTicks; i++) {
      const th = tape[i * 2] > 0 ? 1 : (tape[i * 2] < 0 ? -1 : 0);
      const ln = tape[i * 2 + 1] > 0 ? 1 : (tape[i * 2 + 1] < 0 ? -1 : 0);
      const code = (th + 1) * 3 + (ln + 1);
      if (code === prevCode && runLen < 255) {
        runLen++;
      } else {
        if (runLen > 0) out.push(prevCode, runLen);
        prevCode = code;
        runLen = 1;
      }
    }
    if (runLen > 0) out.push(prevCode, runLen);
    return new Uint8Array(out);
  }

  function decodeTapeRLE(rle) {
    if (!rle || rle.length < 2) return new Int8Array(0);
    const bytes = rle instanceof Uint8Array ? rle : new Uint8Array(rle);
    let totalTicks = 0;
    for (let i = 0; i + 1 < bytes.length; i += 2) {
      totalTicks += bytes[i + 1];
    }
    const tape = new Int8Array(totalTicks * 2);
    let pos = 0;
    for (let i = 0; i + 1 < bytes.length; i += 2) {
      const code = bytes[i] % 9;
      const count = bytes[i + 1];
      const th = Math.floor(code / 3) - 1;
      const ln = (code % 3) - 1;
      for (let k = 0; k < count; k++) {
        tape[pos++] = th;
        tape[pos++] = ln;
      }
    }
    return tape;
  }

  function yieldMainThread() {
    return new Promise((r) => setTimeout(r, 0));
  }

  async function maybeGunzipBytes(arrayBuffer) {
    const u8 = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    if (u8.length >= 2 && u8[0] === 0x1f && u8[1] === 0x8b) {
      if (typeof DecompressionStream !== 'function') {
        throw new Error(_tr('Браузер не поддерживает распаковку gzip (DecompressionStream)'));
      }
      const stream = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
      const ab = await new Response(stream).arrayBuffer();
      return new Uint8Array(ab);
    }
    return u8;
  }

  const GDAI_MAGIC = [0x47, 0x44, 0x41, 0x49];

  function bytesToBase64(bytes) {
    if (!bytes || bytes.length === 0) return '';
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let bin = '';
    const CHUNK = 0x8000;
    for (let i = 0; i < u8.length; i += CHUNK) {
      bin += String.fromCharCode.apply(null, u8.subarray(i, i + CHUNK));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    if (!b64 || typeof b64 !== 'string') return new Uint8Array(0);
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encodeMrgAiTrailer(aiPayload) {
    if (!aiPayload) return new Uint8Array(0);
    const jsonBytes = teUtf8.encode(JSON.stringify(aiPayload));
    const out = new Uint8Array(16 + jsonBytes.length);
    const dv = new DataView(out.buffer);
    out.set(GDAI_MAGIC, 0);
    dv.setUint32(4, jsonBytes.length, false);
    out.set(jsonBytes, 8);
    dv.setUint32(8 + jsonBytes.length, jsonBytes.length, false);
    out.set(GDAI_MAGIC, 12 + jsonBytes.length);
    return out;
  }

  function extractMrgAiTrailer(arrayBuffer) {
    const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    const len = bytes.length;
    if (len < 16) return { payload: null, baseLength: len };
    if (
      bytes[len - 4] !== GDAI_MAGIC[0] ||
      bytes[len - 3] !== GDAI_MAGIC[1] ||
      bytes[len - 2] !== GDAI_MAGIC[2] ||
      bytes[len - 1] !== GDAI_MAGIC[3]
    ) {
      return { payload: null, baseLength: len };
    }
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const payloadLen = dv.getUint32(len - 8, false);
    const startOff = len - 16 - payloadLen;
    if (startOff < 0 || payloadLen === 0 || payloadLen > len - 16) {
      return { payload: null, baseLength: len };
    }
    if (
      bytes[startOff] !== GDAI_MAGIC[0] ||
      bytes[startOff + 1] !== GDAI_MAGIC[1] ||
      bytes[startOff + 2] !== GDAI_MAGIC[2] ||
      bytes[startOff + 3] !== GDAI_MAGIC[3] ||
      dv.getUint32(startOff + 4, false) !== payloadLen
    ) {
      return { payload: null, baseLength: len };
    }
    try {
      const jsonStr = tdUtf8.decode(bytes.subarray(startOff + 8, startOff + 8 + payloadLen));
      const payload = JSON.parse(jsonStr);
      return { payload, baseLength: startOff };
    } catch (_) {
      return { payload: null, baseLength: len };
    }
  }

  function decodeName(bytes) {
    if (!bytes || bytes.length === 0) return 'Track';
    let ascii = true;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] >= 0x80) { ascii = false; break; }
    }
    let str = '';
    if (ascii) {
      str = tdAscii.decode(bytes);
    } else {
      try {
        str = tdUtf8.decode(bytes);
      } catch (_) {
        str = td1251 ? td1251.decode(bytes) : tdLatin.decode(bytes);
      }
    }
    return str.replace(/_/g, ' ').trim() || 'Unnamed Track';
  }

  function computeTrackHash(track) {
    let hi = 0xcbf29ce4 >>> 0;
    let lo = 0x84222325 >>> 0;
    const mix = (v) => {
      lo = (lo ^ (v >>> 0)) >>> 0;
      const p0 = (lo & 0xffff) * 0x1b3;
      const p1 = (lo >>> 16) * 0x1b3 + (p0 >>> 16);
      hi = (Math.imul(hi, 0x1b3) + ((lo << 8) >>> 0) + (p1 >>> 16)) >>> 0;
      lo = (((p1 & 0xffff) << 16) | (p0 & 0xffff)) >>> 0;
    };
    mix((track.startX | 0) >> 13);
    mix((track.startY | 0) >> 13);
    mix((track.finishX | 0) >> 13);
    mix((track.finishY | 0) >> 13);
    const pts = track.points;
    mix(pts.length);
    for (let i = 0; i < pts.length; i++) {
      mix(pts[i][0] | 0);
      mix(pts[i][1] | 0);
    }
    return hi.toString(16).padStart(8, '0') + lo.toString(16).padStart(8, '0');
  }

  function encodeNameUtf8Safe(name, maxBytes) {
    const raw = teUtf8.encode(String(name || 'Track').replace(/ /g, '_'));
    if (raw.length <= maxBytes) return raw;
    let end = maxBytes;

    while (end > 0 && (raw[end] & 0xc0) === 0x80) end--;
    return raw.subarray(0, end);
  }

  function parseTrackBody(dv, bytes, offset, endLimit) {
    let pos = offset;
    const limit = typeof endLimit === 'number' ? Math.min(bytes.length, endLimit) : bytes.length;
    if (pos < 0 || pos >= limit) throw new Error('Track offset out of bounds: ' + offset);

    const firstByte = dv.getInt8(pos);
    pos += 1;
    if (firstByte === 50) {
      pos += 20;
    }
    if (pos + 26 > limit) throw new Error('Truncated track header');

    const startX = dv.getInt32(pos, false); pos += 4;
    const startY = dv.getInt32(pos, false); pos += 4;
    const finishX = dv.getInt32(pos, false); pos += 4;
    const finishY = dv.getInt32(pos, false); pos += 4;
    const rawCount = dv.getInt16(pos, false); pos += 2;
    if (rawCount <= 0 || rawCount > 20000) {
      throw new Error('Invalid track point count: ' + rawCount);
    }

    let curX = dv.getInt32(pos, false); pos += 4;
    let curY = dv.getInt32(pos, false); pos += 4;

    const points = [[curX, curY]];
    let lastScaledX = (curX << 16) >> 3;

    for (let i = 1; i < rawCount; i++) {
      if (pos >= limit) break;
      const b = dv.getInt8(pos); pos += 1;
      let dx, dy;
      if (b === -1) {
        if (pos + 8 > limit) break;
        curX = 0;
        curY = 0;
        dx = dv.getInt32(pos, false); pos += 4;
        dy = dv.getInt32(pos, false); pos += 4;
      } else {
        if (pos + 1 > limit) break;
        dx = b;
        dy = dv.getInt8(pos); pos += 1;
      }
      curX = (curX + dx) | 0;
      curY = (curY + dy) | 0;
      const sx = (curX << 16) >> 3;
      if (sx > lastScaledX) {
        points.push([curX, curY]);
        lastScaledX = sx;
      }
    }

    return { startX, startY, finishX, finishY, points };
  }

  function encodeTrackBody(body) {
    const pts = body.points;
    const tmp = new Uint8Array(32 + pts.length * 9);
    const dv = new DataView(tmp.buffer);
    let p = 0;
    dv.setInt8(p++, 51);
    dv.setInt32(p, body.startX | 0, false); p += 4;
    dv.setInt32(p, body.startY | 0, false); p += 4;
    dv.setInt32(p, body.finishX | 0, false); p += 4;
    dv.setInt32(p, body.finishY | 0, false); p += 4;
    dv.setInt16(p, pts.length, false); p += 2;
    dv.setInt32(p, pts[0][0] | 0, false); p += 4;
    dv.setInt32(p, pts[0][1] | 0, false); p += 4;
    let px = pts[0][0] | 0;
    let py = pts[0][1] | 0;
    for (let i = 1; i < pts.length; i++) {
      const x = pts[i][0] | 0;
      const y = pts[i][1] | 0;
      const dx = x - px;
      const dy = y - py;
      if (dx >= -128 && dx <= 127 && dx !== -1 && dy >= -128 && dy <= 127) {
        dv.setInt8(p++, dx);
        dv.setInt8(p++, dy);
      } else {
        dv.setInt8(p++, -1);
        dv.setInt32(p, x, false); p += 4;
        dv.setInt32(p, y, false); p += 4;
      }
      px = x;
      py = y;
    }
    return tmp.slice(0, p);
  }

  function decodeTrackFromChunk(chunkBytes, byteOff, byteLen, meta) {
    const dv = new DataView(chunkBytes.buffer, chunkBytes.byteOffset, chunkBytes.byteLength);
    const body = parseTrackBody(dv, chunkBytes, byteOff, byteOff + byteLen);
    return {
      hash: meta.hash,
      name: meta.name,
      difficulty: meta.difficulty,
      source: meta.source,
      pointCount: body.points.length,
      chunkId: meta.chunkId,
      byteOff: meta.byteOff,
      byteLen: meta.byteLen,
      startX: body.startX,
      startY: body.startY,
      finishX: body.finishX,
      finishY: body.finishY,
      points: body.points
    };
  }

  function parseMrgHeader(bytes, dv) {
    let pos = 0;
    const headerGroups = [[], [], []];
    for (let g = 0; g < 3; g++) {
      if (pos + 4 > bytes.length) throw new Error(_tr('Неожиданный конец заголовка .mrg'));
      const count = dv.getInt32(pos, false);
      pos += 4;
      if (count < 0 || count > 200000) {
        throw new Error(_tr(`Некорректное число трасс в группе ${g}: ${count}`));
      }
      for (let t = 0; t < count; t++) {
        if (pos + 4 > bytes.length) throw new Error(_tr('Неожиданный конец списка трасс .mrg'));
        const offset = dv.getInt32(pos, false);
        pos += 4;
        const nameBytes = [];
        while (pos < bytes.length) {
          const ch = bytes[pos++];
          if (ch === 0) break;
          if (nameBytes.length < 128) nameBytes.push(ch);
        }
        headerGroups[g].push({
          name: decodeName(new Uint8Array(nameBytes)),
          offset
        });
      }
    }
    return headerGroups;
  }

  function parseMrg(arrayBuffer, sourceName) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const headerGroups = parseMrgHeader(bytes, dv);
    const tracks = [];
    for (let g = 0; g < 3; g++) {
      for (let t = 0; t < headerGroups[g].length; t++) {
        const entry = headerGroups[g][t];
        try {
          const body = parseTrackBody(dv, bytes, entry.offset);
          if (!body.points || body.points.length < 2) continue;
          const tr = {
            name: entry.name,
            difficulty: g,
            source: sourceName || 'levels.mrg',
            startX: body.startX,
            startY: body.startY,
            finishX: body.finishX,
            finishY: body.finishY,
            points: body.points
          };
          tr.hash = computeTrackHash(tr);
          tracks.push(tr);
        } catch (_) {}
      }
    }
    if (tracks.length === 0) {
      throw new Error(_tr('В файле не найдено валидных трасс'));
    }
    return tracks;
  }

  async function parseMrgStream(arrayBuffer, sourceName, onTrack, onProgress) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const headerGroups = parseMrgHeader(bytes, dv);
    const total = headerGroups[0].length + headerGroups[1].length + headerGroups[2].length;
    let validCount = 0;
    let processed = 0;
    let sliceStart = performance.now();

    for (let g = 0; g < 3; g++) {
      const grp = headerGroups[g];
      for (let t = 0; t < grp.length; t++) {
        const entry = grp[t];
        processed++;
        try {
          const body = parseTrackBody(dv, bytes, entry.offset);
          if (body.points && body.points.length >= 2) {
            validCount++;
            const hash = computeTrackHash(body);
            await onTrack({
              hash,
              name: entry.name,
              difficulty: g,
              source: sourceName || 'levels.mrg',
              pointCount: body.points.length,
              body
            });
          }
        } catch (_) {}

        if ((processed & 63) === 0 && performance.now() - sliceStart >= 14) {
          if (onProgress) onProgress(processed, total);
          await yieldMainThread();
          sliceStart = performance.now();
        }
      }
    }

    if (onProgress) onProgress(total, total);
    if (validCount === 0) {
      throw new Error(_tr('В файле не найдено валидных трасс'));
    }
    return validCount;
  }

  async function parseJsonPackStream(text, sourceName, onTrack, onProgress) {
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : (Array.isArray(data.tracks) ? data.tracks : []);
    const total = list.length;
    let validCount = 0;
    let sliceStart = performance.now();

    for (let i = 0; i < total; i++) {
      const raw = list[i];
      if (raw && Array.isArray(raw.points) && raw.points.length >= 2) {
        const body = {
          startX: raw.startX | 0,
          startY: raw.startY | 0,
          finishX: raw.finishX | 0,
          finishY: raw.finishY | 0,
          points: raw.points.map((p) => [p[0] | 0, p[1] | 0])
        };
        const hash = computeTrackHash(body);
        validCount++;
        await onTrack({
          hash,
          name: String(raw.name || 'Track'),
          difficulty: Math.max(0, Math.min(3, raw.difficulty | 0)),
          source: raw.source || sourceName || 'pack.json',
          pointCount: body.points.length,
          ai: raw.ai || null,
          body
        });
      }
      if ((i & 63) === 63 && performance.now() - sliceStart >= 14) {
        if (onProgress) onProgress(i + 1, total);
        await yieldMainThread();
        sliceStart = performance.now();
      }
    }
    if (onProgress) onProgress(total, total);
    if (validCount === 0) {
      throw new Error(_tr('В JSON-паке не найдено валидных трасс'));
    }
    return validCount;
  }

  async function scanMrgTrackHashes(arrayBuffer) {
    const { baseLength } = extractMrgAiTrailer(arrayBuffer);
    const fullBytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    const bytes = fullBytes.subarray(0, baseLength);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const headerGroups = parseMrgHeader(bytes, dv);
    const hashes = new Set();
    let count = 0;
    let sliceStart = performance.now();
    for (let g = 0; g < 3; g++) {
      const grp = headerGroups[g];
      for (let t = 0; t < grp.length; t++) {
        count++;
        try {
          const body = parseTrackBody(dv, bytes, grp[t].offset, baseLength);
          if (body.points && body.points.length >= 2) {
            hashes.add(computeTrackHash(body));
          }
        } catch (_) {}
        if ((count & 127) === 0 && performance.now() - sliceStart >= 14) {
          await yieldMainThread();
          sliceStart = performance.now();
        }
      }
    }
    return { hashes, baseBytes: bytes };
  }

  function buildMrgHeaderFromMeta(tracksMeta) {
    const groups = [[], [], []];
    for (let i = 0; i < tracksMeta.length; i++) {
      const tr = tracksMeta[i];
      const g = Math.max(0, Math.min(2, tr.difficulty | 0));
      groups[g].push(tr);
    }

    let headerSize = 0;
    const encodedNames = [[], [], []];
    for (let g = 0; g < 3; g++) {
      headerSize += 4;
      const grp = groups[g];
      for (let i = 0; i < grp.length; i++) {
        const nb = encodeNameUtf8Safe(grp[i].name, 39);
        encodedNames[g].push(nb);
        headerSize += 4 + nb.length + 1;
      }
    }

    const headerBuf = new Uint8Array(headerSize);
    const hdv = new DataView(headerBuf.buffer);
    let hp = 0;
    let curOff = headerSize;
    for (let g = 0; g < 3; g++) {
      const grp = groups[g];
      hdv.setInt32(hp, grp.length, false); hp += 4;
      for (let i = 0; i < grp.length; i++) {
        hdv.setInt32(hp, curOff, false); hp += 4;
        const nb = encodedNames[g][i];
        headerBuf.set(nb, hp); hp += nb.length;
        headerBuf[hp++] = 0;
        curOff += grp[i].byteLen;
      }
    }
    return { headerBuf, groups };
  }

  const STARTER_MRG_B64 = "AAAAAQAAAENTdHJlZXRfV2FybXVwAAAAAAEAAACIQ29uY3JldGVfU3RlcHMAAAAAAQAAANNHcmFmZml0aV9Sb29mADIAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAsAAADwAAAAAAAAADP///9gAAAAAKAA8ADIMMgAy7DIOMhAy8jz4eAAyKDIAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAsAAAEYAAAADgAAAD////9gAAAAAKABGACMWKAAe5CgAKCIt9C0aMuoyGjLufQAoKjIAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAsAAAExAAAAGwAAAEf///9gAAAAAKABBAB4gI+ojJCPkLSgo2i0AKCot6C0kMuItCnMAKCk=";
  function getStarterTracks() {
    const bin = atob(STARTER_MRG_B64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return parseMrg(bytes.buffer, 'starter.mrg');
  }

  return {
    DIFF_NAMES,
    applyLanguage,
    yieldMainThread,
    maybeGunzipBytes,
    encodeTapeRLE,
    decodeTapeRLE,
    computeTrackHash,
    parseTrackBody,
    encodeTrackBody,
    decodeTrackFromChunk,
    parseMrg,
    bytesToBase64,
    base64ToBytes,
    encodeMrgAiTrailer,
    extractMrgAiTrailer,
    scanMrgTrackHashes,
    parseMrgStream,
    parseJsonPackStream,
    buildMrgHeaderFromMeta,
    getStarterTracks
  };
})();
