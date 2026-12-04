(function () {
  const LEAGUE_NAMES = ['100cc', '175cc', '220cc', '325cc'];
  const RADII = [114688, 65536, 32768];
  const POSE_K  = [[183500, -52428], [262144, -163840], [406323, -65536], [445644, -39321], [235929, 39321], [16384, -144179], [13107, -78643], [288358, 81920]];
  const POSE_UC = [[190054, -111411], [308019, -235929], [334233, -114688], [393216, -58982], [262144, 98304], [65536, -124518], [13107, -78643], [288358, 81920]];
  const POSE_S  = [[157286, 13107], [294912, -13107], [367001, 91750], [406323, 190054], [347340, 72089], [39321, -98304], [13107, -52428], [294912, 81920]];
  const POSE_WC = [[183500, -39321], [262144, -131072], [393216, -65536], [458752, -39321], [294912, 6553], [16384, -144179], [13107, -78643], [288358, 85196]];
  const POSE_D  = [[190054, -91750], [255590, -235929], [334233, -114688], [393216, -42598], [301465, 6553], [65536, -78643], [13107, -78643], [288358, 85196]];
  const POSE_M  = [[157286, 13107], [294912, -13107], [367001, 104857], [406323, 176947], [347340, 72089], [39321, -98304], [13107, -52428], [288358, 85196]];
  const POSE_J  = [[45875], [32768], [52428]];

  let M = null;
  let envAuthorized = false;
  let initPromise = null;

  function writeAscii(str) {
    const s = String(str || '');
    const len = s.length;
    const ptr = M._malloc(Math.max(1, len));
    const u8 = M.HEAPU8;
    for (let i = 0; i < len; i++) {
      u8[ptr + i] = s.charCodeAt(i) & 0x7F;
    }
    return { ptr, len };
  }

  function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (typeof window.GDWasmFactory !== 'function') {
        throw new Error('WASM_MISSING');
      }
      M = await window.GDWasmFactory({
        locateFile: (p) => (p.endsWith('.wasm') ? 'js/wasm_core.wasm' : p)
      });

      const host = (typeof location !== 'undefined' && location.hostname) ? location.hostname : '';
      let isFramed = 0;
      let topHost = '';
      try {
        if (window.self !== window.top) {
          isFramed = 1;
          try {
            topHost = window.top.location.hostname || '';
          } catch (_) {
            topHost = '';
          }
        }
      } catch (_) {
        isFramed = 1;
        topHost = '';
      }

      const hBuf = writeAscii(host);
      const tBuf = writeAscii(topHost);
      let ok = 0;
      try {
        ok = M._gd_init_env(hBuf.ptr, hBuf.len, tBuf.ptr, tBuf.len, isFramed) | 0;
      } finally {
        M._free(hBuf.ptr);
        M._free(tBuf.ptr);
      }
      envAuthorized = (ok === 1);
      return envAuthorized;
    })();
    return initPromise;
  }

  function isReady() { return !!M; }
  function isAuthorized() { return !!M && envAuthorized && (M._gd_is_env_ok() === 1); }

  function decryptChunk(bytesOrBuf, chunkId) {
    const u8 = bytesOrBuf instanceof Uint8Array ? bytesOrBuf : new Uint8Array(bytesOrBuf);
    if (u8.length < 4 || u8[0] !== 0x47 || u8[1] !== 0x44 || u8[2] !== 0x43 || u8[3] !== 0x31) {
      return u8;
    }
    if (!M || !isAuthorized()) {
      throw new Error('AUTH_REQUIRED');
    }
    const dataPtr = M._malloc(u8.length);
    const idBuf = writeAscii(chunkId || '');
    try {
      M.HEAPU8.set(u8, dataPtr);
      const decLen = M._gd_decrypt_chunk(dataPtr, u8.length, idBuf.ptr, idBuf.len) | 0;
      if (decLen <= 0) {
        throw new Error('CHUNK_DECRYPT_FAILED');
      }
      return M.HEAPU8.slice(dataPtr + 12, dataPtr + 12 + decLen);
    } finally {
      M._free(dataPtr);
      M._free(idBuf.ptr);
    }
  }

  class TrackWorld {
    constructor() {
      this._id = M._gd_world_create();
      this._persp = true;
      this._shadows = true;
      this.startX = 0;
      this.startY = 0;
      this.finishX = 13107200;
      this.finishY = 0;
      this.startFlagIdx = 0;
      this.finishFlagIdx = 0;
      this.points = [];
      this.minVisX = 0;
      this.maxVisX = 0;
      this.trackName = '';
      M._gd_world_set_flags(this._id, 1, 1);
    }

    get perspective() { return this._persp; }
    set perspective(v) {
      this._persp = !!v;
      if (M && this._id >= 0) M._gd_world_set_flags(this._id, this._persp ? 1 : 0, this._shadows ? 1 : 0);
    }

    get shadows() { return this._shadows; }
    set shadows(v) {
      this._shadows = !!v;
      if (M && this._id >= 0) M._gd_world_set_flags(this._id, this._persp ? 1 : 0, this._shadows ? 1 : 0);
    }

    loadTrack(track) {
      this.trackName = track.name || 'Track';
      this.startX = track.startX | 0;
      this.startY = track.startY | 0;
      this.finishX = track.finishX | 0;
      this.finishY = track.finishY | 0;

      const rawPts = Array.isArray(track.points) ? track.points : [];
      const count = rawPts.length;
      const inPtr = M._malloc(Math.max(2, count * 2) * 4);
      const metaPtr = M._malloc(3 * 4);
      try {
        const h32 = M.HEAP32;
        const base = inPtr >> 2;
        for (let i = 0; i < count; i++) {
          h32[base + i * 2] = rawPts[i][0] | 0;
          h32[base + i * 2 + 1] = rawPts[i][1] | 0;
        }
        M._gd_world_load_track(this._id, this.startX, this.startY, this.finishX, this.finishY, inPtr, count, metaPtr);
        const mBase = metaPtr >> 2;
        this.startFlagIdx = h32[mBase];
        this.finishFlagIdx = h32[mBase + 1];
        const cleanCnt = h32[mBase + 2];

        const outPtr = M._malloc(Math.max(2, cleanCnt * 2) * 4);
        try {
          const got = M._gd_world_get_points(this._id, outPtr, cleanCnt);
          const pts = new Array(got);
          const oBase = outPtr >> 2;
          const h32Now = M.HEAP32;
          for (let i = 0; i < got; i++) {
            pts[i] = [h32Now[oBase + i * 2], h32Now[oBase + i * 2 + 1]];
          }
          this.points = pts;
        } finally {
          M._free(outPtr);
        }
      } finally {
        M._free(inPtr);
        M._free(metaPtr);
      }
    }

    setViewBounds(minPx, maxPx) {
      this.minVisX = Math.round(minPx * 8192);
      this.maxVisX = Math.round(maxPx * 8192);
    }

    setBikeShadowSpan(xMin, xMax) {
      if (M && this._id >= 0) M._gd_world_set_shadow_span(this._id, xMin | 0, xMax | 0);
    }

    destroy() {
      if (M && this._id >= 0) {
        M._gd_world_destroy(this._id);
        this._id = -1;
      }
    }
  }

  class BikeEngine {
    constructor(world) {
      this.world = world;
      this._id = M._gd_bike_create(world._id);
      this._snapPtr = M._malloc(28 * 4);
      this.va = 0;
      this._demoAI = false;
      this._camLookAhead = true;
      this._safeSpawn = true;
      this._inGas = false;
      this._inBrake = false;
      this._inBack = false;
      this._inFwd = false;
      this.league = 0;
      this.broken = false;
      this.frontTouched = false;
      this.leanPose = 32768;
      this.flagPhase = 0;
      this._finishWheelie = false;

      this.snap = [];
      for (let i = 0; i < 6; i++) {
        this.snap.push({ x: 0, y: 0, rot: 0, vx: 0, vy: 0, w: 0 });
      }
      this.nodes = [
        { radius: RADII[1], states: [{ x: 0, y: 0 }] },
        { radius: RADII[0], states: [{ x: 0, y: 0 }] },
        { radius: RADII[0], states: [{ x: 0, y: 0 }] },
        { radius: RADII[1], states: [{ x: 0, y: 0 }] },
        { radius: RADII[1], states: [{ x: 0, y: 0 }] },
        { radius: RADII[2], states: [{ x: 0, y: 0 }] }
      ];
      this.copySnapshot();
    }

    _syncFlags() {
      if (M && this._id >= 0) {
        M._gd_bike_set_flags(this._id, this._demoAI ? 1 : 0, this._camLookAhead ? 1 : 0, this._safeSpawn ? 1 : 0);
      }
    }

    _syncRawInput() {
      if (M && this._id >= 0) {
        M._gd_bike_set_input_raw(this._id, this._inGas ? 1 : 0, this._inBrake ? 1 : 0, this._inBack ? 1 : 0, this._inFwd ? 1 : 0);
      }
    }

    get demoAI() { return this._demoAI; }
    set demoAI(v) { this._demoAI = !!v; this._syncFlags(); }

    get cameraLookAhead() { return this._camLookAhead; }
    set cameraLookAhead(v) { this._camLookAhead = !!v; this._syncFlags(); }

    get safeSpawn() { return this._safeSpawn; }
    set safeSpawn(v) { this._safeSpawn = !!v; this._syncFlags(); }

    get inGas() { return this._inGas; }
    set inGas(v) { this._inGas = !!v; this._syncRawInput(); }

    get inBrake() { return this._inBrake; }
    set inBrake(v) { this._inBrake = !!v; this._syncRawInput(); }

    get inBack() { return this._inBack; }
    set inBack(v) { this._inBack = !!v; this._syncRawInput(); }

    get inFwd() { return this._inFwd; }
    set inFwd(v) { this._inFwd = !!v; this._syncRawInput(); }

    setLeague(lg) {
      this.league = lg | 0;
      M._gd_bike_set_league(this._id, this.league);
      this.copySnapshot();
    }

    setInput(throttle, lean) {
      if (this._demoAI) return;
      this._inGas = throttle > 0;
      this._inBrake = throttle < 0;
      this._inFwd = lean > 0;
      this._inBack = lean < 0;
      M._gd_bike_set_input(this._id, throttle | 0, lean | 0);
    }

    clearInput() {
      this._inGas = false;
      this._inBrake = false;
      this._inBack = false;
      this._inFwd = false;
      M._gd_bike_clear_input(this._id);
    }

    setViewportSize(minDim) {
      M._gd_bike_set_viewport(this._id, minDim | 0);
    }

    shiftPerspectiveY(enable) {
      M._gd_bike_shift_persp_y(this._id, enable ? 1 : 0);
    }

    resetBike() {
      M._gd_bike_reset(this._id);
      this.copySnapshot();
    }

    stepPhysics() {
      const res = M._gd_bike_step(this._id) | 0;
      if (res === 1 || res === 2 || res === 3 || res === 5) {
        this.copySnapshot();
      }
      return res;
    }

    commitSnapshot() {
      M._gd_bike_commit(this._id);
      this.copySnapshot();
    }

    copySnapshot() {
      M._gd_bike_copy_snapshot(this._id, this._snapPtr);
      const h32 = M.HEAP32;
      const b = this._snapPtr >> 2;
      for (let i = 0; i < 6; i++) {
        const s = this.snap[i];
        s.x = h32[b + i * 3];
        s.y = h32[b + i * 3 + 1];
        s.rot = h32[b + i * 3 + 2];
      }
      this.snap[0].vx = h32[b + 18];
      this.snap[0].vy = h32[b + 19];
      this.snap[2].w = h32[b + 20];
      this.broken = h32[b + 21] !== 0;
      this.frontTouched = h32[b + 22] !== 0;
      this.leanPose = h32[b + 23];
      this.flagPhase = h32[b + 24];
      this.league = h32[b + 25];
      this.nodes[0].states[0].x = h32[b + 26];
      this.nodes[0].states[0].y = h32[b + 27];
    }

    getCamX() { return M._gd_bike_get_cam_x(this._id) | 0; }
    getCamY() { return M._gd_bike_get_cam_y(this._id) | 0; }
    getProgress() { return M._gd_bike_get_progress(this._id) | 0; }

    destroy() {
      if (M) {
        if (this._id >= 0) { M._gd_bike_destroy(this._id); this._id = -1; }
        if (this._snapPtr) { M._free(this._snapPtr); this._snapPtr = 0; }
      }
    }
  }

  window.GDEngine = {
    init,
    isReady,
    isAuthorized,
    decryptChunk
  };

  window.GDMath = {
    INT_MAX: 2147483647,
    INT_MIN: -2147483648,
    HALF_PI: 102944,
    PI: 205887,
    TWO_PI: 411775,
    ONE: 65536,
    mul: (a, b) => M._gd_math_mul(a | 0, b | 0),
    div: (a, b) => M._gd_math_div(a | 0, b | 0),
    dist: (dx, dy) => M._gd_math_dist(dx | 0, dy | 0),
    sin: (a) => M._gd_math_sin(a | 0),
    cos: (a) => M._gd_math_cos(a | 0),
    atan: (v) => M._gd_math_atan(v | 0),
    atan2: (x, y) => M._gd_math_atan2(x | 0, y | 0)
  };

  window.GDPhysics = {
    RADII,
    LEAGUE_NAMES,
    POSE_K,
    POSE_UC,
    POSE_S,
    POSE_WC,
    POSE_D,
    POSE_M,
    POSE_J,
    TrackWorld,
    BikeEngine
  };
})();
