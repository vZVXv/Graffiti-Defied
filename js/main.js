(function () {
  const _t = (s) => (window.GDI18n ? window.GDI18n.tr(s) : s);
  const DB_NAME = 'GraffitiDefiedDB';
  const STORE = 'library';
  const LIB_V1_KEY = 'tracks_v1';
  const META_V2_KEY = 'meta_v2';
  const CHUNK_PREFIX = 'geom_c_';
  const CHUNK_TARGET_BYTES = 2 * 1024 * 1024;
  const MAX_CACHED_CHUNKS = 8;
  const DEL_KEY = 'deleted_hashes_v1';
  const BOT_STATUS_KEY = 'bot_status_v1';
  const BOT_REC_IDB_KEY = 'bot_records_v2';
  const GHOST_P_PREFIX = 'ghost_p_';
  const GHOST_G_PREFIX = 'ghost_g_';
  const GHOST_B_PREFIX = 'ghost_b_';
  const REC_KEY = 'gd_records_v1';
  const BOT_REC_KEY = 'gd_bot_records_v1';
  const PROG_KEY = 'gd_progress_v1';
  const FAV_KEY = 'gd_favorites_v1';
  const OPT_KEY = 'gd_options_v1';
  const MODS_KEY = 'gd_custom_mods_v1';
  const MODS_DIR_KEY = 'mods_dir_handle_v1';
  const DEFAULT_PACK_KEY = 'default_pack_v1';
  const DEFAULT_LEVELS_URLS = ['levels/Levels.mrg', 'levels/levels.mrg'];
  const DEFAULT_MANIFEST_URL = 'levels/manifest.json';
  const UNLOCK_REQ = 100;

  const VIEW_PRESETS = [
    { id: 'std',     label: 'Стандарт (Весь экран)',   h: 270 },
    { id: 'large',   label: 'Крупный (Весь экран)',    h: 216 },
    { id: 'wide',    label: 'Обзорный (Весь экран)',   h: 338 },
    { id: 'compact', label: 'Компактный (Весь экран)', h: 240 }
  ];
  const RENDER_MODES = [
    { id: 'auto_hd', label: 'Ультра HD (Авто 1080p/4K)' },
    { id: 'hd2x',    label: 'Чёткий вектор (2×)' },
    { id: 'pixel',   label: 'Пиксель (1× классика)' },
    { id: 'hd_1440', label: 'Высокая (1440p Оптимально)' }
  ];
  const FONT_SIZES = [
    { scale: 0.8,  label: '80% (Мелкий)' },
    { scale: 0.9,  label: '90% (Компактный)' },
    { scale: 1.0,  label: '100% (Стандарт)' },
    { scale: 1.15, label: '115% (Крупный)' },
    { scale: 1.3,  label: '130% (Очень крупный)' },
    { scale: 1.5,  label: '150% (Максимальный)' }
  ];
  const DIFF_LABELS = ['Легко', 'Сложно', 'Про', 'Вызов богов'];
  const AI_BOT_ID = 'pro';
  const AI_BOT_MAX_ATTEMPTS = 100;
  function getAiBotInfo() {
    const nm = _t('Тестовый AI');
    return { id: AI_BOT_ID, name: nm, short: nm, cls: 'bot-c-pro' };
  }
  function getAiBotColor(dark) {
    return dark ? '#60a5fa' : '#2563eb';
  }

  const stageWrap = document.getElementById('stage-wrap');
  const canvas = document.getElementById('game-canvas');
  const menuEl = document.getElementById('gd-menu');
  const rasterFallback = document.getElementById('gd-raster-fallback');
  const busyPillEl = document.getElementById('gd-busy-pill');
  const menuBodyEl = document.getElementById('gd-menu-body');
  const menuTitleEl = document.getElementById('gd-menu-title');
  const titleMetaEl = document.getElementById('gd-title-meta');
  const trackToolbarEl = document.getElementById('gd-track-toolbar');
  const tabAllBtn = document.getElementById('gd-tab-all');
  const tabFavBtn = document.getElementById('gd-tab-fav');
  const trackSearchEl = document.getElementById('gd-track-search');
  const searchClearBtn = document.getElementById('gd-search-clear');
  const btnRandomEl = document.getElementById('gd-btn-random');
  const pageFirstBtn = document.getElementById('gd-page-first');
  const pagePrevBtn = document.getElementById('gd-page-prev');
  const pageInfoEl = document.getElementById('gd-page-info');
  const pageNextBtn = document.getElementById('gd-page-next');
  const pageLastBtn = document.getElementById('gd-page-last');
  const menuItemsEl = document.getElementById('gd-menu-items');
  const scrollUpEl = document.getElementById('gd-scroll-up');
  const scrollDownEl = document.getElementById('gd-scroll-down');
  const softLeftBtn = document.getElementById('gd-soft-left');
  const softHintEl = document.getElementById('gd-soft-hint');
  const softRightBtn = document.getElementById('gd-soft-right');
  const modFileInput = document.getElementById('mod-file-input');
  const modLevelFileInput = document.getElementById('mod-level-file-input');
  const guestReplayInput = document.getElementById('guest-replay-input');
  const leReturnBtn = document.getElementById('gd-le-return-btn');
  const exitScreenEl = document.getElementById('gd-exit-screen');
  const exitReturnBtn = document.getElementById('gd-exit-return');
  const langModalEl = document.getElementById('gd-lang-modal');
  const langRuBtn = document.getElementById('gd-lang-ru');
  const langEnBtn = document.getElementById('gd-lang-en');
  const bootLoaderEl = document.getElementById('gd-boot-loader');
  const bootTitleEl = document.getElementById('gd-boot-title');
  const bootBarEl = document.getElementById('gd-boot-bar');
  const bootMetaEl = document.getElementById('gd-boot-meta');
  const bootActionsEl = document.getElementById('gd-boot-actions');
  const bootRetryBtn = document.getElementById('gd-boot-retry');
  const bootFallbackBtn = document.getElementById('gd-boot-fallback');
  const trackDlBannerEl = document.getElementById('gd-track-dl-banner');
  const trackDlTextEl = document.getElementById('gd-track-dl-text');
  const trackDlBarEl = document.getElementById('gd-track-dl-bar');
  const profileModalEl = document.getElementById('gd-profile-modal');
  const profileTitleEl = document.getElementById('gd-profile-title');
  const profileSubEl = document.getElementById('gd-profile-sub');
  const profileInputEl = document.getElementById('gd-profile-input');
  const profileSaveBtn = document.getElementById('gd-profile-save');
  const profileSkipBtn = document.getElementById('gd-profile-skip');
  const dropBanner = document.getElementById('gd-drop-banner');

  let world = null;
  let bike = null;
  const renderer = new GDRenderer.Renderer(canvas);


  const opts = {
    playerName: '',
    persp: true,
    shadows: true,
    graffitiFx: true,
    cam: true,
    smoothCam: true,
    smoothCamDefaultVer: 1,
    viewIdx: 0,
    renderModeIdx: 0,
    fontSizeIdx: 2,
    darkTheme: false,
    safeSpawn: true,
    league: 0,
    diff: 0,
    trackIdx: 0,
    botSpeedMult: 1,
    playerGhost: true,
    guestGhost: true,
    botGhost: false,
    customPaletteVer: 4,
    sprayColorIdx: 5,
    riderFrameIdx: 0,
    riderFrameColorIdx: 0,
    riderModIdx: 0,
    riderModColorIdx: 0,
    riderWheelIdx: 0,
    riderWheelColorIdx: 0,
    riderTrailIdx: 0,
    riderTrailColorIdx: 2,
    riderBodyIdx: 0,
    riderSuitIdx: 7,
    riderHeadColorIdx: 0,
    riderHeadgearIdx: 0,
    riderHeadgearColorIdx: 0,
    riderAccessoryIdx: 0,
    riderAccessoryColorIdx: 1,
    riderFlagIdx: 0,
    riderFlagColorIdx: 5
  };

  let tracks = [];
  let poolsByDiff = [[], [], [], [], []];
  let diffCounts = [0, 0, 0, 0];
  let trackHashSet = new Set();
  let nextChunkId = 0;
  let dbReady = false;
  let busyOp = false;
  let activeTrack = null;
  let activeFullTrack = null;
  let trackLoadSeq = 0;
  let mode = 'menu';
  let hasActiveRun = false;
  let menuCamTarget = null;
  let lastFinishInfo = null;
  let deletedHashes = new Set();
  let pendingDelete = null;

  let dbPromise = null;
  const chunkCache = new Map();
  let recordsCache = {};
  let botRecordsCache = {};
  let botBestByHash = new Map();
  let botStatusMap = {};
  let botStatusSaveTimer = 0;
  let botRecordsSaveTimer = 0;
  let completedByDiff = [new Set(), new Set(), new Set(), new Set()];

  let playerInputRec = [];
  let activeGhosts = [];
  function setActiveGhosts(nextList) {
    for (let i = 0; i < activeGhosts.length; i++) {
      const g = activeGhosts[i];
      if (g && g.bike && g.bike.destroy) g.bike.destroy();
      if (g && g.world && g.world.destroy) g.world.destroy();
    }
    activeGhosts = Array.isArray(nextList) ? nextList : [];
  }

  let botActive = false;
  let playerReplayMode = false;
  let botTape = null;
  let botTapePos = 0;
  let botLastResult = null;
  let botCurKeys = { gas: false, brake: false, back: false, fwd: false };
  let maxUnlockedLeague = 0;
  let progressHadSavedData = false;
  let trackFavTab = false;
  let favoriteHashes = new Set();
  let favVersion = 0;
  let searchCache = { key: null, diff: -1, fav: false, favVer: -1, indices: null };
  let searchDebounceTimer = 0;
  let metaSaveTimer = 0;

  const PHYS_STEP_MS = 15;
  let accumMs = 0;
  let lastFrameTs = 0;
  let runTimeMs = 0;
  let timerRunning = false;
  let brokenDeadline = 0;
  let brokenRemainingMs = 0;
  let waitDeadline = 0;
  let noticeText = '';
  let noticeUntil = 0;

  let helmetFrame = 0;
  let helmetTimer = 0;
  let activeHelmetCv = null;
  let customMidStageEl = null;
  let customPreviewBikeCv = null;
  let customPreviewSprayCv = null;

  const SPRAY_DRAW_MS = 3200;
  const SPRAY_PULL_MS = 450;
  const SPRAY_FADE_MS = 520;
  const SPRAY_MAX_RIDE_MS = 5500;
  const DEMO_REPLAY_MAX_RIDE_MS = 24000;
  const menuSpray = {
    phase: 'drawing',
    elapsedMs: 0,
    totalSec: 0
  };
  let demoMode = false;
  let demoTape = null;
  let demoTapePos = 0;
  let demoReplayMeta = null;
  let demoFinishCooldownMs = 0;
  let gameExited = false;
  const packDlState = {
    active: false,
    stage: 'idle',
    manifest: null,
    completedIds: new Set(),
    pendingDiffs: [false, false, false, false],
    expectedCounts: [0, 0, 0, 0],
    currentLabel: '',
    currentPct: 0,
    failedChunks: [],
    runToken: 0,
    retryResolve: null
  };

  let langModalIdx = 0;
  let langModalResolve = null;

  function isLangModalOpen() {
    return !!(langModalEl && !langModalEl.hidden);
  }

  function updateLangModalSelection(idx) {
    langModalIdx = idx ? 1 : 0;
    if (langRuBtn) langRuBtn.classList.toggle('active', langModalIdx === 0);
    if (langEnBtn) langEnBtn.classList.toggle('active', langModalIdx === 1);
  }

  function finishLangModal(code) {
    if (!langModalResolve) return;
    const res = langModalResolve;
    langModalResolve = null;
    if (langModalEl) langModalEl.hidden = true;
    res(code === 'en' ? 'en' : 'ru');
  }

  function promptLanguageChoice() {
    if (!langModalEl) return Promise.resolve('ru');
    menuEl.hidden = true;
    if (bootLoaderEl) bootLoaderEl.hidden = true;
    updateLangModalSelection(0);
    langModalEl.hidden = false;
    return new Promise((resolve) => {
      langModalResolve = resolve;
    });
  }

  function setAppLanguage(code) {
    const next = window.GDI18n ? window.GDI18n.setLang(code) : 'ru';
    if (window.GDRenderer && GDRenderer.applyLanguage) GDRenderer.applyLanguage();
    if (window.GDLevels && GDLevels.applyLanguage) GDLevels.applyLanguage();
    if (editorsApi && editorsApi.refreshLanguage) editorsApi.refreshLanguage();
    lastSubmenuBgTs = 0;
    if (mode === 'menu' && !isBootLoaderOpen() && !isLangModalOpen()) {
      menuItemsEl.dataset.keepSel = '1';
      renderMenu();
      delete menuItemsEl.dataset.keepSel;
    }
    return next;
  }

  if (langRuBtn) {
    langRuBtn.addEventListener('mouseenter', () => updateLangModalSelection(0));
    langRuBtn.addEventListener('click', () => finishLangModal('ru'));
  }
  if (langEnBtn) {
    langEnBtn.addEventListener('mouseenter', () => updateLangModalSelection(1));
    langEnBtn.addEventListener('click', () => finishLangModal('en'));
  }

  function isBootLoaderOpen() {
    return !!(bootLoaderEl && !bootLoaderEl.hidden);
  }
  function showBootLoader(title, meta, pct, showActions) {
    if (!bootLoaderEl) return;
    if (bootTitleEl && title !== undefined) bootTitleEl.textContent = _t(title);
    if (bootMetaEl && meta !== undefined) bootMetaEl.textContent = _t(meta);
    if (bootBarEl && typeof pct === 'number') {
      bootBarEl.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    }
    if (bootActionsEl) bootActionsEl.hidden = !showActions;
    bootLoaderEl.hidden = false;
    menuEl.hidden = true;
  }
  function hideBootLoader() {
    if (bootLoaderEl) bootLoaderEl.hidden = true;
    if (bootActionsEl) bootActionsEl.hidden = true;
  }
  function recomputePackDlPending() {
    const m = packDlState.manifest;
    if (!m) {
      packDlState.pendingDiffs = [false, false, false, false];
      packDlState.expectedCounts = [0, 0, 0, 0];
      return;
    }
    const tc = Array.isArray(m.totalCounts) ? m.totalCounts : [0, 0, 0, 0];
    packDlState.expectedCounts = [tc[0] | 0, tc[1] | 0, tc[2] | 0, tc[3] | 0];
    const pend = [false, false, false, false];
    const allChunks = [];
    if (m.init) allChunks.push(m.init);
    if (Array.isArray(m.easyChunks)) allChunks.push(...m.easyChunks);
    if (Array.isArray(m.restChunks)) allChunks.push(...m.restChunks);
    for (let i = 0; i < allChunks.length; i++) {
      const c = allChunks[i];
      if (!c || packDlState.completedIds.has(c.id)) continue;
      if (Array.isArray(c.counts)) {
        for (let d = 0; d < 4; d++) {
          if ((c.counts[d] | 0) > 0) pend[d] = true;
        }
      } else if (typeof c.diff === 'number' && c.diff >= 0 && c.diff <= 3) {
        pend[c.diff] = true;
      } else {
        pend[1] = true; pend[2] = true; pend[3] = true;
      }
    }
    packDlState.pendingDiffs = pend;
  }
  function isDiffDownloading(diffIdx) {
    const d = diffIdx | 0;
    return d >= 0 && d <= 3 && !!packDlState.pendingDiffs[d];
  }
  function getExpectedDiffCount(diffIdx) {
    const d = diffIdx | 0;
    if (d < 0 || d > 3) return 0;
    return Math.max(diffCounts[d] || 0, packDlState.expectedCounts[d] || 0);
  }
  function isAnyPackDownloading() {
    return packDlState.active || packDlState.pendingDiffs.some(Boolean);
  }
  function resetMainMenuSpray() {
    menuSpray.phase = 'drawing';
    menuSpray.elapsedMs = 0;
    demoTapePos = 0;
    demoFinishCooldownMs = 0;
    if (activeTrack && demoMode) {
      bike.resetBike();
      bike.clearInput();
      bike.commitSnapshot();
      lockMenuCameraToBike(false);
      renderer.resetSmoothCam();
    }
  }

  let screenStack = [];
  let pendingEraseAction = null;
  let customMods = [];
  let selectedModId = '';
  let selectedModLevelHash = '';
  let lastModsSummary = '';
  let editorTestDriveActive = false;
  let editorsApi = null;
  let modsDirHandle = null;
  let profilePromptDismissed = false;
  let playerGhostCountCache = -1;
  let guestGhostCountCache = -1;
  let currentScreen = 'main';
  let currentItems = [];
  let renderedRows = [];
  let selectedIdx = 0;
  let recordsLeague = 1;

  let gridCols = 3;
  let gridRows = 15;
  let tracksPerPage = 45;
  let trackPage = 0;
  let trackTotalPages = 1;
  let trackSearchQuery = '';
  let lastWheelPageTs = 0;

  function computeGridDimensions() {
    const vw = window.innerWidth || 1920;
    const vh = window.innerHeight || 1080;
    const u = Math.max(0.55, Math.min(vw / 1920, vh / 1080));

    const availW = vw * 0.95;
    let cols = 3;
    if (vw <= 580) cols = 1;
    else if (vw <= 920) cols = 2;
    else if (availW >= 2160 * u) cols = 4;
    else cols = 3;

    const fs = (FONT_SIZES[opts.fontSizeIdx] || FONT_SIZES[2]).scale;
    const chromeH = (322 + Math.max(0, fs - 1) * 56) * u;
    const availH = Math.max(220, vh - chromeH);
    const targetRowPitch = 49.8 * u * Math.max(0.84, fs);
    const rows = Math.max(6, Math.floor((availH + 5 * u) / targetRowPitch));

    gridCols = cols;
    gridRows = rows;
    tracksPerPage = cols * rows;
    document.documentElement.style.setProperty('--grid-cols', String(gridCols));
    document.documentElement.style.setProperty('--grid-rows', String(gridRows));
  }

  function setBusy(text) {
    if (!busyPillEl) return;
    if (text) {
      busyPillEl.textContent = _t(text);
      busyPillEl.hidden = false;
    } else {
      busyPillEl.hidden = true;
    }
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((res, rej) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => { dbPromise = null; rej(req.error); };
    });
    return dbPromise;
  }

  async function idbGet(key) {
    try {
      const db = await openDB();
      return await new Promise((r) => {
        const q = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
        q.onsuccess = () => r(q.result !== undefined ? q.result : null);
        q.onerror = () => r(null);
      });
    } catch (_) { return null; }
  }

  async function idbPut(key, val) {
    try {
      const db = await openDB();
      await new Promise((res) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(val, key);
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    } catch (_) {}
  }

  async function idbPutBatch(pairs) {
    if (!pairs || pairs.length === 0) return;
    try {
      const db = await openDB();
      await new Promise((res) => {
        const tx = db.transaction(STORE, 'readwrite');
        const st = tx.objectStore(STORE);
        for (let i = 0; i < pairs.length; i++) {
          st.put(pairs[i][1], pairs[i][0]);
        }
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    } catch (_) {}
  }

  async function idbDelete(key) {
    try {
      const db = await openDB();
      await new Promise((res) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    } catch (_) {}
  }

  async function idbDeleteChunks() {
    try {
      const db = await openDB();
      const keys = await new Promise((r) => {
        const q = db.transaction(STORE, 'readonly').objectStore(STORE).getAllKeys();
        q.onsuccess = () => r(q.result || []);
        q.onerror = () => r([]);
      });
      const chunkKeys = keys.filter((k) => typeof k === 'string' && k.startsWith(CHUNK_PREFIX));
      if (chunkKeys.length > 0) {
        await new Promise((res) => {
          const tx = db.transaction(STORE, 'readwrite');
          const st = tx.objectStore(STORE);
          for (const k of chunkKeys) st.delete(k);
          tx.oncomplete = () => res();
          tx.onerror = () => res();
        });
      }
    } catch (_) {}
    chunkCache.clear();
  }

  function cacheChunk(chunkId, bytes) {
    if (chunkCache.has(chunkId)) chunkCache.delete(chunkId);
    chunkCache.set(chunkId, bytes);
    while (chunkCache.size > MAX_CACHED_CHUNKS) {
      const oldest = chunkCache.keys().next().value;
      chunkCache.delete(oldest);
    }
  }

  async function getChunkBytes(chunkId) {
    if (chunkCache.has(chunkId)) {
      const hit = chunkCache.get(chunkId);
      cacheChunk(chunkId, hit);
      return hit;
    }
    const raw = await idbGet(CHUNK_PREFIX + chunkId);
    if (!raw) return null;
    const bytes = raw instanceof Uint8Array ? raw : new Uint8Array(raw);
    cacheChunk(chunkId, bytes);
    return bytes;
  }

  function createChunkWriter() {
    let parts = [];
    let curLen = 0;
    let curChunkId = nextChunkId;

    async function flush() {
      if (curLen === 0) return;
      const merged = new Uint8Array(curLen);
      let off = 0;
      for (let i = 0; i < parts.length; i++) {
        merged.set(parts[i], off);
        off += parts[i].length;
      }
      const cid = curChunkId;
      curChunkId = ++nextChunkId;
      parts = [];
      curLen = 0;
      cacheChunk(cid, merged);
      await idbPut(CHUNK_PREFIX + cid, merged);
    }

    async function appendBody(bodyBytes) {
      if (curLen > 0 && curLen + bodyBytes.length > CHUNK_TARGET_BYTES) {
        await flush();
      }
      const chunkId = curChunkId;
      const byteOff = curLen;
      parts.push(bodyBytes);
      curLen += bodyBytes.length;
      return { chunkId, byteOff, byteLen: bodyBytes.length };
    }

    return { appendBody, flush };
  }

  function packMetaV2() {
    const srcMap = new Map();
    const sources = [];
    const rows = new Array(tracks.length);
    for (let i = 0; i < tracks.length; i++) {
      const t = tracks[i];
      const src = t.source || 'levels.mrg';
      let sIdx = srcMap.get(src);
      if (sIdx === undefined) {
        sIdx = sources.length;
        srcMap.set(src, sIdx);
        sources.push(src);
      }
      rows[i] = [t.hash, t.name, t.difficulty, sIdx, t.pointCount, t.chunkId, t.byteOff, t.byteLen];
    }
    return JSON.stringify({ v: 2, nextChunkId, sources, rows });
  }

  function unpackMetaV2(jsonStr) {
    const data = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
    if (!data || data.v !== 2 || !Array.isArray(data.rows)) return null;
    const sources = Array.isArray(data.sources) ? data.sources : ['levels.mrg'];
    const rows = data.rows;
    const list = new Array(rows.length);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      list[i] = {
        hash: r[0],
        name: r[1],
        difficulty: r[2] | 0,
        source: sources[r[3]] || 'levels.mrg',
        pointCount: r[4] | 0,
        chunkId: r[5] | 0,
        byteOff: r[6] | 0,
        byteLen: r[7] | 0
      };
    }
    nextChunkId = Math.max(data.nextChunkId | 0, 1);
    return list;
  }

  async function saveMetaV2Now() {
    if (metaSaveTimer) { clearTimeout(metaSaveTimer); metaSaveTimer = 0; }
    await idbPut(META_V2_KEY, packMetaV2());
  }

  function scheduleSaveMetaV2() {
    if (metaSaveTimer) clearTimeout(metaSaveTimer);
    metaSaveTimer = setTimeout(() => {
      metaSaveTimer = 0;
      idbPut(META_V2_KEY, packMetaV2());
    }, 80);
  }

  async function saveDeletedHashes() {
    await idbPut(DEL_KEY, Array.from(deletedHashes));
  }
  async function loadDeletedHashes() {
    const arr = await idbGet(DEL_KEY);
    if (Array.isArray(arr)) deletedHashes = new Set(arr);
  }

  function initFavoritesCache() {
    favoriteHashes = new Set();
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      if (Array.isArray(arr)) {
        for (let i = 0; i < arr.length; i++) {
          if (typeof arr[i] === 'string' && arr[i].length > 0) favoriteHashes.add(arr[i]);
        }
      }
    } catch (_) {}
    favVersion++;
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favoriteHashes)));
    } catch (_) {}
  }

  function isFavoriteTrack(hash) {
    return !!hash && favoriteHashes.has(hash);
  }

  function toggleFavoriteTrack(track) {
    if (!track || !track.hash) return false;
    let added = false;
    if (favoriteHashes.has(track.hash)) {
      favoriteHashes.delete(track.hash);
    } else {
      favoriteHashes.add(track.hash);
      added = true;
    }
    favVersion++;
    searchCache = { key: null, diff: -1, fav: false, favVer: -1, indices: null };
    saveFavorites();
    return added;
  }

  function countFavoritesInPool(pool) {
    if (!pool || favoriteHashes.size === 0) return 0;
    let cnt = 0;
    for (let i = 0; i < pool.length; i++) {
      if (favoriteHashes.has(pool[i].hash)) cnt++;
    }
    return cnt;
  }

  function rebuildIndexes() {
    const d0 = [];
    const d1 = [];
    const d2 = [];
    const d3 = [];
    const hSet = new Set();
    for (let i = 0; i < tracks.length; i++) {
      const t = tracks[i];
      hSet.add(t.hash);
      if (t.difficulty === 0) d0.push(t);
      else if (t.difficulty === 1) d1.push(t);
      else if (t.difficulty === 2) d2.push(t);
      else d3.push(t);
    }
    poolsByDiff = [d0, d1, d2, d3, tracks];
    diffCounts = [d0.length, d1.length, d2.length, d3.length];
    trackHashSet = hSet;
    searchCache = { key: null, diff: -1, fav: false, favVer: -1, indices: null };
  }

  async function initStarterLibraryV2() {
    await idbDeleteChunks();
    nextChunkId = 0;
    const starters = GDLevels.getStarterTracks();
    const writer = createChunkWriter();
    const metas = [];
    for (let i = 0; i < starters.length; i++) {
      const st = starters[i];
      const bodyBytes = GDLevels.encodeTrackBody(st);
      const loc = await writer.appendBody(bodyBytes);
      metas.push({
        hash: st.hash,
        name: st.name,
        difficulty: st.difficulty,
        source: st.source,
        pointCount: st.points.length,
        chunkId: loc.chunkId,
        byteOff: loc.byteOff,
        byteLen: loc.byteLen
      });
    }
    await writer.flush();
    tracks = metas;
    rebuildIndexes();
    await saveMetaV2Now();
  }

  async function fetchDefaultLevelsMrgBuffer() {
    for (let i = 0; i < DEFAULT_LEVELS_URLS.length; i++) {
      const url = DEFAULT_LEVELS_URLS[i];
      try {
        const resp = await fetch(url, { cache: 'no-store' });
        if (!resp.ok) continue;
        const buf = await resp.arrayBuffer();
        if (buf && buf.byteLength >= 32) {
          return { buf, url };
        }
      } catch (_) {}
    }
    return null;
  }

  async function loadDefaultLevelsMrgAsync(replaceExisting) {
    setBusy('Поиск levels/Levels.mrg...');
    const fetched = await fetchDefaultLevelsMrgBuffer();
    if (!fetched) {
      return { ok: false, reason: location.protocol === 'file:' ? 'file_cors' : 'not_found' };
    }
    const { buf, url } = fetched;
    const trailer = GDLevels.extractMrgAiTrailer(buf);
    const tPay = trailer.payload || null;
    const forceDiff = (tPay && tPay.forceDifficulty === 3) ? 3 : -1;
    const godsSet = (tPay && Array.isArray(tPay.godsHashes) && tPay.godsHashes.length > 0)
      ? new Set(tPay.godsHashes)
      : null;
    const cleanBuf = trailer.baseLength < buf.byteLength
      ? buf.slice(0, trailer.baseLength)
      : buf;

    if (replaceExisting) {
      await idbDeleteChunks();
      nextChunkId = 0;
      tracks = [];
      trackHashSet = new Set();
    }

    const writer = createChunkWriter();
    let added = 0;
    await GDLevels.parseMrgStream(cleanBuf, url, async (item) => {
      if (forceDiff === 3 || (godsSet && godsSet.has(item.hash))) {
        item.difficulty = 3;
      }
      if (!replaceExisting && deletedHashes.has(item.hash)) return;
      if (trackHashSet.has(item.hash)) return;
      trackHashSet.add(item.hash);
      const bodyBytes = GDLevels.encodeTrackBody(item.body);
      const loc = await writer.appendBody(bodyBytes);
      tracks.push({
        hash: item.hash,
        name: item.name,
        difficulty: item.difficulty,
        source: url,
        pointCount: item.pointCount,
        chunkId: loc.chunkId,
        byteOff: loc.byteOff,
        byteLen: loc.byteLen
      });
      added++;
    }, (cur, tot) => {
      setBusy(`Загрузка ${url}: ${cur} / ${tot}...`);
    });

    if (tracks.length === 0) {
      return { ok: false, reason: 'empty' };
    }

    setBusy('Сохранение базы трасс...');
    await writer.flush();
    rebuildIndexes();
    await saveMetaV2Now();

    let aiRes = { passes: 0, fails: 0, ghosts: 0 };
    if (tPay && tPay.entries && typeof tPay.entries === 'object') {
      if (replaceExisting) {
        botRecordsCache = {};
        botBestByHash.clear();
        botStatusMap = {};
        await idbDeleteByPrefix(GHOST_B_PREFIX);
      }
      aiRes = await mergeImportedAiEntries(tPay.entries, {
        freshImport: replaceExisting,
        onProgress: (cur, tot, gCnt) => {
          setBusy(`Загрузка повторов ИИ: ${cur} / ${tot} (${gCnt})...`);
        }
      });
    }

    await idbPut(DEFAULT_PACK_KEY, {
      loaded: true,
      url,
      size: buf.byteLength,
      count: tracks.length
    });
    return {
      ok: true,
      url,
      count: tracks.length,
      added,
      aiPasses: aiRes.passes,
      aiFails: aiRes.fails,
      aiGhosts: aiRes.ghosts
    };
  }

  async function fetchLevelsManifest() {
    try {
      const resp = await fetch(DEFAULT_MANIFEST_URL, { cache: 'no-store' });
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data || data.format !== 'graffiti-defied-chunk-manifest' || !data.init) return null;
      return data;
    } catch (_) {
      return null;
    }
  }

  async function fetchBytesWithProgress(url, expectedBytes, onProgress) {
    const resp = await fetch(url, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const hdrLen = parseInt(resp.headers.get('content-length') || '0', 10) || 0;
    const total = hdrLen > 0 ? hdrLen : (expectedBytes || 0);
    if (!resp.body || typeof resp.body.getReader !== 'function') {
      const ab = await resp.arrayBuffer();
      const u8 = new Uint8Array(ab);
      if (onProgress) onProgress(u8.byteLength, total || u8.byteLength);
      return u8;
    }
    const reader = resp.body.getReader();
    const parts = [];
    let loaded = 0;
    let lastTs = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        parts.push(value);
        loaded += value.byteLength;
        const now = performance.now();
        if (onProgress && (now - lastTs >= 70)) {
          lastTs = now;
          onProgress(loaded, total);
        }
      }
    }
    const out = new Uint8Array(loaded);
    let off = 0;
    for (let i = 0; i < parts.length; i++) {
      out.set(parts[i], off);
      off += parts[i].length;
    }
    if (onProgress) onProgress(loaded, total || loaded);
    return out;
  }

  async function ingestPackedMrgChunk(chunkMeta, replaceExisting, onDownloadProg, onParseProg) {
    const chunkUrl = `levels/${chunkMeta.file}`;
    const rawNet = await fetchBytesWithProgress(chunkUrl, chunkMeta.size || 0, onDownloadProg);
    const decNet = (window.GDEngine && GDEngine.decryptChunk) ? GDEngine.decryptChunk(rawNet, chunkMeta.id || '') : rawNet;
    const bytes = await GDLevels.maybeGunzipBytes(decNet);
    const buf = bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? bytes.buffer
      : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

    const trailer = GDLevels.extractMrgAiTrailer(buf);
    const tPay = trailer.payload || null;
    const forceDiff = (tPay && tPay.forceDifficulty === 3) ? 3 : -1;
    const godsSet = (tPay && Array.isArray(tPay.godsHashes) && tPay.godsHashes.length > 0)
      ? new Set(tPay.godsHashes)
      : null;
    const cleanBuf = trailer.baseLength < buf.byteLength
      ? buf.slice(0, trailer.baseLength)
      : buf;

    if (replaceExisting) {
      await idbDeleteChunks();
      nextChunkId = 0;
      tracks = [];
      trackHashSet = new Set();
      botRecordsCache = {};
      botBestByHash.clear();
      botStatusMap = {};
      await idbDeleteByPrefix(GHOST_B_PREFIX);
    }

    const writer = createChunkWriter();
    let added = 0;
    await GDLevels.parseMrgStream(cleanBuf, chunkUrl, async (item) => {
      if (forceDiff === 3 || (godsSet && godsSet.has(item.hash))) {
        item.difficulty = 3;
      }
      if (!replaceExisting && deletedHashes.has(item.hash)) return;
      if (trackHashSet.has(item.hash)) return;
      trackHashSet.add(item.hash);
      const bodyBytes = GDLevels.encodeTrackBody(item.body);
      const loc = await writer.appendBody(bodyBytes);
      tracks.push({
        hash: item.hash,
        name: item.name,
        difficulty: item.difficulty,
        source: chunkUrl,
        pointCount: item.pointCount,
        chunkId: loc.chunkId,
        byteOff: loc.byteOff,
        byteLen: loc.byteLen
      });
      added++;
    }, (cur, tot) => {
      if (onParseProg) onParseProg('tracks', cur, tot);
    });

    await writer.flush();
    rebuildIndexes();
    await saveMetaV2Now();

    let aiRes = { passes: 0, fails: 0, ghosts: 0 };
    if (tPay && tPay.entries && typeof tPay.entries === 'object') {
      aiRes = await mergeImportedAiEntries(tPay.entries, {
        freshImport: replaceExisting,
        onProgress: (cur, tot) => {
          if (onParseProg) onParseProg('ai', cur, tot);
        }
      });
    }
    return { added, aiRes };
  }

  async function savePackDlProgress(manifest) {
    if (!manifest) return;
    const allIds = [manifest.init.id]
      .concat((manifest.easyChunks || []).map((c) => c.id))
      .concat((manifest.restChunks || []).map((c) => c.id));
    const complete = allIds.every((cid) => packDlState.completedIds.has(cid));
    await idbPut(DEFAULT_PACK_KEY, {
      loaded: true,
      chunked: true,
      packId: manifest.packId,
      totalCounts: manifest.totalCounts,
      completedIds: Array.from(packDlState.completedIds),
      complete
    });
  }

  function refreshMenuForBackgroundDl() {
    if (mode !== 'menu' || isBootLoaderOpen()) return;
    if (currentScreen === 'pick_track' || currentScreen === 'pick_diff' || currentScreen === 'play' || currentScreen === 'options' || currentScreen === 'about') {
      menuItemsEl.dataset.keepSel = '1';
      renderMenu();
      delete menuItemsEl.dataset.keepSel;
    }
  }

  function updateTrackDlBannerDOM() {
    if (!trackDlBannerEl) return;
    const show = (mode === 'menu' && currentScreen === 'pick_track' && isDiffDownloading(opts.diff));
    trackDlBannerEl.hidden = !show;
    if (!show) return;
    const curCnt = diffCounts[opts.diff] || 0;
    const expCnt = getExpectedDiffCount(opts.diff);
    const diffPct = expCnt > 0 ? Math.min(99, Math.round((curCnt / expCnt) * 100)) : Math.round(packDlState.currentPct);
    const barPct = (packDlState.stage === 'rest' && opts.diff > 0) ? Math.max(2, packDlState.currentPct) : Math.max(2, diffPct);
    if (trackDlTextEl) {
      if (opts.diff === 0) {
        trackDlTextEl.textContent = _t(`Фоновая докачка «${DIFF_LABELS[0]}»: ${curCnt} / ${expCnt} (${packDlState.currentLabel || `${diffPct}%`})`);
      } else if (packDlState.stage === 'rest') {
        trackDlTextEl.textContent = _t(`Скачиваются остальные уровни («${DIFF_LABELS[opts.diff]}»): ${packDlState.currentLabel || `${Math.round(packDlState.currentPct)}%`}`);
      } else {
        trackDlTextEl.textContent = _t(`«${DIFF_LABELS[opts.diff]}» в очереди на скачивание после «Легко» (${diffCounts[0]}/${getExpectedDiffCount(0)})...`);
      }
    }
    if (trackDlBarEl) {
      trackDlBarEl.style.width = `${Math.max(2, Math.min(100, barPct))}%`;
    }
  }

  async function downloadChunkWithRetries(chunkMeta, replaceExisting, token, onDownloadProg, onParseProg) {
    let lastErr = null;
    const waits = [1500, 3000, 5000];
    for (let attempt = 0; attempt <= waits.length; attempt++) {
      if (packDlState.runToken !== token) return { aborted: true };
      try {
        while (busyOp && packDlState.runToken === token) {
          await new Promise((r) => setTimeout(r, 250));
        }
        if (packDlState.runToken !== token) return { aborted: true };
        const res = await ingestPackedMrgChunk(chunkMeta, replaceExisting, onDownloadProg, onParseProg);
        return { ok: true, res };
      } catch (err) {
        lastErr = err;
        if (attempt < waits.length) {
          await new Promise((r) => setTimeout(r, waits[attempt]));
        }
      }
    }
    return { ok: false, error: lastErr };
  }

  async function runStage0MandatoryInit(manifest, replaceExisting) {
    const token = ++packDlState.runToken;
    packDlState.manifest = manifest;
    packDlState.stage = 'init';
    packDlState.active = true;
    packDlState.failedChunks = [];
    if (replaceExisting) packDlState.completedIds.clear();
    recomputePackDlPending();

    const initMeta = manifest.init;
    const initSizeStr = initMeta.size ? fmtBytesRu(initMeta.size) : '';

    while (true) {
      showBootLoader(
        `Загрузка первых ${initMeta.count} уровней и повторов...`,
        initSizeStr ? `Скачивание ${initMeta.file} (${initSizeStr})...` : 'Подключение к серверу...',
        4,
        false
      );
      try {
        await ingestPackedMrgChunk(
          initMeta,
          replaceExisting,
          (loaded, total) => {
            const frac = total > 0 ? Math.min(1, loaded / total) : 0.3;
            showBootLoader(
              `Загрузка первых ${initMeta.count} уровней и повторов...`,
              total > 0
                ? `Скачано ${fmtBytesRu(loaded)} / ${fmtBytesRu(total)} (${Math.round(frac * 100)}%)`
                : `Скачано ${fmtBytesRu(loaded)}...`,
              Math.round(5 + frac * 65),
              false
            );
          },
          (phase, cur, tot) => {
            const frac = tot > 0 ? Math.min(1, cur / tot) : 1;
            const pct = phase === 'tracks' ? Math.round(70 + frac * 15) : Math.round(85 + frac * 15);
            const msg = phase === 'tracks'
              ? `Сохранение уровней: ${cur} / ${tot}...`
              : `Сохранение повторов ИИ: ${cur} / ${tot}...`;
            showBootLoader(`Подготовка первых ${initMeta.count} уровней...`, msg, pct, false);
          }
        );
        packDlState.completedIds.add(initMeta.id);
        recomputePackDlPending();
        await savePackDlProgress(manifest);
        showBootLoader('Готово!', `Загружено ${initMeta.count} стартовых уровней и повторов ИИ.`, 100, false);
        return { ok: true, token };
      } catch (err) {
        const msg = err && err.message ? err.message : 'Нет соединения';
        showBootLoader(
          'Не удалось скачать стартовые уровни',
          `Ошибка: ${msg}. Проверьте подключение к интернету и попробуйте снова.`,
          0,
          true
        );
        const choice = await new Promise((resolve) => {
          packDlState.retryResolve = resolve;
        });
        packDlState.retryResolve = null;
        if (choice === 'fallback') {
          packDlState.active = false;
          packDlState.stage = 'error';
          return { ok: false, fallback: true };
        }
      }
    }
  }

  async function runBackgroundStageDownloads(manifest, existingToken) {
    if (!manifest) return;
    const token = typeof existingToken === 'number' ? existingToken : ++packDlState.runToken;
    packDlState.manifest = manifest;
    packDlState.active = true;
    packDlState.failedChunks = [];
    recomputePackDlPending();

    const easyList = Array.isArray(manifest.easyChunks) ? manifest.easyChunks : [];
    const restList = Array.isArray(manifest.restChunks) ? manifest.restChunks : [];

    const pendingEasy = easyList.filter((c) => !packDlState.completedIds.has(c.id));
    if (pendingEasy.length > 0) {
      packDlState.stage = 'easy';
      for (let i = 0; i < pendingEasy.length; i++) {
        if (packDlState.runToken !== token) return;
        const c = pendingEasy[i];
        const doneEasyBefore = easyList.length - pendingEasy.length + i;
        const batchLbl = `пачка ${doneEasyBefore + 1}/${easyList.length}`;
        packDlState.currentLabel = batchLbl;
        packDlState.currentPct = Math.round((doneEasyBefore / Math.max(1, easyList.length)) * 100);
        if (!busyOp) setBusy(`Докачка «Легко» (${batchLbl}): ${diffCounts[0]}/${getExpectedDiffCount(0)}...`);
        updateTrackDlBannerDOM();

        const res = await downloadChunkWithRetries(
          c,
          false,
          token,
          (loaded, total) => {
            if (packDlState.runToken !== token) return;
            const p = total > 0 ? Math.round((loaded / total) * 100) : 0;
            packDlState.currentLabel = `${batchLbl} · ${p}%`;
            if (!busyOp) setBusy(`Докачка «Легко» (${batchLbl}): ${p}%...`);
            updateTrackDlBannerDOM();
          },
          (phase, cur, tot) => {
            if (packDlState.runToken !== token) return;
            const p = tot > 0 ? Math.round((cur / tot) * 100) : 100;
            const tag = phase === 'tracks' ? 'трассы' : 'повторы';
            packDlState.currentLabel = `${batchLbl} · ${tag} ${p}%`;
            if (!busyOp) setBusy(`Сохранение «Легко» (${batchLbl}): ${tag} ${p}%...`);
            updateTrackDlBannerDOM();
          }
        );

        if (res.aborted || packDlState.runToken !== token) return;
        if (res.ok) {
          packDlState.completedIds.add(c.id);
          recomputePackDlPending();
          await savePackDlProgress(manifest);
          recomputeUnlockedLeague();
          refreshMenuForBackgroundDl();
        } else {
          packDlState.failedChunks.push(c);
        }
      }
    }

    const pendingRest = restList.filter((c) => !packDlState.completedIds.has(c.id));
    if (pendingRest.length > 0 && packDlState.runToken === token) {
      packDlState.stage = 'rest';
      for (let i = 0; i < pendingRest.length; i++) {
        if (packDlState.runToken !== token) return;
        const c = pendingRest[i];
        const partTag = pendingRest.length > 1 ? ` (${i + 1}/${pendingRest.length})` : '';
        packDlState.currentLabel = '0%';
        packDlState.currentPct = 0;
        if (!busyOp) setBusy(`Докачка остальных уровней${partTag}...`);
        updateTrackDlBannerDOM();

        const res = await downloadChunkWithRetries(
          c,
          false,
          token,
          (loaded, total) => {
            if (packDlState.runToken !== token) return;
            const p = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
            packDlState.currentPct = p;
            packDlState.currentLabel = total > 0
              ? `${fmtBytesRu(loaded)} / ${fmtBytesRu(total)} (${p}%)`
              : `${fmtBytesRu(loaded)}`;
            if (!busyOp) setBusy(`Докачка остальных уровней${partTag}: ${packDlState.currentLabel}`);
            updateTrackDlBannerDOM();
          },
          (phase, cur, tot) => {
            if (packDlState.runToken !== token) return;
            const p = tot > 0 ? Math.min(100, Math.round((cur / tot) * 100)) : 100;
            const tag = phase === 'tracks' ? 'трассы' : 'повторы';
            packDlState.currentPct = p;
            packDlState.currentLabel = `сохранение (${tag} ${p}%)`;
            if (!busyOp) setBusy(`Сохранение остальных уровней: ${tag} ${cur}/${tot}`);
            updateTrackDlBannerDOM();
          }
        );

        if (res.aborted || packDlState.runToken !== token) return;
        if (res.ok) {
          packDlState.completedIds.add(c.id);
          recomputePackDlPending();
          await savePackDlProgress(manifest);
          recomputeUnlockedLeague();
          refreshMenuForBackgroundDl();
        } else {
          packDlState.failedChunks.push(c);
        }
      }
    }

    if (packDlState.runToken !== token) return;
    packDlState.active = false;
    packDlState.stage = packDlState.failedChunks.length > 0 ? 'error' : 'done';
    packDlState.currentLabel = '';
    packDlState.currentPct = 100;
    recomputePackDlPending();
    await savePackDlProgress(manifest);
    if (!busyOp) setBusy('');
    updateTrackDlBannerDOM();
    if (packDlState.failedChunks.length > 0) {
      showNotice(`Не удалось докачать часть пакетов (${packDlState.failedChunks.length} шт.). Нажмите «Повторить докачку уровней».`, 3600);
    }
    refreshMenuForBackgroundDl();
  }

  async function migrateV1ToV2(v1List) {
    busyOp = true;
    await idbDeleteChunks();
    nextChunkId = 0;
    const writer = createChunkWriter();
    const metas = [];
    const seen = new Set();

    const freshStarters = GDLevels.getStarterTracks();
    let hadOldStarter = false;
    for (let i = 0; i < v1List.length; i++) {
      if (v1List[i] && v1List[i].source === 'starter.mrg' && (v1List[i].startY | 0) <= (12 << 13)) {
        hadOldStarter = true;
        break;
      }
    }
    if (hadOldStarter) {
      for (const st of freshStarters) {
        if (deletedHashes.has(st.hash) || seen.has(st.hash)) continue;
        seen.add(st.hash);
        const bodyBytes = GDLevels.encodeTrackBody(st);
        const loc = await writer.appendBody(bodyBytes);
        metas.push({
          hash: st.hash, name: st.name, difficulty: st.difficulty,
          source: st.source, pointCount: st.points.length,
          chunkId: loc.chunkId, byteOff: loc.byteOff, byteLen: loc.byteLen
        });
      }
    }

    const total = v1List.length;
    let sliceStart = performance.now();
    for (let i = 0; i < total; i++) {
      const t = v1List[i];
      if (!t || !t.points || t.points.length < 2) continue;
      if (t.source === 'starter.mrg' && (t.startY | 0) <= (12 << 13)) continue;
      const hash = t.hash || GDLevels.computeTrackHash(t);
      if (seen.has(hash) || deletedHashes.has(hash)) continue;
      seen.add(hash);

      const bodyBytes = GDLevels.encodeTrackBody(t);
      const loc = await writer.appendBody(bodyBytes);
      metas.push({
        hash,
        name: String(t.name || 'Track'),
        difficulty: Math.max(0, Math.min(3, t.difficulty | 0)),
        source: t.source || 'levels.mrg',
        pointCount: t.points.length,
        chunkId: loc.chunkId,
        byteOff: loc.byteOff,
        byteLen: loc.byteLen
      });

      if ((i & 127) === 127 && performance.now() - sliceStart >= 14) {
        setBusy(`Оптимизация базы (1 раз): ${i + 1} / ${total}...`);
        await GDLevels.yieldMainThread();
        sliceStart = performance.now();
      }
    }

    await writer.flush();
    tracks = metas;
    rebuildIndexes();
    await saveMetaV2Now();
    await idbDelete(LIB_V1_KEY);
    busyOp = false;
    setBusy('');
  }

  async function resolveFullTrack(meta) {
    if (!meta) return null;
    if (meta.points && Array.isArray(meta.points)) return meta;
    if (activeFullTrack && activeFullTrack.hash === meta.hash) return activeFullTrack;
    const chunkBytes = await getChunkBytes(meta.chunkId);
    if (!chunkBytes) return null;
    return GDLevels.decodeTrackFromChunk(chunkBytes, meta.byteOff, meta.byteLen, meta);
  }

  function sanitizeProfileName(raw) {
    return String(raw || '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20);
  }
  function getActiveProfileName() {
    return sanitizeProfileName(opts.playerName);
  }
  function getEffectiveMaxUnlockedLeague() {
    return maxUnlockedLeague;
  }
  function getPlayerDisplayName() {
    return getActiveProfileName() || _t('Игрок');
  }
  function isProfileModalOpen() {
    return !!(profileModalEl && !profileModalEl.hidden);
  }
  function openProfileModal(isFirstPrompt) {
    if (!profileModalEl || !profileInputEl) return;
    if (profileTitleEl) {
      profileTitleEl.textContent = _t(isFirstPrompt ? 'Добро пожаловать! Имя профиля' : 'Имя профиля');
    }
    if (profileSubEl) {
      profileSubEl.textContent = _t(isFirstPrompt
        ? 'Введите имя игрока — оно будет подставляться в рекорды, подпись призрака и выгрузку повторов.'
        : 'Укажите новое имя игрока для будущих рекордов и подписи профиля.');
    }
    if (profileSkipBtn) {
      profileSkipBtn.textContent = _t(isFirstPrompt ? 'Позже' : 'Отмена');
    }
    profileInputEl.value = getActiveProfileName();
    profileModalEl.hidden = false;
    requestAnimationFrame(() => {
      profileInputEl.focus();
      profileInputEl.select();
    });
  }
  function closeProfileModal(saveName) {
    if (!profileModalEl) return;
    if (saveName && profileInputEl) {
      const clean = sanitizeProfileName(profileInputEl.value);
      opts.playerName = clean;
      clampLeagueToUnlocked();
      saveOpts(true);
      if (clean) {
        showNotice(`Профиль: ${clean}`, 2000);
        const ceAuth = document.getElementById('gd-ce-author');
        if (ceAuth && !ceAuth.value.trim()) ceAuth.value = clean;
      }
    }
    profilePromptDismissed = true;
    profileModalEl.hidden = true;
    if (mode === 'menu') {
      menuItemsEl.dataset.keepSel = '1';
      renderMenu();
      delete menuItemsEl.dataset.keepSel;
    }
  }

  function normalizePlayerRecEntry(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return { cs: raw | 0, name: '' };
    }
    if (raw && typeof raw === 'object' && typeof raw.cs === 'number' && Number.isFinite(raw.cs)) {
      return { cs: raw.cs | 0, name: sanitizeProfileName(raw.name) };
    }
    return null;
  }
  function initRecordsCache() {
    try { recordsCache = JSON.parse(localStorage.getItem(REC_KEY) || '{}') || {}; }
    catch (_) { recordsCache = {}; }
  }
  function getPlayerRecordEntries(trackHash, league) {
    const rawArr = recordsCache[`${trackHash}:${league}`];
    if (!Array.isArray(rawArr) || rawArr.length === 0) return [];
    const out = [];
    for (let i = 0; i < rawArr.length; i++) {
      const e = normalizePlayerRecEntry(rawArr[i]);
      if (e) out.push(e);
    }
    out.sort((a, b) => a.cs - b.cs);
    return out;
  }
  function getRecords(trackHash, league) {
    const entries = getPlayerRecordEntries(trackHash, league);
    return entries.map((e) => e.cs);
  }
  function saveRecord(trackHash, league, timeCs, customName, dedupExact) {
    const key = `${trackHash}:${league}`;
    const arr = getPlayerRecordEntries(trackHash, league);
    const csVal = timeCs | 0;
    const recName = customName !== undefined ? sanitizeProfileName(customName) : getActiveProfileName();
    if (dedupExact && arr.some((e) => e.cs === csVal && e.name === recName)) {
      return { records: arr.map((e) => e.cs), rank: -1, added: false };
    }
    let rank = -1;
    for (let i = 0; i < 3; i++) {
      if (i >= arr.length || csVal < arr[i].cs) { rank = i; break; }
    }
    arr.push({ cs: csVal, name: recName });
    arr.sort((a, b) => a.cs - b.cs);
    const trimmed = arr.slice(0, 3);
    recordsCache[key] = trimmed;
    try { localStorage.setItem(REC_KEY, JSON.stringify(recordsCache)); } catch (_) {}
    return { records: trimmed.map((e) => e.cs), rank, added: true };
  }
  function getPlayerStatsCounts() {
    const hashSet = new Set();
    let recordCount = 0;
    for (const key in recordsCache) {
      if (!Object.prototype.hasOwnProperty.call(recordsCache, key)) continue;
      const arr = recordsCache[key];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      recordCount += arr.length;
      const sep = key.lastIndexOf(':');
      if (sep > 0) hashSet.add(key.slice(0, sep));
    }
    return { recordCount, trackCount: hashSet.size };
  }
  async function refreshPlayerGhostCountAsync() {
    try {
      const gm = await idbGetAllByPrefix(GHOST_P_PREFIX);
      playerGhostCountCache = gm.size;

    } catch (_) {}
  }

  function scheduleSaveBotStatus() {
    if (botStatusSaveTimer) clearTimeout(botStatusSaveTimer);
    botStatusSaveTimer = setTimeout(() => {
      botStatusSaveTimer = 0;
      idbPut(BOT_STATUS_KEY, botStatusMap);
    }, 100);
  }

  async function loadBotStatusMap() {
    const saved = await idbGet(BOT_STATUS_KEY);
    if (saved && typeof saved === 'object') {
      botStatusMap = saved;
    } else {
      botStatusMap = {};
    }
    const aiId = AI_BOT_ID;
    for (const key in botRecordsCache) {
      if (!Object.prototype.hasOwnProperty.call(botRecordsCache, key)) continue;
      const arr = botRecordsCache[key];
      if (!Array.isArray(arr)) continue;
      const sep = key.lastIndexOf(':');
      if (sep <= 0) continue;
      const hash = key.slice(0, sep);
      for (let i = 0; i < arr.length; i++) {
        const e = arr[i];
        if (!e || typeof e.cs !== 'number' || (e.botId || aiId) !== aiId) continue;
        if (!botStatusMap[hash]) botStatusMap[hash] = { p: {}, f: {} };
        const cur = botStatusMap[hash].p[aiId];
        if (cur === undefined || e.cs < cur) botStatusMap[hash].p[aiId] = e.cs;
        if (botStatusMap[hash].f) delete botStatusMap[hash].f[aiId];
      }
    }
  }

  function recordBotStatusPass(trackHash, botId, timeCs) {
    const bid = AI_BOT_ID;
    if (!botStatusMap[trackHash]) botStatusMap[trackHash] = { p: {}, f: {} };
    const st = botStatusMap[trackHash];
    if (!st.p) st.p = {};
    if (!st.f) st.f = {};
    const prev = st.p[bid];
    if (prev === undefined || timeCs < prev) st.p[bid] = timeCs | 0;
    delete st.f[bid];
    scheduleSaveBotStatus();
  }

  function recordBotStatusFail(trackHash) {
    const bid = AI_BOT_ID;
    if (!botStatusMap[trackHash]) botStatusMap[trackHash] = { p: {}, f: {} };
    const st = botStatusMap[trackHash];
    if (!st.p) st.p = {};
    if (!st.f) st.f = {};
    if (st.p[bid] === undefined) {
      st.f[bid] = 1;
      scheduleSaveBotStatus();
    }
  }

  function isTrackTestedByAI(trackHash) {
    const st = botStatusMap[trackHash];
    if (!st) return false;
    const bid = AI_BOT_ID;
    return (st.p && st.p[bid] !== undefined) || (st.f && !!st.f[bid]);
  }

  function isTrackPassedByAI(trackHash) {
    const st = botStatusMap[trackHash];
    if (!st) return false;
    const bid = AI_BOT_ID;
    return !!(st.p && st.p[bid] !== undefined);
  }

  function getTrackBotMarks(trackHash) {
    const st = botStatusMap[trackHash];
    if (!st) return { marks: [], hasPass: false, hasFailOnly: false, summaryText: '' };
    const b = getAiBotInfo();
    const passedCs = st.p ? st.p[b.id] : undefined;
    if (passedCs !== undefined) {
      return {
        marks: [{ char: '✓', cls: b.cls, title: `Пройден (${b.name}): ${fmtCs(passedCs)}` }],
        hasPass: true,
        hasFailOnly: false,
        summaryText: `✓ ${b.name} ${fmtCs(passedCs)}`
      };
    }
    if (st.f && st.f[b.id]) {
      return {
        marks: [{ char: '✗', cls: 'bot-c-fail', title: `Не пройден (${b.name}) за ${AI_BOT_MAX_ATTEMPTS} ${pluralRu(AI_BOT_MAX_ATTEMPTS, 'попытку', 'попытки', 'попыток')}` }],
        hasPass: false,
        hasFailOnly: true,
        summaryText: `✗ Не пройден (${b.name}) за ${AI_BOT_MAX_ATTEMPTS} ${pluralRu(AI_BOT_MAX_ATTEMPTS, 'попытку', 'попытки', 'попыток')}`
      };
    }
    return { marks: [], hasPass: false, hasFailOnly: false, summaryText: '' };
  }

  function rebuildBotBestIndex() {
    botBestByHash.clear();
    const aiId = AI_BOT_ID;
    for (const key in botRecordsCache) {
      if (!Object.prototype.hasOwnProperty.call(botRecordsCache, key)) continue;
      const arr = botRecordsCache[key];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const sep = key.lastIndexOf(':');
      if (sep <= 0) continue;
      const hash = key.slice(0, sep);
      const lg = parseInt(key.slice(sep + 1), 10) | 0;
      for (let i = 0; i < arr.length; i++) {
        const entry = arr[i];
        if (!entry || typeof entry.cs !== 'number' || (entry.botId || aiId) !== aiId) continue;
        const prev = botBestByHash.get(hash);
        if (!prev || entry.cs < prev.cs) {
          botBestByHash.set(hash, { cs: entry.cs, league: lg, botId: aiId });
        }
      }
    }
  }

  function scheduleSaveBotRecords() {
    if (botRecordsSaveTimer) clearTimeout(botRecordsSaveTimer);
    botRecordsSaveTimer = setTimeout(() => {
      botRecordsSaveTimer = 0;
      idbPut(BOT_REC_IDB_KEY, botRecordsCache);
    }, 250);
  }

  async function flushSaveBotRecordsNow() {
    if (botRecordsSaveTimer) { clearTimeout(botRecordsSaveTimer); botRecordsSaveTimer = 0; }
    await idbPut(BOT_REC_IDB_KEY, botRecordsCache);
  }

  function initBotRecordsCache() {
    try { botRecordsCache = JSON.parse(localStorage.getItem(BOT_REC_KEY) || '{}') || {}; }
    catch (_) { botRecordsCache = {}; }
    rebuildBotBestIndex();
  }

  async function loadBotRecordsFromIDB() {
    const savedIdb = await idbGet(BOT_REC_IDB_KEY);
    let merged = (savedIdb && typeof savedIdb === 'object') ? savedIdb : {};
    let migratedLegacy = false;
    try {
      const legacyStr = localStorage.getItem(BOT_REC_KEY);
      if (legacyStr) {
        const legacyObj = JSON.parse(legacyStr);
        if (legacyObj && typeof legacyObj === 'object') {
          for (const key in legacyObj) {
            if (!Object.prototype.hasOwnProperty.call(legacyObj, key)) continue;
            const lArr = legacyObj[key];
            if (!Array.isArray(lArr) || lArr.length === 0) continue;
            const curArr = Array.isArray(merged[key]) ? merged[key].slice() : [];
            for (let i = 0; i < lArr.length; i++) {
              const e = lArr[i];
              if (!e || typeof e.cs !== 'number') continue;
              const bid = e.botId || 'pro';
              const ex = curArr.find((x) => x && (x.botId || 'pro') === bid);
              if (!ex) curArr.push({ cs: e.cs | 0, botId: bid });
              else if ((e.cs | 0) < ex.cs) ex.cs = e.cs | 0;
            }
            curArr.sort((a, b) => a.cs - b.cs);
            merged[key] = curArr.slice(0, 4);
          }
          migratedLegacy = true;
        }
      }
    } catch (_) {}
    botRecordsCache = merged;
    rebuildBotBestIndex();
    if (migratedLegacy) {
      await idbPut(BOT_REC_IDB_KEY, botRecordsCache);
      try { localStorage.removeItem(BOT_REC_KEY); } catch (_) {}
    }
  }

  function saveBotRecord(trackHash, league, timeCs, botId) {
    const bid = botId || 'pro';
    const key = `${trackHash}:${league}`;
    const arr = Array.isArray(botRecordsCache[key]) ? botRecordsCache[key].slice() : [];

    let replaced = false;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].botId === bid) {
        if (timeCs < arr[i].cs) arr[i] = { cs: timeCs | 0, botId: bid };
        replaced = true;
        break;
      }
    }
    if (!replaced) arr.push({ cs: timeCs | 0, botId: bid });
    arr.sort((a, b) => a.cs - b.cs);
    botRecordsCache[key] = arr.slice(0, 4);
    scheduleSaveBotRecords();
    recordBotStatusPass(trackHash, bid, timeCs);
    const prev = botBestByHash.get(trackHash);
    if (!prev || timeCs < prev.cs) {
      botBestByHash.set(trackHash, { cs: timeCs | 0, league: league | 0, botId: bid });
    }
    let rank = -1;
    for (let i = 0; i < botRecordsCache[key].length; i++) {
      if (botRecordsCache[key][i].botId === bid) { rank = i; break; }
    }
    return { records: botRecordsCache[key], rank };
  }

  function getBotRecords(trackHash, league) {
    const raw = botRecordsCache[`${trackHash}:${league}`];
    if (!Array.isArray(raw)) return [];
    const aiId = AI_BOT_ID;
    return raw.filter((e) => e && typeof e.cs === 'number' && (e.botId || aiId) === aiId);
  }

  function getCombinedRecords(trackHash, league) {
    const out = [];
    const pRecs = getPlayerRecordEntries(trackHash, league);
    for (let i = 0; i < pRecs.length; i++) {
      out.push({ cs: pRecs[i].cs, isBot: false, name: pRecs[i].name });
    }
    const bRecs = getBotRecords(trackHash, league);
    for (let i = 0; i < bRecs.length; i++) {
      out.push({ cs: bRecs[i].cs, isBot: true, botId: bRecs[i].botId || 'pro' });
    }
    out.sort((a, b) => a.cs - b.cs);
    return out;
  }

  async function savePlayerGhostIfBest(trackHash, league, timeCs, inputArray, persp, safeSp, customName) {
    if (!trackHash || !inputArray || inputArray.length < 2) return false;
    const key = `${GHOST_P_PREFIX}${trackHash}_${league}`;
    const existing = await idbGet(key);
    if (existing && typeof existing.cs === 'number' && existing.cs <= timeCs) {
      return false;
    }
    const rle = GDLevels.encodeTapeRLE(inputArray);
    const pName = customName !== undefined ? sanitizeProfileName(customName) : getActiveProfileName();
    await idbPut(key, {
      cs: timeCs | 0,
      league: league | 0,
      playerName: pName,
      perspective: !!persp,
      safeSpawn: !!safeSp,
      rle
    });
    if (playerGhostCountCache >= 0 && !existing) playerGhostCountCache++;
    return true;
  }

  async function refreshGuestGhostCountAsync() {
    try {
      const gm = await idbGetAllByPrefix(GHOST_G_PREFIX);
      let total = 0;
      for (const val of gm.values()) {
        if (Array.isArray(val)) total += val.length;
        else if (val && val.rle) total += 1;
      }
      guestGhostCountCache = total;
      if (mode === 'menu' && (currentScreen === 'main' || currentScreen === 'options')) {
        menuItemsEl.dataset.keepSel = '1';
        renderMenu();
        delete menuItemsEl.dataset.keepSel;
      }
    } catch (_) {}
  }

  async function saveGuestGhost(trackHash, league, recObj) {
    if (!trackHash || !recObj || !recObj.rle || recObj.rle.length < 2) return false;
    const lg = Math.max(0, Math.min(3, league | 0));
    const key = `${GHOST_G_PREFIX}${trackHash}_${lg}`;
    const raw = await idbGet(key);
    let list = [];
    if (Array.isArray(raw)) list = raw.slice();
    else if (raw && raw.rle) list = [raw];

    const pName = sanitizeProfileName(recObj.playerName || 'Гость') || 'Гость';
    const nameKey = pName.toLowerCase();
    const csVal = (recObj.cs | 0) > 0 ? (recObj.cs | 0) : 0;
    const entry = {
      cs: csVal,
      league: lg,
      playerName: pName,
      perspective: typeof recObj.perspective === 'boolean' ? recObj.perspective : true,
      safeSpawn: typeof recObj.safeSpawn === 'boolean' ? recObj.safeSpawn : true,
      rle: recObj.rle instanceof Uint8Array ? recObj.rle : new Uint8Array(recObj.rle)
    };

    const exIdx = list.findIndex((x) => x && String(x.playerName || '').toLowerCase() === nameKey);
    if (exIdx >= 0) {

      if (csVal === 0 || typeof list[exIdx].cs !== 'number' || csVal <= list[exIdx].cs) {
        list[exIdx] = entry;
      } else {
        return false;
      }
    } else {
      list.push(entry);
    }
    list.sort((a, b) => (a.cs || 999999) - (b.cs || 999999));
    if (list.length > 5) list = list.slice(0, 5);
    await idbPut(key, list);
    guestGhostCountCache = -1;
    return true;
  }

  async function importGuestReplayFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    if (busyOp) {
      showNotice('Дождитесь завершения текущей операции', 1800);
      return;
    }
    busyOp = true;
    let ghostsAdded = 0;
    let tracksAdded = 0;
    let lastRivalName = '';
    let lastTrackHash = '';
    let lastTrackName = '';
    let lastCs = 0;
    const errors = [];
    const writer = createChunkWriter();

    const ensureTrackInLibrary = async (rawTr, sourceName) => {
      if (!rawTr || !Array.isArray(rawTr.points) || rawTr.points.length < 2) return null;
      const body = {
        startX: rawTr.startX | 0,
        startY: rawTr.startY | 0,
        finishX: rawTr.finishX | 0,
        finishY: rawTr.finishY | 0,
        points: rawTr.points.map((p) => [p[0] | 0, p[1] | 0])
      };
      const hash = (typeof rawTr.hash === 'string' && rawTr.hash.length === 16)
        ? rawTr.hash
        : GDLevels.computeTrackHash(body);
      const name = String(rawTr.name || 'Track').slice(0, 39);
      const diff = Math.max(0, Math.min(3, rawTr.difficulty | 0));
      if (!trackHashSet.has(hash)) {
        deletedHashes.delete(hash);
        trackHashSet.add(hash);
        const bodyBytes = GDLevels.encodeTrackBody(body);
        const loc = await writer.appendBody(bodyBytes);
        tracks.push({
          hash,
          name,
          difficulty: diff,
          source: rawTr.source || sourceName || 'replay.json',
          pointCount: body.points.length,
          chunkId: loc.chunkId,
          byteOff: loc.byteOff,
          byteLen: loc.byteLen
        });
        tracksAdded++;
      }
      return { hash, name, difficulty: diff };
    };

    const ingestGuestEntriesObj = async (entriesObj, fallbackName) => {
      if (!entriesObj || typeof entriesObj !== 'object') return;
      for (const hash in entriesObj) {
        if (!Object.prototype.hasOwnProperty.call(entriesObj, hash)) continue;
        const ent = entriesObj[hash];
        if (!ent || typeof ent !== 'object') continue;
        const gList = Array.isArray(ent.ghosts) ? ent.ghosts : [];
        for (let k = 0; k < gList.length; k++) {
          const g = gList[k];
          if (!g || typeof g.rle !== 'string' || !g.rle) continue;
          try {
            const rleBytes = GDLevels.base64ToBytes(g.rle);
            if (rleBytes.length < 2) continue;
            const lg = Math.max(0, Math.min(3, g.league | 0));
            const pName = sanitizeProfileName(g.playerName || fallbackName || 'Гость') || 'Гость';
            const ok = await saveGuestGhost(hash, lg, {
              cs: g.cs | 0,
              league: lg,
              playerName: pName,
              perspective: typeof g.perspective === 'boolean' ? g.perspective : true,
              safeSpawn: typeof g.safeSpawn === 'boolean' ? g.safeSpawn : true,
              rle: rleBytes
            });
            if (ok) {
              ghostsAdded++;
              lastRivalName = pName;
              lastTrackHash = hash;
              lastTrackName = ent.name || lastTrackName;
              lastCs = g.cs | 0;
            }
          } catch (_) {}
        }
      }
    };

    try {
      for (let fIdx = 0; fIdx < files.length; fIdx++) {
        const file = files[fIdx];
        setBusy(`Загрузка чужого повтора: ${file.name}...`);
        try {
          const parsed = JSON.parse(await file.text());
          const topName = sanitizeProfileName(parsed && parsed.playerName ? parsed.playerName : '');

          if (parsed && parsed.format === 'graffiti-defied-player-runs' && parsed.entries) {
            await ingestGuestEntriesObj(parsed.entries, topName);
          } else if (parsed && parsed.format === 'graffiti-defied-runs-bundle') {
            if (parsed.playerRuns && parsed.playerRuns.entries) {
              await ingestGuestEntriesObj(parsed.playerRuns.entries, parsed.playerRuns.playerName || topName);
            }
          } else if (parsed && Array.isArray(parsed.tracks)) {
            for (let ti = 0; ti < parsed.tracks.length; ti++) {
              const rt = parsed.tracks[ti];
              const meta = await ensureTrackInLibrary(rt, file.name);
              const h = meta ? meta.hash : (typeof rt.hash === 'string' ? rt.hash : '');
              if (h && rt.player && typeof rt.player === 'object') {
                const oneObj = {};
                oneObj[h] = { ...rt.player, name: (meta && meta.name) || rt.name || '' };
                await ingestGuestEntriesObj(oneObj, topName);
              }
            }
          } else if (parsed && parsed.format === 'graffiti-defied-ai-runs' && parsed.entries) {

            for (const hash in parsed.entries) {
              if (!Object.prototype.hasOwnProperty.call(parsed.entries, hash)) continue;
              const ent = parsed.entries[hash];
              const runs = ent && Array.isArray(ent.runs) ? ent.runs : [];
              for (let k = 0; k < runs.length; k++) {
                const r = runs[k];
                if (!r || typeof r.rle !== 'string' || !r.rle) continue;
                try {
                  const rleBytes = GDLevels.base64ToBytes(r.rle);
                  if (rleBytes.length < 2) continue;
                  const lg = Math.max(0, Math.min(3, r.league | 0));
                  const pName = sanitizeProfileName(parsed.botName || 'AI') || 'AI';
                  const ok = await saveGuestGhost(hash, lg, {
                    cs: r.cs | 0,
                    league: lg,
                    playerName: pName,
                    perspective: typeof r.perspective === 'boolean' ? r.perspective : true,
                    safeSpawn: typeof r.safeSpawn === 'boolean' ? r.safeSpawn : true,
                    rle: rleBytes
                  });
                  if (ok) {
                    ghostsAdded++;
                    lastRivalName = pName;
                    lastTrackHash = hash;
                    lastTrackName = ent.name || lastTrackName;
                    lastCs = r.cs | 0;
                  }
                } catch (_) {}
              }
            }
          } else {
            errors.push(`${file.name}: нет данных повтора`);
          }
        } catch (err) {
          errors.push(`${file.name}: ${err && err.message ? err.message : 'ошибка JSON'}`);
        }
      }

      if (tracksAdded > 0) {
        await writer.flush();
        rebuildIndexes();
        await saveMetaV2Now();
      }
    } finally {
      busyOp = false;
      setBusy('');
    }

    await refreshGuestGhostCountAsync();

    if (ghostsAdded > 0) {

      if (!opts.guestGhost) {
        opts.guestGhost = true;
        saveOpts();
      }

      if (ghostsAdded === 1 && lastTrackHash) {
        const foundTr = tracks.find((t) => t.hash === lastTrackHash);
        if (foundTr) {
          lastTrackName = foundTr.name;
          if (isDiffUnlocked(foundTr.difficulty)) {
            opts.diff = foundTr.difficulty;
            const pool = getPoolTracks();
            const pIdx = pool.findIndex((x) => x.hash === foundTr.hash);
            if (pIdx >= 0) {
              opts.trackIdx = pIdx;
              saveOpts();
            }
          }
        }
        const timePart = lastCs > 0 ? ` (${fmtCs(lastCs)})` : '';
        const trPart = lastTrackName ? ` · ${lastTrackName}` : '';
        showNotice(`Чужой призрак: ${lastRivalName}${trPart}${timePart}`, 3200);
      } else {
        const trNote = tracksAdded > 0 ? `, уровней: +${tracksAdded}` : '';
        showNotice(`Загружено чужих призраков: +${ghostsAdded}${trNote}`, 3000);
      }
    } else if (errors.length > 0) {
      showNotice(`Ошибка загрузки повтора: ${errors[0]}`, 2800);
    } else {
      showNotice('Новых чужих повторов не найдено (уже есть более быстрые)', 2400);
    }

    if (mode === 'menu') {
      menuItemsEl.dataset.keepSel = '1';
      renderMenu();
      delete menuItemsEl.dataset.keepSel;
    }
  }

  async function saveBotGhostIfBest(trackHash, league, botId, timeCs, tape, persp, safeSp) {
    if (!trackHash || !tape || tape.length < 2) return false;
    const key = `${GHOST_B_PREFIX}${trackHash}_${league}_${botId}`;
    const existing = await idbGet(key);
    if (existing && typeof existing.cs === 'number' && existing.cs <= timeCs) {
      return false;
    }
    const rle = GDLevels.encodeTapeRLE(tape);
    await idbPut(key, {
      cs: timeCs | 0,
      league: league | 0,
      botId,
      perspective: !!persp,
      safeSpawn: !!safeSp,
      rle
    });
    return true;
  }

  async function saveBotGhostRleIfBest(trackHash, league, botId, timeCs, rleBytes, persp, safeSp) {
    if (!trackHash || !rleBytes || rleBytes.length < 2) return false;
    const key = `${GHOST_B_PREFIX}${trackHash}_${league}_${botId}`;
    const existing = await idbGet(key);
    if (existing && typeof existing.cs === 'number' && existing.cs <= timeCs) {
      return false;
    }
    const rle = rleBytes instanceof Uint8Array ? rleBytes : new Uint8Array(rleBytes);
    await idbPut(key, {
      cs: timeCs | 0,
      league: league | 0,
      botId,
      perspective: !!persp,
      safeSpawn: !!safeSp,
      rle
    });
    return true;
  }

  async function idbDeleteByPrefix(prefix) {
    try {
      const db = await openDB();
      const keys = await new Promise((r) => {
        const q = db.transaction(STORE, 'readonly').objectStore(STORE).getAllKeys();
        q.onsuccess = () => r(q.result || []);
        q.onerror = () => r([]);
      });
      const hit = keys.filter((k) => typeof k === 'string' && k.startsWith(prefix));
      if (hit.length > 0) {
        await new Promise((res) => {
          const tx = db.transaction(STORE, 'readwrite');
          const st = tx.objectStore(STORE);
          for (const k of hit) st.delete(k);
          tx.oncomplete = () => res();
          tx.onerror = () => res();
        });
      }
    } catch (_) {}
  }

  async function idbGetAllByPrefix(prefix) {
    const out = new Map();
    try {
      const db = await openDB();
      await new Promise((res) => {
        const tx = db.transaction(STORE, 'readonly');
        const st = tx.objectStore(STORE);
        const req = st.openCursor();
        req.onsuccess = (ev) => {
          const cur = ev.target.result;
          if (!cur) { res(); return; }
          if (typeof cur.key === 'string' && cur.key.startsWith(prefix)) {
            out.set(cur.key, cur.value);
          }
          cur.continue();
        };
        req.onerror = () => res();
      });
    } catch (_) {}
    return out;
  }

  async function mergeImportedAiEntries(entriesObj, importOpts) {
    if (!entriesObj || typeof entriesObj !== 'object') {
      return { passes: 0, fails: 0, ghosts: 0 };
    }
    const cfg = importOpts || {};
    const freshImport = !!cfg.freshImport;
    const onProgress = typeof cfg.onProgress === 'function' ? cfg.onProgress : null;
    const aiId = AI_BOT_ID;
    const keys = Object.keys(entriesObj);
    const total = keys.length;
    const existingGhosts = freshImport ? null : await idbGetAllByPrefix(GHOST_B_PREFIX);
    const pendingBatch = [];
    const BATCH_LIMIT = 400;

    let passes = 0;
    let fails = 0;
    let ghosts = 0;
    let sliceStart = performance.now();

    for (let idx = 0; idx < total; idx++) {
      const hash = keys[idx];
      const e = entriesObj[hash];
      if (!e || typeof e !== 'object') continue;
      const runs = Array.isArray(e.runs) ? e.runs : [];
      if (runs.length > 0 || e.status === 'pass') {
        let gotRun = false;
        for (let i = 0; i < runs.length; i++) {
          const r = runs[i];
          if (!r || typeof r.cs !== 'number') continue;
          const lg = Math.max(0, Math.min(3, r.league | 0));
          const csVal = r.cs | 0;
          const rKey = `${hash}:${lg}`;
          const arr = Array.isArray(botRecordsCache[rKey]) ? botRecordsCache[rKey] : [];
          let rep = false;
          for (let j = 0; j < arr.length; j++) {
            if (arr[j].botId === aiId) {
              if (csVal < arr[j].cs) arr[j].cs = csVal;
              rep = true;
              break;
            }
          }
          if (!rep) arr.push({ cs: csVal, botId: aiId });
          if (arr.length > 1) arr.sort((a, b) => a.cs - b.cs);
          botRecordsCache[rKey] = arr.length > 4 ? arr.slice(0, 4) : arr;
          if (!botStatusMap[hash]) botStatusMap[hash] = { p: {}, f: {} };
          const st = botStatusMap[hash];
          if (!st.p) st.p = {};
          if (!st.f) st.f = {};
          if (st.p[aiId] === undefined || csVal < st.p[aiId]) st.p[aiId] = csVal;
          delete st.f[aiId];
          const prevBest = botBestByHash.get(hash);
          if (!prevBest || csVal < prevBest.cs) {
            botBestByHash.set(hash, { cs: csVal, league: lg, botId: aiId });
          }
          gotRun = true;

          if (typeof r.rle === 'string' && r.rle.length > 0) {
            try {
              const rleBytes = GDLevels.base64ToBytes(r.rle);
              if (rleBytes.length >= 2) {
                const gKey = `${GHOST_B_PREFIX}${hash}_${lg}_${aiId}`;
                const existing = existingGhosts ? existingGhosts.get(gKey) : null;
                if (!existing || typeof existing.cs !== 'number' || csVal < existing.cs) {
                  const recObj = {
                    cs: csVal,
                    league: lg,
                    botId: aiId,
                    perspective: typeof r.perspective === 'boolean' ? r.perspective : true,
                    safeSpawn: typeof r.safeSpawn === 'boolean' ? r.safeSpawn : true,
                    rle: rleBytes
                  };
                  pendingBatch.push([gKey, recObj]);
                  if (existingGhosts) existingGhosts.set(gKey, recObj);
                  ghosts++;
                  if (pendingBatch.length >= BATCH_LIMIT) {
                    await idbPutBatch(pendingBatch);
                    pendingBatch.length = 0;
                  }
                }
              }
            } catch (_) {}
          }
        }
        if (!gotRun && typeof e.cs === 'number') {
          saveBotRecord(hash, Math.max(0, Math.min(3, e.league | 0)), e.cs | 0, aiId);
        }
        passes++;
      } else if (e.status === 'fail') {
        if (!botStatusMap[hash]) botStatusMap[hash] = { p: {}, f: {} };
        const st = botStatusMap[hash];
        if (!st.p) st.p = {};
        if (!st.f) st.f = {};
        if (st.p[aiId] === undefined) st.f[aiId] = 1;
        fails++;
      }

      if ((idx & 255) === 255 && performance.now() - sliceStart >= 14) {
        if (onProgress) onProgress(idx + 1, total, ghosts);
        await GDLevels.yieldMainThread();
        sliceStart = performance.now();
      }
    }

    if (pendingBatch.length > 0) {
      await idbPutBatch(pendingBatch);
      pendingBatch.length = 0;
    }
    await flushSaveBotRecordsNow();
    if (botStatusSaveTimer) { clearTimeout(botStatusSaveTimer); botStatusSaveTimer = 0; }
    await idbPut(BOT_STATUS_KEY, botStatusMap);
    if (onProgress) onProgress(total, total, ghosts);
    return { passes, fails, ghosts };
  }

  function sanitizeFilename(name) {
    const clean = String(name || 'level').replace(/[<>:\x22\/\\|?*\x00-\x1f]/g, '_').replace(/\s+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    return (clean || 'level').slice(0, 64);
  }

  function createGhostRunner(fullTr, rec, type, color, label) {
    if (!rec || !rec.rle) return null;
    const tape = GDLevels.decodeTapeRLE(rec.rle);
    if (tape.length < 2) return null;
    const gw = new GDPhysics.TrackWorld();
    gw.perspective = typeof rec.perspective === 'boolean' ? rec.perspective : world.perspective;
    gw.shadows = false;
    gw.loadTrack(fullTr);
    const gb = new GDPhysics.BikeEngine(gw);
    gb.demoAI = false;
    gb.cameraLookAhead = false;
    gb.safeSpawn = typeof rec.safeSpawn === 'boolean' ? rec.safeSpawn : bike.safeSpawn;
    gb.setLeague(typeof rec.league === 'number' ? rec.league : opts.league);
    gb.resetBike();
    gb.commitSnapshot();
    return {
      type,
      bike: gb,
      world: gw,
      tape,
      pos: 0,
      finished: false,
      color,
      label,
      alpha: opts.darkTheme ? 0.44 : 0.38
    };
  }

  async function loadActiveGhostsForTrack(fullTr) {
    const list = [];
    if (!fullTr) return list;

    if (opts.playerGhost) {
      const pRec = await idbGet(`${GHOST_P_PREFIX}${fullTr.hash}_${opts.league}`);
      if (pRec && pRec.rle) {
        const pCol = opts.darkTheme ? '#4ade80' : '#15803d';
        const pTag = pRec.playerName || getPlayerDisplayName();
        const g = createGhostRunner(fullTr, pRec, 'player', pCol, `${pTag} ${fmtCs(pRec.cs)}`);
        if (g) list.push(g);
      }
    }

    if (opts.guestGhost) {
      const guestPalette = opts.darkTheme
        ? ['#fb923c', '#f472b6', '#c084fc', '#facc15', '#22d3ee']
        : ['#ea580c', '#db2777', '#9333ea', '#d97706', '#0891b2'];

      let gArr = await idbGet(`${GHOST_G_PREFIX}${fullTr.hash}_${opts.league}`);
      let guestList = Array.isArray(gArr) ? gArr.slice() : (gArr && gArr.rle ? [gArr] : []);
      let guestDiffLeague = false;

      if (guestList.length === 0) {
        const otherBest = [];
        for (let lg = 0; lg < 4; lg++) {
          if (lg === opts.league) continue;
          const candRaw = await idbGet(`${GHOST_G_PREFIX}${fullTr.hash}_${lg}`);
          const candArr = Array.isArray(candRaw) ? candRaw : (candRaw && candRaw.rle ? [candRaw] : []);
          for (let ci = 0; ci < candArr.length; ci++) {
            if (candArr[ci] && candArr[ci].rle) otherBest.push(candArr[ci]);
          }
        }
        if (otherBest.length > 0) {
          otherBest.sort((a, b) => (a.cs || 999999) - (b.cs || 999999));
          guestList = otherBest.slice(0, 3);
          guestDiffLeague = true;
        }
      }

      for (let gi = 0; gi < Math.min(3, guestList.length); gi++) {
        const gRec = guestList[gi];
        if (!gRec || !gRec.rle) continue;
        const gCol = guestPalette[gi % guestPalette.length];
        const gName = gRec.playerName ? _t(gRec.playerName) : _t('Гость');
        const lgTag = guestDiffLeague ? ` ${GDPhysics.LEAGUE_NAMES[gRec.league | 0]}` : '';
        const gRunner = createGhostRunner(fullTr, gRec, 'guest', gCol, `${gName}${lgTag} ${fmtCs(gRec.cs)}`);
        if (gRunner) list.push(gRunner);
      }
    }

    if (opts.botGhost) {
      const botCfg = getAiBotInfo();
      let bRec = await idbGet(`${GHOST_B_PREFIX}${fullTr.hash}_${opts.league}_${botCfg.id}`);
      let diffLeague = false;
      if (!bRec) {
        let bestAny = null;
        for (let lg = 0; lg < 4; lg++) {
          if (lg === opts.league) continue;
          const cand = await idbGet(`${GHOST_B_PREFIX}${fullTr.hash}_${lg}_${botCfg.id}`);
          if (cand && cand.rle && (!bestAny || cand.cs < bestAny.cs)) {
            bestAny = cand;
          }
        }
        if (bestAny) {
          bRec = bestAny;
          diffLeague = true;
        }
      }
      if (bRec && bRec.rle) {
        const bCol = getAiBotColor(opts.darkTheme);
        const lgTag = diffLeague ? ` ${GDPhysics.LEAGUE_NAMES[bRec.league]}` : '';
        const g = createGhostRunner(fullTr, bRec, 'bot', bCol, `${botCfg.short}${lgTag}`);
        if (g) list.push(g);
      }
    }
    return list;
  }

  function stepActiveGhosts() {
    for (let i = 0; i < activeGhosts.length; i++) {
      const g = activeGhosts[i];
      if (g.finished) continue;
      const totalTicks = g.tape.length >> 1;
      if (g.pos >= totalTicks) {
        g.finished = true;
        continue;
      }
      g.bike.setInput(g.tape[g.pos * 2], g.tape[g.pos * 2 + 1]);
      g.pos++;
      const res = g.bike.stepPhysics();
      g.bike.commitSnapshot();
      if (res === 1 || res === 2 || res === 5 || res === 3) {
        g.finished = true;
      }
    }
  }

  function fmtBotProgPct(prog, isSolved) {
    if (isSolved) return 100;
    const p = Math.max(0, Math.min(1, typeof prog === 'number' ? prog : 0));
    return Math.min(99, Math.floor(p * 100));
  }

  function pluralRu(n, one, few, many) {
    const abs = Math.abs(n | 0);
    const mod100 = abs % 100;
    const mod10 = abs % 10;
    if (mod100 >= 11 && mod100 <= 14) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
  }

  function fmtCs(cs) {
    const sec = Math.floor(cs / 100);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    const r = cs % 100;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}.${r < 10 ? '0' : ''}${r}`;
  }

  function getCategoryTarget(diff) {
    const avail = Math.max(diffCounts[diff] || 0, packDlState.expectedCounts[diff] || 0);
    return avail > 0 ? Math.min(UNLOCK_REQ, avail) : UNLOCK_REQ;
  }

  function isTrackCompleted(track) {
    if (!track) return false;
    const d = Math.max(0, Math.min(3, track.difficulty | 0));
    return completedByDiff[d].has(track.hash);
  }

  function isLeagueUnlocked(leagueIdx) {
    return (leagueIdx | 0) <= getEffectiveMaxUnlockedLeague();
  }

  function isDiffUnlocked(diffIdx) {
    const d = diffIdx | 0;
    const effMax = getEffectiveMaxUnlockedLeague();
    if (d === 0) return true;
    if (d === 1) return effMax >= 1;
    if (d === 2) return effMax >= 2;
    if (d === 3) return effMax >= 3;
    return false;
  }

  function getUnlockedDiffList() {
    const effMax = getEffectiveMaxUnlockedLeague();
    const list = [0];
    if (effMax >= 1) list.push(1);
    if (effMax >= 2) list.push(2);
    if (effMax >= 3) list.push(3);
    return list;
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROG_KEY, JSON.stringify({
        v: 1,
        maxUnlockedLeague,
        completed: [
          Array.from(completedByDiff[0]),
          Array.from(completedByDiff[1]),
          Array.from(completedByDiff[2]),
          Array.from(completedByDiff[3])
        ]
      }));
    } catch (_) {}
  }

  function fmtBytesRu(bytes) {
    if (window.GDI18n) return window.GDI18n.fmtBytes(bytes);
    const b = Math.max(0, Number(bytes) || 0);
    if (b < 1024) return `${Math.round(b)} Б`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} КБ`;
    if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} МБ`;
    return `${(b / (1024 * 1024 * 1024)).toFixed(2)} ГБ`;
  }

  function initProgressCache() {
    completedByDiff = [new Set(), new Set(), new Set(), new Set()];
    maxUnlockedLeague = 0;
    progressHadSavedData = false;
    try {
      const raw = localStorage.getItem(PROG_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return;
      progressHadSavedData = true;
      if (typeof p.maxUnlockedLeague === 'number') {
        maxUnlockedLeague = Math.max(0, Math.min(3, p.maxUnlockedLeague | 0));
      }
      if (Array.isArray(p.completed)) {
        for (let d = 0; d < 4; d++) {
          if (Array.isArray(p.completed[d])) {
            completedByDiff[d] = new Set(p.completed[d].filter((h) => typeof h === 'string'));
          }
        }
      }
    } catch (_) {}
  }

  function clampLeagueToUnlocked() {
    const effMax = getEffectiveMaxUnlockedLeague();
    let changed = false;
    if (opts.league > effMax) {
      opts.league = effMax;
      bike.setLeague(opts.league);
      changed = true;
    }
    if (!isDiffUnlocked(opts.diff)) {
      opts.diff = Math.min(3, effMax);
      opts.trackIdx = 0;
      changed = true;
    }
    if (changed) saveOpts();
  }

  function recomputeUnlockedLeague() {
    if (!dbReady) return [];
    const newlyUnlocked = [];
    for (let tier = 1; tier <= 3; tier++) {
      const reqDiff = tier - 1;
      const avail = diffCounts[reqDiff] || 0;
      const target = getCategoryTarget(reqDiff);
      if (maxUnlockedLeague < tier && maxUnlockedLeague >= tier - 1 && avail > 0 && completedByDiff[reqDiff].size >= target) {
        maxUnlockedLeague = tier;
        newlyUnlocked.push(tier);
      }
    }
    if (newlyUnlocked.length > 0) saveProgress();
    clampLeagueToUnlocked();
    return newlyUnlocked;
  }

  function syncLegacyRecordsIntoProgress() {
    if (progressHadSavedData || !dbReady) return;
    const recHashes = new Set();
    for (const key in recordsCache) {
      if (!Object.prototype.hasOwnProperty.call(recordsCache, key)) continue;
      const arr = recordsCache[key];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const sep = key.lastIndexOf(':');
      if (sep > 0) recHashes.add(key.slice(0, sep));
    }
    let credited = 0;
    if (recHashes.size > 0) {
      for (let i = 0; i < tracks.length; i++) {
        const t = tracks[i];
        if (recHashes.has(t.hash)) {
          const d = Math.max(0, Math.min(3, t.difficulty | 0));
          if (!completedByDiff[d].has(t.hash)) {
            completedByDiff[d].add(t.hash);
            credited++;
          }
        }
      }
    }
    progressHadSavedData = true;
    recomputeUnlockedLeague();
    if (credited > 0 || maxUnlockedLeague > 0) saveProgress();
    else saveProgress();
  }

  function recordTrackCompletion(track) {
    if (!track) return null;
    const diff = Math.max(0, Math.min(3, track.difficulty | 0));
    const isNew = !completedByDiff[diff].has(track.hash);
    if (isNew) {
      completedByDiff[diff].add(track.hash);
    }
    const unlockedLeagues = recomputeUnlockedLeague();
    if (isNew || unlockedLeagues.length > 0) {
      saveProgress();
    }
    return {
      isNew,
      diff,
      count: completedByDiff[diff].size,
      target: getCategoryTarget(diff),
      unlockedLeagues
    };
  }

  let saveOptsTimer = 0;
  function flushSaveOptsNow() {
    if (saveOptsTimer) { clearTimeout(saveOptsTimer); saveOptsTimer = 0; }
    syncCustomIdsFromIndices();
    try { localStorage.setItem(OPT_KEY, JSON.stringify(opts)); } catch (_) {}
    if (botRecordsSaveTimer) { clearTimeout(botRecordsSaveTimer); botRecordsSaveTimer = 0; idbPut(BOT_REC_IDB_KEY, botRecordsCache); }
    if (botStatusSaveTimer) { clearTimeout(botStatusSaveTimer); botStatusSaveTimer = 0; idbPut(BOT_STATUS_KEY, botStatusMap); }
  }
  function saveOpts(immediate) {
    syncCustomIdsFromIndices();
    if (immediate) { flushSaveOptsNow(); return; }
    if (saveOptsTimer) clearTimeout(saveOptsTimer);
    saveOptsTimer = setTimeout(flushSaveOptsNow, 200);
  }
  window.addEventListener('beforeunload', flushSaveOptsNow);
  window.addEventListener('pagehide', flushSaveOptsNow);

  const CUSTOM_ID_MAP = [
    ['riderFrameIdx',     'frameId',     'RIDER_FRAMES'],
    ['riderModIdx',       'modId',       'RIDER_BIKE_MODS'],
    ['riderWheelIdx',     'wheelId',     'RIDER_WHEELS'],
    ['riderTrailIdx',     'trailId',     'RIDER_TRAILS'],
    ['riderBodyIdx',      'bodyId',      'RIDER_BODIES'],
    ['riderHeadgearIdx',  'headgearId',  'RIDER_HEADGEAR'],
    ['riderAccessoryIdx', 'accessoryId', 'RIDER_ACCESSORIES'],
    ['riderFlagIdx',      'flagId',      'RIDER_FLAGS']
  ];

  function syncCustomIdsFromIndices() {
    const CP = GDRenderer.CUSTOM_PRESETS;
    if (!opts.customIds || typeof opts.customIds !== 'object') opts.customIds = {};
    for (let i = 0; i < CUSTOM_ID_MAP.length; i++) {
      const [idxKey, idKey, listName] = CUSTOM_ID_MAP[i];
      const list = CP[listName];
      const item = list[opts[idxKey] | 0] || list[0];
      opts.customIds[idKey] = item ? item.id : '';
    }
  }

  function clampCustomIndicesToPresets() {
    const CP = GDRenderer.CUSTOM_PRESETS;
    const ids = (opts.customIds && typeof opts.customIds === 'object') ? opts.customIds : null;
    for (let i = 0; i < CUSTOM_ID_MAP.length; i++) {
      const [idxKey, idKey, listName] = CUSTOM_ID_MAP[i];
      const list = CP[listName];
      let resolved = -1;
      if (ids && typeof ids[idKey] === 'string' && ids[idKey]) {
        resolved = list.findIndex((it) => it.id === ids[idKey]);

        if (resolved < 0 && ids[idKey].startsWith('mod_')) resolved = 0;
      }
      if (resolved >= 0) {
        opts[idxKey] = resolved;
      } else {
        opts[idxKey] = Math.max(0, Math.min(list.length - 1, opts[idxKey] | 0));
      }
    }
    syncCustomIdsFromIndices();
  }

  function loadCustomMods() {
    try {
      const raw = JSON.parse(localStorage.getItem(MODS_KEY) || '[]');
      if (Array.isArray(raw)) {
        customMods = raw.map((r) => GDRenderer.normalizeCustomMod(r)).filter(Boolean);
      } else {
        customMods = [];
      }
    } catch (_) {
      customMods = [];
    }
    GDRenderer.setCustomMods(customMods);
  }

  function saveCustomMods() {
    try {
      localStorage.setItem(MODS_KEY, JSON.stringify(customMods));
    } catch (_) {}
    GDRenderer.setCustomMods(customMods);
    clampCustomIndicesToPresets();
    renderer.setCustomization(opts);
    lastSubmenuBgTs = 0;
  }

  function upsertCustomMod(rawItem) {
    const norm = GDRenderer.normalizeCustomMod(rawItem);
    if (!norm) return null;
    const idx = customMods.findIndex((m) => m.id === norm.id);
    if (idx >= 0) customMods[idx] = norm;
    else customMods.push(norm);
    saveCustomMods();
    return norm;
  }

  function importCustomModJsonText(text, sourceName) {
    const parsed = JSON.parse(text);
    let rawItems = [];
    if (parsed && parsed.format === 'graffiti-defied-custom-mod') {
      if (Array.isArray(parsed.items)) rawItems = parsed.items;
      else if (parsed.item) rawItems = [parsed.item];
    } else if (Array.isArray(parsed)) {
      rawItems = parsed;
    } else if (parsed && parsed.category && Array.isArray(parsed.shapes)) {
      rawItems = [parsed];
    }
    if (rawItems.length === 0) return { added: 0, updated: 0, invalid: 1 };

    let added = 0, updated = 0, invalid = 0;
    for (let i = 0; i < rawItems.length; i++) {
      const norm = GDRenderer.normalizeCustomMod(rawItems[i]);
      if (!norm) { invalid++; continue; }
      const ex = customMods.findIndex((m) => m.id === norm.id);
      if (ex >= 0) { customMods[ex] = norm; updated++; }
      else { customMods.push(norm); added++; }
    }
    if (added > 0 || updated > 0) saveCustomMods();
    return { added, updated, invalid, source: sourceName || '' };
  }

  async function importModFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    let totalAdded = 0, totalUpdated = 0, totalInvalid = 0;
    for (let i = 0; i < files.length; i++) {
      try {
        const res = importCustomModJsonText(await files[i].text(), files[i].name);
        totalAdded += res.added;
        totalUpdated += res.updated;
        totalInvalid += res.invalid;
      } catch (_) {
        totalInvalid++;
      }
    }
    const parts = [];
    if (totalAdded > 0) parts.push(`добавлено: ${totalAdded}`);
    if (totalUpdated > 0) parts.push(`обновлено: ${totalUpdated}`);
    if (totalInvalid > 0) parts.push(`ошибок: ${totalInvalid}`);
    lastModsSummary = parts.length > 0
      ? `Импорт JSON-модов: ${parts.join(', ')}. Элементы доступны в «Кастомизации».`
      : 'В выбранных файлах не найдено валидных элементов кастомизации.';
    showNotice(totalAdded + totalUpdated > 0
      ? `Загружено модов: +${totalAdded + totalUpdated}`
      : 'Не удалось загрузить JSON-мод', 2400);
    if (mode === 'menu' && (currentScreen === 'mods' || currentScreen === 'mods_settings' || currentScreen === 'main')) {
      renderMenu();
    }
  }

  function downloadSampleModJson() {
    const sample = {
      format: 'graffiti-defied-custom-mod',
      version: 1,
      items: [
        {
          id: 'mod_sample_cyber_helm',
          name: 'Кибер-шлем (Пример)',
          author: 'ZVX',
          category: 'headgear',
          hideBaseHead: true,
          topLift: -1,
          shapes: [
            { type: 'circle', x: 0, y: 0, r: 4.3, color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.85, alpha: 1 },
            { type: 'poly', points: [[0.5, -2.0], [4.6, -1.6], [4.1, 1.0], [0.5, 0.8]], color: 'white', strokeColor: 'outline', fill: true, stroke: true, lw: 0.65, alpha: 1 },
            { type: 'poly', points: [[-3.6, -2.8], [-1.2, -5.8], [2.0, -4.2], [-1.0, -3.5]], color: 'outline', strokeColor: 'outline', fill: true, stroke: false, lw: 0.5, alpha: 1 }
          ]
        },
        {
          id: 'mod_sample_blade_wheel',
          name: 'Сюрикен (Пример)',
          author: 'ZVX',
          category: 'wheel',
          symmetry: 5,
          hideTire: false,
          shapes: [
            { type: 'poly', points: [[0, -1.1], [7.8, -0.4], [5.8, 1.4], [0, 0.8]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.55, alpha: 1 }
          ]
        }
      ]
    };
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'graffiti-defied-mod-sample.json');
    lastModsSummary = 'Скачан пример graffiti-defied-mod-sample.json (шлем + колесо). Его можно загрузить или отредактировать.';
    if (mode === 'menu' && (currentScreen === 'mods' || currentScreen === 'mods_settings')) renderMenu();
  }

  function getModLevelTracks() {
    const out = [];
    for (let i = 0; i < tracks.length; i++) {
      const s = String(tracks[i].source || '').toLowerCase();
      if (s.startsWith('mods/levels/') || s === 'editor.mrg') out.push(tracks[i]);
    }
    return out;
  }

  function getModLevelsCount() {
    return getModLevelTracks().length;
  }

  async function resolveModsRootHandle(pickedHandle) {
    if (!pickedHandle) return null;
    if (String(pickedHandle.name || '').toLowerCase() === 'mods') {
      return pickedHandle;
    }

    try {
      return await pickedHandle.getDirectoryHandle('mods', { create: true });
    } catch (_) {
      return pickedHandle;
    }
  }

  async function ensureModsSubdir(subName, createIfMissing) {
    if (!modsDirHandle) return null;
    try {
      return await modsDirHandle.getDirectoryHandle(subName, { create: !!createIfMissing });
    } catch (_) {
      return null;
    }
  }

  async function updateFolderIndexManifest(dirHandle, allowedExts) {
    if (!dirHandle) return;
    try {
      const names = [];
      for await (const [name, entry] of dirHandle.entries()) {
        if (entry.kind !== 'file') continue;
        const low = name.toLowerCase();
        if (low === 'index.json' || low === 'readme.txt') continue;
        if (allowedExts.some((ext) => low.endsWith(ext))) names.push(name);
      }
      names.sort((a, b) => a.localeCompare(b));
      const fh = await dirHandle.getFileHandle('index.json', { create: true });
      const ws = await fh.createWritable();
      await ws.write(JSON.stringify({ files: names }, null, 2));
      await ws.close();
    } catch (_) {}
  }

  async function writeItemToModsFolder(item) {
    const itemsDir = await ensureModsSubdir('items', true);
    if (!itemsDir) return false;
    try {
      const safe = (item.name || 'item').replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'item';
      const fileName = `${safe}.json`;
      const payload = { format: 'graffiti-defied-custom-mod', version: 1, item };
      const fh = await itemsDir.getFileHandle(fileName, { create: true });
      const ws = await fh.createWritable();
      await ws.write(JSON.stringify(payload, null, 2));
      await ws.close();
      await updateFolderIndexManifest(itemsDir, ['.json']);
      return fileName;
    } catch (_) {
      return false;
    }
  }

  async function writeLevelToModsFolder(tr) {
    const levelsDir = await ensureModsSubdir('levels', true);
    if (!levelsDir) return false;
    try {
      const safe = (tr.name || 'level').replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'level';
      const fileName = `${safe}.mrg`;
      const bodyBytes = GDLevels.encodeTrackBody(tr.body);
      const { headerBuf } = GDLevels.buildMrgHeaderFromMeta([{
        name: tr.name, difficulty: tr.difficulty, byteLen: bodyBytes.length
      }]);
      const fh = await levelsDir.getFileHandle(fileName, { create: true });
      const ws = await fh.createWritable();
      const mParts = [headerBuf, bodyBytes];
      if (tr.difficulty === 3) {
        mParts.push(GDLevels.encodeMrgAiTrailer({ format: 'graffiti-defied-ai-runs', version: 1, forceDifficulty: 3, entries: {} }));
      }
      await ws.write(new Blob(mParts, { type: 'application/octet-stream' }));
      await ws.close();
      await updateFolderIndexManifest(levelsDir, ['.mrg', '.json']);
      return fileName;
    } catch (_) {
      return false;
    }
  }

  async function importTrackBuffersAsModLevels(fileEntries) {

    if (!Array.isArray(fileEntries) || fileEntries.length === 0) return { added: 0, dups: 0 };
    const writer = createChunkWriter();
    let added = 0, dups = 0;

    const handleOne = async (item) => {
      if (deletedHashes.has(item.hash)) return;
      if (trackHashSet.has(item.hash)) { dups++; return; }
      trackHashSet.add(item.hash);
      const bodyBytes = GDLevels.encodeTrackBody(item.body);
      const loc = await writer.appendBody(bodyBytes);
      tracks.push({
        hash: item.hash,
        name: item.name,
        difficulty: item.difficulty,
        source: item.source,
        pointCount: item.pointCount,
        chunkId: loc.chunkId,
        byteOff: loc.byteOff,
        byteLen: loc.byteLen
      });
      added++;
    };

    for (let i = 0; i < fileEntries.length; i++) {
      const ent = fileEntries[i];
      const srcTag = `mods/levels/${ent.name}`;
      try {
        if (ent.isJson && typeof ent.text === 'string') {
          const peek = JSON.parse(ent.text);
          if (peek && peek.format === 'graffiti-defied-custom-mod') continue;
          await GDLevels.parseJsonPackStream(ent.text, srcTag, handleOne, () => {});
        } else if (ent.buffer) {
          const trailer = GDLevels.extractMrgAiTrailer(ent.buffer);
          const tPay = trailer.payload || null;
          const forceDiff = (tPay && tPay.forceDifficulty === 3) ? 3 : -1;
          const godsSet = (tPay && Array.isArray(tPay.godsHashes) && tPay.godsHashes.length > 0) ? new Set(tPay.godsHashes) : null;
          const cleanBuf = trailer.baseLength < ent.buffer.byteLength
            ? ent.buffer.slice(0, trailer.baseLength)
            : ent.buffer;
          await GDLevels.parseMrgStream(cleanBuf, srcTag, (item) => {
            if (forceDiff === 3 || (godsSet && godsSet.has(item.hash))) item.difficulty = 3;
            return handleOne(item);
          }, () => {});
        }
      } catch (_) {}
    }

    if (added > 0) {
      await writer.flush();
      rebuildIndexes();
      await saveMetaV2Now();
    }
    return { added, dups };
  }

  async function scanConnectedModsFolder(silent) {
    if (!modsDirHandle) return { itemsAdded: 0, levelsAdded: 0 };
    try {
      if (typeof modsDirHandle.queryPermission === 'function') {
        let perm = await modsDirHandle.queryPermission({ mode: 'readwrite' });
        if (perm !== 'granted' && !silent && typeof modsDirHandle.requestPermission === 'function') {
          perm = await modsDirHandle.requestPermission({ mode: 'readwrite' });
        }
        if (perm !== 'granted') return { itemsAdded: 0, levelsAdded: 0 };
      }

      const itemsDir = await ensureModsSubdir('items', !silent);
      const levelsDir = await ensureModsSubdir('levels', !silent);
      let itemsAdded = 0, itemsUpdated = 0;
      const levelEntries = [];

      if (itemsDir) {
        for await (const [name, entry] of itemsDir.entries()) {
          if (entry.kind !== 'file') continue;
          const low = name.toLowerCase();
          if (!low.endsWith('.json') || low === 'index.json') continue;
          try {
            const f = await entry.getFile();
            const res = importCustomModJsonText(await f.text(), `mods/items/${name}`);
            itemsAdded += res.added;
            itemsUpdated += res.updated;
          } catch (_) {}
        }
      }

      if (levelsDir) {
        for await (const [name, entry] of levelsDir.entries()) {
          if (entry.kind !== 'file') continue;
          const low = name.toLowerCase();
          if (low === 'index.json' || low === 'readme.txt') continue;
          if (!low.endsWith('.mrg') && !low.endsWith('.json')) continue;
          try {
            const f = await entry.getFile();
            if (low.endsWith('.json')) {
              levelEntries.push({ name, isJson: true, text: await f.text() });
            } else {
              levelEntries.push({ name, isJson: false, buffer: await f.arrayBuffer() });
            }
          } catch (_) {}
        }
      }

      const lvlRes = await importTrackBuffersAsModLevels(levelEntries);
      if (!silent) {
        lastModsSummary =
          `Папка mods/ просканирована: украшения (items) +${itemsAdded + itemsUpdated}, ` +
          `уровни (levels) +${lvlRes.added}` + (lvlRes.dups > 0 ? ` (уже в базе: ${lvlRes.dups})` : '') + '.';
        showNotice(`mods/: украшений +${itemsAdded + itemsUpdated}, уровней +${lvlRes.added}`, 2600);
        if (mode === 'menu') renderMenu();
      }
      return { itemsAdded: itemsAdded + itemsUpdated, levelsAdded: lvlRes.added };
    } catch (_) {
      return { itemsAdded: 0, levelsAdded: 0 };
    }
  }

  async function pickModsFolder() {
    if (typeof window.showDirectoryPicker !== 'function') {
      lastModsSummary = 'Ваш браузер не поддерживает прямой доступ к папкам. Используйте кнопки загрузки файлов ниже.';
      showNotice('Используйте кнопки загрузки файлов ниже', 2400);
      if (mode === 'menu' && (currentScreen === 'mods' || currentScreen === 'mods_settings')) renderMenu();
      return;
    }
    try {
      const picked = await window.showDirectoryPicker({ id: 'gd-mods-dir', mode: 'readwrite' });
      modsDirHandle = await resolveModsRootHandle(picked);
      if (modsDirHandle) {
        await ensureModsSubdir('levels', true);
        await ensureModsSubdir('items', true);
        try { await idbPut(MODS_DIR_KEY, modsDirHandle); } catch (_) {}
        await scanConnectedModsFolder(false);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      lastModsSummary = 'Не удалось подключить папку mods/.';
      if (mode === 'menu' && (currentScreen === 'mods' || currentScreen === 'mods_settings')) renderMenu();
    }
  }

  async function autoLoadModsOnBoot() {
    try {
      const savedHandle = await idbGet(MODS_DIR_KEY);
      if (savedHandle && typeof savedHandle.getDirectoryHandle === 'function') {
        modsDirHandle = savedHandle;
        await scanConnectedModsFolder(true);
      }
    } catch (_) {}
  }

  async function importModLevelFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    const entries = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const low = f.name.toLowerCase();
      try {
        if (low.endsWith('.json')) entries.push({ name: f.name, isJson: true, text: await f.text() });
        else entries.push({ name: f.name, isJson: false, buffer: await f.arrayBuffer() });
      } catch (_) {}
    }
    const res = await importTrackBuffersAsModLevels(entries);
    lastModsSummary = `Загружено уровней (mods/levels): +${res.added}` + (res.dups > 0 ? ` (дубл.: ${res.dups})` : '') + '.';
    showNotice(res.added > 0 ? `Добавлено уровней: +${res.added}` : 'Новых уровней не добавлено (дубликаты)', 2400);
    if (mode === 'menu' && (currentScreen === 'mods' || currentScreen === 'mods_settings' || currentScreen === 'main')) renderMenu();
  }

  function restoreOpts() {
    try {
      const o = JSON.parse(localStorage.getItem(OPT_KEY) || 'null');
      if (!o) return;
      if (typeof o.playerName === 'string') opts.playerName = sanitizeProfileName(o.playerName);
      if (typeof o.persp === 'boolean') opts.persp = o.persp;
      if (typeof o.shadows === 'boolean') opts.shadows = o.shadows;
      if (typeof o.graffitiFx === 'boolean') opts.graffitiFx = o.graffitiFx;
      if (typeof o.cam === 'boolean') opts.cam = o.cam;
      if (typeof o.smoothCam === 'boolean') {
        opts.smoothCam = ((o.smoothCamDefaultVer | 0) < 1) ? true : o.smoothCam;
      } else {
        opts.smoothCam = true;
      }
      opts.smoothCamDefaultVer = 1;
      if (typeof o.viewIdx === 'number') opts.viewIdx = Math.max(0, Math.min(VIEW_PRESETS.length - 1, o.viewIdx | 0));
      if (typeof o.renderModeIdx === 'number') opts.renderModeIdx = Math.max(0, Math.min(RENDER_MODES.length - 1, o.renderModeIdx | 0));
      if (typeof o.fontSizeIdx === 'number') opts.fontSizeIdx = Math.max(0, Math.min(FONT_SIZES.length - 1, o.fontSizeIdx | 0));
      if (typeof o.darkTheme === 'boolean') opts.darkTheme = o.darkTheme;
      if (typeof o.safeSpawn === 'boolean') opts.safeSpawn = o.safeSpawn;
      const effMax = getEffectiveMaxUnlockedLeague();
      if (typeof o.league === 'number') opts.league = Math.max(0, Math.min(effMax, o.league | 0));
      if (typeof o.diff === 'number') {
        const d = Math.max(0, Math.min(3, o.diff | 0));
        opts.diff = isDiffUnlocked(d) ? d : Math.min(3, effMax);
      }
      if (typeof o.trackIdx === 'number') opts.trackIdx = Math.max(0, o.trackIdx | 0);
      if (o.botSpeedMult === 1 || o.botSpeedMult === 2) opts.botSpeedMult = o.botSpeedMult;
      if (typeof o.playerGhost === 'boolean') opts.playerGhost = o.playerGhost;
      if (typeof o.guestGhost === 'boolean') opts.guestGhost = o.guestGhost;
      if (typeof o.botGhost === 'boolean') opts.botGhost = o.botGhost;
      const CP = GDRenderer.CUSTOM_PRESETS;
      const DEF = CP.DEFAULT_CUSTOM;
      const palLen = CP.PALETTE_COLORS.length;
      const clampPal = (v, defVal) => (typeof v === 'number' ? Math.max(0, Math.min(palLen - 1, v | 0)) : defVal);
      const pVer = o.customPaletteVer | 0;
      if (typeof o.riderFrameIdx === 'number') opts.riderFrameIdx = Math.max(0, Math.min(CP.RIDER_FRAMES.length - 1, o.riderFrameIdx | 0));
      opts.riderFrameColorIdx = clampPal(o.riderFrameColorIdx, DEF.riderFrameColorIdx);
      if (typeof o.riderModIdx === 'number') opts.riderModIdx = Math.max(0, Math.min(CP.RIDER_BIKE_MODS.length - 1, o.riderModIdx | 0));
      opts.riderModColorIdx = clampPal(o.riderModColorIdx, DEF.riderModColorIdx);
      if (typeof o.riderFlagIdx === 'number') opts.riderFlagIdx = Math.max(0, Math.min(CP.RIDER_FLAGS.length - 1, o.riderFlagIdx | 0));
      opts.riderFlagColorIdx = clampPal(o.riderFlagColorIdx, DEF.riderFlagColorIdx);
      if (typeof o.riderWheelIdx === 'number') opts.riderWheelIdx = Math.max(0, Math.min(CP.RIDER_WHEELS.length - 1, o.riderWheelIdx | 0));
      opts.riderWheelColorIdx = clampPal(o.riderWheelColorIdx, DEF.riderWheelColorIdx);
      if (typeof o.riderTrailIdx === 'number') opts.riderTrailIdx = Math.max(0, Math.min(CP.RIDER_TRAILS.length - 1, o.riderTrailIdx | 0));
      opts.riderTrailColorIdx = clampPal(o.riderTrailColorIdx, DEF.riderTrailColorIdx);
      if (typeof o.riderBodyIdx === 'number') {
        let bIdx = o.riderBodyIdx | 0;
        if (pVer < 4) {
          if (bIdx === 3) bIdx = 0;
          else if (bIdx === 4) bIdx = 3;
        }
        opts.riderBodyIdx = Math.max(0, Math.min(CP.RIDER_BODIES.length - 1, bIdx));
      }

      if (pVer >= 3) {
        opts.sprayColorIdx = clampPal(o.sprayColorIdx, DEF.sprayColorIdx);
        opts.riderSuitIdx = clampPal(o.riderSuitIdx, DEF.riderSuitIdx);
        opts.riderHeadColorIdx = clampPal(o.riderHeadColorIdx, DEF.riderHeadColorIdx);
        opts.riderHeadgearColorIdx = clampPal(o.riderHeadgearColorIdx, DEF.riderHeadgearColorIdx);
        opts.riderAccessoryColorIdx = clampPal(o.riderAccessoryColorIdx, DEF.riderAccessoryColorIdx);
        if (typeof o.riderHeadgearIdx === 'number') opts.riderHeadgearIdx = Math.max(0, Math.min(CP.RIDER_HEADGEAR.length - 1, o.riderHeadgearIdx | 0));
        if (typeof o.riderAccessoryIdx === 'number') opts.riderAccessoryIdx = Math.max(0, Math.min(CP.RIDER_ACCESSORIES.length - 1, o.riderAccessoryIdx | 0));
        opts.customPaletteVer = 4;
      } else {

        let oldHeadIdx = typeof o.riderHeadIdx === 'number' ? (o.riderHeadIdx | 0) : 0;
        let oldAccent = DEF.riderAccessoryColorIdx;
        if (pVer === 2) {
          opts.sprayColorIdx = clampPal(o.sprayColorIdx, DEF.sprayColorIdx);
          opts.riderSuitIdx = clampPal(o.riderSuitIdx, DEF.riderSuitIdx);
          opts.riderHeadColorIdx = clampPal(o.riderHeadColorIdx, DEF.riderHeadColorIdx);
          oldAccent = clampPal(o.riderAccentIdx, DEF.riderAccessoryColorIdx);
        } else {
          const mapSpray  = [5, 6, 7, 8, 9, 0, 2, 3, 4, 11];
          const mapSuit   = [7, 0, 2, 3, 5, 6, 8, 9, 10, 11];
          const mapHeadC  = [0, 2, 3, 5, 6, 7, 8, 9, 10, 11];
          const mapAccent = [1, 4, 6, 3, 2, 9, 8, 7, 10, 11];
          const mapHeadS  = [0, 2, 3, 4, 5, 6, 7, 9];
          if (typeof o.sprayColorIdx === 'number' && mapSpray[o.sprayColorIdx | 0] !== undefined) opts.sprayColorIdx = mapSpray[o.sprayColorIdx | 0];
          if (typeof o.riderSuitIdx === 'number' && mapSuit[o.riderSuitIdx | 0] !== undefined) opts.riderSuitIdx = mapSuit[o.riderSuitIdx | 0];
          if (typeof o.riderHeadColorIdx === 'number' && mapHeadC[o.riderHeadColorIdx | 0] !== undefined) opts.riderHeadColorIdx = mapHeadC[o.riderHeadColorIdx | 0];
          if (typeof o.riderAccentIdx === 'number' && mapAccent[o.riderAccentIdx | 0] !== undefined) oldAccent = mapAccent[o.riderAccentIdx | 0];
          if (mapHeadS[oldHeadIdx] !== undefined) oldHeadIdx = mapHeadS[oldHeadIdx];
        }
        opts.riderHeadgearColorIdx = opts.riderHeadColorIdx;
        opts.riderAccessoryColorIdx = oldAccent;

        if (oldHeadIdx === 1) { opts.riderHeadgearIdx = 1; }
        else if (oldHeadIdx === 3) { opts.riderHeadgearIdx = 2; }
        else if (oldHeadIdx === 7) { opts.riderHeadgearIdx = 3; opts.riderHeadgearColorIdx = oldAccent; }
        else if (oldHeadIdx === 8) { opts.riderHeadgearIdx = 4; opts.riderHeadgearColorIdx = oldAccent; }
        else if (oldHeadIdx === 2) { opts.riderAccessoryIdx = 1; }
        else if (oldHeadIdx === 4) { opts.riderAccessoryIdx = 2; }
        else if (oldHeadIdx === 5) { opts.riderAccessoryIdx = 3; }
        else if (oldHeadIdx === 6) { opts.riderAccessoryIdx = 4; }
        else if (oldHeadIdx === 9) { opts.riderAccessoryIdx = 5; }
        opts.customPaletteVer = 4;
      }
      if (o.customIds && typeof o.customIds === 'object') {
        opts.customIds = Object.assign({}, o.customIds);
        clampCustomIndicesToPresets();
      } else {
        syncCustomIdsFromIndices();
      }
    } catch (_) {}
  }

  function applyOpts() {
    if (demoReplayMeta && (opts.persp !== demoReplayMeta.perspective || opts.safeSpawn !== demoReplayMeta.safeSpawn)) {
      demoTape = null;
      demoTapePos = 0;
      demoReplayMeta = null;
      bike.demoAI = true;
    }
    const prevPersp = world.perspective;
    world.perspective = opts.persp;
    if (prevPersp !== world.perspective && activeTrack) {
      bike.shiftPerspectiveY(world.perspective);
    }
    world.shadows = opts.shadows;
    const fs = FONT_SIZES[opts.fontSizeIdx] || FONT_SIZES[2];
    document.documentElement.style.setProperty('--fs', String(fs.scale));
    renderer.setFontScale(fs.scale);
    renderer.setGraffitiFx(opts.graffitiFx);
    renderer.setTheme(opts.darkTheme);
    renderer.setCustomization(opts);
    document.body.classList.toggle('theme-dark', opts.darkTheme);
    if (rasterFallback) rasterFallback.hidden = false;
    computeGridDimensions();

    bike.cameraLookAhead = opts.cam;
    renderer.setSmoothCam(opts.smoothCam);
    bike.safeSpawn = opts.safeSpawn;
    const vp = VIEW_PRESETS[opts.viewIdx] || VIEW_PRESETS[0];
    const rm = RENDER_MODES[opts.renderModeIdx] || RENDER_MODES[0];
    renderer.renderMode = rm.id;
    renderer.setBaseHeight(vp.h);
    bike.setViewportSize(Math.min(renderer.w, renderer.h));
    saveOpts();
  }

  function getPoolTracksForDiff(diffIdx) {
    const d = Math.max(0, Math.min(4, diffIdx | 0));
    if (d === 4) return tracks;
    return poolsByDiff[d] || [];
  }

  function getPoolTracks() {
    if (!isDiffUnlocked(opts.diff)) {
      opts.diff = Math.min(3, getEffectiveMaxUnlockedLeague());
      opts.trackIdx = 0;
    }
    return getPoolTracksForDiff(opts.diff);
  }

  function getSelectedTrack() {
    const pool = getPoolTracks();
    if (pool.length === 0) return null;
    if (opts.trackIdx >= pool.length) opts.trackIdx = 0;
    if (opts.trackIdx < 0) opts.trackIdx = pool.length - 1;
    return pool[opts.trackIdx];
  }

  function getRandomTrack(excludeHash) {
    if (tracks.length === 0) return null;
    if (tracks.length === 1) return tracks[0];
    for (let tries = 0; tries < 6; tries++) {
      const cand = tracks[Math.floor(Math.random() * tracks.length)];
      if (cand && cand.hash !== excludeHash) return cand;
    }
    return tracks[Math.floor(Math.random() * tracks.length)];
  }

  function getRandomDemoTrack(excludeHash) {
    if (tracks.length === 0) return null;
    if (botBestByHash.size > 0) {
      for (let tries = 0; tries < 18; tries++) {
        const cand = tracks[Math.floor(Math.random() * tracks.length)];
        if (cand && cand.hash !== excludeHash && isTrackPassedByAI(cand.hash)) {
          return cand;
        }
      }
      const passed = [];
      for (let i = 0; i < tracks.length; i++) {
        const t = tracks[i];
        if (t.hash !== excludeHash && isTrackPassedByAI(t.hash)) passed.push(t);
      }
      if (passed.length > 0) {
        return passed[Math.floor(Math.random() * passed.length)];
      }
    }
    return getRandomTrack(excludeHash);
  }

  function stopMenuDemoReplay() {
    if (demoReplayMeta) {
      restoreUserPhysicsFlags();
    }
    demoMode = false;
    demoTape = null;
    demoTapePos = 0;
    demoReplayMeta = null;
    demoFinishCooldownMs = 0;
    bike.demoAI = false;
    bike.clearInput();
  }

  function showNotice(text, ms) {
    noticeText = _t(text);
    noticeUntil = performance.now() + ms;
  }

  function lockMenuCameraToBike(useCurrentCam) {
    bike.copySnapshot();
    if (useCurrentCam) {
      menuCamTarget = { x: bike.getCamX(), y: bike.getCamY() };
    } else {
      menuCamTarget = {
        x: (bike.snap[0].x << 2) >> 16,
        y: (bike.snap[0].y << 2) >> 16
      };
    }
  }

  function applyDemoTrack(fullTr, replayInfo) {
    activeTrack = fullTr;
    activeFullTrack = fullTr;
    demoMode = true;
    demoTapePos = 0;
    demoFinishCooldownMs = 0;

    if (replayInfo && replayInfo.tape && replayInfo.tape.length >= 2) {
      demoTape = replayInfo.tape;
      demoReplayMeta = replayInfo;
      world.perspective = typeof replayInfo.perspective === 'boolean' ? replayInfo.perspective : opts.persp;
      bike.safeSpawn = typeof replayInfo.safeSpawn === 'boolean' ? replayInfo.safeSpawn : opts.safeSpawn;
      world.loadTrack(fullTr);
      bike.demoAI = false;
      bike.setLeague(Math.max(0, Math.min(3, replayInfo.league | 0)));
      bike.resetBike();
      bike.clearInput();
      bike.commitSnapshot();
    } else {
      demoTape = null;
      demoReplayMeta = null;
      world.perspective = opts.persp;
      bike.safeSpawn = opts.safeSpawn;
      world.loadTrack(fullTr);
      bike.demoAI = true;
      bike.setLeague(opts.league);
      bike.resetBike();
      bike.commitSnapshot();
    }

    lockMenuCameraToBike(false);
    renderer.resetSmoothCam();
    if (currentScreen === 'main') {
      menuSpray.phase = 'drawing';
      menuSpray.elapsedMs = 0;
    }
    accumMs = 0;
  }

  function startDemoAutopilot(track) {
    const tr = track || getRandomDemoTrack(activeTrack ? activeTrack.hash : null) || getSelectedTrack() || tracks[0];
    if (!tr) return;
    const seq = ++trackLoadSeq;
    (async () => {
      const fullTr = tr.points
        ? tr
        : (activeFullTrack && activeFullTrack.hash === tr.hash ? activeFullTrack : await resolveFullTrack(tr));
      if (seq !== trackLoadSeq || !fullTr || mode !== 'menu') return;

      let replayInfo = null;
      if (isTrackPassedByAI(fullTr.hash)) {
        const found = await findSavedAiReplayRecord(fullTr.hash, opts.league);
        if (seq !== trackLoadSeq || mode !== 'menu') return;
        if (found && found.rec && found.rec.rle && found.rec.rle.length >= 2) {
          const tape = GDLevels.decodeTapeRLE(found.rec.rle);
          if (tape && tape.length >= 2) {
            replayInfo = {
              tape,
              league: typeof found.rec.league === 'number' ? (found.rec.league | 0) : 0,
              perspective: typeof found.rec.perspective === 'boolean' ? found.rec.perspective : true,
              safeSpawn: typeof found.rec.safeSpawn === 'boolean' ? found.rec.safeSpawn : true
            };
          }
        }
      }
      applyDemoTrack(fullTr, replayInfo);
    })();
  }

  function startRandomDemoAutopilot() {
    const rnd = getRandomDemoTrack(activeTrack ? activeTrack.hash : null);
    if (rnd) startDemoAutopilot(rnd);
  }

  function applyPlayTrack(fullTr, customNotice, ghostsList) {
    stopBotTest();
    stopMenuDemoReplay();
    activeTrack = fullTr;
    activeFullTrack = fullTr;
    hasActiveRun = true;
    playerInputRec = [];
    setActiveGhosts(ghostsList);
    world.loadTrack(fullTr);
    bike.demoAI = false;
    bike.setLeague(opts.league);
    bike.resetBike();
    bike.commitSnapshot();
    menuCamTarget = null;
    renderer.resetSmoothCam();
    runTimeMs = 0;
    timerRunning = false;
    brokenDeadline = 0;
    brokenRemainingMs = 0;
    waitDeadline = 0;
    accumMs = 0;
    mode = 'play';
    document.body.classList.remove('in-menu');
    menuEl.hidden = true;
    updateLeReturnBtnVisibility();
    lastSubmenuBgTs = 0;
    showNotice(customNotice || fullTr.name, 2400);
  }

  async function startTrackRun(track, customNotice) {
    const tr = track || getSelectedTrack();
    if (!tr) {
      showNotice(isDiffDownloading(opts.diff) ? 'Уровни этой сложности ещё скачиваются...' : 'В этой сложности нет уровней', 2200);
      return;
    }
    const seq = ++trackLoadSeq;
    let fullTr = tr.points ? tr : (activeFullTrack && activeFullTrack.hash === tr.hash ? activeFullTrack : await resolveFullTrack(tr));
    if (seq !== trackLoadSeq || !fullTr) return;
    const ghostsList = (opts.playerGhost || opts.guestGhost || opts.botGhost) ? await loadActiveGhostsForTrack(fullTr) : [];
    if (seq !== trackLoadSeq) return;
    applyPlayTrack(fullTr, customNotice, ghostsList);
  }

  function resumeRun() {
    if (!hasActiveRun) return;
    if (demoMode) stopMenuDemoReplay();
    bike.demoAI = false;
    menuCamTarget = null;
    if (!botActive && brokenRemainingMs > 0) {
      brokenDeadline = performance.now() + brokenRemainingMs;
      brokenRemainingMs = 0;
    }
    mode = botActive ? 'bot_play' : 'play';
    document.body.classList.remove('in-menu');
    menuEl.hidden = true;
    updateLeReturnBtnVisibility();
  }

  function restoreUserPhysicsFlags() {
    world.perspective = opts.persp;
    bike.safeSpawn = opts.safeSpawn;
  }

  function stopBotTest() {
    if (playerReplayMode) {
      restoreUserPhysicsFlags();
    }
    botActive = false;
    playerReplayMode = false;
    botTape = null;
    botTapePos = 0;
    botCurKeys = { gas: false, brake: false, back: false, fwd: false };
    bike.clearInput();
  }

  async function findSavedAiReplayRecord(trackHash, preferredLeague) {
    if (!trackHash) return null;
    const aiId = AI_BOT_ID;
    const pref = Math.max(0, Math.min(3, preferredLeague | 0));
    const exact = await idbGet(`${GHOST_B_PREFIX}${trackHash}_${pref}_${aiId}`);
    if (exact && exact.rle && exact.rle.length >= 2) {
      return { rec: exact, exactLeague: true };
    }
    let bestAny = null;
    for (let lg = 0; lg < 4; lg++) {
      if (lg === pref) continue;
      const cand = await idbGet(`${GHOST_B_PREFIX}${trackHash}_${lg}_${aiId}`);
      if (cand && cand.rle && cand.rle.length >= 2) {
        if (!bestAny || (cand.cs | 0) < (bestAny.cs | 0)) {
          bestAny = cand;
        }
      }
    }
    if (bestAny) return { rec: bestAny, exactLeague: false };
    return null;
  }

  async function startPlayerFinishReplay() {
    const info = lastFinishInfo;
    if (!info || !info.track || !info.tape || info.tape.length < 2) {
      showNotice('Запись повтора недоступна', 1800);
      return;
    }
    stopBotTest();
    stopMenuDemoReplay();

    const seq = ++trackLoadSeq;
    const tr = info.track;
    const fullTr = tr.points ? tr : await resolveFullTrack(tr);
    if (seq !== trackLoadSeq || !fullTr) return;

    const replayLeague = Math.max(0, Math.min(3, info.league | 0));
    world.perspective = typeof info.perspective === 'boolean' ? info.perspective : opts.persp;
    bike.safeSpawn = typeof info.safeSpawn === 'boolean' ? info.safeSpawn : opts.safeSpawn;
    playerReplayMode = true;

    const pName = info.playerName || getPlayerDisplayName();
    activeTrack = fullTr;
    activeFullTrack = fullTr;
    setActiveGhosts([]);
    hasActiveRun = true;
    botActive = true;
    botTape = info.tape;
    botTapePos = 0;
    botCurKeys = { gas: false, brake: false, back: false, fwd: false };
    botLastResult = {
      isReplay: true,
      isPlayerReplay: true,
      recordedCs: info.timeCs | 0,
      league: replayLeague,
      playerName: pName
    };

    world.loadTrack(fullTr);
    bike.demoAI = false;
    bike.setLeague(replayLeague);
    bike.resetBike();
    bike.clearInput();
    bike.commitSnapshot();

    menuCamTarget = null;
    renderer.resetSmoothCam();
    runTimeMs = 0;
    timerRunning = false;
    brokenDeadline = 0;
    brokenRemainingMs = 0;
    waitDeadline = 0;
    accumMs = 0;
    mode = 'bot_play';
    document.body.classList.remove('in-menu');
    menuEl.hidden = true;
    updateLeReturnBtnVisibility();

    const lgName = GDPhysics.LEAGUE_NAMES[replayLeague];
    const recStr = typeof info.timeCs === 'number' ? ` (${fmtCs(info.timeCs | 0)})` : '';
    showNotice(`Повтор · ${pName} · ${lgName}${recStr}`, 2400);
  }

  async function exportLastFinishReplayAsync() {
    const info = lastFinishInfo;
    if (busyOp || !info || !info.track || !info.tape || info.tape.length < 2) {
      showNotice('Нет записи повтора для выгрузки', 1800);
      return;
    }
    busyOp = true;
    try {
      setBusy('Сохранение повтора...');
      const tr = info.track;
      const rle = GDLevels.encodeTapeRLE(info.tape);
      const pName = info.playerName || getPlayerDisplayName();
      const lg = Math.max(0, Math.min(3, info.league | 0));
      const csVal = info.timeCs | 0;
      const entries = {};
      entries[tr.hash] = {
        name: tr.name,
        records: [{ league: lg, cs: csVal, name: pName }],
        ghosts: [{
          league: lg,
          cs: csVal,
          playerName: pName,
          perspective: typeof info.perspective === 'boolean' ? info.perspective : true,
          safeSpawn: typeof info.safeSpawn === 'boolean' ? info.safeSpawn : true,
          rle: GDLevels.bytesToBase64(rle)
        }]
      };
      const payload = {
        format: 'graffiti-defied-player-runs',
        version: 1,
        playerName: pName,
        exportedAt: new Date().toISOString(),
        trackCount: 1,
        recordCount: 1,
        ghostCount: 1,
        entries
      };
      const fileName = `${sanitizeFilename(tr.name)}_replay.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      downloadBlob(blob, fileName);
      showNotice(`Сохранён ${fileName} в Загрузки`, 2600);
    } catch (err) {
      showNotice(`Ошибка экспорта: ${err && err.message ? err.message : err}`, 2600);
    } finally {
      busyOp = false;
      setBusy('');
    }
  }

  function finishPlayerReplayRun() {
    restoreUserPhysicsFlags();
    botActive = false;
    playerReplayMode = false;
    hasActiveRun = false;
    botTape = null;
    botTapePos = 0;
    botCurKeys = { gas: false, brake: false, back: false, fwd: false };
    bike.clearInput();
    openMenuScreen('finish', false, false);
  }

  function updateLeReturnBtnVisibility() {
    if (leReturnBtn) {
      leReturnBtn.hidden = !(editorTestDriveActive && mode === 'play');
    }
  }

  function returnToLevelEditorFromTest() {
    editorTestDriveActive = false;
    hasActiveRun = false;
    updateLeReturnBtnVisibility();
    openLevelEditorUI();
  }

  function openLevelEditorUI(initialTrack) {
    if (!editorsApi) return;
    stopBotTest();
    stopMenuDemoReplay();
    editorTestDriveActive = false;
    updateLeReturnBtnVisibility();
    mode = 'editor';
    menuEl.hidden = true;
    editorsApi.openLevelEditor(initialTrack || null);
  }

  function openCustomEditorUI(existingMod) {
    if (!editorsApi) return;
    stopMenuDemoReplay();
    if (!existingMod && getActiveProfileName()) {
      const ceAuth = document.getElementById('gd-ce-author');
      if (ceAuth && !ceAuth.value.trim()) ceAuth.value = getActiveProfileName();
    }
    stopBotTest();
    editorTestDriveActive = false;
    updateLeReturnBtnVisibility();
    mode = 'editor';
    menuEl.hidden = true;
    editorsApi.openCustomEditor(existingMod || null);
  }

  function openMenuScreen(screenId, pushCurrent, startDemoIfNeeded) {
    if (screenId !== 'pause' && screenId !== 'finish' && screenId !== 'options' && screenId !== 'help' && !screenId.startsWith('help_')) {
      editorTestDriveActive = false;
    }
    updateLeReturnBtnVisibility();
    if (pushCurrent) {
      screenStack.push({ id: currentScreen, selectedIdx });
    } else if (screenId === 'main' || screenId === 'pause' || screenId === 'finish') {
      screenStack = [];
    }
    currentScreen = screenId;
    selectedIdx = 0;
    if (screenId === 'pick_track') {
      computeGridDimensions();
      trackSearchQuery = '';
      trackFavTab = false;
      searchCache = { key: null, diff: -1, fav: false, favVer: -1, indices: null };
      if (trackSearchEl) trackSearchEl.value = '';
      const pool = getPoolTracks();
      const safeIdx = Math.max(0, Math.min(pool.length - 1, opts.trackIdx | 0));
      trackPage = Math.floor(safeIdx / tracksPerPage);
      selectedIdx = safeIdx % tracksPerPage;
    }
    mode = 'menu';
    document.body.classList.add('in-menu');
    menuEl.hidden = false;

    if (screenId === 'main') {
      menuSpray.phase = 'loading_next';
      menuSpray.elapsedMs = 0;
      if (tracks.length > 0) {
        startRandomDemoAutopilot();
      } else {
        resetMainMenuSpray();
      }
    } else if (startDemoIfNeeded || screenId === 'play') {
      if (!demoMode || !activeTrack) {
        startRandomDemoAutopilot();
      } else if (!menuCamTarget) {
        lockMenuCameraToBike(false);
      }
    } else if (!menuCamTarget && activeTrack) {
      lockMenuCameraToBike(true);
    }
    renderMenu();
  }

  function goBack() {
    if (currentScreen === 'pause' || currentScreen === 'bot_pause') {
      resumeRun();
      return;
    }
    if (currentScreen === 'finish') {
      hasActiveRun = false;
      openMenuScreen('play', false, true);
      return;
    }

    if (screenStack.length > 0) {
      const prev = screenStack.pop();
      if ((prev.id === 'pause' || prev.id === 'bot_pause') && !hasActiveRun) {
        openMenuScreen('play', false, true);
        return;
      }
      currentScreen = prev.id;
      selectedIdx = prev.selectedIdx;
      if (currentScreen === 'main' && demoMode && tracks.length > 0) {
        menuSpray.phase = 'loading_next';
        menuSpray.elapsedMs = 0;
        startRandomDemoAutopilot();
      }
      renderMenu();
    } else if (currentScreen !== 'main') {
      openMenuScreen('main', false, true);
    }
  }

  function requestDeleteTrack(track, origin) {
    if (!track || busyOp) return;
    if (tracks.length <= 1) {
      showNotice('Нельзя удалить последнюю трассу', 2000);
      return;
    }
    pendingDelete = { track, origin };
    openMenuScreen('confirm_delete_track', true, false);
  }

  function executePendingDelete() {
    const req = pendingDelete;
    pendingDelete = null;
    if (!req || !req.track) { goBack(); return; }

    const target = req.track;
    const globalIdx = tracks.findIndex((t) => t.hash === target.hash);
    if (globalIdx < 0) { goBack(); return; }

    const prevPool = getPoolTracks();
    const prevPoolIdx = prevPool.findIndex((t) => t.hash === target.hash);
    const removedMeta = tracks[globalIdx];

    tracks.splice(globalIdx, 1);
    deletedHashes.add(target.hash);

    rebuildIndexes();
    scheduleSaveMetaV2();
    saveDeletedHashes();

    const nextPool = getPoolTracks();
    const nextIdx = nextPool.length > 0
      ? Math.max(0, Math.min(nextPool.length - 1, prevPoolIdx >= 0 ? prevPoolIdx : opts.trackIdx))
      : 0;
    opts.trackIdx = nextIdx;
    saveOpts();
    const nextTrack = nextPool[nextIdx] || null;

    lastModsSummary = `Удалена трасса «${target.name}» (${target.source || 'mods/levels'}). Осталось трасс: ${tracks.length}.`;

    if (req.origin === 'mods_levels') {
      selectedModLevelHash = '';
      while (screenStack.length > 0 && screenStack[screenStack.length - 1].id !== 'mods_levels') {
        screenStack.pop();
      }
      if (screenStack.length > 0) screenStack.pop();
      openMenuScreen('mods_levels', false, true);
      return;
    }

    screenStack = [];
    hasActiveRun = false;
    if (nextTrack) startDemoAutopilot(nextTrack);
    openMenuScreen('play', false, true);
  }

  async function importDroppedFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    if (busyOp) {
      showNotice('Дождитесь завершения текущей операции', 1800);
      return;
    }
    const modItemFiles = [];
    const replayFiles = [];
    const modLevelFiles = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const low = f.name.toLowerCase();
      if (low.endsWith('.json')) {
        try {
          const txt = await f.text();
          const peek = JSON.parse(txt);
          const isModArray = Array.isArray(peek) && peek.length > 0 && peek[0] && typeof peek[0] === 'object' && peek[0].category && Array.isArray(peek[0].shapes);
          if (peek && (peek.format === 'graffiti-defied-custom-mod' || (peek.category && Array.isArray(peek.shapes)) || isModArray)) {
            modItemFiles.push(f);
            continue;
          }
          if (peek && (peek.format === 'graffiti-defied-player-runs' || peek.format === 'graffiti-defied-all-runs' || (Array.isArray(peek.tracks) && peek.tracks.some((t) => t && t.player)))) {
            replayFiles.push(f);
            continue;
          }
        } catch (_) {}
      }
      modLevelFiles.push(f);
    }
    if (modItemFiles.length > 0) await importModFiles(modItemFiles);
    if (replayFiles.length > 0) await importGuestReplayFiles(replayFiles);
    if (modLevelFiles.length > 0) await importModLevelFiles(modLevelFiles);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function drawHelmetCursor(cv) {
    if (!cv) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const ang = (helmetFrame / 30) * Math.PI * 2;
    c.save();
    c.translate(cv.width / 2, cv.height / 2);
    c.rotate(ang);
    const hIdx = opts.riderHeadgearIdx > 0 ? opts.riderHeadgearColorIdx : opts.riderHeadColorIdx;
    const hPres = GDRenderer.CUSTOM_PRESETS.PALETTE_COLORS[hIdx] || GDRenderer.CUSTOM_PRESETS.PALETTE_COLORS[0];
    c.fillStyle = hPres.swatch;
    c.beginPath();
    c.arc(0, 0, 7.2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = opts.darkTheme ? '#f8fafc' : '#111111';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#ffffff';
    c.fillRect(1, -3, 6, 5);
    c.strokeRect(1, -3, 6, 5);
    c.restore();
  }

  function buildScreen(id) {
    const tr = getSelectedTrack();
    const onOff = (b) => (b ? 'Вкл.' : 'Выкл.');

    if (id === 'main') {
      const activeModCount = customMods.filter((m) => m.enabled).length;
      const pName = getActiveProfileName();
      return {
        title: 'Главное меню',
        meta: 'Релиз специально для https://vzvxv.github.io/Graffiti-Defied',
        backLabel: '',
        items: [
          { label: 'Меню игры>', act: () => openMenuScreen('play', true, true) },
          {
            label: 'Профиль:',
            value: pName ? pName : 'Введите имя>',
            valCls: pName ? 'player-rec-name' : 'profile-empty',
            act: () => openProfileModal(!pName)
          },
          {
            label: 'Загрузить чужой повтор>',
            value: guestGhostCountCache > 0 ? `(${guestGhostCountCache})` : '',
            act: () => { if (!busyOp && guestReplayInput) guestReplayInput.click(); }
          },
          { label: 'Кастомизация>', act: () => openMenuScreen('customize', true, false) },
          {
            label: 'Моды>',
            value: customMods.length > 0 ? `(${activeModCount}/${customMods.length})` : '',
            act: () => openMenuScreen('mods', true, false)
          },
          { label: 'Редакторы>', act: () => openMenuScreen('editors', true, false) },
          { label: 'Опции>', act: () => openMenuScreen('options', true, false) },
          { label: 'Помощь>', act: () => openMenuScreen('help', true, false) },
          { label: 'Об игре>', act: () => openMenuScreen('about', true, false) },
          { label: 'Выход', act: () => openMenuScreen('confirm_exit', true, false) }
        ]
      };
    }

    if (id === 'confirm_exit') {
      return {
        title: 'Выйти из игры?',
        backLabel: 'Назад',
        items: [
          { info: true, label: 'Все настройки, рекорды и загруженные уровни уже сохранены.' },
          { label: 'Нет', act: () => goBack() },
          { label: 'Да, выйти', cls: 'danger', act: () => exitGame() }
        ]
      };
    }

    if (id === 'play') {
      const pool = getPoolTracks();
      const effMax = getEffectiveMaxUnlockedLeague();
      return {
        title: 'Игровое меню',
        backLabel: 'Назад',
        items: [
          { label: 'Начать>', act: () => startTrackRun(tr) },
          {
            label: 'Сложность:',
            value: (() => {
              const base = effMax < 3
                ? `${DIFF_LABELS[opts.diff]} (${Math.min(4, effMax + 1)}/4)`
                : DIFF_LABELS[opts.diff];
              return isDiffDownloading(opts.diff) ? `${base} · докачка...` : base;
            })(),
            step: (dir) => {
              const unlocked = getUnlockedDiffList();
              if (unlocked.length <= 1) return;
              const curPos = Math.max(0, unlocked.indexOf(opts.diff));
              opts.diff = unlocked[(curPos + dir + unlocked.length) % unlocked.length];
              opts.trackIdx = 0;
              saveOpts();
              startDemoAutopilot(getSelectedTrack());
              renderMenu();
            },
            act: () => openMenuScreen('pick_diff', true, false)
          },
          {
            label: 'Уровень:',
            value: tr
              ? (isDiffDownloading(opts.diff)
                ? `${tr.name} (${opts.trackIdx + 1}/${pool.length} · скачивается ещё...)`
                : `${tr.name} (${opts.trackIdx + 1}/${pool.length})`)
              : (isDiffDownloading(opts.diff) ? 'Скачивается...' : '—'),
            step: (dir) => {
              if (pool.length === 0) return;
              opts.trackIdx = (opts.trackIdx + dir + pool.length) % pool.length;
              saveOpts();
              startDemoAutopilot(getSelectedTrack());
              renderMenu();
            },
            act: () => openMenuScreen('pick_track', true, false)
          },
          {
            label: 'Мощность мотоцикла:',
            value: effMax < 3
              ? `${GDPhysics.LEAGUE_NAMES[opts.league]} (${effMax + 1}/4)`
              : GDPhysics.LEAGUE_NAMES[opts.league],
            step: (dir) => {
              const unlockedCount = effMax + 1;
              if (unlockedCount <= 1) return;
              opts.league = (opts.league + dir + unlockedCount) % unlockedCount;
              saveOpts();
              bike.setLeague(opts.league);
              renderMenu();
            },
            act: () => openMenuScreen('pick_league', true, false)
          },
          {
            label: 'Рекорды уровня>',
            act: () => {
              recordsLeague = opts.league;
              openMenuScreen('records', true, false);
            }
          },
          { label: 'В Главное меню', act: () => openMenuScreen('main', false, true) }
        ]
      };
    }

    if (id === 'pick_diff') {
      const effMax = getEffectiveMaxUnlockedLeague();
      const items = DIFF_LABELS.map((lbl, idx) => {
        if (isDiffUnlocked(idx)) {
          const totalCnt = diffCounts[idx] || 0;
          const expCnt = getExpectedDiffCount(idx);
          const dlNow = isDiffDownloading(idx);
          const doneCnt = completedByDiff[idx].size;
          const tgt = getCategoryTarget(idx);
          const nextLocked = idx < 3 && effMax < idx + 1;
          let val;
          if (dlNow) {
            val = totalCnt === 0
              ? `Скачивается... (0 / ${expCnt})`
              : `(${totalCnt} / ${expCnt} · скачивается...)`;
          } else {
            val = nextLocked
              ? `(${totalCnt} · ✓ ${Math.min(doneCnt, tgt)}/${tgt})`
              : (doneCnt > 0 ? `(${totalCnt} · ✓ ${doneCnt})` : `(${totalCnt})`);
          }
          return {
            label: lbl,
            cls: (dlNow && totalCnt === 0) ? 'bot-rec' : (idx === 3 ? 'danger' : ''),
            value: val + (idx === opts.diff ? ' ✓' : ''),
            act: () => {
              if (dlNow && totalCnt === 0) {
                showNotice(`Уровни сложности «${lbl}» ещё скачиваются...`, 2200);
                return;
              }
              opts.diff = idx;
              opts.trackIdx = 0;
              saveOpts();
              startDemoAutopilot(getSelectedTrack());
              goBack();
            }
          };
        }
        let reqText = '';
        if (idx === 1) {
          const done0 = completedByDiff[0].size;
          const tgt0 = getCategoryTarget(0);
          reqText = `Пройдите «${DIFF_LABELS[0]}»: ${done0} / ${tgt0}`;
        } else if (idx === 2) {
          const done1 = completedByDiff[1].size;
          const tgt1 = getCategoryTarget(1);
          reqText = maxUnlockedLeague < 1
            ? `Пройдите предыдущую сложность («${DIFF_LABELS[1]}»)`
            : `Пройдите «${DIFF_LABELS[1]}»: ${done1} / ${tgt1}`;
        } else {
          const done2 = completedByDiff[2].size;
          const tgt2 = getCategoryTarget(2);
          reqText = maxUnlockedLeague < 2
            ? `Пройдите предыдущую сложность («${DIFF_LABELS[2]}»)`
            : `Пройдите «${DIFF_LABELS[2]}»: ${done2} / ${tgt2} (с 325cc)`;
        }
        return {
          info: true,
          cls: 'locked',
          label: lbl,
          value: `Закрыто · ${reqText}`
        };
      });
      if (effMax < 3) {
        items.push({
          info: true,
          cls: 'muted',
          label: `Пройдите по ${UNLOCK_REQ} ${pluralRu(UNLOCK_REQ, 'уникальному уровню', 'уникальных уровня', 'любых уникальных уровней')} в текущей сложности (Легко → Сложно → Про → Вызов богов), чтобы открыть следующую сложность и мощность мотоцикла (вплоть до 325cc).`
        });
      }
      items.push({ label: 'Назад', act: () => goBack() });
      return {
        title: 'Сложность:',
        backLabel: 'Назад',
        initialIdx: isDiffUnlocked(opts.diff) ? opts.diff : 0,
        items
      };
    }

    if (id === 'pick_track') {
      const pool = getPoolTracks();
      const favInPoolCount = countFavoritesInPool(pool);
      const qRaw = trackSearchQuery.trim();
      let totalFiltered = pool.length;
      let matchedIndices = null;

      if (qRaw || trackFavTab) {
        if (
          searchCache.key === qRaw &&
          searchCache.diff === opts.diff &&
          searchCache.fav === trackFavTab &&
          searchCache.favVer === favVersion &&
          searchCache.indices
        ) {
          matchedIndices = searchCache.indices;
        } else {
          const qLow = qRaw.toLowerCase();
          const numMatch = qRaw ? qRaw.match(/^#?(\d+)$/) : null;
          const targetNum = numMatch ? parseInt(numMatch[1], 10) : -1;
          matchedIndices = [];
          for (let idx = 0; idx < pool.length; idx++) {
            const t = pool[idx];
            if (trackFavTab && !favoriteHashes.has(t.hash)) continue;
            if (qRaw) {
              if (
                targetNum !== idx + 1 &&
                !t.name.toLowerCase().includes(qLow) &&
                !(t.source && t.source.toLowerCase().includes(qLow))
              ) {
                continue;
              }
            }
            matchedIndices.push(idx);
          }
          searchCache = { key: qRaw, diff: opts.diff, fav: trackFavTab, favVer: favVersion, indices: matchedIndices };
        }
        totalFiltered = matchedIndices.length;
      }

      trackTotalPages = Math.max(1, Math.ceil(totalFiltered / tracksPerPage));
      if (trackPage >= trackTotalPages) trackPage = trackTotalPages - 1;
      if (trackPage < 0) trackPage = 0;

      const start = trackPage * tracksPerPage;
      const end = Math.min(totalFiltered, start + tracksPerPage);
      const items = [];
      for (let pos = start; pos < end; pos++) {
        const origIdx = matchedIndices ? matchedIndices[pos] : pos;
        const t = pool[origIdx];
        const isFav = isFavoriteTrack(t.hash);
        const recs = getRecords(t.hash, opts.league);
        const playerDone = recs.length > 0 || isTrackCompleted(t);
        const botMarksInfo = getTrackBotMarks(t.hash);
        const botLeagueRecs = getBotRecords(t.hash, opts.league);
        const botBest = botBestByHash.get(t.hash) || null;
        const botTimeEntry = botLeagueRecs.length > 0 ? botLeagueRecs[0] : botBest;

        let valText = '';
        let valCls = '';
        if (playerDone) {
          valText = recs.length ? `✓ ${fmtCs(recs[0])}` : '✓';
        } else if (botMarksInfo.hasPass && botTimeEntry) {
          valText = fmtCs(botTimeEntry.cs);
          valCls = 'bot-val';
        }

        let tip = `#${origIdx + 1} ${t.name} (${t.source || 'levels.mrg'})`;
        if (isFav) tip += ' · ★ В избранном (ПКМ — убрать)';
        else tip += ' · ПКМ — в избранное ★';
        if (botMarksInfo.summaryText) {
          tip += ` · ${botMarksInfo.summaryText}`;
        }

        const itemIdxInPage = pos - start;
        items.push({
          num: origIdx + 1,
          origIdx,
          trackRef: t,
          isFav,
          cls: isFav ? 'is-fav' : '',
          label: t.name,
          tooltip: tip,
          value: valText,
          valCls,
          botMarks: botMarksInfo.marks,
          act: () => {
            opts.trackIdx = origIdx;
            saveOpts();
            startDemoAutopilot(t);
            goBack();
          },
          onRightClick: () => {
            toggleFavoriteTrack(t);
            selectedIdx = itemIdxInPage;
            menuItemsEl.dataset.keepSel = '1';
            renderMenu();
            delete menuItemsEl.dataset.keepSel;
          }
        });
      }

      const diffDlNow = isDiffDownloading(opts.diff);
      const expDiffCnt = getExpectedDiffCount(opts.diff);
      if (diffDlNow && !trackFavTab && !qRaw && trackPage === trackTotalPages - 1 && items.length > 0 && items.length < tracksPerPage) {
        items.push({
          info: true,
          cls: 'downloading-cell',
          label: 'Ещё скачиваются уровни...',
          value: `${pool.length} / ${expDiffCnt}`,
          tooltip: 'Остальные уровни этой сложности сейчас докачиваются в фоне'
        });
      }

      let metaText = '';
      if (totalFiltered === 0) {
        if (diffDlNow && !trackFavTab && !qRaw) {
          metaText = `Скачивается... (0 / ${expDiffCnt})`;
        } else {
          metaText = trackFavTab ? (qRaw ? 'В избранном ничего не найдено' : 'В избранном пока пусто') : 'Ничего не найдено';
        }
      } else if (trackFavTab) {
        metaText = `★ ${start + 1}–${end} из ${totalFiltered}` + (qRaw ? ` (в избранном: ${favInPoolCount})` : '');
      } else {
        metaText = `${start + 1}–${end} из ${totalFiltered}` + (qRaw ? ` (всего ${pool.length})` : '');
      }
      if (diffDlNow && totalFiltered > 0) {
        metaText += ` · скачивается (${pool.length}/${expDiffCnt})`;
      }

      const emptyText = trackFavTab
        ? (qRaw
          ? 'В избранном ничего не найдено по этому запросу.'
          : 'В избранном пока пусто. Нажмите ПКМ по любому уровню во вкладке «Все уровни», чтобы добавить его ★')
        : (diffDlNow
          ? (qRaw
            ? `Пока не найдено — уровни ещё скачиваются (${pool.length} / ${expDiffCnt}). Попробуйте чуть позже.`
            : `Уровни сложности «${DIFF_LABELS[opts.diff]}» ещё скачиваются... Подождите немного.`)
          : 'Уровни не найдены. Очистите поиск или выберите другую сложность.');

      return {
        title: `Уровень (${DIFF_LABELS[opts.diff]}):`,
        meta: metaText,
        gridMode: true,
        backLabel: 'Назад',
        filteredCount: totalFiltered,
        favCount: favInPoolCount,
        totalPoolCount: pool.length,
        emptyText,
        items
      };
    }

    if (id === 'pick_league') {
      const items = GDPhysics.LEAGUE_NAMES.map((lbl, idx) => {
        if (isLeagueUnlocked(idx)) {
          return {
            label: lbl,
            value: idx === opts.league ? '✓' : '',
            act: () => {
              opts.league = idx;
              saveOpts();
              bike.setLeague(opts.league);
              goBack();
            }
          };
        }
        const reqDiff = idx - 1;
        const done = completedByDiff[reqDiff].size;
        const tgt = getCategoryTarget(reqDiff);
        const diffName = DIFF_LABELS[reqDiff];
        const prevName = GDPhysics.LEAGUE_NAMES[idx - 1];
        const reqText = !isLeagueUnlocked(idx - 1)
          ? `Откройте ${prevName} и пройдите «${diffName}»`
          : `Пройдите «${diffName}»: ${done} / ${tgt}`;
        return {
          info: true,
          cls: 'locked',
          label: lbl,
          value: `Закрыто · ${reqText}`
        };
      });
      const effMax = getEffectiveMaxUnlockedLeague();
      if (effMax < 3) {
        items.push({
          info: true,
          cls: 'muted',
          label: `Пройдите по ${UNLOCK_REQ} ${pluralRu(UNLOCK_REQ, 'уникальному уровню', 'уникальных уровня', 'любых уникальных уровней')} в каждой сложности (Легко → Сложно → Про), чтобы открыть более мощные мотоциклы.`
        });
      }
      items.push({ label: 'Назад', act: () => goBack() });
      return {
        title: 'Мощность мотоцикла:',
        backLabel: 'Назад',
        initialIdx: Math.min(opts.league, effMax),
        items
      };
    }

    if (id === 'records') {
      const curTr = tr || tracks[0];
      const combined = curTr ? getCombinedRecords(curTr.hash, recordsLeague) : [];
      const botMarksInfo = curTr ? getTrackBotMarks(curTr.hash) : { marks: [], summaryText: '' };
            const items = [
        { info: true, label: curTr ? curTr.name : '—', cls: 'accent', botMarks: botMarksInfo.marks },
        {
          label: 'МОЩНОСТЬ МОТОЦИКЛА:',
          value: GDPhysics.LEAGUE_NAMES[recordsLeague],
          step: (dir) => {
            recordsLeague = (recordsLeague + dir + 4) % 4;
            renderMenu();
          },
          act: () => {
            recordsLeague = (recordsLeague + 1) % 4;
            renderMenu();
          }
        }
      ];
      if (combined.length === 0) {
        items.push({ info: true, label: 'Рекордов нет', cls: 'muted' });
      } else {
        combined.forEach((entry, idx) => {
          if (entry.isBot) {
            const bCfg = getAiBotInfo();
            items.push({
              info: true,
              medal: 'AI',
              cls: 'bot-rec',
              label: `${idx + 1}. ${fmtCs(entry.cs)}`,
              value: bCfg.name,
              botMarks: [{ char: '✓', cls: bCfg.cls, title: bCfg.name }]
            });
          } else {
            items.push({
              info: true,
              label: `${idx + 1}. ${fmtCs(entry.cs)}`,
              value: entry.name || getPlayerDisplayName(),
              valCls: 'player-rec-name'
            });
          }
        });
      }
      if (botMarksInfo.summaryText) {
        items.push({ info: true, cls: 'muted', label: `Статус: ${botMarksInfo.summaryText}` });
      }
      items.push({ label: 'Назад', act: () => goBack() });
      return { title: 'Рекорды уровня', backLabel: 'Назад', items };
    }

    if (id === 'confirm_delete_track') {
      const trDel = pendingDelete && pendingDelete.track;
      const diffName = trDel ? (GDLevels.DIFF_NAMES[trDel.difficulty] || '') : '';
      const ptCnt = trDel ? (trDel.pointCount || (trDel.points ? trDel.points.length : 0)) : 0;
      return {
        title: 'Удалить уровень?',
        backLabel: 'Назад',
        items: [
          {
            info: true,
            label: trDel
              ? `«${trDel.name}» (${diffName}, ${ptCnt} тчк, ${trDel.source || 'levels.mrg'})`
              : 'Выбранная трасса',
            cls: 'accent'
          },
          {
            info: true,
            label: 'Пользовательский уровень будет удалён из списка игры.',
            cls: 'muted'
          },
          { label: 'Да, удалить', cls: 'danger', act: () => executePendingDelete() },
          { label: 'Нет, оставить', act: () => { pendingDelete = null; goBack(); } }
        ]
      };
    }

    if (id === 'mods') {
      const catNames = {};
      GDRenderer.MOD_CATEGORIES.forEach((c) => { catNames[c.id] = c.name; });
      const activeCnt = customMods.filter((m) => m.enabled).length;
      const modLvls = getModLevelTracks();
      const items = [];

      if (customMods.length > 0) {
        items.push({ info: true, cls: 'muted', label: `Украшения (mods/items) · активно ${activeCnt} из ${customMods.length}` });
        customMods.forEach((m) => {
          const toggleMod = () => {
            m.enabled = !m.enabled;
            saveCustomMods();
            menuItemsEl.dataset.keepSel = '1';
            renderMenu();
            delete menuItemsEl.dataset.keepSel;
          };
          items.push({
            label: m.name,
            value: `${catNames[m.category] || m.category} · ${m.enabled ? 'Вкл.' : 'Выкл.'}`,
            step: () => toggleMod(),
            act: () => {
              selectedModId = m.id;
              openMenuScreen('mod_detail', true, false);
            }
          });
        });
      }

      if (modLvls.length > 0) {
        items.push({
          label: 'Пользовательские уровни (mods/levels)>',
          value: `${modLvls.length} ${pluralRu(modLvls.length, 'уровень', 'уровня', 'уровней')}`,
          act: () => openMenuScreen('mods_levels', true, false)
        });
      }

      if (customMods.length === 0 && modLvls.length === 0) {
        items.push({
          info: true,
          cls: 'muted',
          label: 'Установленных модов пока нет. Загрузите файлы через «Параметры модов» или перетащите .json / .mrg на окно игры.'
        });
      }

      items.push({ info: true, sep: true, label: '' });

      items.push(
        {
          label: 'Параметры модов>',
          value: modsDirHandle ? `папка ${modsDirHandle.name}/` : 'загрузка и папка mods/',
          act: () => openMenuScreen('mods_settings', true, false)
        },
        { label: 'Назад', act: () => goBack() }
      );

      return {
        title: 'Моды',
        meta: `Украшения: ${activeCnt}/${customMods.length} · Уровни: ${modLvls.length}`,
        backLabel: 'Назад',
        items
      };
    }

    if (id === 'mods_settings') {
      const hasFs = typeof window.showDirectoryPicker === 'function';
      const folderStatus = modsDirHandle
        ? `Подключена папка «${modsDirHandle.name}/» (подпапки levels и items)`
        : 'Локальная папка mods/ не подключена (можно выбрать папку или загружать файлы вручную)';
      const items = [
        { info: true, cls: 'muted', label: lastModsSummary || folderStatus }
      ];
      if (hasFs) {
        items.push({
          label: modsDirHandle ? 'Сменить папку mods/>' : 'Подключить папку mods/>',
          value: modsDirHandle ? `${modsDirHandle.name}/` : 'levels + items',
          act: () => pickModsFolder()
        });
        if (modsDirHandle) {
          items.push({
            label: 'Пересканировать mods/levels и mods/items',
            act: () => scanConnectedModsFolder(false)
          });
        }
      }
      items.push(
        { info: true, sep: true, label: '' },
        { label: 'Загрузить украшения (mods/items/*.json)>', act: () => { if (modFileInput) modFileInput.click(); } },
        { label: 'Загрузить уровни (mods/levels/*.mrg, *.json)>', act: () => { if (modLevelFileInput) modLevelFileInput.click(); } },
        { label: 'Скачать пример украшения (.json)', act: () => downloadSampleModJson() }
      );
      if (customMods.length > 0) {
        items.push(
          { info: true, sep: true, label: '' },
          {
            label: 'Удалить все украшения',
            cls: 'danger',
            act: () => {
              customMods = [];
              saveCustomMods();
              lastModsSummary = 'Все пользовательские украшения удалены.';
              renderMenu();
            }
          }
        );
      }
      items.push({ label: 'Назад', act: () => goBack() });
      return {
        title: 'Параметры модов',
        backLabel: 'Назад',
        items
      };
    }

    if (id === 'mods_levels') {
      const modLvls = getModLevelTracks();
      const items = [];
      if (modLvls.length === 0) {
        items.push({ info: true, cls: 'muted', label: 'Пользовательских уровней в mods/levels пока нет.' });
      } else {
        modLvls.forEach((trM) => {
          const dName = DIFF_LABELS[Math.max(0, Math.min(3, trM.difficulty | 0))];
          items.push({
            label: trM.name,
            value: `${dName} · ${trM.pointCount || 0} тчк`,
            act: () => {
              selectedModLevelHash = trM.hash;
              openMenuScreen('mod_level_detail', true, false);
            }
          });
        });
      }
      items.push({ info: true, sep: true, label: '' });
      items.push({ label: 'Назад', act: () => goBack() });
      return {
        title: 'Уровни (mods/levels)',
        meta: `${modLvls.length} ${pluralRu(modLvls.length, 'уровень', 'уровня', 'уровней')}`,
        backLabel: 'Назад',
        items
      };
    }

    if (id === 'mod_level_detail') {
      const trM = tracks.find((x) => x.hash === selectedModLevelHash);
      if (!trM) {
        return { title: 'Уровень', backLabel: 'Назад', items: [{ label: 'Назад', act: () => goBack() }] };
      }
      const dName = DIFF_LABELS[Math.max(0, Math.min(3, trM.difficulty | 0))];
      return {
        title: trM.name,
        backLabel: 'Назад',
        items: [
          { info: true, cls: 'accent', label: `Сложность: ${dName} · Точек: ${trM.pointCount || 0} · ${trM.source || 'mods/levels'}` },
          {
            label: 'Играть>',
            act: () => {
              opts.diff = Math.max(0, Math.min(3, trM.difficulty | 0));
              const pool = getPoolTracks();
              const pIdx = pool.findIndex((x) => x.hash === trM.hash);
              if (pIdx >= 0) opts.trackIdx = pIdx;
              saveOpts();
              startTrackRun(trM);
            }
          },
          {
            label: 'Открыть в Редакторе уровней>',
            act: async () => {
              const full = trM.points ? trM : await resolveFullTrack(trM);
              if (full) openLevelEditorUI(full);
            }
          },
          {
            label: 'Удалить уровень',
            cls: 'danger',
            act: () => requestDeleteTrack(trM, 'mods_levels')
          },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'mod_detail') {
      const m = customMods.find((x) => x.id === selectedModId);
      if (!m) {
        return { title: 'Мод', backLabel: 'Назад', items: [{ label: 'Назад', act: () => goBack() }] };
      }
      const catObj = GDRenderer.MOD_CATEGORIES.find((c) => c.id === m.category);
      const catLabel = catObj ? catObj.name : m.category;
      const authorPart = m.author ? ` · Автор: ${m.author}` : '';
      return {
        title: m.name,
        backLabel: 'Назад',
        items: [
          { info: true, cls: 'accent', label: `Категория: ${catLabel} · Фигур: ${m.shapes.length}${authorPart}` },
          {
            label: 'Состояние:',
            value: m.enabled ? 'Вкл. (отображается в Кастомизации)' : 'Выкл.',
            step: () => { m.enabled = !m.enabled; saveCustomMods(); renderMenu(); },
            act: () => { m.enabled = !m.enabled; saveCustomMods(); renderMenu(); }
          },
          { label: 'Открыть в Редакторе кастомизации>', act: () => openCustomEditorUI(m) },
          {
            label: 'Скачать JSON',
            act: () => {
              const payload = { format: 'graffiti-defied-custom-mod', version: 1, item: m };
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
              const safe = m.name.replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'mod';
              downloadBlob(blob, `${safe}.json`);
              showNotice(`Скачан ${safe}.json`, 2000);
            }
          },
          {
            label: 'Удалить мод',
            cls: 'danger',
            act: () => {
              customMods = customMods.filter((x) => x.id !== m.id);
              saveCustomMods();
              lastModsSummary = `Удалён мод «${m.name}».`;
              goBack();
            }
          },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'editors') {
      return {
        title: 'Редакторы',
        backLabel: 'Назад',
        items: [
          { info: true, cls: 'muted', label: 'Создавайте собственные уровни (.mrg / .json) и векторные элементы кастомизации (JSON-моды).' },
          { label: 'Редактор уровней>', act: () => openLevelEditorUI() },
          { label: 'Редактор кастомизации>', act: () => openCustomEditorUI(null) },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'customize') {
      const CP = GDRenderer.CUSTOM_PRESETS;
      const pal = CP.PALETTE_COLORS;

      const refreshCustom = () => {
        applyOpts();
        if (activeHelmetCv) drawHelmetCursor(activeHelmetCv);
        menuItemsEl.dataset.keepSel = '1';
        renderMenu();
        delete menuItemsEl.dataset.keepSel;
      };

      const makePureColorRow = (label, colorKey) => {
        const curCol = Math.max(0, Math.min(pal.length - 1, opts[colorKey] | 0));
        const pickCol = (newIdx) => {
          opts[colorKey] = (newIdx + pal.length) % pal.length;
          refreshCustom();
        };
        return {
          label,
          value: pal[curCol].name,
          cls: 'palette-row',
          palette: pal,
          paletteIdx: curCol,
          onPickSwatch: (sIdx) => pickCol(sIdx),
          step: (dir) => pickCol(curCol + dir),
          act: () => pickCol(curCol + 1)
        };
      };

      const makeItemColorRow = (label, itemKey, itemList, colorKey) => {
        const curItem = Math.max(0, Math.min(itemList.length - 1, opts[itemKey] | 0));
        const curCol = Math.max(0, Math.min(pal.length - 1, opts[colorKey] | 0));
        const stepItem = (dir) => {
          opts[itemKey] = (curItem + dir + itemList.length) % itemList.length;
          refreshCustom();
        };
        const pickCol = (newIdx) => {
          opts[colorKey] = (newIdx + pal.length) % pal.length;
          refreshCustom();
        };
        return {
          label,
          value: itemList[curItem].name,
          cls: 'combo-row',
          comboPicker: true,
          step: stepItem,
          act: () => stepItem(1),
          palette: pal,
          paletteIdx: curCol,
          onPickSwatch: (sIdx) => pickCol(sIdx)
        };
      };

      return {
        title: 'Кастомизация',
        backLabel: 'Назад',
        wideCustom: true,
        items: [
          makePureColorRow('Баллончик:', 'sprayColorIdx'),
          makeItemColorRow('Рама:', 'riderFrameIdx', CP.RIDER_FRAMES, 'riderFrameColorIdx'),
          makeItemColorRow('Обвес:', 'riderModIdx', CP.RIDER_BIKE_MODS, 'riderModColorIdx'),
          makeItemColorRow('Колёса:', 'riderWheelIdx', CP.RIDER_WHEELS, 'riderWheelColorIdx'),
          makeItemColorRow('След колеса:', 'riderTrailIdx', CP.RIDER_TRAILS, 'riderTrailColorIdx'),
          makeItemColorRow('Форма:', 'riderBodyIdx', CP.RIDER_BODIES, 'riderSuitIdx'),
          makePureColorRow('Голова:', 'riderHeadColorIdx'),
          makeItemColorRow('Головной убор:', 'riderHeadgearIdx', CP.RIDER_HEADGEAR, 'riderHeadgearColorIdx'),
          makeItemColorRow('Аксессуар:', 'riderAccessoryIdx', CP.RIDER_ACCESSORIES, 'riderAccessoryColorIdx'),
          makeItemColorRow('Флаги:', 'riderFlagIdx', CP.RIDER_FLAGS, 'riderFlagColorIdx'),
          {
            label: 'Сбросить к классике',
            act: () => {
              const def = CP.DEFAULT_CUSTOM;
              opts.sprayColorIdx = def.sprayColorIdx;
              opts.riderFrameIdx = def.riderFrameIdx;
              opts.riderFrameColorIdx = def.riderFrameColorIdx;
              opts.riderModIdx = def.riderModIdx;
              opts.riderModColorIdx = def.riderModColorIdx;
              opts.riderWheelIdx = def.riderWheelIdx;
              opts.riderWheelColorIdx = def.riderWheelColorIdx;
              opts.riderTrailIdx = def.riderTrailIdx;
              opts.riderTrailColorIdx = def.riderTrailColorIdx;
              opts.riderBodyIdx = def.riderBodyIdx;
              opts.riderSuitIdx = def.riderSuitIdx;
              opts.riderHeadColorIdx = def.riderHeadColorIdx;
              opts.riderHeadgearIdx = def.riderHeadgearIdx;
              opts.riderHeadgearColorIdx = def.riderHeadgearColorIdx;
              opts.riderAccessoryIdx = def.riderAccessoryIdx;
              opts.riderAccessoryColorIdx = def.riderAccessoryColorIdx;
              opts.riderFlagIdx = def.riderFlagIdx;
              opts.riderFlagColorIdx = def.riderFlagColorIdx;
              refreshCustom();
            }
          },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'options') {
      const vp = VIEW_PRESETS[opts.viewIdx] || VIEW_PRESETS[0];
      const toggle = (key) => () => { opts[key] = !opts[key]; applyOpts(); renderMenu(); };
      const toggleLang = () => {
        const cur = window.GDI18n ? window.GDI18n.getLang() : 'ru';
        setAppLanguage(cur === 'en' ? 'ru' : 'en');
      };
      const items = [
        {
          label: 'Язык:',
          value: window.GDI18n ? window.GDI18n.getLangName() : 'Русский',
          step: toggleLang,
          act: toggleLang
        },
        { label: 'Перспектива:', value: onOff(opts.persp), step: toggle('persp'), act: toggle('persp') },
        { label: 'Тени:', value: onOff(opts.shadows), step: toggle('shadows'), act: toggle('shadows') },
        { label: 'Эффект граффити:', value: onOff(opts.graffitiFx), step: toggle('graffitiFx'), act: toggle('graffitiFx') }
      ];
      const rm = RENDER_MODES[opts.renderModeIdx] || RENDER_MODES[0];
      items.push(
        { label: 'Сдвигать камеру вперёд:', value: onOff(opts.cam), step: toggle('cam'), act: toggle('cam') },
        { label: 'Плавная камера:', value: onOff(opts.smoothCam), step: toggle('smoothCam'), act: toggle('smoothCam') },
        {
          label: 'Безопасный спавн:',
          value: onOff(opts.safeSpawn),
          step: () => { opts.safeSpawn = !opts.safeSpawn; applyOpts(); if (demoMode && activeTrack) startDemoAutopilot(activeTrack); renderMenu(); },
          act: () => { opts.safeSpawn = !opts.safeSpawn; applyOpts(); if (demoMode && activeTrack) startDemoAutopilot(activeTrack); renderMenu(); }
        },
        {
          label: 'Призрак игрока:',
          value: onOff(opts.playerGhost),
          step: toggle('playerGhost'),
          act: toggle('playerGhost')
        },
        {
          label: 'Чужие призраки:',
          value: onOff(opts.guestGhost) + (guestGhostCountCache > 0 ? ` (${guestGhostCountCache})` : ''),
          step: toggle('guestGhost'),
          act: toggle('guestGhost')
        },
        {
          label: 'Призрак Тестового AI:',
          value: onOff(opts.botGhost),
          step: toggle('botGhost'),
          act: toggle('botGhost')
        },
        {
          label: 'Тема:',
          value: opts.darkTheme ? 'Тёмная' : 'Светлая',
          step: toggle('darkTheme'),
          act: toggle('darkTheme')
        },
        {
          label: 'Размер шрифта:',
          value: (FONT_SIZES[opts.fontSizeIdx] || FONT_SIZES[2]).label,
          step: (dir) => {
            opts.fontSizeIdx = (opts.fontSizeIdx + dir + FONT_SIZES.length) % FONT_SIZES.length;
            applyOpts();
            renderMenu();
          },
          act: () => {
            opts.fontSizeIdx = (opts.fontSizeIdx + 1) % FONT_SIZES.length;
            applyOpts();
            renderMenu();
          }
        },
        {
          label: 'Масштаб:',
          value: vp.label,
          step: (dir) => {
            opts.viewIdx = (opts.viewIdx + dir + VIEW_PRESETS.length) % VIEW_PRESETS.length;
            applyOpts();
            renderMenu();
          },
          act: () => {
            opts.viewIdx = (opts.viewIdx + 1) % VIEW_PRESETS.length;
            applyOpts();
            renderMenu();
          }
        },
        {
          label: 'Чёткость графики:',
          value: rm.label,
          step: (dir) => {
            opts.renderModeIdx = (opts.renderModeIdx + dir + RENDER_MODES.length) % RENDER_MODES.length;
            applyOpts();
            renderMenu();
          },
          act: () => {
            opts.renderModeIdx = (opts.renderModeIdx + 1) % RENDER_MODES.length;
            applyOpts();
            renderMenu();
          }
        },
        ...(packDlState.manifest && !packDlState.active && packDlState.failedChunks.length > 0 ? [{
          label: `Повторить докачку уровней (осталось пакетов: ${packDlState.failedChunks.length})>`,
          cls: 'bot-rec',
          act: () => { runBackgroundStageDownloads(packDlState.manifest); renderMenu(); }
        }] : []),
        { label: 'Стереть рекорды>', act: () => openMenuScreen('confirm_erase_rec', true, false) },
        { label: 'Назад', act: () => goBack() }
      );
      return {
        title: 'Опции',
        backLabel: 'Назад',
        items
      };
    }

    if (id === 'confirm_erase_rec') {
      const startEraseFlow = (actionObj) => {
        pendingEraseAction = actionObj;
        openMenuScreen('confirm_erase_step2', true, false);
      };
      return {
        title: 'Стереть рекорды?',
        backLabel: 'Назад',
        items: [
          { info: true, label: 'Выберите, что очистить: только таблицу рекордов времени или также прогресс открытия сложностей и мощности мотоцикла.' },
          { label: 'Нет', act: () => goBack() },
          {
            label: 'Стереть рекорды и призраки игрока',
            act: () => startEraseFlow({
              label: 'Рекорды и призраки игрока',
              desc: 'Будут удалены все ваши личные рекорды времени и сохранённые призраки игрока.',
              warn: 'Восстановить удалённые рекорды и призраки игрока будет невозможно!',
              run: async () => {
                recordsCache = {};
                localStorage.removeItem(REC_KEY);
                await idbDeleteByPrefix(GHOST_P_PREFIX);
              playerGhostCountCache = 0;
              }
            })
          },
          {
            label: 'Стереть чужие призраки',
            act: () => startEraseFlow({
              label: 'Чужие призраки',
              desc: 'Будут удалены все загруженные чужие повторы-призраки. Ваши личные рекорды, прогресс и призраки ИИ не пострадают.',
              warn: 'Удалённые чужие призраки придётся загружать из .json заново.',
              run: async () => {
                await idbDeleteByPrefix(GHOST_G_PREFIX);
                guestGhostCountCache = 0;
              }
            })
          },
          {
            label: 'Стереть рекорды и прогресс (сложности + мощность)',
            cls: 'danger',
            act: () => startEraseFlow({
              label: 'Рекорды, призраки и весь прогресс',
              desc: 'Будут удалены все рекорды игрока, призраки, а также сброшены все открытые сложности и мощности мотоцикла (обратно к Легко и 100cc).',
              warn: 'ВНИМАНИЕ! Это полный сброс прогресса игрока — придётся снова открывать сложности и мотоциклы с нуля!',
              run: async () => {
                recordsCache = {};
                localStorage.removeItem(REC_KEY);
                await idbDeleteByPrefix(GHOST_P_PREFIX);
              playerGhostCountCache = 0;
                completedByDiff = [new Set(), new Set(), new Set(), new Set()];
                maxUnlockedLeague = 0;
                saveProgress();
                clampLeagueToUnlocked();
              }
            })
          }
        ]
      };
    }

    if (id === 'confirm_erase_step2') {
      const actObj = pendingEraseAction;
      if (!actObj) {
        return { title: 'Подтверждение', backLabel: 'Назад', items: [{ label: 'Назад', act: () => goBack() }] };
      }
      return {
        title: 'Подтверждение (1/2)',
        backLabel: 'Отмена',
        items: [
          { info: true, cls: 'accent', label: `Выбрано: ${actObj.label}` },
          { info: true, label: actObj.desc },
          { info: true, cls: 'muted', label: 'Вы действительно хотите продолжить удаление?' },
          { label: 'Нет, отмена', act: () => { pendingEraseAction = null; goBack(); } },
          { label: 'Да, продолжить>', cls: 'danger', act: () => openMenuScreen('confirm_erase_step3', true, false) }
        ]
      };
    }

    if (id === 'confirm_erase_step3') {
      const actObj = pendingEraseAction;
      if (!actObj) {
        return { title: 'Подтверждение', backLabel: 'Назад', items: [{ label: 'Назад', act: () => goBack() }] };
      }
      return {
        title: 'Последнее предупреждение (2/2)',
        backLabel: 'Отмена',
        items: [
          { info: true, cls: 'danger', label: actObj.warn },
          { info: true, cls: 'muted', label: 'Это действие необратимо. Нажмите «Да, стереть навсегда» только если уверены.' },
          {
            label: 'Нет, оставить всё как есть',
            act: () => {
              pendingEraseAction = null;

              while (screenStack.length > 0 && screenStack[screenStack.length - 1].id.startsWith('confirm_erase')) {
                screenStack.pop();
              }
              goBack();
            }
          },
          {
            label: 'Да, стереть навсегда',
            cls: 'danger',
            act: async () => {
              const fn = actObj.run;
              pendingEraseAction = null;
              if (fn) await fn();
              while (screenStack.length > 0 && screenStack[screenStack.length - 1].id.startsWith('confirm_erase')) {
                screenStack.pop();
              }
              goBack();
            }
          }
        ]
      };
    }

    if (id === 'help') {
      return {
        title: 'Помощь',
        backLabel: 'Назад',
        items: [
          { label: 'Цель>', act: () => openMenuScreen('help_goal', true, false) },
          { label: 'Управление>', act: () => openMenuScreen('help_keys', true, false) },
          { label: 'О модах и повторах>', act: () => openMenuScreen('help_mrg', true, false) },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'help_goal') {
      return {
        title: 'Цель',
        backLabel: 'Назад',
        items: [
          { info: true, label: 'Гоните к финишной черте с максимальной скоростью, не разбившись. Наклоняясь вперёд и назад, балансируйте мотоцикл и приземляйтесь на оба колеса после прыжков.' },
          { info: true, label: `Проходите по ${UNLOCK_REQ} ${pluralRu(UNLOCK_REQ, 'уникальному уровню', 'уникальных уровня', 'любых уникальных уровней')} в текущей сложности («Легко» → «Сложно» → «Про»), чтобы последовательно открывать следующие сложности и более мощные мотоциклы (175cc, 220cc, 325cc).`, cls: 'muted' },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'help_keys') {
      return {
        title: 'Управление',
        backLabel: 'Назад',
        items: [
          { info: true, label: 'W / ▲ / 2 — Газ (ускорение)\nS / ▼ / 8 / 5 — Тормоз\nA / ◄ / 4 — Наклон назад\nD / ► / 6 — Наклон вперёд\nQ / 1 — Газ + наклон назад\nE / 3 — Газ + наклон вперёд\nZ / 7 — Тормоз + наклон назад\nX / 9 — Тормоз + наклон вперёд\nR — Быстрый рестарт трассы\nEsc / F2 — Пауза / Меню\nF11 — Полноэкранный режим' },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'help_mrg') {
      return {
        title: 'О модах и повторах',
        backLabel: 'Назад',
        items: [
          { info: true, label: 'Добавляйте пользовательские трассы (.mrg / .json) и элементы кастомизации через раздел «Моды» или простым перетаскиванием файлов на окно игры.' },
          { info: true, label: 'После финиша вы можете сохранить свой повтор (.json) и поделиться им с друзьями — загрузить чужой повтор можно прямо из Главного меню.', cls: 'muted' },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'about') {
      return {
        title: 'Об игре',
        backLabel: 'Назад',
        items: [
          { info: true, label: 'Graffiti Defied — Web Engine (ZVX)' },
          { info: true, label: 'Релиз специально для https://vzvxv.github.io/Graffiti-Defied', cls: 'accent' },
          { info: true, label: 'Векторный мото-триал с поддержкой .mrg уровней, кастомизацией, редакторами и призраками.', cls: 'muted' },
          { info: true, label: `В базе: ${tracks.length} ${pluralRu(tracks.length, 'уникальный уровень', 'уникальных уровня', 'уникальных уровней')}`, cls: 'accent' },
          {
            label: 'Автор игры иногда стримит>',
            value: 'twitch.tv/vzvxv',
            act: () => {
              window.open('https://www.twitch.tv/vzvxv', '_blank', 'noopener,noreferrer');
            }
          },
          {
            label: 'Угостить автора шоколадкой>',
            value: 'boosty.to/zvx',
            act: () => {
              window.open('https://boosty.to/zvx', '_blank', 'noopener,noreferrer');
            }
          },
          { label: 'Назад', act: () => goBack() }
        ]
      };
    }

    if (id === 'bot_pause') {
      const curName = activeTrack ? activeTrack.name : '';
      return {
        title: 'Пауза (Повтор заезда)',
        backLabel: 'Назад',
        items: [
          { label: 'Продолжить просмотр', act: () => resumeRun() },
          { label: `Пересмотреть с начала: ${curName}`, act: () => startPlayerFinishReplay() },
          {
            label: 'Скорость показа:',
            value: opts.botSpeedMult === 2 ? '2× (Быстро)' : '1× (Обычная)',
            step: () => { opts.botSpeedMult = opts.botSpeedMult === 2 ? 1 : 2; saveOpts(); renderMenu(); },
            act: () => { opts.botSpeedMult = opts.botSpeedMult === 2 ? 1 : 2; saveOpts(); renderMenu(); }
          },
          {
            label: 'Поделиться повтором (.json)',
            act: () => exportLastFinishReplayAsync()
          },
          {
            label: 'Вернуться к экрану финиша',
            act: () => {
              stopBotTest();
              hasActiveRun = false;
              openMenuScreen('finish', false, false);
            }
          }
        ]
      };
    }

    if (id === 'pause') {
      const curName = activeTrack ? activeTrack.name : '';
      const pool = getPoolTracks();
      const curPoolIdx = pool.findIndex((t) => activeTrack && t.hash === activeTrack.hash);
      const nextTrack = (curPoolIdx >= 0 && curPoolIdx + 1 < pool.length) ? pool[curPoolIdx + 1] : null;
      const items = [
        { label: 'Продолжить', act: () => resumeRun() },
        { label: `Заново: ${curName}`, act: () => startTrackRun(activeTrack) }
      ];
      if (editorTestDriveActive) {
        items.push({
          label: 'Вернуться в редактор уровней>',
          cls: 'bot-rec',
          act: () => returnToLevelEditorFromTest()
        });
      }
      if (nextTrack) {
        items.push({
          label: 'Пропустить уровень',
          value: `— следующий: ${nextTrack.name}`,
          act: () => {
            opts.trackIdx = curPoolIdx + 1;
            saveOpts();
            startTrackRun(nextTrack);
          }
        });
      }
      items.push(
        { label: 'Опции>', act: () => openMenuScreen('options', true, false) },
        { label: 'Помощь>', act: () => openMenuScreen('help', true, false) },
        {
          label: 'Меню игры',
          act: () => {
            hasActiveRun = false;
            openMenuScreen('play', false, true);
          }
        }
      );
      return {
        title: 'Пауза',
        backLabel: 'Назад',
        items
      };
    }

    if (id === 'finish') {
      const info = lastFinishInfo || { timeCs: 0, rank: -1, wheelie: false, records: [], track: activeTrack, league: opts.league };
      const pool = getPoolTracks();
      const curPoolIdx = pool.findIndex((t) => info.track && t.hash === info.track.hash);
      const nextTrack = (curPoolIdx >= 0 && curPoolIdx + 1 < pool.length) ? pool[curPoolIdx + 1] : null;
      const medals = ['Первое место!', 'Второе место!', 'Третье место!'];
      const items = [];
      if (info.rank >= 0 && info.rank <= 2) {
        items.push({ info: true, label: medals[info.rank], cls: 'accent' });
      }
      items.push({ info: true, label: `Время: ${fmtCs(info.timeCs)} (${GDPhysics.LEAGUE_NAMES[info.league]})` + (info.savedGhost ? ' · Новый призрак!' : '') });
      const mergedFin = info.track ? getCombinedRecords(info.track.hash, info.league) : [];
      if (mergedFin.length > 0) {
        mergedFin.slice(0, 5).forEach((entry, idx) => {
          if (entry.isBot) {
            const bCfg = getAiBotInfo();
            items.push({ info: true, medal: 'AI', cls: 'bot-rec', label: `${idx + 1}. ${fmtCs(entry.cs)}`, value: bCfg.name, botMarks: [{ char: '✓', cls: bCfg.cls, title: bCfg.name }] });
          } else {
            items.push({ info: true, label: `${idx + 1}. ${fmtCs(entry.cs)}`, value: entry.name || getPlayerDisplayName(), valCls: 'player-rec-name', cls: 'muted' });
          }
        });
      } else {
        info.records.forEach((cs, idx) => {
          items.push({ info: true, label: `${idx + 1}. ${fmtCs(cs)}`, value: getPlayerDisplayName(), valCls: 'player-rec-name', cls: 'muted' });
        });
      }
      const pr = info.progress;
      if (pr && pr.unlockedLeagues && pr.unlockedLeagues.length > 0) {
        const unlockedParts = [];
        for (let k = 0; k < pr.unlockedLeagues.length; k++) {
          const tier = pr.unlockedLeagues[k];
          if (tier === 1) unlockedParts.push(`«${DIFF_LABELS[1]}» и ${GDPhysics.LEAGUE_NAMES[1]}`);
          else if (tier === 2) unlockedParts.push(`«${DIFF_LABELS[2]}» и ${GDPhysics.LEAGUE_NAMES[2]}`);
          else if (tier === 3) unlockedParts.push(`«${DIFF_LABELS[3]}» и ${GDPhysics.LEAGUE_NAMES[3]}`);
        }
        const topNew = pr.unlockedLeagues[pr.unlockedLeagues.length - 1];
        items.push({ info: true, label: `Разблокировано: ${unlockedParts.join('; ')}!`, cls: 'accent' });
        if (topNew <= 2 || (topNew === 3 && (diffCounts[3] || 0) > 0)) {
          const newDiffName = DIFF_LABELS[topNew];
          items.push({
            label: `Перейти в «${newDiffName}» (${GDPhysics.LEAGUE_NAMES[topNew]})`,
            act: () => {
              opts.diff = topNew;
              opts.trackIdx = 0;
              opts.league = topNew;
              saveOpts();
              bike.setLeague(opts.league);
              const firstNew = getSelectedTrack();
              if (firstNew) startTrackRun(firstNew);
              else openMenuScreen('play', false, true);
            }
          });
        } else if (opts.league < topNew) {
          items.push({
            label: `Переключиться на ${GDPhysics.LEAGUE_NAMES[topNew]}`,
            act: () => {
              opts.league = topNew;
              saveOpts();
              bike.setLeague(opts.league);
              if (nextTrack) {
                opts.trackIdx = curPoolIdx + 1;
                saveOpts();
                startTrackRun(nextTrack);
              } else {
                startTrackRun(info.track);
              }
            }
          });
        }
      } else if (pr) {
        const nextTier = pr.diff + 1;
        if (nextTier <= 3 && maxUnlockedLeague < nextTier) {
          const dName = DIFF_LABELS[pr.diff];
          const pName = GDPhysics.LEAGUE_NAMES[nextTier];
          const targetDesc = `«${DIFF_LABELS[nextTier]}» и ${pName}`;
          const dupNote = pr.isNew ? '' : ' (уже пройден ранее)';
          items.push({
            info: true,
            label: `Прогресс (${dName}): ${Math.min(pr.count, pr.target)} / ${pr.target} до ${targetDesc}${dupNote}`,
            cls: pr.isNew ? 'accent' : 'muted'
          });
        }
      }
      if (nextTrack) {
        items.push({
          label: `Далее: ${nextTrack.name}`,
          act: () => {
            opts.trackIdx = curPoolIdx + 1;
            saveOpts();
            startTrackRun(nextTrack);
          }
        });
      }
      if (info.tape && info.tape.length >= 2) {
        items.push({
          label: 'Посмотреть повтор>',
          act: () => startPlayerFinishReplay()
        });
        items.push({
          label: 'Поделиться повтором (.json)',
          act: () => exportLastFinishReplayAsync()
        });
      }
      if (editorTestDriveActive) {
        items.push({ label: 'Вернуться в редактор уровней>', cls: 'bot-rec', act: () => returnToLevelEditorFromTest() });
      }
      items.push({ label: `Заново: ${info.track ? info.track.name : ''}`, act: () => startTrackRun(info.track) });
      items.push({
        label: 'Меню игры',
        act: () => {
          hasActiveRun = false;
          openMenuScreen('play', false, true);
        }
      });
      return {
        title: info.wheelie ? 'На козла! Финиш!' : 'Финишировал!',
        backLabel: 'Меню',
        items
      };
    }

    return { title: 'Главное меню', backLabel: '', items: [] };
  }

  function isSelectable(it) { return it && !it.info; }

  function findNearestSelectable(items, start, dir) {
    if (!items.length) return -1;
    let idx = start;
    for (let step = 0; step < items.length; step++) {
      if (isSelectable(items[idx])) return idx;
      idx = (idx + dir + items.length) % items.length;
    }
    return -1;
  }

  function getGridCols() {
    return gridCols;
  }

  function ensureHelmetCanvas() {
    if (!activeHelmetCv) {
      activeHelmetCv = document.createElement('canvas');
      activeHelmetCv.width = 22;
      activeHelmetCv.height = 22;
      activeHelmetCv.className = 'gd-helmet-cv';
    }
    drawHelmetCursor(activeHelmetCv);
    return activeHelmetCv;
  }

  function updateSelectionDOM(newIdx, shouldScroll) {
    if (newIdx < 0 || newIdx >= renderedRows.length || !isSelectable(currentItems[newIdx])) return;
    const prevRow = renderedRows[selectedIdx];
    if (prevRow) prevRow.classList.remove('selected');

    selectedIdx = newIdx;
    const nextRow = renderedRows[selectedIdx];
    if (nextRow) {
      nextRow.classList.add('selected');
      const slot = nextRow.querySelector('.gd-cursor-slot');
      if (slot) slot.appendChild(ensureHelmetCanvas());
      if (shouldScroll) nextRow.scrollIntoView({ block: 'nearest' });
    }
    softLeftBtn.hidden = selectedIdx < 0;
  }

  function setTrackPage(newPage, targetCellIdx) {
    const clamped = Math.max(0, Math.min(trackTotalPages - 1, newPage));
    if (clamped === trackPage && targetCellIdx === undefined) return;
    trackPage = clamped;
    selectedIdx = typeof targetCellIdx === 'number' ? targetCellIdx : 0;
    menuItemsEl.dataset.keepSel = '1';
    renderMenu();
    delete menuItemsEl.dataset.keepSel;
    menuItemsEl.scrollTop = 0;
  }

  function pickRandomTrackInGrid() {
    const pool = getPoolTracks();
    const qRaw = trackSearchQuery.trim();
    let pickPos = 0;
    let origIdx = 0;
    if (qRaw || trackFavTab) {
      buildScreen('pick_track');
      const idxs = searchCache.indices || [];
      if (idxs.length === 0) return;
      pickPos = Math.floor(Math.random() * idxs.length);
      origIdx = idxs[pickPos];
    } else {
      if (pool.length === 0) return;
      pickPos = Math.floor(Math.random() * pool.length);
      origIdx = pickPos;
    }
    const chosenTrack = pool[origIdx];
    opts.trackIdx = origIdx;
    saveOpts();
    startDemoAutopilot(chosenTrack);
    setTrackPage(Math.floor(pickPos / tracksPerPage), pickPos % tracksPerPage);
  }

  function ensureCustomMidStage() {
    if (!customMidStageEl) {
      customMidStageEl = document.createElement('div');
      customMidStageEl.className = 'gd-custom-mid-stage';
      customPreviewBikeCv = document.createElement('canvas');
      customPreviewBikeCv.className = 'gd-custom-strip-cv';
      customPreviewSprayCv = document.createElement('canvas');
      customPreviewSprayCv.className = 'gd-custom-strip-cv';
      customMidStageEl.appendChild(customPreviewBikeCv);
      customMidStageEl.appendChild(customPreviewSprayCv);
    }
    return customMidStageEl;
  }

  function positionCustomMidStage() {
    if (!customMidStageEl || !customMidStageEl.isConnected || currentScreen !== 'customize') return;
    const hostRect = menuItemsEl.getBoundingClientRect();
    if (hostRect.width < 10) return;

    let maxLeftRight = 0;
    let minPalLeft = hostRect.right;
    let firstPalTop = Infinity;
    let lastPalBot = 0;

    for (let i = 0; i < renderedRows.length; i++) {
      const r = renderedRows[i];
      const pal = r.querySelector('.gd-palette');
      if (!pal) continue;
      const rr = r.getBoundingClientRect();
      const pr = pal.getBoundingClientRect();
      if (pr.left < minPalLeft) minPalLeft = pr.left;
      if (rr.top < firstPalTop) firstPalTop = rr.top;
      if (rr.bottom > lastPalBot) lastPalBot = rr.bottom;

      const leftAnchor = r.querySelector('.gd-combo-picker') || r.querySelector('.gd-item-val') || r.querySelector('.gd-item-label');
      if (leftAnchor) {
        const lr = leftAnchor.getBoundingClientRect();
        if (lr.right > maxLeftRight) maxLeftRight = lr.right;
      }
    }

    const padX = Math.max(12, Math.round(hostRect.width * 0.014));
    const availW = Math.floor(minPalLeft - maxLeftRight - padX * 2);
    const availH = Math.floor(lastPalBot - firstPalTop);

    if (availW >= 185 && availH >= 140) {
      customMidStageEl.classList.remove('stacked-fallback');
      customMidStageEl.style.left = `${Math.round(maxLeftRight - hostRect.left + padX)}px`;
      customMidStageEl.style.top = `${Math.round(firstPalTop - hostRect.top + menuItemsEl.scrollTop)}px`;
      customMidStageEl.style.width = `${availW}px`;
      customMidStageEl.style.height = `${availH}px`;
    } else {

      customMidStageEl.classList.add('stacked-fallback');
      customMidStageEl.style.left = '';
      customMidStageEl.style.top = '';
      customMidStageEl.style.width = '';
      customMidStageEl.style.height = '';
      if (menuItemsEl.firstChild !== customMidStageEl) {
        menuItemsEl.insertBefore(customMidStageEl, menuItemsEl.firstChild);
      }
    }
  }

  function renderMenu() {
    const scr = buildScreen(currentScreen);
    const isGrid = !!scr.gridMode;
    const isWideCustom = !!scr.wideCustom;
    currentItems = scr.items;
    renderedRows = [];

    menuTitleEl.textContent = _t(scr.title);
    if (titleMetaEl) {
      titleMetaEl.textContent = scr.meta ? _t(scr.meta) : '';
      titleMetaEl.hidden = !scr.meta;
    }
    if (isGrid) computeGridDimensions();
    if (menuEl) menuEl.classList.toggle('compact-logo', isGrid || isWideCustom);
    if (menuBodyEl) {
      menuBodyEl.classList.toggle('wide-grid', isGrid);
      menuBodyEl.classList.toggle('wide-custom', isWideCustom);
    }
    if (trackToolbarEl) trackToolbarEl.hidden = !isGrid;
    updateTrackDlBannerDOM();
    menuItemsEl.classList.toggle('grid-mode', isGrid);

    if (softHintEl) {
      softHintEl.textContent = _t(isGrid
        ? '▲▼◄► выбор · ПКМ: ★ избранное · PgUp/PgDn или колесо: стр. · / поиск · Enter Ок · Esc Назад'
        : (isWideCustom
          ? '▲▼ строка · ◄► выбор вещи · клик по кружку справа: цвет · Esc Назад'
          : '▲▼ выбор · ◄► значение · Enter Ок · Esc Назад'));
    }

    if (isGrid) {
      if (tabAllBtn) {
        tabAllBtn.classList.toggle('active', !trackFavTab);
        tabAllBtn.setAttribute('aria-selected', String(!trackFavTab));
      }
      if (tabFavBtn) {
        tabFavBtn.classList.toggle('active', trackFavTab);
        tabFavBtn.setAttribute('aria-selected', String(trackFavTab));
        tabFavBtn.textContent = _t(`★ Избранное (${scr.favCount || 0})`);
      }
      if (searchClearBtn) searchClearBtn.hidden = !trackSearchQuery;
      if (pageInfoEl) pageInfoEl.textContent = _t(`Стр. ${trackPage + 1} / ${trackTotalPages}`);
      if (pageFirstBtn) pageFirstBtn.disabled = trackPage <= 0;
      if (pagePrevBtn) pagePrevBtn.disabled = trackPage <= 0;
      if (pageNextBtn) pageNextBtn.disabled = trackPage >= trackTotalPages - 1;
      if (pageLastBtn) pageLastBtn.disabled = trackPage >= trackTotalPages - 1;
      if (btnRandomEl) btnRandomEl.disabled = (scr.filteredCount || 0) === 0;
    }

    if (typeof scr.initialIdx === 'number' && !menuItemsEl.dataset.keepSel) {
      selectedIdx = scr.initialIdx;
    }
    if (selectedIdx >= currentItems.length && currentItems.length > 0) {
      selectedIdx = currentItems.length - 1;
    }
    if (selectedIdx < 0 || selectedIdx >= currentItems.length || !isSelectable(currentItems[selectedIdx])) {
      selectedIdx = findNearestSelectable(currentItems, 0, 1);
    }

    softLeftBtn.textContent = _t('Ок');
    softLeftBtn.hidden = selectedIdx < 0;
    if (scr.backLabel) {
      softRightBtn.textContent = _t(scr.backLabel);
      softRightBtn.hidden = false;
    } else {
      softRightBtn.hidden = true;
    }

    const prevScroll = menuItemsEl.scrollTop;
    menuItemsEl.innerHTML = '';

    if (isGrid && currentItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'gd-grid-empty';
      empty.textContent = _t(scr.emptyText || 'Уровни не найдены. Очистите поиск или выберите другую сложность.');
      menuItemsEl.appendChild(empty);
      updateScrollArrows();
      return;
    }

    currentItems.forEach((it, idx) => {
      const row = document.createElement('div');
      const isSel = idx === selectedIdx && isSelectable(it);
      row.className = 'gd-item'
        + (isGrid ? ' grid-cell' : '')
        + (it.info ? ' info' : '')
        + (it.cls ? ' ' + it.cls : '')
        + (isSel ? ' selected' : '');
      if (it.tooltip) row.title = _t(it.tooltip);

      if (it.sep) {
        row.className = 'gd-item info menu-sep';
        renderedRows.push(row);
        menuItemsEl.appendChild(row);
        return;
      }

      const slot = document.createElement('div');
      slot.className = 'gd-cursor-slot';
      if (isSel) {
        slot.appendChild(ensureHelmetCanvas());
      } else if (it.medal) {
        slot.textContent = it.medal;
      }
      row.appendChild(slot);

      if (isGrid && typeof it.num === 'number') {
        const numEl = document.createElement('span');
        numEl.className = 'gd-cell-num';
        numEl.textContent = `${it.num}.`;
        row.appendChild(numEl);
      }

      if (it.isFav) {
        const starEl = document.createElement('span');
        starEl.className = 'gd-fav-star';
        starEl.textContent = '★';
        starEl.title = _t('В избранном (ПКМ — убрать)');
        row.appendChild(starEl);
      }

      const lbl = document.createElement('span');
      lbl.className = 'gd-item-label';
      lbl.textContent = (isGrid && it.trackRef) ? it.label : _t(it.label);
      row.appendChild(lbl);

      if (it.comboPicker && it.step) {
        const pickWrap = document.createElement('div');
        pickWrap.className = 'gd-combo-picker';
        const bL = document.createElement('button');
        bL.type = 'button';
        bL.className = 'gd-mini-arr';
        bL.textContent = '◄';
        bL.addEventListener('click', (e) => { e.stopPropagation(); selectedIdx = idx; it.step(-1); });
        const val = document.createElement('span');
        val.className = 'gd-item-val' + (it.valCls ? ' ' + it.valCls : '');
        val.textContent = it.value ? _t(it.value) : '';
        const bR = document.createElement('button');
        bR.type = 'button';
        bR.className = 'gd-mini-arr';
        bR.textContent = '►';
        bR.addEventListener('click', (e) => { e.stopPropagation(); selectedIdx = idx; it.step(1); });
        pickWrap.appendChild(bL);
        pickWrap.appendChild(val);
        pickWrap.appendChild(bR);
        row.appendChild(pickWrap);
      } else if (it.value) {
        const val = document.createElement('span');
        val.className = 'gd-item-val' + (it.valCls ? ' ' + it.valCls : '');
        val.textContent = _t(it.value);
        row.appendChild(val);
      }
      if (it.botMarks && it.botMarks.length > 0) {
        const wrap = document.createElement('span');
        wrap.className = 'gd-bot-marks';
        for (let m = 0; m < it.botMarks.length; m++) {
          const mk = it.botMarks[m];
          const sp = document.createElement('span');
          sp.className = 'gd-bot-mark ' + (mk.cls || '');
          sp.textContent = mk.char;
          if (mk.title) sp.title = _t(mk.title);
          wrap.appendChild(sp);
        }
        row.appendChild(wrap);
      }

      if (it.palette && it.palette.length > 0) {
        const palWrap = document.createElement('div');
        palWrap.className = 'gd-palette';
        for (let sIdx = 0; sIdx < it.palette.length; sIdx++) {
          const sw = it.palette[sIdx];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'gd-swatch' + (sIdx === it.paletteIdx ? ' active' : '');
          btn.style.backgroundColor = sw.swatch;
          btn.title = sw.name;
          btn.setAttribute('aria-label', sw.name);
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedIdx = idx;
            if (it.onPickSwatch) it.onPickSwatch(sIdx);
          });
          palWrap.appendChild(btn);
        }
        row.appendChild(palWrap);
      } else if (it.step) {
        const arrWrap = document.createElement('div');
        arrWrap.className = 'gd-item-arrows';
        const bL = document.createElement('button');
        bL.className = 'gd-mini-arr'; bL.textContent = '◄';
        bL.addEventListener('click', (e) => { e.stopPropagation(); selectedIdx = idx; it.step(-1); });
        const bR = document.createElement('button');
        bR.className = 'gd-mini-arr'; bR.textContent = '►';
        bR.addEventListener('click', (e) => { e.stopPropagation(); selectedIdx = idx; it.step(1); });
        arrWrap.appendChild(bL);
        arrWrap.appendChild(bR);
        row.appendChild(arrWrap);
      }

      if (isSelectable(it)) {
        row.addEventListener('mouseenter', () => {
          if (selectedIdx !== idx) {
            updateSelectionDOM(idx, false);
          }
        });
        row.addEventListener('click', () => {
          selectedIdx = idx;
          if (it.act) it.act();
        });
        if (it.onRightClick) {
          row.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            it.onRightClick();
          });
        }
      }

      renderedRows.push(row);
      menuItemsEl.appendChild(row);
    });

    if (isWideCustom) {
      const stage = ensureCustomMidStage();
      menuItemsEl.appendChild(stage);
      positionCustomMidStage();
      requestAnimationFrame(() => positionCustomMidStage());
    }

    if (menuItemsEl.dataset.keepSel) {
      menuItemsEl.scrollTop = prevScroll;
    } else if (selectedIdx >= 0 && renderedRows[selectedIdx]) {
      renderedRows[selectedIdx].scrollIntoView({ block: 'nearest' });
    }
    updateScrollArrows();
  }

  function updateScrollArrows() {
    if (currentScreen === 'pick_track') {
      scrollUpEl.hidden = true;
      scrollDownEl.hidden = true;
      return;
    }
    const canUp = menuItemsEl.scrollTop > 4;
    const canDown = menuItemsEl.scrollTop + menuItemsEl.clientHeight < menuItemsEl.scrollHeight - 4;
    scrollUpEl.hidden = !canUp;
    scrollDownEl.hidden = !canDown;
  }
  menuItemsEl.addEventListener('scroll', updateScrollArrows);

  if (trackSearchEl) {
    trackSearchEl.addEventListener('input', () => {
      trackSearchQuery = trackSearchEl.value;
      if (searchClearBtn) searchClearBtn.hidden = !trackSearchQuery;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        searchDebounceTimer = 0;
        trackPage = 0;
        selectedIdx = 0;
        menuItemsEl.dataset.keepSel = '1';
        renderMenu();
        delete menuItemsEl.dataset.keepSel;
      }, 90);
    });
  }
  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      trackSearchQuery = '';
      if (trackSearchEl) { trackSearchEl.value = ''; trackSearchEl.focus(); }
      trackPage = 0;
      selectedIdx = 0;
      menuItemsEl.dataset.keepSel = '1';
      renderMenu();
      delete menuItemsEl.dataset.keepSel;
    });
  }
  function setTrackFavTab(isFavMode) {
    if (trackFavTab === !!isFavMode) return;
    trackFavTab = !!isFavMode;
    trackPage = 0;
    selectedIdx = 0;
    if (!trackFavTab && !trackSearchQuery.trim()) {
      const pool = getPoolTracks();
      const safeIdx = Math.max(0, Math.min(pool.length - 1, opts.trackIdx | 0));
      trackPage = Math.floor(safeIdx / tracksPerPage);
      selectedIdx = safeIdx % tracksPerPage;
    }
    menuItemsEl.dataset.keepSel = '1';
    renderMenu();
    delete menuItemsEl.dataset.keepSel;
  }
  if (tabAllBtn) tabAllBtn.addEventListener('click', () => setTrackFavTab(false));
  if (tabFavBtn) tabFavBtn.addEventListener('click', () => setTrackFavTab(true));
  if (btnRandomEl) btnRandomEl.addEventListener('click', pickRandomTrackInGrid);
  if (pageFirstBtn) pageFirstBtn.addEventListener('click', () => setTrackPage(0, 0));
  if (pagePrevBtn) pagePrevBtn.addEventListener('click', () => setTrackPage(trackPage - 1, 0));
  if (pageNextBtn) pageNextBtn.addEventListener('click', () => setTrackPage(trackPage + 1, 0));
  if (pageLastBtn) pageLastBtn.addEventListener('click', () => setTrackPage(trackTotalPages - 1, 0));

  menuItemsEl.addEventListener('wheel', (e) => {
    if (currentScreen !== 'pick_track' || trackTotalPages <= 1) return;
    const canScrollVert = menuItemsEl.scrollHeight > menuItemsEl.clientHeight + 6;
    if (canScrollVert) {
      const atTop = menuItemsEl.scrollTop <= 2;
      const atBottom = menuItemsEl.scrollTop + menuItemsEl.clientHeight >= menuItemsEl.scrollHeight - 2;
      if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) return;
    }
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheelPageTs < 120) return;
    lastWheelPageTs = now;
    if (e.deltaY > 0 && trackPage < trackTotalPages - 1) setTrackPage(trackPage + 1, 0);
    else if (e.deltaY < 0 && trackPage > 0) setTrackPage(trackPage - 1, 0);
  }, { passive: false });

  function moveCursor(dir) {
    if (!currentItems.length) return;
    if (currentScreen === 'pick_track') {
      let lastSel = currentItems.length - 1;
      while (lastSel >= 0 && !isSelectable(currentItems[lastSel])) lastSel--;
      if (lastSel < 0) return;
      const next = selectedIdx + dir;
      if (next >= 0 && next <= lastSel) {
        updateSelectionDOM(next, false);
      } else if (dir > 0 && trackPage < trackTotalPages - 1) {
        setTrackPage(trackPage + 1, 0);
      } else if (dir < 0 && trackPage > 0) {
        setTrackPage(trackPage - 1, tracksPerPage - 1);
      }
      return;
    }
    const start = (selectedIdx + dir + currentItems.length) % currentItems.length;
    const next = findNearestSelectable(currentItems, start, dir);
    if (next >= 0) {
      updateSelectionDOM(next, true);
    }
  }

  function moveGridHorizontal(dir) {
    if (!currentItems.length) return;
    let lastSel = currentItems.length - 1;
    while (lastSel >= 0 && !isSelectable(currentItems[lastSel])) lastSel--;
    if (lastSel < 0) return;
    const next = selectedIdx + dir * gridRows;
    if (next >= 0 && next <= lastSel) {
      updateSelectionDOM(next, false);
    } else if (dir > 0) {
      if (trackPage < trackTotalPages - 1) {
        setTrackPage(trackPage + 1, selectedIdx % gridRows);
      } else if (selectedIdx < lastSel) {
        updateSelectionDOM(lastSel, false);
      }
    } else if (dir < 0) {
      if (trackPage > 0) {
        const target = Math.min(tracksPerPage - 1, (gridCols - 1) * gridRows + (selectedIdx % gridRows));
        setTrackPage(trackPage - 1, target);
      } else if (selectedIdx > 0) {
        updateSelectionDOM(0, false);
      }
    }
  }

  function activateCurrent() {
    const it = currentItems[selectedIdx];
    if (it && it.act) it.act();
  }

  function stepCurrent(dir) {
    if (currentScreen === 'pick_track') {
      moveGridHorizontal(dir);
      return;
    }
    const it = currentItems[selectedIdx];
    if (it && it.step) {
      menuItemsEl.dataset.keepSel = '1';
      it.step(dir);
      delete menuItemsEl.dataset.keepSel;
    }
  }

  function exitGame() {
    flushSaveOptsNow();
    stopBotTest();
    stopMenuDemoReplay();
    gameExited = true;
    menuEl.hidden = true;
    if (exitScreenEl) exitScreenEl.hidden = false;
    try { window.close(); } catch (_) {}
    try { window.open('', '_self'); window.close(); } catch (_) {}
  }

  function returnFromExitScreen() {
    gameExited = false;
    if (exitScreenEl) exitScreenEl.hidden = true;
    openMenuScreen('main', false, true);
  }

  if (exitReturnBtn) {
    exitReturnBtn.addEventListener('click', returnFromExitScreen);
  }
  if (bootRetryBtn) {
    bootRetryBtn.addEventListener('click', () => {
      if (packDlState.retryResolve) packDlState.retryResolve('retry');
    });
  }
  if (bootFallbackBtn) {
    bootFallbackBtn.addEventListener('click', () => {
      if (packDlState.retryResolve) packDlState.retryResolve('fallback');
    });
  }
  window.addEventListener('online', () => {
    if (packDlState.manifest && !packDlState.active && packDlState.failedChunks.length > 0 && !isBootLoaderOpen()) {
      runBackgroundStageDownloads(packDlState.manifest);
    }
  });

  softLeftBtn.addEventListener('click', activateCurrent);
  softRightBtn.addEventListener('click', goBack);
  if (modFileInput) {
    modFileInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      modFileInput.value = '';
      if (files.length > 0) importModFiles(files);
    });
  }
  if (modLevelFileInput) {
    modLevelFileInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      modLevelFileInput.value = '';
      if (files.length > 0) importModLevelFiles(files);
    });
  }
  if (guestReplayInput) {
    guestReplayInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      guestReplayInput.value = '';
      if (files.length > 0) importGuestReplayFiles(files);
    });
  }
  if (leReturnBtn) {
    leReturnBtn.addEventListener('click', () => returnToLevelEditorFromTest());
  }
  if (profileSaveBtn) {
    profileSaveBtn.addEventListener('click', () => closeProfileModal(true));
  }
  if (profileSkipBtn) {
    profileSkipBtn.addEventListener('click', () => closeProfileModal(false));
  }
  if (profileInputEl) {
    profileInputEl.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        closeProfileModal(true);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        closeProfileModal(false);
      }
    });
  }

  if (window.GDEditors) {
    editorsApi = GDEditors.createEditors({
      renderer,
      getDarkTheme: () => !!opts.darkTheme,
      onClose: () => {
        mode = 'menu';
        document.body.classList.add('in-menu');
        menuEl.hidden = false;
        updateLeReturnBtnVisibility();
        renderMenu();
      },
      onNotify: (msg) => showNotice(msg, 2400),
      onDownloadBlob: (blob, filename) => downloadBlob(blob, filename),
      onTestLevel: (tr) => {
        editorTestDriveActive = true;
        applyPlayTrack(tr, `Тест-драйв: ${tr.name}`, []);
      },
      onSaveLevelToGame: async (tr) => {
        try {
          const savedFileName = await writeLevelToModsFolder(tr);
          if (deletedHashes.delete(tr.hash)) {
            await saveDeletedHashes();
          }
          const newSrc = savedFileName ? `mods/levels/${savedFileName}` : (tr.source || 'mods/levels/editor.mrg');
          if (trackHashSet.has(tr.hash)) {
            const byHashIdx = tracks.findIndex((x) => x.hash === tr.hash);
            if (byHashIdx >= 0) {
              const ex = tracks[byHashIdx];
              const metaChanged = (ex.name !== tr.name || ex.difficulty !== tr.difficulty || (savedFileName && ex.source !== newSrc));
              if (metaChanged) {
                ex.name = tr.name;
                ex.difficulty = tr.difficulty;
                if (savedFileName) ex.source = newSrc;
                rebuildIndexes();
                await saveMetaV2Now();
              }
              if (isDiffUnlocked(tr.difficulty)) {
                opts.diff = tr.difficulty;
                const pool = getPoolTracks();
                const pIdx = pool.findIndex((x) => x.hash === tr.hash);
                if (pIdx >= 0) { opts.trackIdx = pIdx; saveOpts(); }
              }
              showNotice(
                savedFileName
                  ? `Обновлён файл mods/levels/${savedFileName}`
                  : (metaChanged ? `Обновлены данные уровня «${tr.name}»` : `Уровень «${tr.name}» уже есть в базе`),
                2400
              );
              return;
            }
          }
          const writer = createChunkWriter();
          const bodyBytes = GDLevels.encodeTrackBody(tr.body);
          const loc = await writer.appendBody(bodyBytes);
          await writer.flush();
          const newEntry = {
            hash: tr.hash,
            name: tr.name,
            difficulty: tr.difficulty,
            source: newSrc,
            pointCount: tr.pointCount,
            chunkId: loc.chunkId,
            byteOff: loc.byteOff,
            byteLen: loc.byteLen
          };

          const existingIdx = tracks.findIndex((x) => x.source === newSrc && x.name === tr.name);
          if (existingIdx >= 0) {
            trackHashSet.delete(tracks[existingIdx].hash);
            tracks[existingIdx] = newEntry;
          } else {
            tracks.push(newEntry);
          }
          trackHashSet.add(tr.hash);
          rebuildIndexes();
          await saveMetaV2Now();
          if (isDiffUnlocked(tr.difficulty)) {
            opts.diff = tr.difficulty;
            const pool = getPoolTracks();
            const pIdx = pool.findIndex((x) => x.hash === tr.hash);
            if (pIdx >= 0) {
              opts.trackIdx = pIdx;
              saveOpts();
            }
          }
          showNotice(
            savedFileName
              ? `Сохранён в mods/levels/${savedFileName} и добавлен в игру!`
              : `Уровень «${tr.name}» добавлен в игру (${tracks.length})`,
            2600
          );
        } catch (err) {
          showNotice(`Ошибка сохранения: ${err && err.message ? err.message : err}`, 2800);
        }
      },
      onSaveMod: async (item) => {
        const saved = upsertCustomMod(item);
        if (!saved) {
          showNotice('Не удалось сохранить украшение', 2200);
          return;
        }
        const savedFileName = await writeItemToModsFolder(saved);
        lastModsSummary = savedFileName
          ? `Сохранено в mods/items/${savedFileName} и доступно в «Кастомизации»!`
          : `Украшение «${saved.name}» сохранено и доступно в «Кастомизации»!`;
        showNotice(
          savedFileName
            ? `Сохранено в mods/items/${savedFileName}!`
            : `«${saved.name}» добавлено в Моды и Кастомизацию!`,
          2600
        );
      }
    });
  }

  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth++;
    dropBanner.hidden = false;
  });
  window.addEventListener('dragover', (e) => { e.preventDefault(); });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) dropBanner.hidden = true;
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    dropBanner.hidden = true;
    if (e.dataTransfer && e.dataTransfer.files.length > 0) {
      importDroppedFiles(Array.from(e.dataTransfer.files));
    }
  });

  const NUMPAD_FALLBACK = {
    'End': 'Numpad1', 'ArrowDown': 'Numpad2', 'PageDown': 'Numpad3',
    'ArrowLeft': 'Numpad4', 'Clear': 'Numpad5', 'ArrowRight': 'Numpad6',
    'Home': 'Numpad7', 'ArrowUp': 'Numpad8', 'PageUp': 'Numpad9'
  };
  function normalizeDriveKey(e) {

    if (e.location === 3) {
      if (e.code && e.code.startsWith('Numpad')) return e.code;
      if (NUMPAD_FALLBACK[e.key]) return NUMPAD_FALLBACK[e.key];
      if (NUMPAD_FALLBACK[e.code]) return NUMPAD_FALLBACK[e.code];
    }
    return e.code;
  }

  const heldKeys = new Set();
  function recomputeDriveInput() {
    if (!bike) return;
    if (mode !== 'play' && mode !== 'goal') {
      bike.clearInput();
      return;
    }
    let th = 0, ln = 0;
    if (heldKeys.has('ArrowUp') || heldKeys.has('KeyW') || heldKeys.has('Numpad2') || heldKeys.has('Digit2')) th += 1;
    if (heldKeys.has('ArrowDown') || heldKeys.has('KeyS') || heldKeys.has('Numpad8') || heldKeys.has('Digit8') || heldKeys.has('Numpad5') || heldKeys.has('Digit5')) th -= 1;
    if (heldKeys.has('ArrowLeft') || heldKeys.has('KeyA') || heldKeys.has('Numpad4') || heldKeys.has('Digit4')) ln -= 1;
    if (heldKeys.has('ArrowRight') || heldKeys.has('KeyD') || heldKeys.has('Numpad6') || heldKeys.has('Digit6')) ln += 1;

    if (heldKeys.has('Digit1') || heldKeys.has('Numpad1') || heldKeys.has('KeyQ')) { th += 1; ln -= 1; }
    if (heldKeys.has('Digit3') || heldKeys.has('Numpad3') || heldKeys.has('KeyE')) { th += 1; ln += 1; }
    if (heldKeys.has('Digit7') || heldKeys.has('Numpad7') || heldKeys.has('KeyZ')) { th -= 1; ln -= 1; }
    if (heldKeys.has('Digit9') || heldKeys.has('Numpad9') || heldKeys.has('KeyX')) { th -= 1; ln += 1; }
    bike.setInput(th, ln);
  }

  window.addEventListener('contextmenu', (e) => { e.preventDefault(); });

  window.addEventListener('blur', () => { heldKeys.clear(); recomputeDriveInput(); });

  window.addEventListener('keydown', (e) => {
    if (isLangModalOpen()) {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowUp' || e.code === 'KeyA' || e.code === 'KeyW') {
        e.preventDefault(); updateLangModalSelection(0);
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowDown' || e.code === 'KeyD' || e.code === 'KeyS') {
        e.preventDefault(); updateLangModalSelection(1);
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') {
        e.preventDefault(); finishLangModal(langModalIdx === 1 ? 'en' : 'ru');
      }
      return;
    }
    if (gameExited || isBootLoaderOpen()) return;
    if (isProfileModalOpen()) return;
    if (editorsApi && editorsApi.isOpen()) return;
    if (editorTestDriveActive && mode === 'play' && e.code === 'F4') {
      e.preventDefault();
      returnToLevelEditorFromTest();
      return;
    }
    if (mode === 'menu') {
      const inSearch = (document.activeElement === trackSearchEl);
      if (inSearch) {
        if (e.code === 'Escape') {
          e.preventDefault();
          if (trackSearchQuery) {
            trackSearchQuery = '';
            trackSearchEl.value = '';
            trackPage = 0;
            selectedIdx = 0;
            menuItemsEl.dataset.keepSel = '1';
            renderMenu();
            delete menuItemsEl.dataset.keepSel;
          } else {
            trackSearchEl.blur();
          }
          return;
        }
        if (e.code === 'Enter' || e.code === 'NumpadEnter') {
          e.preventDefault();
          trackSearchEl.blur();
          if (currentItems.length > 0) activateCurrent();
          return;
        }
        if (e.code === 'ArrowDown') { e.preventDefault(); trackSearchEl.blur(); moveCursor(1); return; }
        if (e.code === 'PageDown') { e.preventDefault(); setTrackPage(trackPage + 1, 0); return; }
        if (e.code === 'PageUp') { e.preventDefault(); setTrackPage(trackPage - 1, 0); return; }
        return;
      }

      if (currentScreen === 'pick_track') {
        if (e.key === '/' && trackSearchEl) { e.preventDefault(); trackSearchEl.focus(); return; }
        if (e.code === 'PageDown' || e.code === 'BracketRight') { e.preventDefault(); setTrackPage(trackPage + 1, 0); return; }
        if (e.code === 'PageUp' || e.code === 'BracketLeft') { e.preventDefault(); setTrackPage(trackPage - 1, 0); return; }
        if (e.code === 'Home') { e.preventDefault(); setTrackPage(0, 0); return; }
        if (e.code === 'End') { e.preventDefault(); setTrackPage(trackTotalPages - 1, 0); return; }
      }

      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); moveCursor(-1); return; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); moveCursor(1); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); stepCurrent(-1); return; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); stepCurrent(1); return; }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') { e.preventDefault(); activateCurrent(); return; }
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'F2') { e.preventDefault(); goBack(); return; }
      if (e.code === 'KeyR' && currentScreen === 'finish' && lastFinishInfo) { e.preventDefault(); startTrackRun(lastFinishInfo.track); return; }
      return;
    }

    if (mode === 'bot_play' || mode === 'bot_goal') {
      if (e.code === 'Escape' || e.code === 'F2') {
        e.preventDefault();
        if (mode === 'bot_play') openMenuScreen('bot_pause', false, false);
        return;
      }
      if (e.code === 'KeyR' && mode === 'bot_play') {
        e.preventDefault();
        startPlayerFinishReplay();
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        opts.botSpeedMult = opts.botSpeedMult === 2 ? 1 : 2;
        saveOpts();
        showNotice(`Скорость показа: ${opts.botSpeedMult}×`, 1100);
        return;
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'F2') {
      e.preventDefault();
      if (mode !== 'play') return;
      if (brokenDeadline > 0) {
        brokenRemainingMs = Math.max(0, brokenDeadline - performance.now());
        brokenDeadline = 0;
      }
      heldKeys.clear();
      bike.clearInput();
      openMenuScreen('pause', false, false);
      return;
    }
    if (e.code === 'KeyR') {
      e.preventDefault();
      if (mode === 'goal') return;
      startTrackRun(activeTrack);
      return;
    }
    const keyId = normalizeDriveKey(e);
    if (e.location === 3 || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) {
      e.preventDefault();
    }
    heldKeys.add(keyId);
    recomputeDriveInput();
  });

  window.addEventListener('keyup', (e) => {
    heldKeys.delete(normalizeDriveKey(e));
    heldKeys.delete(e.code);
    recomputeDriveInput();
  });

  let lastSubmenuBgTs = 0;
  function tick(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(80, ts - lastFrameTs);
    lastFrameTs = ts;

    if (gameExited) {
      requestAnimationFrame(tick);
      return;
    }

    if (mode === 'editor') {
      if (editorsApi) editorsApi.tick(ts * 0.001);
      requestAnimationFrame(tick);
      return;
    }

    if (mode === 'menu') {

      helmetTimer += dt;
      if (helmetTimer >= 55) {
        helmetTimer -= 55;
        helmetFrame = (helmetFrame + 1) % 31;
        if (activeHelmetCv) drawHelmetCursor(activeHelmetCv);
      }
      if (currentScreen === 'customize' && customPreviewBikeCv && customPreviewSprayCv) {
        const tSec = ts * 0.001;
        renderer.renderCustomizePreviewBike(customPreviewBikeCv, tSec);
        renderer.renderCustomizePreviewSpray(customPreviewSprayCv, tSec);
      }

      const isMainSpray = (currentScreen === 'main' && demoMode && activeTrack);
      if (isMainSpray) {
        menuSpray.totalSec += dt * 0.001;
        menuSpray.elapsedMs += dt;

        if (menuSpray.phase === 'drawing') {
          if (menuSpray.elapsedMs >= SPRAY_DRAW_MS) {
            menuSpray.phase = 'pullaway';
            menuSpray.elapsedMs = 0;
            demoTapePos = 0;
            demoFinishCooldownMs = 0;
            bike.resetBike();
            bike.clearInput();
            bike.commitSnapshot();
          }
        } else if (menuSpray.phase === 'pullaway') {
          if (menuSpray.elapsedMs >= SPRAY_PULL_MS) {
            menuSpray.phase = 'riding';
            menuSpray.elapsedMs = 0;
            demoTapePos = 0;
            demoFinishCooldownMs = 0;
            accumMs = 0;
            renderer.resetSmoothCam();
          }
        } else if (menuSpray.phase === 'riding') {
          accumMs += dt;
          let passEnded = false;
          if (demoTape && demoTape.length >= 2) {
            const totalTicks = demoTape.length >> 1;
            if (demoFinishCooldownMs > 0) {
              demoFinishCooldownMs -= dt;
              while (accumMs >= PHYS_STEP_MS) {
                accumMs -= PHYS_STEP_MS;
                bike.setInput(0, 0);
                const res = bike.stepPhysics();
                if (res === 5) break;
              }
              if (demoFinishCooldownMs <= 0) passEnded = true;
            } else {
              while (accumMs >= PHYS_STEP_MS) {
                accumMs -= PHYS_STEP_MS;
                if (demoTapePos >= totalTicks) {
                  passEnded = true;
                  break;
                }
                bike.setInput(demoTape[demoTapePos * 2], demoTape[demoTapePos * 2 + 1]);
                demoTapePos++;
                const res = bike.stepPhysics();
                if (res === 1 || res === 2) {
                  demoFinishCooldownMs = 650;
                  break;
                }
                if (res === 5 || res === 3) {
                  passEnded = true;
                  break;
                }
              }
            }
            bike.commitSnapshot();
            if (passEnded || menuSpray.elapsedMs >= DEMO_REPLAY_MAX_RIDE_MS) {
              lockMenuCameraToBike(true);
              menuSpray.phase = 'fadeout';
              menuSpray.elapsedMs = 0;
            }
          } else {
            const halfW = (renderer.w >> 1) + 48;
            const halfH = (renderer.h >> 1) + 64;
            while (accumMs >= 25) {
              accumMs -= 25;
              const res = bike.stepPhysics();
              let outOfView = false;
              if (menuCamTarget) {
                const st = bike.nodes[0].states[bike.va];
                const bx = (st.x << 2) >> 16;
                const by = (st.y << 2) >> 16;
                if (Math.abs(bx - menuCamTarget.x) > halfW || Math.abs(by - menuCamTarget.y) > halfH) {
                  outOfView = true;
                }
              }
              if ((res !== 0 && res !== 4) || outOfView) {
                passEnded = true;
                break;
              }
            }
            bike.commitSnapshot();
            if (passEnded || menuSpray.elapsedMs >= SPRAY_MAX_RIDE_MS) {
              menuSpray.phase = 'fadeout';
              menuSpray.elapsedMs = 0;
            }
          }
        } else if (menuSpray.phase === 'fadeout') {
          if (menuSpray.elapsedMs >= SPRAY_FADE_MS) {
            if (tracks.length > 1) {
              menuSpray.phase = 'loading_next';
              menuSpray.elapsedMs = 0;
              startRandomDemoAutopilot();
            } else {
              menuSpray.phase = 'drawing';
              menuSpray.elapsedMs = 0;
              demoTapePos = 0;
              demoFinishCooldownMs = 0;
              bike.resetBike();
              bike.clearInput();
              bike.commitSnapshot();
              lockMenuCameraToBike(false);
            }
          }
        } else if (menuSpray.phase === 'loading_next') {
          if (menuSpray.elapsedMs >= 500) {
            menuSpray.phase = 'drawing';
            menuSpray.elapsedMs = 0;
            demoTapePos = 0;
            demoFinishCooldownMs = 0;
            bike.resetBike();
            bike.clearInput();
            bike.commitSnapshot();
            lockMenuCameraToBike(false);
          }
        }
      } else if (demoMode && activeTrack && currentScreen !== 'customize') {
        accumMs += dt;
        if (demoTape && demoTape.length >= 2) {
          const totalTicks = demoTape.length >> 1;
          while (accumMs >= PHYS_STEP_MS) {
            accumMs -= PHYS_STEP_MS;
            if (demoTapePos >= totalTicks) {
              demoTapePos = 0;
              bike.resetBike();
              bike.clearInput();
              renderer.resetSmoothCam();
              break;
            }
            bike.setInput(demoTape[demoTapePos * 2], demoTape[demoTapePos * 2 + 1]);
            demoTapePos++;
            const res = bike.stepPhysics();
            if (res === 1 || res === 2 || res === 5 || res === 3) {
              demoTapePos = 0;
              bike.resetBike();
              bike.clearInput();
              renderer.resetSmoothCam();
              break;
            }
          }
          bike.commitSnapshot();
        } else {
          const halfW = (renderer.w >> 1) + 48;
          const halfH = (renderer.h >> 1) + 64;
          while (accumMs >= 25) {
            accumMs -= 25;
            const res = bike.stepPhysics();
            let outOfView = false;
            if (menuCamTarget) {
              const st = bike.nodes[0].states[bike.va];
              const bx = (st.x << 2) >> 16;
              const by = (st.y << 2) >> 16;
              if (Math.abs(bx - menuCamTarget.x) > halfW || Math.abs(by - menuCamTarget.y) > halfH) {
                outOfView = true;
              }
            }
            if ((res !== 0 && res !== 4) || outOfView) {
              bike.resetBike();
            }
          }
          bike.commitSnapshot();
        }
      }
    } else if (mode === 'play') {
      accumMs += dt;
      while (accumMs >= PHYS_STEP_MS && mode === 'play') {
        accumMs -= PHYS_STEP_MS;

        const recTh = bike.inGas ? 1 : (bike.inBrake ? -1 : 0);
        const recLn = bike.inFwd ? 1 : (bike.inBack ? -1 : 0);
        if (playerInputRec.length < 36000) {
          playerInputRec.push(recTh, recLn);
        }
        stepActiveGhosts();
        if (timerRunning) runTimeMs += 20;
        const res = bike.stepPhysics();
        if (res === 3 && brokenDeadline === 0) {
          brokenDeadline = ts + 3000;
          showNotice('Разбился', 3000);
        }
        if (brokenDeadline > 0 && ts >= brokenDeadline) {
          startTrackRun(activeTrack);
          break;
        }
        if (res === 5) {
          showNotice('Разбился', 1000);
          mode = 'crash_wait';
          waitDeadline = ts + 950;
          break;
        } else if (res === 4) {
          runTimeMs = 0;
        } else if (res === 1 || res === 2) {
          if (res === 2) runTimeMs = Math.max(0, runTimeMs - 10);
          const isWheelie = !bike.frontTouched;
          showNotice(isWheelie ? 'На козла!' : 'Финишировал!', 1000);
          mode = 'goal';
          waitDeadline = ts + 1000;
          bike._finishWheelie = isWheelie;
          break;
        }
        timerRunning = (res !== 4);
      }
      bike.commitSnapshot();
    } else if (mode === 'goal') {
      accumMs += dt;
      while (accumMs >= PHYS_STEP_MS) {
        accumMs -= PHYS_STEP_MS;
        const res = bike.stepPhysics();
        if (res === 5) break;
      }
      bike.commitSnapshot();
      if (ts >= waitDeadline) {
        const cs = Math.floor(runTimeMs / 10);
        const recCopy = playerInputRec.slice();
        const prevBest = getRecords(activeTrack.hash, opts.league);
        const isBestNow = prevBest.length === 0 || cs < prevBest[0];
        const savedRec = saveRecord(activeTrack.hash, opts.league, cs);
        const progRes = recordTrackCompletion(activeTrack);
        const ghostSaved = isBestNow && recCopy.length >= 2;
        if (recCopy.length >= 2) {
          savePlayerGhostIfBest(activeTrack.hash, opts.league, cs, recCopy, world.perspective, bike.safeSpawn);
        }
        setActiveGhosts([]);
        lastFinishInfo = {
          timeCs: cs,
          rank: savedRec.rank,
          savedGhost: ghostSaved,
          wheelie: !!bike._finishWheelie,
          records: savedRec.records,
          progress: progRes,
          track: activeTrack,
          league: opts.league,
          tape: recCopy.length >= 2 ? new Int8Array(recCopy) : null,
          perspective: !!world.perspective,
          safeSpawn: !!bike.safeSpawn,
          playerName: getPlayerDisplayName()
        };
        openMenuScreen('finish', false, false);
      }
    } else if (mode === 'crash_wait') {
      if (ts >= waitDeadline) startTrackRun(activeTrack);
    } else if (mode === 'bot_play') {
      const speedMult = opts.botSpeedMult === 2 ? 2 : 1;
      accumMs += dt * speedMult;
      const maxStepsPerFrame = 6 * speedMult;
      let stepsThisFrame = 0;

      while (accumMs >= PHYS_STEP_MS && mode === 'bot_play' && stepsThisFrame < maxStepsPerFrame) {
        accumMs -= PHYS_STEP_MS;
        stepsThisFrame++;

        if (!botTape) {
          finishPlayerReplayRun();
          break;
        }
        const totalTicks = botTape.length >> 1;
        if (botTapePos >= totalTicks) {
          finishPlayerReplayRun();
          break;
        }
        const th = botTape[botTapePos * 2];
        const ln = botTape[botTapePos * 2 + 1];
        botTapePos++;

        botCurKeys.gas = th > 0;
        botCurKeys.brake = th < 0;
        botCurKeys.back = ln < 0;
        botCurKeys.fwd = ln > 0;
        bike.setInput(th, ln);

        if (timerRunning) {
          runTimeMs += 20;
        }
        const res = bike.stepPhysics();
        if (res === 5 || res === 3) {
          showNotice('Повтор завершён', 1100);
          finishPlayerReplayRun();
          break;
        } else if (res === 4) {
          runTimeMs = 0;
        } else if (res === 1 || res === 2) {
          if (res === 2) runTimeMs = Math.max(0, runTimeMs - 10);
          const isWheelie = !bike.frontTouched;
          showNotice(isWheelie ? 'Повтор: На козла!' : 'Повтор завершён!', 950);
          mode = 'bot_goal';
          waitDeadline = ts + 950;
          bike._finishWheelie = isWheelie;
          break;
        }
        timerRunning = (res !== 4);
      }
      bike.commitSnapshot();
    } else if (mode === 'bot_goal') {
      accumMs += dt;
      while (accumMs >= PHYS_STEP_MS) {
        accumMs -= PHYS_STEP_MS;
        const res = bike.stepPhysics();
        if (res === 5) break;
      }
      bike.commitSnapshot();
      if (ts >= waitDeadline) {
        finishPlayerReplayRun();
      }
    }

    if (activeTrack) {
      let sprayHud = null;
      if (mode === 'menu' && currentScreen === 'main' && demoMode) {
        const ph = menuSpray.phase;
        let prog = 1;
        let pullFrac = 0;
        let sceneAlpha = 1;
        if (ph === 'drawing') {
          const raw = Math.max(0, Math.min(1, menuSpray.elapsedMs / SPRAY_DRAW_MS));

          prog = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          prog = raw * 0.72 + prog * 0.28;
        } else if (ph === 'pullaway') {
          pullFrac = Math.max(0, Math.min(1, menuSpray.elapsedMs / SPRAY_PULL_MS));
        } else if (ph === 'fadeout') {
          sceneAlpha = Math.max(0, 1 - menuSpray.elapsedMs / SPRAY_FADE_MS);
        } else if (ph === 'loading_next') {
          sceneAlpha = 0;
        }
        sprayHud = {
          phase: ph,
          progress: prog,
          pullFrac,
          sceneAlpha,
          hideBike: ph === 'drawing' || ph === 'loading_next',
          timeSec: menuSpray.totalSec
        };
      }

      const isReplayPlay = (mode === 'bot_play' || mode === 'bot_goal');
      const replayColor = opts.darkTheme ? '#4ade80' : '#15803d';
      const spdTag = (mode === 'bot_play' && opts.botSpeedMult === 2) ? ' [2×]' : '';
      const renderGhosts = (mode === 'play' || mode === 'goal' || mode === 'crash_wait') && activeGhosts.length > 0
        ? activeGhosts
        : null;

      const isSubmenuStatic = (mode === 'menu' && currentScreen === 'customize');
      const isSubmenuSlow = (mode === 'menu' && currentScreen !== 'main' && currentScreen !== 'customize');
      let shouldDrawBg = true;
      if (isSubmenuStatic && lastSubmenuBgTs > 0 && ts >= noticeUntil) {
        shouldDrawBg = false;
      } else if (isSubmenuSlow && (ts - lastSubmenuBgTs) < 40 && ts >= noticeUntil) {
        shouldDrawBg = false;
      }

      if (shouldDrawBg) {
        lastSubmenuBgTs = ts;
        const followDemoCam = (mode === 'menu' && demoMode && !!demoTape && (currentScreen !== 'main' || menuSpray.phase === 'riding'));
        renderer.renderFrame(bike, {
          dimmed: mode === 'menu',
          fixedCam: (mode === 'menu' && !followDemoCam) ? menuCamTarget : null,
          spray: sprayHud,
          ghosts: renderGhosts,
          showTimer: mode !== 'menu',
          timeMs: runTimeMs,
          startX: activeTrack ? activeTrack.startX : null,
          finishX: activeTrack ? activeTrack.finishX : null,
          botMode: isReplayPlay ? { keys: botCurKeys, color: replayColor } : null,
          label: isReplayPlay
            ? `${_t('Повтор · ')}${(botLastResult && botLastResult.playerName) || getPlayerDisplayName()}${spdTag} · ${GDPhysics.LEAGUE_NAMES[bike.league]} · ${activeTrack.name}`
            : `${activeTrack.name} · ${GDPhysics.LEAGUE_NAMES[bike.league]}`, 
          notice: ts < noticeUntil ? noticeText : ''
        });
      }
    }

    requestAnimationFrame(tick);
  }

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (mode === 'menu' && currentScreen === 'customize') requestAnimationFrame(() => positionCustomMidStage());
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      renderer.updateBackingSize();
      if (bike) bike.setViewportSize(Math.min(renderer.w, renderer.h));
      const prevPerPage = tracksPerPage;
      const curGlobalIdx = trackPage * prevPerPage + Math.max(0, selectedIdx);
      computeGridDimensions();
      if (mode === 'menu' && currentScreen === 'pick_track' && prevPerPage !== tracksPerPage) {
        trackPage = Math.floor(curGlobalIdx / tracksPerPage);
        selectedIdx = curGlobalIdx % tracksPerPage;
        menuItemsEl.dataset.keepSel = '1';
        renderMenu();
        delete menuItemsEl.dataset.keepSel;
      }
    });
  });

  (async function boot() {
    if (window.GDI18n) {
      window.GDI18n.applyDom();
    }
    showBootLoader('Загрузка движка...', 'Инициализация WebAssembly...', 2, false);
    let wasmAuth = false;
    try {
      wasmAuth = window.GDEngine ? await window.GDEngine.init() : false;
    } catch (err) {
      const missing = err && err.message === 'WASM_MISSING';
      showBootLoader(
        missing ? 'Движок WebAssembly не собран' : 'Ошибка запуска движка WebAssembly',
        missing
          ? 'Запустите tools/build_wasm.bat (нужен установленный emsdk), чтобы собрать js/wasm_core.wasm.'
          : 'Откройте игру через https://vzvxv.github.io/Graffiti-Defied или локально через play.bat.',
        0,
        false
      );
      return;
    }
    if (!wasmAuth) {
      showBootLoader(
        'Запуск с этого адреса запрещён',
        'Официальная версия игры доступна только на https://vzvxv.github.io/Graffiti-Defied или локально через play.bat.',
        0,
        false
      );
      return;
    }

    world = new GDPhysics.TrackWorld();
    bike = new GDPhysics.BikeEngine(world);

    initRecordsCache();
    initBotRecordsCache();
    initProgressCache();
    initFavoritesCache();
    loadCustomMods();
    restoreOpts();
    computeGridDimensions();
    applyOpts();

    const starters = GDLevels.getStarterTracks();
    tracks = starters.map((st) => ({
      hash: st.hash, name: st.name, difficulty: st.difficulty,
      source: st.source, pointCount: st.points.length,
      startX: st.startX, startY: st.startY, finishX: st.finishX, finishY: st.finishY, points: st.points
    }));
    rebuildIndexes();
    if (window.GDI18n) {
      if (!window.GDI18n.hasSavedLang()) {
        requestAnimationFrame(tick);
        const pickedLang = await promptLanguageChoice();
        setAppLanguage(pickedLang);
      } else {
        setAppLanguage(window.GDI18n.getLang());
        requestAnimationFrame(tick);
      }
    } else {
      requestAnimationFrame(tick);
    }
    showBootLoader('Загрузка Graffiti Defied...', 'Проверка базы уровней...', 5, false);

    await loadDeletedHashes();
    await loadBotRecordsFromIDB();
    await loadBotStatusMap();
    const rawMetaV2 = await idbGet(META_V2_KEY);

    let loadedFromIdb = false;
    if (rawMetaV2) {
      const unpacked = unpackMetaV2(rawMetaV2);
      if (unpacked && unpacked.length > 0) {
        tracks = unpacked;
        rebuildIndexes();
        loadedFromIdb = true;
      }
    } else {
      const v1Saved = await idbGet(LIB_V1_KEY);
      if (Array.isArray(v1Saved) && v1Saved.length > 0) {
        showBootLoader('Оптимизация базы (1 раз)...', 'Подготовка локального хранилища...', 25, false);
        await GDLevels.yieldMainThread();
        await migrateV1ToV2(v1Saved);
        loadedFromIdb = tracks.length > 0;
      }
    }

    const savedPack = await idbGet(DEFAULT_PACK_KEY);
    const manifest = await fetchLevelsManifest();
    let bgDlToken = null;

    if (manifest) {
      packDlState.manifest = manifest;
      const samePack = !!(savedPack && savedPack.chunked && savedPack.packId === manifest.packId && loadedFromIdb);
      if (samePack && Array.isArray(savedPack.completedIds)) {
        packDlState.completedIds = new Set(savedPack.completedIds);
      } else {
        packDlState.completedIds = new Set();
      }
      recomputePackDlPending();

      if (!samePack || !packDlState.completedIds.has(manifest.init.id)) {
        const s0 = await runStage0MandatoryInit(manifest, !samePack);
        if (s0.ok) {
          bgDlToken = s0.token;
          loadedFromIdb = true;
        } else if (!loadedFromIdb) {
          await initStarterLibraryV2();
        }
      } else {
        bgDlToken = ++packDlState.runToken;
      }
    } else {
      const onlyBuiltinStarters = !loadedFromIdb || (tracks.length <= 3 && tracks.every((t) => t.source === 'starter.mrg'));
      if (onlyBuiltinStarters) {
        showBootLoader('Загрузка стандартной базы...', 'Проверка levels/Levels.mrg...', 18, false);
        const defRes = await loadDefaultLevelsMrgAsync(true);
        if (!defRes.ok && !loadedFromIdb) {
          await initStarterLibraryV2();
        }
      }
    }

    await autoLoadModsOnBoot();
    refreshGuestGhostCountAsync();
    dbReady = true;
    syncLegacyRecordsIntoProgress();
    recomputeUnlockedLeague();
    clampLeagueToUnlocked();
    setBusy('');

    hideBootLoader();
    openMenuScreen('main', false, true);
    if (!getActiveProfileName() && !profilePromptDismissed) {
      openProfileModal(true);
    }

    if (manifest && bgDlToken !== null && isAnyPackDownloading()) {
      runBackgroundStageDownloads(manifest, bgDlToken);
    }
  })();
})();
