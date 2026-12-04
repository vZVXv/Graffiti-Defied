window.GDRenderer = (function () {
  const M = window.GDMath;
  const P = window.GDPhysics;

  function hash01(seed) {
    let x = (seed | 0) ^ 0x9e3779b9;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  const PALETTE_COLORS = [
    { id: 'red',     name: 'Красный',         swatch: '#dc2626', fgL: [210, 32, 32],   bgL: [148, 22, 22],   fgD: [248, 113, 113], bgD: [220, 38, 38],   bandL: '#dc2626', bandD: '#ef4444', light: [195, 22, 22],   dark: [248, 113, 113], fillL: [215, 28, 28],   fillD: [239, 68, 68] },
    { id: 'crimson', name: 'Малиновый',       swatch: '#e11d48', fgL: [215, 24, 72],   bgL: [152, 16, 52],   fgD: [251, 113, 133], bgD: [225, 29, 72],   bandL: '#e11d48', bandD: '#f43f5e', light: [215, 24, 70],   dark: [251, 113, 133], fillL: [225, 29, 72],   fillD: [244, 63, 94] },
    { id: 'orange',  name: 'Оранжевый',       swatch: '#ea580c', fgL: [228, 84, 12],   bgL: [180, 60, 10],   fgD: [251, 146, 60],  bgD: [234, 88, 12],   bandL: '#ea580c', bandD: '#f97316', light: [228, 84, 10],   dark: [251, 146, 60],  fillL: [234, 88, 12],   fillD: [249, 115, 22] },
    { id: 'gold',    name: 'Золотой',         swatch: '#eab308', fgL: [186, 132, 0],   bgL: [138, 96, 0],    fgD: [250, 204, 21],  bgD: [202, 138, 4],   bandL: '#ca8a04', bandD: '#facc15', light: [200, 142, 0],   dark: [250, 204, 21],  fillL: [234, 179, 8],   fillD: [250, 204, 21] },
    { id: 'lime',    name: 'Лайм',            swatch: '#84cc16', fgL: [98, 158, 12],   bgL: [72, 118, 12],   fgD: [163, 230, 53],  bgD: [101, 163, 13],  bandL: '#65a30d', bandD: '#84cc16', light: [92, 156, 14],   dark: [163, 230, 53],  fillL: [132, 204, 22],  fillD: [163, 230, 53] },
    { id: 'green',   name: 'Зелёный',         swatch: '#16a34a', fgL: [0, 200, 0],     bgL: [0, 150, 0],     fgD: [74, 222, 128],  bgD: [22, 163, 74],   bandL: '#16a34a', bandD: '#22c55e', light: [16, 158, 62],   dark: [74, 222, 128],  fillL: [22, 163, 74],   fillD: [34, 197, 94] },
    { id: 'cyan',    name: 'Циан',            swatch: '#06b6d4', fgL: [8, 145, 178],   bgL: [14, 116, 144],  fgD: [34, 211, 238],  bgD: [6, 182, 212],   bandL: '#0891b2', bandD: '#22d3ee', light: [8, 145, 178],   dark: [34, 211, 238],  fillL: [6, 182, 212],   fillD: [34, 211, 238] },
    { id: 'blue',    name: 'Синий',           swatch: '#2563eb', fgL: [34, 92, 230],   bgL: [26, 72, 202],   fgD: [96, 165, 250],  bgD: [59, 130, 246],  bandL: '#2563eb', bandD: '#3b82f6', light: [20, 62, 200],   dark: [96, 165, 250],  fillL: [37, 99, 235],   fillD: [59, 130, 246] },
    { id: 'purple',  name: 'Фиолетовый',      swatch: '#9333ea', fgL: [140, 44, 226],  bgL: [102, 30, 165],  fgD: [192, 132, 252], bgD: [147, 51, 234],  bandL: '#9333ea', bandD: '#a855f7', light: [132, 38, 215],  dark: [192, 132, 252], fillL: [147, 51, 234],  fillD: [168, 85, 247] },
    { id: 'pink',    name: 'Розовый',         swatch: '#ec4899', fgL: [219, 39, 119],  bgL: [157, 23, 77],   fgD: [244, 114, 182], bgD: [219, 39, 119],  bandL: '#db2777', bandD: '#ec4899', light: [214, 34, 114],  dark: [244, 114, 182], fillL: [236, 72, 153],  fillD: [244, 114, 182] },
    { id: 'white',   name: 'Белый / Серебро', swatch: '#e2e8f0', fgL: [100, 116, 139], bgL: [148, 163, 184], fgD: [248, 250, 252], bgD: [203, 213, 225], bandL: '#94a3b8', bandD: '#f1f5f9', light: [108, 122, 140], dark: [248, 250, 252], fillL: [235, 240, 246], fillD: [248, 250, 252] },
    { id: 'black',   name: 'Чёрный / Графит', swatch: '#1e293b', fgL: [24, 32, 48],    bgL: [71, 85, 105],   fgD: [148, 163, 184], bgD: [100, 116, 139], bandL: '#1e293b', bandD: '#64748b', light: [22, 28, 42],    dark: [148, 163, 184], fillL: [30, 41, 59],    fillD: [51, 65, 85] }
  ];

  const DEFAULT_CUSTOM = {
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

  const RIDER_FRAMES = [
    { id: 'classic',             name: 'Классика' },
    { id: 'frame_classic_color', name: 'Цветная классика' },
    { id: 'frame_sport',         name: 'Спортбайк' },
    { id: 'frame_bmx',           name: 'Триал / BMX' },
    { id: 'frame_street_light',  name: 'Стрит-каркас' }
  ];

  const RIDER_BIKE_MODS = [
    { id: 'none',             name: 'Без обвеса' },
    { id: 'mod_flag_tail',    name: 'Хвостовой флажок' },
    { id: 'mod_whip_antenna', name: 'Антенна-хлыст' }
  ];

  const RIDER_FLAGS = [
    { id: 'classic',      name: 'Классика' },
    { id: 'flag_pennant', name: 'Треугольный вымпел' },
    { id: 'flag_swallow', name: 'Ласточкин хвост' },
    { id: 'flag_arch',    name: 'Стойка с перекладиной' }
  ];

  const RIDER_WHEELS = [
    { id: 'classic',             name: 'Классика' },
    { id: 'wheel_classic_color', name: 'Цветная классика' },
    { id: 'wheel_knobby',        name: 'Кросс (Шипы)' },
    { id: 'wheel_star5',         name: 'Литая звезда' },
    { id: 'wheel_turbine',       name: 'Турбина' },
    { id: 'wheel_solid_disc',    name: 'Аэро-диск' },
    { id: 'wheel_neon_ring',     name: 'Неоновый обод' },
    { id: 'wheel_whitewall',     name: 'Ретро Вайтволл' },
    { id: 'wheel_mesh_y',        name: 'Y-спицы (Спорт)' },
    { id: 'wheel_spiral',        name: 'Гипно-спираль' }
  ];

  const RIDER_TRAILS = [
    { id: 'none',         name: 'Без следа' },
    { id: 'trail_sparks', name: 'Искры из-под колеса' },
    { id: 'trail_dust',   name: 'Пыль и гравий' }
  ];

  const RIDER_BODIES = [
    { id: 'classic',        name: 'Классика' },
    { id: 'athletic',       name: 'Атлет' },
    { id: 'bulky',          name: 'Качок' },
    { id: 'neon',           name: 'Неон-силуэт' },
    { id: 'body_hoodie',    name: 'Худи' },
    { id: 'body_skeleton',  name: 'Скелет' },
    { id: 'body_tracksuit', name: 'Спортивка' },
    { id: 'body_double',    name: 'Двойной контур' },
    { id: 'body_poncho',    name: 'Пончо' }
  ];

  const RIDER_HEADGEAR = [
    { id: 'none',         name: 'Без убора' },
    { id: 'visor',        name: 'Шлем-визор' },
    { id: 'cross',        name: 'Кроссовый шлем' },
    { id: 'cap',          name: 'Кепка назад' },
    { id: 'beanie',       name: 'Шапка-бини' },
    { id: 'gear_cap_fwd', name: 'Бейсболка вперёд' },
    { id: 'gear_ushanka', name: 'Шапка-ушанка' },
    { id: 'gear_bandana', name: 'Бандана' },
    { id: 'gear_bucket',  name: 'Уличная панама' },
    { id: 'gear_tophat',  name: 'Шляпа-цилиндр' },
    { id: 'gear_cowboy',  name: 'Ковбойская шляпа' },
    { id: 'gear_beret',          name: 'Берет' },
    { id: 'gear_sombrero',       name: 'Сомбреро' },
    { id: 'gear_fez',            name: 'Феска' },
    { id: 'gear_wizard',         name: 'Колпак мага' },
    { id: 'gear_samurai_kabuto', name: 'Шлем кабуто' },
    { id: 'gear_police',         name: 'Фуражка' },
    { id: 'gear_hardhat',        name: 'Строительная каска' },
    { id: 'gear_grad',           name: 'Шапка выпускника' }
  ];

  const RIDER_ACCESSORIES = [
    { id: 'none',           name: 'Без аксессуара' },
    { id: 'mohawk',         name: 'Ирокез (Панк)' },
    { id: 'horns',          name: 'Рога (Демон)' },
    { id: 'crown',          name: 'Корона' },
    { id: 'ears',           name: 'Ушки (Неко)' },
    { id: 'halo',           name: 'Нимб' },
    { id: 'acc_shades',     name: 'Тёмные очки' },
    { id: 'acc_cybervisor', name: 'Неон-визор' },
    { id: 'acc_scarf',      name: 'Шарф' },
    { id: 'acc_wings',      name: 'Крылышки' },
    { id: 'acc_antenna',    name: 'Антенна' },
    { id: 'acc_propeller',     name: 'Пропеллер' },
    { id: 'acc_mohawk_spikes', name: 'Металл-шипы' },
    { id: 'acc_bandaid',       name: 'Пластырь (Крест)' },
    { id: 'acc_smoke_pipe',    name: 'Трубка с дымком' }
  ];

  const CUSTOM_PRESETS = {
    PALETTE_COLORS,
    DEFAULT_CUSTOM,
    RIDER_FRAMES,
    RIDER_BIKE_MODS,
    RIDER_FLAGS,
    RIDER_WHEELS,
    RIDER_TRAILS,
    RIDER_BODIES,
    RIDER_HEADGEAR,
    RIDER_ACCESSORIES
  };

  const BASE_LISTS = {
    frame:     RIDER_FRAMES.slice(),
    mod:       RIDER_BIKE_MODS.slice(),
    wheel:     RIDER_WHEELS.slice(),
    body:      RIDER_BODIES.slice(),
    headgear:  RIDER_HEADGEAR.slice(),
    accessory: RIDER_ACCESSORIES.slice(),
    flag:      RIDER_FLAGS.slice()
  };

  const TARGET_LISTS = {
    frame:     RIDER_FRAMES,
    mod:       RIDER_BIKE_MODS,
    wheel:     RIDER_WHEELS,
    body:      RIDER_BODIES,
    headgear:  RIDER_HEADGEAR,
    accessory: RIDER_ACCESSORIES,
    flag:      RIDER_FLAGS
  };

  const MOD_CATEGORIES = [
    { id: 'headgear',  name: 'Головной убор' },
    { id: 'accessory', name: 'Аксессуар' },
    { id: 'frame',     name: 'Рама' },
    { id: 'mod',       name: 'Обвес' },
    { id: 'wheel',     name: 'Колёса' },
    { id: 'body',      name: 'Форма райдера' },
    { id: 'flag',      name: 'Флаги' }
  ];

  const customModsById = new Map();

  function parseHexToRgb(hex) {
    if (typeof hex !== 'string') return null;
    const m = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
    if (!m) return null;
    const v = parseInt(m[1], 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function sanitizeShape(sh) {
    if (!sh || typeof sh !== 'object') return null;
    const t = String(sh.type || '');
    if (!['line', 'poly', 'rect', 'circle', 'ellipse', 'arc'].includes(t)) return null;
    const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
    const out = {
      type: t,
      color: typeof sh.color === 'string' ? sh.color : 'primary',
      strokeColor: typeof sh.strokeColor === 'string' ? sh.strokeColor : 'outline',
      fill: sh.fill !== undefined ? !!sh.fill : (t !== 'line' && t !== 'arc'),
      stroke: sh.stroke !== undefined ? !!sh.stroke : true,
      lw: Math.max(0.25, Math.min(8, num(sh.lw, 1.0))),
      alpha: Math.max(0.05, Math.min(1, num(sh.alpha, 1.0)))
    };
    if (t === 'line' || t === 'poly') {
      if (!Array.isArray(sh.points) || sh.points.length < 2) return null;
      out.points = sh.points.slice(0, 64).map((p) => [num(p[0], 0), num(p[1], 0)]);
    } else if (t === 'rect') {
      out.x = num(sh.x, -4); out.y = num(sh.y, -4);
      out.w = num(sh.w, 8);  out.h = num(sh.h, 8);
      out.r = Math.max(0, num(sh.r, 0));
    } else if (t === 'circle') {
      out.x = num(sh.x, 0); out.y = num(sh.y, 0);
      out.r = Math.max(0.2, num(sh.r, 3));
    } else if (t === 'ellipse') {
      out.x = num(sh.x, 0); out.y = num(sh.y, 0);
      out.rx = Math.max(0.2, num(sh.rx, 4)); out.ry = Math.max(0.2, num(sh.ry, 2));
      out.rot = num(sh.rot, 0);
    } else if (t === 'arc') {
      out.x = num(sh.x, 0); out.y = num(sh.y, 0);
      out.r = Math.max(0.2, num(sh.r, 4));
      out.a0 = num(sh.a0, 0); out.a1 = num(sh.a1, 180);
    }
    return out;
  }

  function normalizeCustomMod(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const cat = String(raw.category || '').toLowerCase();
    if (!TARGET_LISTS[cat]) return null;
    const shapes = Array.isArray(raw.shapes) ? raw.shapes.map(sanitizeShape).filter(Boolean) : [];
    if (shapes.length === 0) return null;
    const defItemName = (typeof window !== 'undefined' && window.GDI18n) ? window.GDI18n.tr('Свой элемент') : 'Свой элемент';
    const name = String(raw.name || defItemName).trim().slice(0, 36) || defItemName;
    const rawId = String(raw.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    const id = rawId && rawId.startsWith('mod_') ? rawId : ('mod_' + (rawId || ('u' + Math.floor(Math.random() * 1e9))));
    return {
      id,
      name,
      category: cat,
      author: String(raw.author || '').trim().slice(0, 32),
      enabled: raw.enabled !== false,
      hideBaseHead: !!raw.hideBaseHead,
      topLift: typeof raw.topLift === 'number' && Number.isFinite(raw.topLift) ? Math.max(-14, Math.min(4, raw.topLift)) : 0,
      layer: raw.layer === 'behind' ? 'behind' : 'front',
      symmetry: [1, 3, 4, 5, 6, 8].includes(raw.symmetry | 0) ? (raw.symmetry | 0) : 1,
      hideTire: !!raw.hideTire,
      showFork: raw.showFork !== false,
      hideDefaultLimbs: !!raw.hideDefaultLimbs,
      hidePole: !!raw.hidePole,
      shapes
    };
  }

  function setCustomMods(modsList) {
    customModsById.clear();
    for (const cat of Object.keys(TARGET_LISTS)) {
      const dst = TARGET_LISTS[cat];
      const base = BASE_LISTS[cat];
      dst.length = 0;
      for (let i = 0; i < base.length; i++) dst.push(base[i]);
    }
    if (!Array.isArray(modsList)) return;
    for (let i = 0; i < modsList.length; i++) {
      const m = normalizeCustomMod(modsList[i]);
      if (!m || !m.enabled) continue;
      if (customModsById.has(m.id)) continue;
      customModsById.set(m.id, m);
      const modTag = (typeof window !== 'undefined' && window.GDI18n && window.GDI18n.isEn()) ? '[Mod]' : '[Мод]';
      TARGET_LISTS[m.category].push({
        id: m.id,
        name: `${m.name} ${modTag}`,
        _rawModName: m.name,
        isMod: true,
        modData: m
      });
    }
    applyLanguage();
  }

  function applyLanguage() {
    const i18n = (typeof window !== 'undefined' && window.GDI18n) ? window.GDI18n : null;
    const syncArr = (arr, catHint) => {
      for (let i = 0; i < arr.length; i++) {
        const it = arr[i];
        if (!it) continue;
        if (it.isMod) {
          const base = it._rawModName || it.name.replace(/ \[(?:Мод|Mod)\]$/, '');
          it._rawModName = base;
          it.name = `${base} ${i18n && i18n.isEn() ? '[Mod]' : '[Мод]'}`;
          continue;
        }
        if (it._ruName === undefined) it._ruName = it.name;
        it.name = i18n ? i18n.getPresetName(it.id, it._ruName, catHint) : it._ruName;
      }
    };
    syncArr(PALETTE_COLORS, 'color');
    syncArr(RIDER_FRAMES, 'frame');
    syncArr(RIDER_BIKE_MODS, 'mod');
    syncArr(RIDER_FLAGS, 'flag');
    syncArr(RIDER_WHEELS, 'wheel');
    syncArr(RIDER_TRAILS, 'trail');
    syncArr(RIDER_BODIES, 'body');
    syncArr(RIDER_HEADGEAR, 'headgear');
    syncArr(RIDER_ACCESSORIES, 'accessory');
    syncArr(MOD_CATEGORIES, 'category');
  }
  applyLanguage();

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.baseH = 270;
      this.w = 480;
      this.h = 270;
      this.backingW = 480;
      this.backingH = 270;
      this.renderScale = 1;
      this.renderMode = 'auto_hd';
      this.darkTheme = false;
      this.fontScale = 1;

      this.camX = 0;
      this.camY = this.h;
      this.smoothCam = true;
      this._smoothCamInit = false;
      this._smoothCamX = 0;
      this._smoothCamY = 0;
      this._smoothCamLastTs = 0;
      this.dimmed = false;
      this.graffitiFx = true;
      this.sprayCutX = null;
      this.animSec = 0;
      this.inPreview = false;
      this.scarfChain = null;
      this.scarfPrevAx = 0;
      this.scarfPrevAy = 0;
      this.scarfLastSec = 0;
      this.trailParticles = [];
      this.trailPrevWx = 0;
      this.trailPrevWy = 0;
      this.trailLastSec = 0;
      this.trailEmitAccum = 0;
      this._jx = new Int32Array(8);
      this._jy = new Int32Array(8);
      this._wallTileCache = new Map();
      this._wallCacheKey = '';
      this.custom = {
        sprayColorIdx: DEFAULT_CUSTOM.sprayColorIdx,
        riderFrameIdx: DEFAULT_CUSTOM.riderFrameIdx,
        riderFrameColorIdx: DEFAULT_CUSTOM.riderFrameColorIdx,
        riderModIdx: DEFAULT_CUSTOM.riderModIdx,
        riderModColorIdx: DEFAULT_CUSTOM.riderModColorIdx,
        riderWheelIdx: DEFAULT_CUSTOM.riderWheelIdx,
        riderWheelColorIdx: DEFAULT_CUSTOM.riderWheelColorIdx,
        riderTrailIdx: DEFAULT_CUSTOM.riderTrailIdx,
        riderTrailColorIdx: DEFAULT_CUSTOM.riderTrailColorIdx,
        riderBodyIdx: DEFAULT_CUSTOM.riderBodyIdx,
        riderSuitIdx: DEFAULT_CUSTOM.riderSuitIdx,
        riderHeadColorIdx: DEFAULT_CUSTOM.riderHeadColorIdx,
        riderHeadgearIdx: DEFAULT_CUSTOM.riderHeadgearIdx,
        riderHeadgearColorIdx: DEFAULT_CUSTOM.riderHeadgearColorIdx,
        riderAccessoryIdx: DEFAULT_CUSTOM.riderAccessoryIdx,
        riderAccessoryColorIdx: DEFAULT_CUSTOM.riderAccessoryColorIdx,
        riderFlagIdx: DEFAULT_CUSTOM.riderFlagIdx,
        riderFlagColorIdx: DEFAULT_CUSTOM.riderFlagColorIdx
      };
    }

    setCustomization(cfg) {
      if (!cfg || typeof cfg !== 'object') return;
      const clamp = (v, arr) => Math.max(0, Math.min(arr.length - 1, v | 0));
      if (typeof cfg.sprayColorIdx === 'number') this.custom.sprayColorIdx = clamp(cfg.sprayColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderFrameIdx === 'number') this.custom.riderFrameIdx = clamp(cfg.riderFrameIdx, RIDER_FRAMES);
      if (typeof cfg.riderFrameColorIdx === 'number') this.custom.riderFrameColorIdx = clamp(cfg.riderFrameColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderModIdx === 'number') this.custom.riderModIdx = clamp(cfg.riderModIdx, RIDER_BIKE_MODS);
      if (typeof cfg.riderModColorIdx === 'number') this.custom.riderModColorIdx = clamp(cfg.riderModColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderFlagIdx === 'number') this.custom.riderFlagIdx = clamp(cfg.riderFlagIdx, RIDER_FLAGS);
      if (typeof cfg.riderFlagColorIdx === 'number') this.custom.riderFlagColorIdx = clamp(cfg.riderFlagColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderWheelIdx === 'number') this.custom.riderWheelIdx = clamp(cfg.riderWheelIdx, RIDER_WHEELS);
      if (typeof cfg.riderWheelColorIdx === 'number') this.custom.riderWheelColorIdx = clamp(cfg.riderWheelColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderTrailIdx === 'number') this.custom.riderTrailIdx = clamp(cfg.riderTrailIdx, RIDER_TRAILS);
      if (typeof cfg.riderTrailColorIdx === 'number') this.custom.riderTrailColorIdx = clamp(cfg.riderTrailColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderBodyIdx === 'number') this.custom.riderBodyIdx = clamp(cfg.riderBodyIdx, RIDER_BODIES);
      if (typeof cfg.riderSuitIdx === 'number') this.custom.riderSuitIdx = clamp(cfg.riderSuitIdx, PALETTE_COLORS);
      if (typeof cfg.riderHeadColorIdx === 'number') this.custom.riderHeadColorIdx = clamp(cfg.riderHeadColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderHeadgearIdx === 'number') this.custom.riderHeadgearIdx = clamp(cfg.riderHeadgearIdx, RIDER_HEADGEAR);
      if (typeof cfg.riderHeadgearColorIdx === 'number') this.custom.riderHeadgearColorIdx = clamp(cfg.riderHeadgearColorIdx, PALETTE_COLORS);
      if (typeof cfg.riderAccessoryIdx === 'number') this.custom.riderAccessoryIdx = clamp(cfg.riderAccessoryIdx, RIDER_ACCESSORIES);
      if (typeof cfg.riderAccessoryColorIdx === 'number') this.custom.riderAccessoryColorIdx = clamp(cfg.riderAccessoryColorIdx, PALETTE_COLORS);
    }

    _dimRgbTuple(tuple) {
      let r = tuple[0], g = tuple[1], b = tuple[2];
      if (this.dimmed) {
        if (this.darkTheme) {
          r = Math.round(r * 0.48 + 16 * 0.52);
          g = Math.round(g * 0.48 + 22 * 0.52);
          b = Math.round(b * 0.48 + 34 * 0.52);
        } else {
          r = Math.min(242, Math.round(r * 0.48 + 240 * 0.52));
          g = Math.min(242, Math.round(g * 0.48 + 240 * 0.52));
          b = Math.min(242, Math.round(b * 0.48 + 240 * 0.52));
        }
      }
      return [r, g, b];
    }

    _resolveModColor(token, primaryFill, primaryStroke) {
      const outlineTuple = this.darkTheme ? [232, 240, 250] : [20, 24, 34];
      const whiteTuple = this.darkTheme ? [248, 250, 252] : [255, 255, 255];
      const frameTuple = this.darkTheme ? [156, 172, 196] : [80, 90, 106];
      if (!token || token === 'primary') return primaryFill;
      if (token === 'primaryStroke') return primaryStroke || primaryFill;
      if (token === 'outline') return outlineTuple;
      if (token === 'white') return whiteTuple;
      if (token === 'frame') return frameTuple;
      const parsed = parseHexToRgb(token);
      return parsed || primaryFill;
    }

    drawModShapes(shapes, primaryFill, primaryStroke) {
      if (!Array.isArray(shapes) || shapes.length === 0) return;
      const c = this.ctx;
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (let i = 0; i < shapes.length; i++) {
        const sh = shapes[i];
        const prevAlpha = c.globalAlpha;
        if (sh.alpha < 0.999) c.globalAlpha = prevAlpha * sh.alpha;

        const fillTuple = this._resolveModColor(sh.color, primaryFill, primaryStroke);
        const strokeTuple = this._resolveModColor(
          sh.type === 'line' || sh.type === 'arc' ? sh.color : (sh.strokeColor || 'outline'),
          primaryStroke || primaryFill,
          primaryStroke || primaryFill
        );

        c.beginPath();
        if (sh.type === 'line' || sh.type === 'poly') {
          const pts = sh.points;
          if (!pts || pts.length < 2) { c.globalAlpha = prevAlpha; continue; }
          c.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < pts.length; k++) c.lineTo(pts[k][0], pts[k][1]);
          if (sh.type === 'poly') c.closePath();
        } else if (sh.type === 'rect') {
          if (sh.r > 0 && c.roundRect) c.roundRect(sh.x, sh.y, sh.w, sh.h, sh.r);
          else c.rect(sh.x, sh.y, sh.w, sh.h);
        } else if (sh.type === 'circle') {
          c.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2);
        } else if (sh.type === 'ellipse') {
          c.ellipse(sh.x, sh.y, sh.rx, sh.ry, (sh.rot || 0) * Math.PI / 180, 0, Math.PI * 2);
        } else if (sh.type === 'arc') {
          c.arc(sh.x, sh.y, sh.r, (sh.a0 || 0) * Math.PI / 180, (sh.a1 || 180) * Math.PI / 180);
        }

        if (sh.fill && sh.type !== 'line' && sh.type !== 'arc') {
          this.setRawRgb(fillTuple);
          c.fill();
        }
        if (sh.stroke) {
          this.setRawRgb(strokeTuple);
          c.lineWidth = sh.lw || 1.0;
          c.stroke();
        }
        c.globalAlpha = prevAlpha;
      }
      c.restore();
    }

    setRawRgb(tuple) {
      const [r, g, b] = this._dimRgbTuple(tuple);
      const css = `rgb(${r},${g},${b})`;
      this.ctx.strokeStyle = css;
      this.ctx.fillStyle = css;
      return css;
    }

    getSprayPalette() {
      const sp = PALETTE_COLORS[this.custom.sprayColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.sprayColorIdx];
      const fg = this.darkTheme ? sp.fgD : sp.fgL;
      const bg = this.darkTheme ? sp.bgD : sp.bgL;
      return {
        fg,
        bg,
        fgStr: `${fg[0]}, ${fg[1]}, ${fg[2]}`,
        bgStr: `${bg[0]}, ${bg[1]}, ${bg[2]}`,
        band: this.darkTheme ? sp.bandD : sp.bandL,
        fgDimmed: this._dimRgbTuple(fg),
        bgDimmed: this._dimRgbTuple(bg)
      };
    }

    getRiderColors() {
      const frame = PALETTE_COLORS[this.custom.riderFrameColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderFrameColorIdx];
      const mod = PALETTE_COLORS[this.custom.riderModColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderModColorIdx];
      const flag = PALETTE_COLORS[this.custom.riderFlagColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderFlagColorIdx];
      const wheel = PALETTE_COLORS[this.custom.riderWheelColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderWheelColorIdx];
      const trail = PALETTE_COLORS[this.custom.riderTrailColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderTrailColorIdx];
      const suit = PALETTE_COLORS[this.custom.riderSuitIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderSuitIdx];
      const head = PALETTE_COLORS[this.custom.riderHeadColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderHeadColorIdx];
      const gear = PALETTE_COLORS[this.custom.riderHeadgearColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderHeadgearColorIdx];
      const acc = PALETTE_COLORS[this.custom.riderAccessoryColorIdx] || PALETTE_COLORS[DEFAULT_CUSTOM.riderAccessoryColorIdx];
      return {
        frameStroke: this.darkTheme ? frame.dark : frame.light,
        frameFill: this.darkTheme ? frame.fillD : frame.fillL,
        modStroke: this.darkTheme ? mod.dark : mod.light,
        modFill: this.darkTheme ? mod.fillD : mod.fillL,
        flagStroke: this.darkTheme ? flag.dark : flag.light,
        flagFill: this.darkTheme ? flag.fillD : flag.fillL,
        wheelStroke: this.darkTheme ? wheel.dark : wheel.light,
        wheelFill: this.darkTheme ? wheel.fillD : wheel.fillL,
        trailStroke: this.darkTheme ? trail.dark : trail.light,
        trailFill: this.darkTheme ? trail.fillD : trail.fillL,
        suit: this.darkTheme ? suit.dark : suit.light,
        suitFill: this.darkTheme ? suit.fillD : suit.fillL,
        head: this.darkTheme ? head.dark : head.light,
        gearStroke: this.darkTheme ? gear.dark : gear.light,
        gearFill: this.darkTheme ? gear.fillD : gear.fillL,
        accStroke: this.darkTheme ? acc.dark : acc.light,
        accFill: this.darkTheme ? acc.fillD : acc.fillL
      };
    }

    setTheme(isDark) {
      this.darkTheme = !!isDark;
    }

    setSmoothCam(enabled) {
      this.smoothCam = !!enabled;
      if (!this.smoothCam) this._smoothCamInit = false;
    }

    resetSmoothCam() {
      this._smoothCamInit = false;
    }

    setGraffitiFx(enabled) {
      this.graffitiFx = !!enabled;
    }

    setFontScale(scale) {
      const s = Number(scale);
      this.fontScale = Number.isFinite(s) && s > 0.5 && s < 2.5 ? s : 1;
    }

    setRenderMode(mode) {
      this.renderMode = mode || 'auto_hd';
      this.updateBackingSize();
    }

    setBaseHeight(baseH) {
      this.baseH = Math.max(160, Math.min(540, (baseH | 0) || 270));
      this.updateBackingSize();
    }

    setSize(w, h) {
      this.baseH = Math.max(160, Math.min(540, (h | 0) || 270));
      this.updateBackingSize();
    }

    updateBackingSize() {
      const cssW = Math.max(1, this.canvas.clientWidth || window.innerWidth || 1920);
      const cssH = Math.max(1, this.canvas.clientHeight || window.innerHeight || 1080);
      const aspect = Math.max(0.45, Math.min(4.5, cssW / cssH));

      if (aspect >= 1.33) {
        this.h = this.baseH;
        this.w = Math.max(160, Math.round(this.baseH * aspect));
      } else {
        const minW = Math.round(this.baseH * 1.3333);
        this.w = Math.max(160, minW);
        this.h = Math.max(160, Math.round(this.w / aspect));
      }

      let scale = 1;
      if (this.renderMode === 'pixel') {
        scale = 1;
      } else if (this.renderMode === 'hd2x') {
        scale = 2;
      } else if (this.renderMode === 'hd_1440') {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const physW = cssW * dpr;
        const physH = cssH * dpr;
        const fitScale = Math.min(physW / this.w, physH / this.h);
        const maxScale = Math.min(2560 / this.w, 1440 / this.h);
        scale = Math.max(1, Math.min(maxScale, fitScale));
      } else {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const physW = cssW * dpr;
        const physH = cssH * dpr;
        const fitScale = Math.min(physW / this.w, physH / this.h);
        const maxScale = Math.min(3840 / this.w, 2160 / this.h);
        scale = Math.max(1, Math.min(maxScale, fitScale));
      }

      const bw = Math.max(this.w, Math.round(this.w * scale));
      const bh = Math.max(this.h, Math.round(this.h * scale));
      this.renderScale = bw / this.w;

      if (this.canvas.width !== bw || this.canvas.height !== bh) {
        this.canvas.width = bw;
        this.canvas.height = bh;
      }
      this.backingW = bw;
      this.backingH = bh;
      this.canvas.classList.toggle('pixelated', this.renderMode === 'pixel');
    }

    isSmoothSubpixel() { return this.smoothCam && !this.inPreview && this.renderScale > 1.05; }
    qx(x) { return this.isSmoothSubpixel() ? (x + this.camX) : ((x + this.camX) | 0); }
    ry(y) { return this.isSmoothSubpixel() ? (-y + this.camY) : ((-y + this.camY) | 0); }
    qxf(x) { return x + this.camX; }
    ryf(y) { return -y + this.camY; }

    rgb(r, g, b) {
      if (this.darkTheme) {
        if (r === 0 && g === 0 && b === 0) {
          r = 218; g = 228; b = 242;
        } else if (r === 50 && g === 50 && b === 50) {
          r = 156; g = 172; b = 196;
        } else if (r === 128 && g === 128 && b === 128) {
          r = 203; g = 213; b = 225;
        } else if (r === 0 && g === 0 && b === 140) {
          r = 96; g = 165; b = 250;
        } else if ((r === 170 || r === 175) && g === 0 && b === 0) {
          r = 248; g = 113; b = 113;
        } else if (r === 0 && g === 220 && b === 0) {
          r = 74; g = 222; b = 128;
        } else if (r === 0 && g === 170 && b === 0) {
          r = 22; g = 163; b = 74;
        } else if (r === 20 && g === 20 && b === 20) {
          r = 226; g = 232; b = 240;
        } else if (r === 255 && g === 255 && b === 255) {
          r = 15; g = 23; b = 42;
        }
        if (this.dimmed) {
          r = Math.round(r * 0.45 + 16 * 0.55);
          g = Math.round(g * 0.45 + 22 * 0.55);
          b = Math.round(b * 0.45 + 34 * 0.55);
        }
      } else if (this.dimmed) {
        r = Math.min(240, r + 128);
        g = Math.min(240, g + 128);
        b = Math.min(240, b + 128);
      }
      this.ctx.strokeStyle = `rgb(${r},${g},${b})`;
      this.ctx.fillStyle = `rgb(${r},${g},${b})`;
    }

    linePx(x1, y1, x2, y2) {
      const c = this.ctx;
      const off = this.renderScale <= 1.05 ? 0.5 : 0;
      c.beginPath();
      c.moveTo(this.qx(x1) + off, this.ry(y1) + off);
      c.lineTo(this.qx(x2) + off, this.ry(y2) + off);
      c.stroke();
    }

    linePxFloat(x1, y1, x2, y2) {
      const c = this.ctx;
      const off = this.renderScale <= 1.05 ? 0.5 : 0;
      c.beginPath();
      c.moveTo(this.qxf(x1) + off, this.ryf(y1) + off);
      c.lineTo(this.qxf(x2) + off, this.ryf(y2) + off);
      c.stroke();
    }

    linePhys(x1, y1, x2, y2) {
      if (this.isSmoothSubpixel()) {
        this.linePxFloat(x1 / 16384, y1 / 16384, x2 / 16384, y2 / 16384);
      } else {
        this.linePx((x1 << 2) >> 16, (y1 << 2) >> 16, (x2 << 2) >> 16, (y2 << 2) >> 16);
      }
    }

    circlePx(x, y, diam) {
      const r = diam / 2;
      const c = this.ctx;
      c.beginPath();
      c.arc(this.qx(x), this.ry(y), Math.max(0.5, r), 0, Math.PI * 2);
      c.stroke();
    }

    drawFlag(x, y, isFinish, flagPhase) {
      const c = this.ctx;
      const dx = this.qx(x);
      const dy = this.ry(y) - 32;
      const phaseRad = (flagPhase / 65536) * Math.PI * 0.65;
      const wave = Math.sin(phaseRad) * 1.4;
      const flagObj = RIDER_FLAGS[this.custom.riderFlagIdx] || RIDER_FLAGS[0];
      const fid = flagObj.id;

      const prevLw = c.lineWidth;
      c.lineWidth = 1;
      if (!(flagObj.isMod && flagObj.modData && flagObj.modData.hidePole)) {
        this.rgb(0, 0, 0);
        this.linePx(x, y, x, y + 32);
      }

      const clothY = (u) => Math.sin(phaseRad - u * 2.15) * u * 1.35;

      if (fid === 'classic') {
        if (isFinish) {
          const fw = 12, fh = 7, colsN = 3, rowsN = 2;
          const x0 = dx + 1;

          for (let col = 0; col < colsN; col++) {
            const u0 = col / colsN;
            const uM = (col + 0.5) / colsN;
            const u1 = (col + 1) / colsN;
            const cx0 = x0 + u0 * fw;
            const cxM = x0 + uM * fw;
            const cx1 = x0 + u1 * fw;
            const wy0 = clothY(u0);
            const wyM = clothY(uM);
            const wy1 = clothY(u1);
            for (let row = 0; row < rowsN; row++) {
              const ry0 = dy + (row / rowsN) * fh;
              const ry1 = dy + ((row + 1) / rowsN) * fh;
              const darkSq = (col + row) % 2 === 0;
              if (darkSq) this.rgb(20, 20, 20);
              else this.rgb(255, 255, 255);
              c.beginPath();
              c.moveTo(cx0, ry0 + wy0);
              c.lineTo(cxM, ry0 + wyM);
              c.lineTo(cx1, ry0 + wy1);
              c.lineTo(cx1, ry1 + wy1);
              c.lineTo(cxM, ry1 + wyM);
              c.lineTo(cx0, ry1 + wy0);
              c.closePath();
              c.fill();
            }
          }

          this.rgb(0, 0, 0);
          c.lineWidth = 0.85;
          c.beginPath();
          const segs = 6;
          for (let s = 0; s <= segs; s++) {
            const u = s / segs;
            const px = x0 + u * fw, py = dy + clothY(u);
            if (s === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          for (let s = segs; s >= 0; s--) {
            const u = s / segs;
            c.lineTo(x0 + u * fw, dy + fh + clothY(u));
          }
          c.closePath();
          c.stroke();
        } else {
          this.rgb(0, 185, 60);
          c.beginPath();
          const x0 = dx + 1, fw = 12, fh = 7, segs = 6;
          for (let s = 0; s <= segs; s++) {
            const u = s / segs;
            const px = x0 + u * fw, py = dy + clothY(u);
            if (s === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          for (let s = segs; s >= 0; s--) {
            const u = s / segs;
            c.lineTo(x0 + u * fw, dy + fh + clothY(u));
          }
          c.closePath();
          c.fill();
        }
        c.lineWidth = prevLw;
        return;
      }

      const cols = this.getRiderColors();
      const outlineTuple = this.darkTheme ? [226, 232, 240] : [20, 24, 34];
      const whiteTuple = this.darkTheme ? [248, 250, 252] : [255, 255, 255];

      if (fid === 'flag_pennant') {
        const tracePennant = () => {
          c.beginPath();
          c.moveTo(dx + 1, dy);
          c.quadraticCurveTo(dx + 8, dy + 2 + clothY(0.5), dx + 16, dy + 4.5 + clothY(1));
          c.quadraticCurveTo(dx + 8, dy + 7 + clothY(0.5), dx + 1, dy + 9);
          c.closePath();
        };
        if (isFinish) {
          c.save();
          tracePennant();
          this.setRawRgb(outlineTuple);
          c.fill();
          c.clip();

          for (let col = 0; col < 4; col++) {
            const u0 = col / 4, u1 = (col + 1) / 4;
            const xA = dx + 1 + u0 * 15, xB = dx + 1 + u1 * 15;
            const wy0 = clothY(u0), wy1 = clothY(u1);
            for (let row = 0; row < 2; row++) {
              if ((col + row) % 2 === 0) continue;
              const yA = dy + row * 4.5, yB = dy + (row + 1) * 4.5;
              this.setRawRgb(whiteTuple);
              c.beginPath();
              c.moveTo(xA, yA + wy0); c.lineTo(xB, yA + wy1);
              c.lineTo(xB, yB + wy1); c.lineTo(xA, yB + wy0);
              c.closePath();
              c.fill();
            }
          }
          c.restore();
          tracePennant();
          this.setRawRgb(cols.flagFill);
          c.lineWidth = 0.85;
          c.stroke();
        } else {
          tracePennant();
          this.setRawRgb(cols.flagFill);
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = 0.65;
          c.stroke();
        }
      } else if (fid === 'flag_swallow') {
        const wyMid = clothY(0.68);
        const wyTip = clothY(1.0);
        const traceSwallow = () => {
          c.beginPath();
          c.moveTo(dx + 1, dy);
          c.quadraticCurveTo(dx + 8, dy + clothY(0.5), dx + 15, dy + 0.5 + wyTip);
          c.lineTo(dx + 10.5, dy + 4.5 + wyMid);
          c.lineTo(dx + 15, dy + 8.5 + wyTip);
          c.quadraticCurveTo(dx + 8, dy + 9 + clothY(0.5), dx + 1, dy + 9);
          c.closePath();
        };
        if (isFinish) {
          c.save();
          traceSwallow();
          this.setRawRgb(outlineTuple);
          c.fill();
          c.clip();

          for (let col = 0; col < 4; col++) {
            const u0 = col / 4, u1 = (col + 1) / 4;
            const xA = dx + 1 + u0 * 14, xB = dx + 1 + u1 * 14;
            const wy0 = clothY(u0), wy1 = clothY(u1);
            for (let row = 0; row < 2; row++) {
              if ((col + row) % 2 === 0) continue;
              const yA = dy + row * 4.5, yB = dy + (row + 1) * 4.5;
              this.setRawRgb(whiteTuple);
              c.beginPath();
              c.moveTo(xA, yA + wy0); c.lineTo(xB, yA + wy1);
              c.lineTo(xB, yB + wy1); c.lineTo(xA, yB + wy0);
              c.closePath();
              c.fill();
            }
          }
          c.restore();
          traceSwallow();
          this.setRawRgb(cols.flagFill);
          c.lineWidth = 0.75;
          c.stroke();
        } else {
          traceSwallow();
          this.setRawRgb(cols.flagFill);
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = 0.65;
          c.stroke();
        }
      } else if (fid === 'flag_arch') {

        this.setRawRgb(outlineTuple);
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(dx, dy);
        c.lineTo(dx + 13, dy);
        c.stroke();

        const sway = wave * 0.45;
        const bx = dx + 2.2, by = dy + 0.5, bw = 9.2, bh = 14.0;
        const traceArch = () => {
          c.beginPath();
          c.moveTo(bx, by);
          c.lineTo(bx + bw, by);
          c.lineTo(bx + bw + sway, by + bh);
          c.lineTo(bx + bw * 0.5 + sway * 0.78, by + bh - 3.3);
          c.lineTo(bx + sway, by + bh);
          c.closePath();
        };
        if (isFinish) {
          c.save();
          traceArch();
          this.setRawRgb(outlineTuple);
          c.fill();
          c.clip();

          for (let row = 0; row < 3; row++) {
            const v0 = row / 3, v1 = (row + 1) / 3;
            const yA = by + v0 * bh, yB = by + v1 * bh;
            const sw0 = sway * v0, sw1 = sway * v1;
            for (let col = 0; col < 2; col++) {
              if ((col + row) % 2 === 0) continue;
              const xA = bx + col * (bw * 0.5);
              const xB = bx + (col + 1) * (bw * 0.5);
              this.setRawRgb(whiteTuple);
              c.beginPath();
              c.moveTo(xA + sw0, yA); c.lineTo(xB + sw0, yA);
              c.lineTo(xB + sw1, yB); c.lineTo(xA + sw1, yB);
              c.closePath();
              c.fill();
            }
          }
          c.restore();
          traceArch();
          this.setRawRgb(cols.flagFill);
          c.lineWidth = 0.7;
          c.stroke();
        } else {
          traceArch();
          this.setRawRgb(cols.flagFill);
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = 0.65;
          c.stroke();
        }
      } else if (flagObj.isMod && flagObj.modData) {
        const md = flagObj.modData;
        const sway = wave * 0.45;
        c.save();
        c.translate(dx, dy);
        c.transform(1, sway * 0.04, 0, 1, 0, 0);
        if (isFinish) {
          this.drawModShapes(md.shapes, outlineTuple, cols.flagFill);
        } else {
          this.drawModShapes(md.shapes, cols.flagFill, cols.flagStroke);
        }
        c.restore();
      }
      c.lineWidth = prevLw;
    }

    _findFirstSegIdx(pts, targetX) {
      const n = pts.length;
      if (n <= 2) return 0;
      let lo = 0, hi = n - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (pts[mid][0] <= targetX) lo = mid + 1;
        else hi = mid;
      }
      return lo > 0 ? Math.min(n - 2, lo - 1) : 0;
    }

    _resolveTrackFlagIndices(world) {
      const pts = world && world.points;
      const n = pts ? pts.length : 0;
      if (n < 2) return { startIdx: -1, finishIdx: -1 };

      let sIdx = (typeof world.startFlagIdx === 'number' && world.startFlagIdx >= 0 && world.startFlagIdx < n)
        ? world.startFlagIdx : -1;
      let fIdx = (typeof world.finishFlagIdx === 'number' && world.finishFlagIdx >= 0 && world.finishFlagIdx < n)
        ? world.finishFlagIdx : -1;

      const findClosestIdx = (targetX) => {
        if (typeof targetX !== 'number' || !Number.isFinite(targetX)) return -1;
        const minX = pts[0][0], maxX = pts[n - 1][0];
        let tx = targetX;

        if (tx > maxX + 65536 && (tx * 0.5) >= minX - 65536 && (tx * 0.5) <= maxX + 65536) {
          tx = tx * 0.5;
        }
        let best = 0, bestD = Math.abs(pts[0][0] - tx);
        for (let k = 1; k < n; k++) {
          const d = Math.abs(pts[k][0] - tx);
          if (d < bestD) { bestD = d; best = k; }
        }
        return best;
      };

      if (sIdx < 0) {
        const cand = typeof world.startX === 'number' ? world.startX : this._hudStartX;
        sIdx = findClosestIdx(cand);
        if (sIdx < 0) sIdx = 0;
      }

      if (fIdx < 0 || (fIdx === 0 && n > 2)) {
        const cand = typeof world.finishX === 'number' ? world.finishX : this._hudFinishX;
        fIdx = findClosestIdx(cand);
        if (fIdx < 0) fIdx = Math.max(1, n - 2);
      }

      return { startIdx: sIdx, finishIdx: fIdx };
    }

    drawTrackPerspective(world, bikeX, bikeY, flagPhase, showShadow) {
      const pts = world.points;
      const n = pts.length;
      if (n < 2) return;

      const cutX = this.sprayCutX;
      let i = this._findFirstSegIdx(pts, world.minVisX);

      const bx = bikeX >> 1;
      const by = bikeY >> 1;

      const calcOff = (idx) => {
        const dx = (bx - pts[idx][0]) | 0;
        const dy = ((by + 3276800) - pts[idx][1]) | 0;
        const d = M.dist(dx, dy);
        const qd = (d >> 1) >> 1;
        return qd !== 0 ? [M.div(dx, qd), M.div(dy, qd)] : [0, 65536];
      };

      let [ox, oy] = calcOff(i);
      const { startIdx, finishIdx } = this._resolveTrackFlagIndices(world);
      let drewStart = false, drewFinish = false;

      this.setRawRgb(this.getSprayPalette().bg);
      while (i < n - 1) {
        const x0t = pts[i][0];
        const x1t = pts[i + 1][0];
        if (cutX !== null && x0t >= cutX) break;

        const prevOx = ox, prevOy = oy;
        [ox, oy] = calcOff(i + 1);

        const fx0 = (x0t << 3) / 65536;
        const fy0 = (pts[i][1] << 3) / 65536;
        const bx0 = ((x0t + prevOx) << 3) / 65536;
        const by0 = ((pts[i][1] + prevOy) << 3) / 65536;

        let bx1 = ((x1t + ox) << 3) / 65536;
        let by1 = ((pts[i + 1][1] + oy) << 3) / 65536;
        let clipped = false;

        if (cutX !== null && x1t > cutX && x1t > x0t) {
          const frac = Math.max(0, Math.min(1, (cutX - x0t) / (x1t - x0t)));
          bx1 = bx0 + (bx1 - bx0) * frac;
          by1 = by0 + (by1 - by0) * frac;
          clipped = true;
        }

        this.linePxFloat(bx0, by0, bx1, by1);
        this.linePxFloat(fx0, fy0, bx0, by0);

        if (startIdx === i) {
          this.drawFlag(bx0 | 0, by0 | 0, false, flagPhase);
          this.setRawRgb(this.getSprayPalette().bg);
          drewStart = true;
        }
        if (finishIdx === i) {
          this.drawFlag(bx0 | 0, by0 | 0, true, flagPhase);
          this.setRawRgb(this.getSprayPalette().bg);
          drewFinish = true;
        }
        if (clipped || x0t > world.maxVisX) break;
        i++;
      }

      if (cutX === null || pts[n - 1][0] <= cutX) {
        const [lastOx, lastOy] = calcOff(n - 1);
        const lbx = ((pts[n - 1][0] + lastOx) << 3) >> 16;
        const lby = ((pts[n - 1][1] + lastOy) << 3) >> 16;
        this.linePx(
          (pts[n - 1][0] << 3) >> 16, (pts[n - 1][1] << 3) >> 16,
          lbx, lby
        );
        if (!drewStart && startIdx === n - 1) {
          this.drawFlag(lbx, lby, false, flagPhase);
          this.setRawRgb(this.getSprayPalette().bg);
          drewStart = true;
        }
        if (!drewFinish && finishIdx === n - 1) {
          this.drawFlag(lbx, lby, true, flagPhase);
          this.setRawRgb(this.getSprayPalette().bg);
          drewFinish = true;
        }
      }

      if (!drewFinish && finishIdx >= 0 && finishIdx < n) {
        const ft = pts[finishIdx][0];
        if ((cutX === null || ft <= cutX) && ft >= world.minVisX && ft <= world.maxVisX) {
          const [fox, foy] = calcOff(finishIdx);
          this.drawFlag(((ft + fox) << 3) >> 16, ((pts[finishIdx][1] + foy) << 3) >> 16, true, flagPhase);
        }
      }

    }

    drawBikeGroundShadow(bike) {
      const world = bike.world;
      if (!world || !world.shadows) return;
      const pts = world.points;
      const n = pts.length;
      if (n < 2) return;

      const aa = bike.snap;
      const rW = bike.nodes[1] ? bike.nodes[1].radius : 0;
      const pad = (rW * 0.72) | 0;
      let rawMinX, rawMaxX, refBikeY;
      if (bike.broken) {
        rawMinX = Math.min(aa[3].x, aa[4].x) - pad;
        rawMaxX = Math.max(aa[3].x, aa[4].x) + pad;
        refBikeY = Math.min(aa[3].y, aa[4].y);
      } else {
        rawMinX = Math.min(aa[1].x, aa[2].x) - pad;
        rawMaxX = Math.max(aa[1].x, aa[2].x) + pad;
        refBikeY = Math.min(aa[1].y, aa[2].y) - rW;
      }

      const shMinX = rawMinX >> 1;
      const shMaxX = rawMaxX >> 1;
      const bikeYTrack = refBikeY >> 1;
      if (shMaxX <= pts[0][0] || shMinX >= pts[n - 1][0]) return;

      const cMinX = Math.max(pts[0][0], shMinX);
      const cMaxX = Math.min(pts[n - 1][0], shMaxX);
      if (cMaxX <= cMinX) return;

      const cutX = this.sprayCutX;
      if (cutX !== null && cMinX >= cutX) return;
      const effMaxX = cutX !== null ? Math.min(cMaxX, cutX) : cMaxX;
      if (effMaxX <= cMinX) return;

      let shStart = this._findFirstSegIdx(pts, cMinX);
      while (shStart < n - 2 && pts[shStart + 1][0] < cMinX) shStart++;
      let shEnd = shStart;
      while (shEnd < n - 2 && pts[shEnd + 1][0] < effMaxX) shEnd++;

      const interpY = (segIdx, tx) => {
        const x0 = pts[segIdx][0], y0 = pts[segIdx][1];
        const x1 = pts[segIdx + 1][0], y1 = pts[segIdx + 1][1];
        const dx = x1 - x0;
        if (dx === 0) return y0;
        const frac = Math.max(0, Math.min(1, (tx - x0) / dx));
        return y0 + (y1 - y0) * frac;
      };

      const yA = interpY(shStart, cMinX);
      const yB = interpY(shEnd, effMaxX);
      const groundMidY = (yA + yB) * 0.5;

      let h = bikeYTrack - groundMidY;
      if (h < 0) h = 0;
      const maxH = 524288;
      if (h >= maxH) return;

      const strength = Math.max(0, Math.min(1, 1 - h / maxH));
      const c = this.ctx;
      const prevLw = c.lineWidth;
      const yShift = world.perspective ? 65536 : 16384;

      const traceShadowPath = () => {
        c.beginPath();
        c.moveTo(this.qxf((cMinX << 3) / 65536), this.ryf(((yA + yShift) << 3) / 65536));
        for (let k = shStart + 1; k <= shEnd; k++) {
          c.lineTo(this.qxf((pts[k][0] << 3) / 65536), this.ryf(((pts[k][1] + yShift) << 3) / 65536));
        }
        c.lineTo(this.qxf((effMaxX << 3) / 65536), this.ryf(((yB + yShift) << 3) / 65536));
      };

      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';

      if (this.darkTheme) {
        const baseA = this.dimmed ? 0.16 : 0.28;
        c.strokeStyle = `rgba(148, 163, 184, ${(baseA * 0.30 * strength).toFixed(3)})`;
        c.lineWidth = 2.6;
        traceShadowPath();
        c.stroke();

        c.strokeStyle = `rgba(203, 213, 225, ${(baseA * strength).toFixed(3)})`;
        c.lineWidth = 1.1;
        traceShadowPath();
        c.stroke();
      } else {
        const baseA = this.dimmed ? 0.14 : 0.26;
        c.strokeStyle = `rgba(15, 23, 42, ${(baseA * 0.28 * strength).toFixed(3)})`;
        c.lineWidth = 2.6;
        traceShadowPath();
        c.stroke();

        c.strokeStyle = `rgba(15, 23, 42, ${(baseA * strength).toFixed(3)})`;
        c.lineWidth = 1.1;
        traceShadowPath();
        c.stroke();
      }
      c.restore();
      c.lineWidth = prevLw;
    }

    drawTrackForeground(world, flagPhase) {
      const pts = world.points;
      const n = pts.length;
      if (n < 2) return;
      const cutX = this.sprayCutX;

      let i = this._findFirstSegIdx(pts, world.minVisX);
      const prevLw = this.ctx.lineWidth;
      if (this.graffitiFx) {

        const glowRGB = this.getSprayPalette().fgStr;
        const glowAlpha = this.dimmed ? 0.14 : (this.darkTheme ? 0.24 : 0.2);
        this.ctx.save();
        this.ctx.strokeStyle = `rgba(${glowRGB}, ${glowAlpha})`;
        this.ctx.lineWidth = 4.2;
        this.ctx.beginPath();
        let gi = i;
        let started = false;
        while (gi < n - 1) {
          const gx0t = pts[gi][0];
          const gx1t = pts[gi + 1][0];
          if (cutX !== null && gx0t >= cutX) break;
          const gx0 = (gx0t << 3) / 65536;
          const gy0 = (pts[gi][1] << 3) / 65536;
          let gx1 = (gx1t << 3) / 65536;
          let gy1 = (pts[gi + 1][1] << 3) / 65536;
          let gClip = false;
          if (cutX !== null && gx1t > cutX && gx1t > gx0t) {
            const f = Math.max(0, Math.min(1, (cutX - gx0t) / (gx1t - gx0t)));
            gx1 = gx0 + (gx1 - gx0) * f;
            gy1 = gy0 + (gy1 - gy0) * f;
            gClip = true;
          }
          if (!started) {
            this.ctx.moveTo(this.qxf(gx0), this.ryf(gy0));
            started = true;
          }
          this.ctx.lineTo(this.qxf(gx1), this.ryf(gy1));
          if (gClip || gx0t > world.maxVisX) break;
          gi++;
        }
        if (started) this.ctx.stroke();
        this.ctx.restore();
        this.ctx.lineWidth = 1.6;
      }
      const { startIdx, finishIdx } = this._resolveTrackFlagIndices(world);
      let drewStart = false, drewFinish = false;
      this.setRawRgb(this.getSprayPalette().fg);
      while (i < n - 1) {
        const x0t = pts[i][0];
        const x1t = pts[i + 1][0];
        if (cutX !== null && x0t >= cutX) break;

        const x0 = (x0t << 3) / 65536;
        const y0 = (pts[i][1] << 3) / 65536;
        let x1 = (x1t << 3) / 65536;
        let y1 = (pts[i + 1][1] << 3) / 65536;
        let clipped = false;

        if (cutX !== null && x1t > cutX && x1t > x0t) {
          const frac = Math.max(0, Math.min(1, (cutX - x0t) / (x1t - x0t)));
          x1 = x0 + (x1 - x0) * frac;
          y1 = y0 + (y1 - y0) * frac;
          clipped = true;
        }

        this.linePxFloat(x0, y0, x1, y1);

        if (startIdx === i) {
          this.drawFlag(x0 | 0, y0 | 0, false, flagPhase);
          this.setRawRgb(this.getSprayPalette().fg);
          drewStart = true;
        }
        if (finishIdx === i) {
          this.drawFlag(x0 | 0, y0 | 0, true, flagPhase);
          this.setRawRgb(this.getSprayPalette().fg);
          drewFinish = true;
        }
        if (clipped || x0t > world.maxVisX) break;
        i++;
      }

      if (!drewStart && startIdx >= 0 && startIdx < n) {
        const st = pts[startIdx][0];
        if ((cutX === null || st <= cutX) && st >= world.minVisX && st <= world.maxVisX) {
          this.drawFlag((st << 3) >> 16, (pts[startIdx][1] << 3) >> 16, false, flagPhase);
        }
      }
      if (!drewFinish && finishIdx >= 0 && finishIdx < n) {
        const ft = pts[finishIdx][0];
        if ((cutX === null || ft <= cutX) && ft >= world.minVisX && ft <= world.maxVisX) {
          this.drawFlag((ft << 3) >> 16, (pts[finishIdx][1] << 3) >> 16, true, flagPhase);
        }
      }
      this.ctx.lineWidth = prevLw;
    }

    drawBikeAndRider(bike, hideBike, ghosts) {
      const aa = bike.snap;
      let dx = (aa[3].x - aa[4].x) | 0;
      let dy = (aa[3].y - aa[4].y) | 0;
      const len = M.dist(dx, dy);
      if (len !== 0) { dx = M.div(dx, len); dy = M.div(dy, len); }
      const ux = dx, uy = dy;
      const px = -uy | 0, py = ux;

      if (bike.broken) {
        bike.world.setBikeShadowSpan(Math.min(aa[4].x, aa[3].x), Math.max(aa[4].x, aa[3].x));
      }

      if (bike.world.perspective) {
        this.drawTrackPerspective(bike.world, aa[0].x, aa[0].y, bike.flagPhase, false);
      }
      if (!hideBike) {
        this.drawBikeGroundShadow(bike);
        this.stepAndDrawWheelTrail(bike);
      }

      if (!hideBike && ghosts && ghosts.length > 0) {
        for (let g = 0; g < ghosts.length; g++) {
          this.drawGhostBike(ghosts[g]);
        }
      }

      if (!hideBike) {

        const rW = bike.nodes[1].radius;
        const r1 = M.mul(rW, 58982);
        const r2 = M.mul(rW, 45875);
        const smooth = this.isSmoothSubpixel();
        const w1x = smooth ? (aa[1].x / 16384) : ((aa[1].x << 2) >> 16);
        const w1y = smooth ? (aa[1].y / 16384) : ((aa[1].y << 2) >> 16);
        const w2x = smooth ? (aa[2].x / 16384) : ((aa[2].x << 2) >> 16);
        const w2y = smooth ? (aa[2].y / 16384) : ((aa[2].y << 2) >> 16);
        const wheelStyleObj = RIDER_WHEELS[this.custom.riderWheelIdx] || RIDER_WHEELS[0];

        if (wheelStyleObj.id === 'classic') {
          this.rgb(0, 0, 0);
          this.circlePx(w1x, w1y, smooth ? ((rW + rW) / 16384) : (((rW + rW) << 2) >> 16));
          this.circlePx(w1x, w1y, smooth ? ((r1 + r1) / 16384) : (((r1 + r1) << 2) >> 16));
          this.circlePx(w2x, w2y, smooth ? ((rW + rW) / 16384) : (((rW + rW) << 2) >> 16));
          this.circlePx(w2x, w2y, smooth ? ((r2 + r2) / 16384) : (((r2 + r2) << 2) >> 16));

          const cos72 = M.cos(82354), sin72 = M.sin(82354);
          for (const wIdx of [1, 2]) {
            let sx = M.mul(M.cos(aa[wIdx].rot), r1);
            let sy = M.mul(M.sin(aa[wIdx].rot), r1);
            for (let k = 0; k < 5; k++) {
              this.linePhys(aa[wIdx].x, aa[wIdx].y, (aa[wIdx].x + sx) | 0, (aa[wIdx].y + sy) | 0);
              const nsx = (M.mul(cos72, sx) + M.mul(-sin72, sy)) | 0;
              const nsy = (M.mul(sin72, sx) + M.mul(cos72, sy)) | 0;
              sx = nsx; sy = nsy;
            }
          }
          if (bike.league > 0) {
            if (bike.league > 2) this.rgb(100, 100, 255);
            else this.rgb(255, 0, 0);
            this.circlePx(w2x, w2y, 4);
            this.circlePx(w1x, w1y, 4);
          }
        } else {
          const rPx = (rW << 2) / 65536;
          const cols = this.getRiderColors();
          const rot1 = Math.atan2(-M.sin(aa[1].rot), M.cos(aa[1].rot));
          const rot2 = Math.atan2(-M.sin(aa[2].rot), M.cos(aa[2].rot));
          this.drawCustomWheel(this.qxf((aa[1].x << 2) / 65536), this.ryf((aa[1].y << 2) / 65536), rPx, rot1, wheelStyleObj.id, cols);
          this.drawCustomWheel(this.qxf((aa[2].x << 2) / 65536), this.ryf((aa[2].y << 2) / 65536), rPx, rot2, wheelStyleObj.id, cols);
        }

        const activeFrameObj = RIDER_FRAMES[this.custom.riderFrameIdx] || RIDER_FRAMES[0];
        if (activeFrameObj.id === 'classic' || activeFrameObj.id === 'frame_classic_color') {
          if (activeFrameObj.id === 'frame_classic_color') {
            this.setRawRgb(this.getRiderColors().frameStroke);
          } else {
            this.rgb(50, 50, 50);
          }
          const rad = (smooth ? (P.RADII[0] / 16384) : ((P.RADII[0] << 2) >> 16)) + 1;
          const aDeg = -((M.div(M.mul(M.atan2(ux, uy), 11796480), 205887)) >> 16);
          const startDeg = (aDeg < 0 ? aDeg + 360 : aDeg) + 170;
          const c = this.ctx;
          c.beginPath();
          c.arc(this.qx(w1x), this.ry(w1y), rad, -((startDeg + 90) * Math.PI) / 180, -(startDeg * Math.PI) / 180);
          c.stroke();
          if (!bike.broken) {
            this.rgb(128, 128, 128);
            this.linePhys(aa[3].x, aa[3].y, aa[1].x, aa[1].y);
          }
        }

        const T = bike.leanPose;
        let frac = 65536, arr = null, arrA = null, arrB = null;
        if (T < 32768) { arrA = P.POSE_D; arrB = P.POSE_WC; frac = M.mul(T, 131072); }
        else if (T > 32768) { arrA = P.POSE_WC; arrB = P.POSE_M; frac = M.mul((T - 32768) | 0, 131072); }
        else { arr = P.POSE_WC; }

        const jx = this._jx;
        const jy = this._jy;
        for (let k = 0; k < 8; k++) {
          let lx, ly;
          if (arrA) {
            lx = (M.mul(arrA[k][0], (65536 - frac) | 0) + M.mul(arrB[k][0], frac)) | 0;
            ly = (M.mul(arrA[k][1], (65536 - frac) | 0) + M.mul(arrB[k][1], frac)) | 0;
          } else {
            lx = arr[k][0]; ly = arr[k][1];
          }
          jx[k] = (aa[0].x + M.mul(px, lx) + M.mul(ux, ly)) | 0;
          jy[k] = (aa[0].y + M.mul(py, lx) + M.mul(uy, ly)) | 0;
        }

        this.drawCustomRider(jx, jy, ux, uy);

        this.rgb(0, 0, 0);
        for (const idx of [7, 6]) {
          const px0 = smooth ? (jx[idx] / 16384) : ((jx[idx] << 2) >> 16);
          const py0 = smooth ? (jy[idx] / 16384) : ((jy[idx] << 2) >> 16);
          this.ctx.fillRect(this.qx(px0) - 1, this.ry(py0) - 1, 3, 3);
        }

        this.drawCustomBikeFrame(aa, ux, uy, px, py, bike.broken);
      }

      this.drawTrackForeground(bike.world, bike.flagPhase);
    }

    drawCustomBikeFrame(aa, ux, uy, px, py, broken) {
      const c = this.ctx;
      const frameObj = RIDER_FRAMES[this.custom.riderFrameIdx] || RIDER_FRAMES[0];
      const fid = frameObj.id;
      const cols = this.getRiderColors();
      const outlineTuple = this.darkTheme ? [232, 240, 250] : [20, 24, 34];
      const whiteTuple = this.darkTheme ? [248, 250, 252] : [255, 255, 255];
      const prevLw = c.lineWidth;

      const uxF = ux / 65536, uyF = uy / 65536;
      const pxF = px / 65536, pyF = py / 65536;
      const rwX = (aa[2].x << 2) / 65536, rwY = (aa[2].y << 2) / 65536;
      const fwX = (aa[1].x << 2) / 65536, fwY = (aa[1].y << 2) / 65536;
      const c0X = (aa[0].x << 2) / 65536, c0Y = (aa[0].y << 2) / 65536;
      const midX = broken ? (c0X - 0.14 * 24 * pxF) : ((rwX + fwX) * 0.5);
      const midY = broken ? (c0Y - 0.14 * 24 * pyF) : ((rwY + fwY) * 0.5);
      const wb = broken ? 24.0 : Math.max(18.0, Math.hypot(fwX - rwX, fwY - rwY));

      const wbPt = (sf, su) => {
        const wx = midX + sf * wb * uxF + su * wb * pxF;
        const wy = midY + sf * wb * uyF + su * wb * pyF;
        return [this.qxf(wx), this.ryf(wy)];
      };
      const rwPt = (uOff) => {
        const wx = rwX + (uOff || 0) * wb * pxF;
        const wy = rwY + (uOff || 0) * wb * pyF;
        return [this.qxf(wx), this.ryf(wy)];
      };
      const fwPt = () => [this.qxf(fwX), this.ryf(fwY)];
      const drawSeg = (a, b) => {
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      };

      if (fid === 'classic' || fid === 'frame_classic_color') {
        const p2x = aa[2].x, p2y = aa[2].y;
        const i7 = (p2x + M.mul(px, 32768)) | 0, i8 = (p2y + M.mul(py, 32768)) | 0;
        const i9 = (p2x - M.mul(px, 32768)) | 0, i10 = (p2y - M.mul(py, 32768)) | 0;
        const i11 = (aa[0].x + M.mul(ux, 32768)) | 0, i12 = (aa[0].y + M.mul(uy, 32768)) | 0;
        const i13 = (i11 - M.mul(ux, 131072)) | 0, i14 = (i12 - M.mul(uy, 131072)) | 0;
        const i15 = (i13 + M.mul(px, 65536)) | 0, i16 = (i14 + M.mul(py, 65536)) | 0;
        const i17 = (i13 + M.mul(ux, 49152) + M.mul(px, 49152)) | 0;
        const i18 = (i14 + M.mul(uy, 49152) + M.mul(py, 49152)) | 0;
        const i19 = (i13 + M.mul(px, 32768)) | 0, i20 = (i14 + M.mul(py, 32768)) | 0;
        const i23 = (aa[4].x - M.mul(ux, 49152)) | 0, i24 = (aa[4].y - M.mul(uy, 49152)) | 0;
        const i25 = (i23 - M.mul(px, 32768)) | 0, i26 = (i24 - M.mul(py, 32768)) | 0;
        const i27 = ((i23 - M.mul(ux, 131072)) + M.mul(px, 16384)) | 0;
        const i28 = ((i24 - M.mul(uy, 131072)) + M.mul(py, 16384)) | 0;
        const i29 = aa[3].x, i30 = aa[3].y;
        const i31 = (i29 + M.mul(px, 32768)) | 0, i32 = (i30 + M.mul(py, 32768)) | 0;
        const i33 = ((i29 + M.mul(px, 114688)) - M.mul(ux, 32768)) | 0;
        const i34 = ((i30 + M.mul(py, 114688)) - M.mul(uy, 32768)) | 0;

        if (fid === 'frame_classic_color') {
          this.setRawRgb(cols.frameStroke);
          c.lineWidth = 1.25;
        } else {
          this.rgb(50, 50, 50);
          c.lineWidth = 1;
        }
        const smoothF = this.isSmoothSubpixel();
        this.circlePx(smoothF ? (i19 / 16384) : ((i19 << 2) >> 16), smoothF ? (i20 / 16384) : ((i20 << 2) >> 16), 4);
        if (!broken) {
          this.linePhys(i7, i8, i15, i16);
          this.linePhys(i9, i10, i13, i14);
        }
        this.linePhys(i11, i12, i13, i14);
        this.linePhys(i11, i12, i29, i30);
        this.linePhys(i17, i18, i31, i32);
        this.linePhys(i31, i32, i33, i34);
        if (!broken) {
          this.linePhys(i29, i30, aa[1].x, aa[1].y);
          this.linePhys(i33, i34, aa[1].x, aa[1].y);
        }
        this.linePhys(i15, i16, i25, i26);
        this.linePhys(i17, i18, i23, i24);
        this.linePhys(i23, i24, i27, i28);
        this.linePhys(i25, i26, i27, i28);
      } else {
        c.save();
        c.lineCap = 'round';
        c.lineJoin = 'round';

        if (fid === 'frame_street_light') {

          const pHead    = wbPt( 0.258, 0.413);
          const pHeadTop = wbPt( 0.205, 0.466);
          const pTail    = wbPt(-0.387, 0.336);
          const pTailEnd = wbPt(-0.587, 0.322);
          const pMidU    = wbPt(-0.177, 0.196);
          const pMidD    = wbPt(-0.177, 0.067);
          const pEngF    = wbPt( 0.009, 0.067);
          const pHub     = wbPt(-0.156, 0.126);

          if (!broken) {
            this.rgb(128, 128, 128);
            c.lineWidth = 1.25;
            drawSeg(pHead, fwPt());
          }

          this.setRawRgb(cols.frameStroke);
          c.lineWidth = 1.25;
          if (!broken) {
            drawSeg(rwPt( 0.042), pMidU);
            drawSeg(rwPt(-0.042), pMidD);
          }
          drawSeg(pMidD, pEngF);
          drawSeg(pEngF, pHead);
          drawSeg(pMidU, pTail);
          drawSeg(pTail, pHead);
          drawSeg(pTail, pTailEnd);
          drawSeg(pMidU, pHeadTop);

          c.beginPath();
          c.arc(pHub[0], pHub[1], wb * 0.072, 0, Math.PI * 2);
          c.stroke();
        } else if (fid === 'frame_sport') {

          const pHead = wbPt(0.258, 0.413);
          if (!broken) {
            this.rgb(128, 128, 128);
            c.lineWidth = 1.4;
            drawSeg(pHead, fwPt());
            this.setRawRgb(outlineTuple);
            c.lineWidth = 1.35;
            drawSeg(rwPt(0), wbPt(-0.156, 0.049));
          }

          const poly = [
            wbPt(-0.657, 0.413),
            wbPt(-0.359, 0.308),
            wbPt(-0.121, 0.301),
            wbPt( 0.173, 0.476),
            wbPt( 0.475, 0.406),
            wbPt( 0.559, 0.266),
            wbPt( 0.289, 0.032),
            wbPt(-0.131, 0.007),
            wbPt(-0.226, 0.182),
            wbPt(-0.506, 0.273)
          ];
          this.setRawRgb(cols.frameFill);
          c.beginPath();
          c.moveTo(poly[0][0], poly[0][1]);
          for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]);
          c.closePath();
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = 0.75;
          c.stroke();

          const w1 = wbPt(0.208, 0.455), w2 = wbPt(0.405, 0.532), w3 = wbPt(0.464, 0.406);
          const [wr, wg, wbC] = this._dimRgbTuple(whiteTuple);
          c.fillStyle = `rgba(${wr},${wg},${wbC},0.75)`;
          c.beginPath(); c.moveTo(w1[0], w1[1]); c.lineTo(w2[0], w2[1]); c.lineTo(w3[0], w3[1]); c.closePath();
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = 0.65;
          c.stroke();

          this.setRawRgb(whiteTuple);
          c.lineWidth = 1.05;
          drawSeg(wbPt(0.026, 0.172), wbPt(0.419, 0.301));
        } else if (fid === 'frame_bmx') {

          const pBb    = wbPt(-0.121, 0.028);
          const pSeat  = wbPt(-0.282, 0.322);
          const pHdTop = wbPt( 0.286, 0.420);
          const pHdBot = wbPt( 0.324, 0.336);

          if (!broken) {
            this.rgb(128, 128, 128);
            c.lineWidth = 1.2;
            drawSeg(pHdTop, fwPt());
          }

          this.setRawRgb(outlineTuple);
          c.lineWidth = 1.1;
          drawSeg(pHdTop, wbPt(0.254, 0.553));
          drawSeg(wbPt(0.208, 0.511), wbPt(0.307, 0.511));

          this.setRawRgb(cols.frameStroke);
          c.lineWidth = 1.45;
          if (!broken) {
            drawSeg(rwPt(0), pBb);
            drawSeg(rwPt(0), pSeat);
          }
          drawSeg(pBb, pHdBot);
          drawSeg(pSeat, pHdTop);
          drawSeg(pBb, pSeat);
          drawSeg(pHdTop, pHdBot);

          this.setRawRgb(outlineTuple);
          c.lineWidth = 1.9;
          drawSeg(wbPt(-0.365, 0.355), wbPt(-0.215, 0.355));

          this.setRawRgb(cols.frameFill);
          c.lineWidth = 0.95;
          c.beginPath();
          c.arc(pBb[0], pBb[1], wb * 0.075, 0, Math.PI * 2);
          c.stroke();
        } else if (frameObj.isMod && frameObj.modData) {
          const md = frameObj.modData;
          if (!broken && md.showFork) {
            this.rgb(128, 128, 128);
            c.lineWidth = 1.25;
            drawSeg(wbPt(0.258, 0.413), fwPt());
          }
          c.save();
          c.translate(this.qxf(midX), this.ryf(midY));
          c.rotate(Math.atan2(-uyF, uxF));
          const sc = wb / 28.54;
          c.scale(sc, sc);
          this.drawModShapes(md.shapes, cols.frameFill, cols.frameStroke);
          c.restore();
        }
        c.restore();
      }

      this.drawBikeMod(wbPt, wb, cols, broken, midX, midY, uxF, uyF);

      c.lineWidth = prevLw;
    }

    drawBikeMod(wbPt, wb, cols, broken, midX, midY, uxF, uyF) {
      const modObj = RIDER_BIKE_MODS[this.custom.riderModIdx] || RIDER_BIKE_MODS[0];
      const mid = modObj.id;
      if (mid === 'none' || broken) return;

      const c = this.ctx;
      const outlineTuple = this.darkTheme ? [232, 240, 250] : [20, 24, 34];
      const t = this.animSec || 0;

      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';

      if (mid === 'mod_flag_tail') {
        const wave = Math.sin(t * 7.5) * 0.048;
        const pBase = wbPt(-0.552, 0.315);
        const pMid  = wbPt(-0.622, 0.522);
        const pTop  = wbPt(-0.657, 0.715);
        const pF1   = wbPt(-0.797, 0.697 + wave);
        const pTip  = wbPt(-0.937, 0.644 + wave * 0.6);
        const pBot  = wbPt(-0.639, 0.588);

        this.setRawRgb(outlineTuple);
        c.lineWidth = 1.05;
        c.beginPath();
        c.moveTo(pBase[0], pBase[1]);
        c.quadraticCurveTo(pMid[0], pMid[1], pTop[0], pTop[1]);
        c.stroke();

        this.setRawRgb(cols.modFill);
        c.beginPath();
        c.moveTo(pTop[0], pTop[1]);
        c.quadraticCurveTo(pF1[0], pF1[1], pTip[0], pTip[1]);
        c.lineTo(pBot[0], pBot[1]);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65;
        c.stroke();
      } else if (mid === 'mod_whip_antenna') {

        const sway = Math.sin(t * 7.5) * 0.06;
        const pulse = 0.55 + 0.45 * Math.sin(t * 10.5);
        const pBase = wbPt(-0.56, 0.32);
        const pMid  = wbPt(-0.64 + sway * 0.5, 0.58);
        const pTip  = wbPt(-0.74 + sway, 0.84);

        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.95;
        c.beginPath();
        c.moveTo(pBase[0], pBase[1]);
        c.quadraticCurveTo(pMid[0], pMid[1], pTip[0], pTip[1]);
        c.stroke();

        const [mr, mg, mb] = this._dimRgbTuple(cols.modFill);
        c.fillStyle = `rgba(${mr},${mg},${mb},${(0.36 * pulse).toFixed(3)})`;
        c.beginPath();
        c.arc(pTip[0], pTip[1], wb * 0.118, 0, Math.PI * 2);
        c.fill();

        this.setRawRgb(cols.modFill);
        c.beginPath();
        c.arc(pTip[0], pTip[1], wb * 0.054, 0, Math.PI * 2);
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55;
        c.stroke();
      } else if (modObj.isMod && modObj.modData && typeof midX === 'number') {
        c.save();
        c.translate(this.qxf(midX), this.ryf(midY));
        c.rotate(Math.atan2(-uyF, uxF));
        const sc = wb / 28.54;
        c.scale(sc, sc);
        this.drawModShapes(modObj.modData.shapes, cols.modFill, cols.modStroke);
        c.restore();
      }

      c.restore();
    }

    drawCustomWheel(cx, cy, R, rot, styleId, cols) {
      const c = this.ctx;
      const tireTuple = this.darkTheme ? [218, 228, 242] : [18, 22, 30];
      const outlineTuple = this.darkTheme ? [232, 240, 250] : [20, 24, 34];
      const whiteTuple = this.darkTheme ? [248, 250, 252] : [255, 255, 255];
      const rInner = R * 0.74;
      const rHub = R * 0.22;

      c.save();
      c.translate(cx, cy);
      c.lineCap = 'round';
      c.lineJoin = 'round';

      if (styleId === 'wheel_classic_color') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(0.95, R * 0.13);
        c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.85, R * 0.1);
        c.beginPath(); c.arc(0, 0, rInner, 0, Math.PI * 2); c.stroke();
        for (let k = 0; k < 5; k++) {
          const a = rot + (k * Math.PI * 2) / 5;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner); c.stroke();
        }
        this.setRawRgb(cols.wheelFill);
        c.beginPath(); c.arc(0, 0, rHub, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_knobby') {
        const lugs = 12;
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.0, R * 0.13);
        c.beginPath(); c.arc(0, 0, R * 0.9, 0, Math.PI * 2); c.stroke();
        for (let k = 0; k < lugs; k++) {
          const a = rot + (k * Math.PI * 2) / lugs;
          c.save();
          c.rotate(a);
          c.fillRect(R * 0.87, -R * 0.085, R * 0.17, R * 0.17);
          c.restore();
        }
        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.8, R * 0.09);
        c.beginPath(); c.arc(0, 0, R * 0.68, 0, Math.PI * 2); c.stroke();
        c.lineWidth = Math.max(0.65, R * 0.06);
        for (let k = 0; k < 8; k++) {
          const a = rot + (k * Math.PI * 2) / 8;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.68, Math.sin(a) * R * 0.68); c.stroke();
        }
        this.setRawRgb(cols.wheelFill);
        c.beginPath(); c.arc(0, 0, rHub, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_star5') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.15, R * 0.17);
        c.beginPath(); c.arc(0, 0, R * 0.92, 0, Math.PI * 2); c.stroke();

        for (let k = 0; k < 5; k++) {
          const a = rot + (k * Math.PI * 2) / 5;
          c.save();
          c.rotate(a);
          this.setRawRgb(cols.wheelFill);
          c.beginPath();
          c.moveTo(0, -R * 0.15);
          c.lineTo(R * 0.78, -R * 0.08);
          c.lineTo(R * 0.78, R * 0.08);
          c.lineTo(0, R * 0.15);
          c.closePath();
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = Math.max(0.45, R * 0.045);
          c.stroke();
          c.restore();
        }
        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.85, R * 0.09);
        c.beginPath(); c.arc(0, 0, R * 0.78, 0, Math.PI * 2); c.stroke();
        this.setRawRgb(outlineTuple);
        c.beginPath(); c.arc(0, 0, rHub * 0.9, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_turbine') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.1, R * 0.15);
        c.beginPath(); c.arc(0, 0, R * 0.93, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.9, R * 0.1);
        c.beginPath(); c.arc(0, 0, R * 0.76, 0, Math.PI * 2); c.stroke();

        c.lineWidth = Math.max(0.95, R * 0.11);
        for (let k = 0; k < 6; k++) {
          const a = rot + (k * Math.PI * 2) / 6;
          c.save();
          c.rotate(a);
          c.beginPath();
          c.moveTo(rHub * 0.6, 0);
          c.quadraticCurveTo(R * 0.42, R * 0.28, R * 0.75, R * 0.04);
          c.stroke();
          c.restore();
        }
        this.setRawRgb(cols.wheelFill);
        c.beginPath(); c.arc(0, 0, rHub, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_solid_disc') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.15, R * 0.16);
        c.beginPath(); c.arc(0, 0, R * 0.92, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelFill);
        c.beginPath(); c.arc(0, 0, R * 0.78, 0, Math.PI * 2); c.fill();

        const [wr, wg, wb] = this._dimRgbTuple(whiteTuple);
        c.fillStyle = `rgba(${wr},${wg},${wb},0.72)`;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, R * 0.74, rot, rot + 0.85);
        c.closePath();
        c.fill();

        const [or, og, ob] = this._dimRgbTuple(outlineTuple);
        c.fillStyle = `rgba(${or},${og},${ob},0.22)`;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, R * 0.74, rot + Math.PI, rot + Math.PI + 0.85);
        c.closePath();
        c.fill();

        this.setRawRgb(outlineTuple);
        c.lineWidth = Math.max(0.6, R * 0.06);
        c.beginPath(); c.arc(0, 0, R * 0.78, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, rHub * 0.9, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_neon_ring') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.05, R * 0.14);
        c.beginPath(); c.arc(0, 0, R * 0.94, 0, Math.PI * 2); c.stroke();

        const [fr, fg, fb] = this._dimRgbTuple(cols.wheelFill);
        c.strokeStyle = `rgba(${fr},${fg},${fb},${this.dimmed ? 0.24 : 0.38})`;
        c.lineWidth = Math.max(2.1, R * 0.25);
        c.beginPath(); c.arc(0, 0, R * 0.74, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.95, R * 0.1);
        c.beginPath(); c.arc(0, 0, R * 0.74, 0, Math.PI * 2); c.stroke();

        c.lineWidth = Math.max(0.6, R * 0.06);
        for (let k = 0; k < 6; k++) {
          const a = rot + (k * Math.PI * 2) / 6;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.73, Math.sin(a) * R * 0.73); c.stroke();
        }
        this.setRawRgb(whiteTuple);
        c.beginPath(); c.arc(0, 0, rHub * 0.75, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_whitewall') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(0.95, R * 0.12);
        c.beginPath(); c.arc(0, 0, R * 0.94, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(whiteTuple);
        c.lineWidth = Math.max(1.35, R * 0.17);
        c.beginPath(); c.arc(0, 0, R * 0.77, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.8, R * 0.09);
        c.beginPath(); c.arc(0, 0, R * 0.62, 0, Math.PI * 2); c.stroke();
        c.lineWidth = Math.max(0.5, R * 0.048);
        for (let k = 0; k < 10; k++) {
          const a = rot + (k * Math.PI * 2) / 10;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.61, Math.sin(a) * R * 0.61); c.stroke();
        }
        this.setRawRgb(cols.wheelFill);
        c.beginPath(); c.arc(0, 0, rHub * 0.95, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_mesh_y') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.0, R * 0.15);
        c.beginPath(); c.arc(0, 0, R * 0.92, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.8, R * 0.085);
        c.beginPath(); c.arc(0, 0, R * 0.76, 0, Math.PI * 2); c.stroke();
        c.lineWidth = Math.max(0.7, R * 0.075);
        for (let k = 0; k < 5; k++) {
          const a = rot + (k * Math.PI * 2) / 5;
          const mx = Math.cos(a) * R * 0.36, my = Math.sin(a) * R * 0.36;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(mx, my);
          c.lineTo(Math.cos(a - 0.28) * R * 0.75, Math.sin(a - 0.28) * R * 0.75);
          c.moveTo(mx, my);
          c.lineTo(Math.cos(a + 0.28) * R * 0.75, Math.sin(a + 0.28) * R * 0.75);
          c.stroke();
        }
        this.setRawRgb(cols.wheelFill);
        c.beginPath(); c.arc(0, 0, rHub, 0, Math.PI * 2); c.fill();
      } else if (styleId === 'wheel_spiral') {
        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(1.05, R * 0.15);
        c.beginPath(); c.arc(0, 0, R * 0.92, 0, Math.PI * 2); c.stroke();

        this.setRawRgb(cols.wheelStroke);
        c.lineWidth = Math.max(0.95, R * 0.11);
        for (let arm = 0; arm < 2; arm++) {
          c.beginPath();
          for (let s = 0; s <= 16; s++) {
            const f = s / 16;
            const ang = rot + arm * Math.PI + f * 3.8;
            const rad = f * R * 0.76;
            if (s === 0) c.moveTo(0, 0); else c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          c.stroke();
        }
        c.lineWidth = Math.max(0.75, R * 0.08);
        c.beginPath(); c.arc(0, 0, R * 0.77, 0, Math.PI * 2); c.stroke();
      } else if (customModsById.has(styleId)) {
        const md = customModsById.get(styleId);
        if (!md.hideTire) {
          this.setRawRgb(tireTuple);
          c.lineWidth = Math.max(1.0, R * 0.15);
          c.beginPath(); c.arc(0, 0, R * 0.93, 0, Math.PI * 2); c.stroke();
        }
        const sym = md.symmetry || 1;
        const sc = R / 10.0;
        for (let k = 0; k < sym; k++) {
          c.save();
          c.rotate(rot + (k * Math.PI * 2) / sym);
          c.scale(sc, sc);
          this.drawModShapes(md.shapes, cols.wheelFill, cols.wheelStroke);
          c.restore();
        }
      } else {

        this.setRawRgb(tireTuple);
        c.lineWidth = Math.max(0.95, R * 0.14);
        c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, rInner, 0, Math.PI * 2); c.stroke();
        for (let k = 0; k < 5; k++) {
          const a = rot + (k * Math.PI * 2) / 5;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner); c.stroke();
        }
      }

      c.restore();
    }

    stepAndDrawWheelTrail(bike) {
      const trailObj = RIDER_TRAILS[this.custom.riderTrailIdx] || RIDER_TRAILS[0];
      const tid = trailObj.id;
      if (tid === 'none') {
        if (this.trailParticles.length > 0) this.trailParticles.length = 0;
        this.trailLastSec = 0;
        return;
      }

      const aa = bike.snap;
      const rW = bike.nodes[2] ? ((bike.nodes[2].radius << 2) / 65536) : 5.5;

      const wx = (aa[2].x << 2) / 65536;
      const wy = ((aa[2].y << 2) / 65536) - rW * 0.85;

      const now = this.animSec || 0;
      const wasInit = this.trailLastSec > 0;
      let dt = wasInit ? (now - this.trailLastSec) : 0.016;
      if (dt < 0.001) dt = 0.001;
      if (dt > 0.04) dt = 0.04;
      this.trailLastSec = now;

      const distMoved = Math.hypot(wx - this.trailPrevWx, wy - this.trailPrevWy);
      if (!wasInit || distMoved > 48) {
        this.trailParticles.length = 0;
        this.trailPrevWx = wx;
        this.trailPrevWy = wy;
      }

      const vx = (wx - this.trailPrevWx) / dt;
      const vy = (wy - this.trailPrevWy) / dt;
      const speed = Math.hypot(vx, vy);
      this.trailPrevWx = wx;
      this.trailPrevWy = wy;

      if (!bike.broken && speed > 16) {
        const rate = Math.min(48, (speed - 12) * 0.42);
        this.trailEmitAccum += rate * dt;
        const maxEmit = 4;
        let emitted = 0;
        while (this.trailEmitAccum >= 1 && emitted < maxEmit) {
          this.trailEmitAccum -= 1;
          emitted++;
          if (this.trailParticles.length >= 44) this.trailParticles.shift();
          const dirX = speed > 1 ? (-vx / speed) : -1;
          const rnd1 = Math.random();
          const rnd2 = Math.random();
          if (tid === 'trail_sparks') {
            this.trailParticles.push({
              x: wx + (rnd1 - 0.5) * 2.5,
              y: wy + rnd2 * 1.6,
              vx: dirX * (28 + rnd1 * 48) + (Math.random() - 0.5) * 14,
              vy: 14 + rnd2 * 34,
              life: 0,
              maxLife: 0.24 + Math.random() * 0.22,
              size: 1.0 + rnd1 * 0.8,
              kind: 'spark'
            });
          } else {
            this.trailParticles.push({
              x: wx + (rnd1 - 0.5) * 3.5,
              y: wy + rnd2 * 2.0,
              vx: dirX * (16 + rnd1 * 32) + (Math.random() - 0.5) * 12,
              vy: 10 + rnd2 * 26,
              life: 0,
              maxLife: 0.34 + Math.random() * 0.32,
              size: 1.4 + rnd1 * 2.4,
              isPebble: Math.random() > 0.48,
              kind: 'dust'
            });
          }
        }
      }

      if (this.trailParticles.length === 0) return;

      const c = this.ctx;
      const cols = this.getRiderColors();
      const [sr, sg, sb] = this._dimRgbTuple(cols.trailStroke);
      const [fr, fg, fb] = this._dimRgbTuple(cols.trailFill);
      const alphaScale = this.dimmed ? 0.55 : 1.0;

      c.save();
      c.lineCap = 'round';
      for (let i = this.trailParticles.length - 1; i >= 0; i--) {
        const p = this.trailParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.trailParticles.splice(i, 1);
          continue;
        }
        const f = p.life / p.maxLife;
        const grav = p.kind === 'spark' ? -115 : (p.isPebble ? -145 : -20);
        p.vy += grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const sx = this.qxf(p.x);
        const sy = this.ryf(p.y);
        const a = Math.max(0, (1 - f) * alphaScale);

        if (p.kind === 'spark') {
          c.strokeStyle = `rgba(${sr},${sg},${sb},${(a * 0.95).toFixed(3)})`;
          c.lineWidth = Math.max(0.8, p.size * (1 - f * 0.4));
          c.beginPath();
          c.moveTo(sx, sy);
          c.lineTo(sx - p.vx * 0.045, sy + p.vy * 0.045);
          c.stroke();
        } else if (p.isPebble) {
          c.fillStyle = `rgba(${sr},${sg},${sb},${(a * 0.78).toFixed(3)})`;
          const sz = Math.max(1.1, p.size * 0.65);
          c.fillRect(sx - sz * 0.5, sy - sz * 0.5, sz, sz);
        } else {
          c.fillStyle = `rgba(${fr},${fg},${fb},${(a * 0.34).toFixed(3)})`;
          c.beginPath();
          c.arc(sx, sy, p.size * (0.8 + f * 1.4), 0, Math.PI * 2);
          c.fill();
        }
      }
      c.restore();
    }

    drawCustomRider(jx, jy, ux, uy) {
      const c = this.ctx;
      const bodyObj = RIDER_BODIES[this.custom.riderBodyIdx] || RIDER_BODIES[0];
      const gearObj = RIDER_HEADGEAR[this.custom.riderHeadgearIdx] || RIDER_HEADGEAR[0];
      const accObj = RIDER_ACCESSORIES[this.custom.riderAccessoryIdx] || RIDER_ACCESSORIES[0];
      const cols = this.getRiderColors();
      const bodyId = bodyObj.id;

      const sx = (i) => this.qxf((jx[i] << 2) / 65536);
      const sy = (i) => this.ryf((jy[i] << 2) / 65536);
      const seg = (a, b) => {
        c.beginPath();
        c.moveTo(sx(a), sy(a));
        c.lineTo(sx(b), sy(b));
        c.stroke();
      };

      const prevLw = c.lineWidth;
      const prevCap = c.lineCap;
      const prevJoin = c.lineJoin;
      c.lineCap = 'round';
      c.lineJoin = 'round';

      const legTuple = this.darkTheme ? [218, 228, 242] : [20, 24, 34];
      const whiteTuple = this.darkTheme ? [248, 250, 252] : [255, 255, 255];

      const x1 = sx(1), y1 = sy(1);
      const x2 = sx(2), y2 = sy(2);
      const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
      const tLen = Math.max(4, Math.hypot(x2 - x1, y2 - y1));
      const tAng = Math.atan2(y2 - y1, x2 - x1);

      if (bodyId === 'neon') {
        const [sr, sg, sb] = this._dimRgbTuple(cols.suit);
        const [lr, lg, lb] = this._dimRgbTuple(legTuple);
        c.save();
        c.strokeStyle = `rgba(${lr},${lg},${lb},0.28)`;
        c.lineWidth = 3.8;
        seg(5, 0); seg(0, 1);
        c.strokeStyle = `rgba(${sr},${sg},${sb},0.38)`;
        c.lineWidth = 4.5;
        seg(1, 2); seg(2, 4); seg(4, 7);
        c.restore();

        this.setRawRgb(legTuple);
        c.lineWidth = 1.45;
        seg(5, 0); seg(0, 1);
        this.setRawRgb(cols.suit);
        c.lineWidth = 1.7;
        seg(1, 2); seg(2, 4); seg(4, 7);
      } else if (bodyId === 'athletic') {
        this.setRawRgb(legTuple);
        c.lineWidth = 1.9;
        seg(5, 0); seg(0, 1);

        this.setRawRgb(cols.suit);
        c.lineWidth = 2.7;
        seg(1, 2);
        c.lineWidth = 1.8;
        seg(2, 4); seg(4, 7);

        this.setRawRgb(cols.suitFill);
        c.beginPath(); c.arc(sx(2), sy(2), 1.8, 0, Math.PI * 2); c.fill();
        this.setRawRgb(legTuple);
        c.beginPath(); c.arc(sx(0), sy(0), 1.4, 0, Math.PI * 2); c.fill();
      } else if (bodyId === 'bulky') {
        this.setRawRgb(legTuple);
        c.lineWidth = 2.5;
        seg(5, 0); seg(0, 1);

        c.save();
        c.translate(mx, my);
        c.rotate(tAng);
        this.setRawRgb(cols.suitFill);
        c.beginPath();
        c.ellipse(0, 0, tLen * 0.56, 3.6, 0, 0, Math.PI * 2);
        c.fill();
        this.setRawRgb(legTuple);
        c.lineWidth = 0.7;
        c.stroke();
        c.restore();

        this.setRawRgb(cols.suit);
        c.lineWidth = 2.2;
        seg(2, 4); seg(4, 7);
      } else if (bodyId === 'body_hoodie') {

        this.setRawRgb(legTuple);
        c.lineWidth = 1.85;
        seg(5, 0); seg(0, 1);

        c.save();
        c.translate(mx, my);
        c.rotate(tAng);
        this.setRawRgb(cols.suitFill);
        c.beginPath();
        c.roundRect(-tLen * 0.52, -3.1, tLen * 1.06, 6.2, 2.1);
        c.fill();
        this.setRawRgb(legTuple);
        c.lineWidth = 0.75;
        c.stroke();
        c.restore();

        const headAngB = Math.atan2(-(uy / 65536), ux / 65536);
        c.save();
        c.translate(x2, y2);
        c.rotate(headAngB);
        this.setRawRgb(cols.suitFill);
        c.beginPath();
        c.moveTo(-0.4, -1.4);
        c.quadraticCurveTo(-6.8, -2.6, -5.0, 2.4);
        c.lineTo(-0.8, 1.4);
        c.closePath();
        c.fill();
        this.setRawRgb(legTuple);
        c.lineWidth = 0.7;
        c.stroke();
        c.restore();

        this.setRawRgb(cols.suit);
        c.lineWidth = 2.3;
        seg(2, 4);
        c.lineWidth = 1.75;
        seg(4, 7);
      } else if (bodyId === 'body_skeleton') {

        this.setRawRgb(cols.suit);
        c.lineWidth = 1.4;
        seg(5, 0); seg(0, 1);
        seg(1, 2); seg(2, 4); seg(4, 7);

        c.save();
        c.translate(mx, my);
        c.rotate(tAng);
        c.lineWidth = 1.05;
        for (const ox of [-2.2, 0.2, 2.6]) {
          c.beginPath();
          c.moveTo(ox, -2.8);
          c.lineTo(ox, 2.8);
          c.stroke();
        }
        c.restore();

        this.setRawRgb(cols.suitFill);
        for (const ji of [0, 1, 2, 4]) {
          c.beginPath();
          c.arc(sx(ji), sy(ji), 1.3, 0, Math.PI * 2);
          c.fill();
        }
      } else if (bodyId === 'body_tracksuit') {

        this.setRawRgb(cols.suit);
        c.lineWidth = 2.5;
        seg(5, 0); seg(0, 1);
        seg(1, 2);
        c.lineWidth = 2.0;
        seg(2, 4); seg(4, 7);

        this.setRawRgb(whiteTuple);
        c.lineWidth = 0.72;
        seg(5, 0); seg(0, 1);
        seg(1, 2); seg(2, 4);
      } else if (bodyId === 'body_double') {

        this.setRawRgb(cols.suit);
        c.lineWidth = 3.1;
        seg(5, 0); seg(0, 1);
        seg(1, 2); seg(2, 4); seg(4, 7);

        if (this.inPreview) {
          c.strokeStyle = this.darkTheme ? '#0f172a' : '#ffffff';
        } else if (this.darkTheme) {
          c.strokeStyle = this.dimmed ? '#101622' : '#0b0f17';
        } else {
          c.strokeStyle = this.dimmed ? '#f0f0f0' : '#ffffff';
        }
        c.lineWidth = 1.35;
        seg(5, 0); seg(0, 1);
        seg(1, 2); seg(2, 4); seg(4, 7);
      } else if (bodyId === 'body_poncho') {
        this.setRawRgb(legTuple);
        c.lineWidth = 1.75;
        seg(5, 0); seg(0, 1);
        seg(4, 7);

        const ex = sx(4), ey = sy(4);
        this.setRawRgb(cols.suitFill);
        c.beginPath();
        c.moveTo(x2 - 0.4, y2 - 1.4);
        c.lineTo(x1 - 5.2, y1 + 1.4);
        c.lineTo(ex + 1.4, ey + 2.3);
        c.closePath();
        c.fill();
        this.setRawRgb(legTuple);
        c.lineWidth = 0.75;
        c.stroke();

        this.setRawRgb(whiteTuple);
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(x1 - 4.1, y1 + 0.5);
        c.lineTo(ex + 0.7, ey + 1.3);
        c.stroke();
      } else if (bodyObj.isMod && bodyObj.modData) {
        const md = bodyObj.modData;
        if (!md.hideDefaultLimbs) {
          this.setRawRgb(legTuple);
          c.lineWidth = 1.65;
          seg(5, 0); seg(0, 1);
          this.setRawRgb(cols.suit);
          c.lineWidth = 1.75;
          seg(2, 4); seg(4, 7);
        }
        c.save();
        c.translate(mx, my);
        c.rotate(tAng);
        const sc = tLen / 12.0;
        c.scale(sc, sc);
        this.drawModShapes(md.shapes, cols.suitFill, cols.suit);
        c.restore();
      } else {

        this.setRawRgb(legTuple);
        c.lineWidth = 1.05;
        seg(5, 0); seg(0, 1);
        this.setRawRgb(cols.suit);
        seg(1, 2); seg(2, 4); seg(4, 7);
      }

      if (accObj.id === 'acc_scarf' && !this.inPreview) {
        this.stepAndDrawPhysicsScarf(jx, jy, ux, uy, cols);
      }

      const hdX = sx(3);
      const hdY = sy(3);
      const headAng = Math.atan2(-(uy / 65536), ux / 65536);
      this.drawRiderHeadAndGear(hdX, hdY, headAng, gearObj.id, accObj.id, cols, bodyId === 'neon');

      c.lineWidth = prevLw;
      c.lineCap = prevCap;
      c.lineJoin = prevJoin;
    }

    stepAndDrawPhysicsScarf(jx, jy, ux, uy, cols) {
      const c = this.ctx;
      const headX = (jx[3] << 2) / 65536;
      const headY = (jy[3] << 2) / 65536;
      const shX = (jx[2] << 2) / 65536;
      const shY = (jy[2] << 2) / 65536;

      const headAng = Math.atan2(-(uy / 65536), ux / 65536);
      const neckX = headX * 0.38 + shX * 0.62;
      const neckY = headY * 0.38 + shY * 0.62;

      const backDx = -(ux / 65536) * 2.2;
      const backDy = -(uy / 65536) * 2.2;
      const ax = neckX + backDx;
      const ay = neckY + backDy;

      const N = 6;
      const segLen = 2.45;
      const now = this.animSec || 0;
      let dt = this.scarfLastSec > 0 ? (now - this.scarfLastSec) : 0.016;
      if (dt < 0.001) dt = 0.001;
      if (dt > 0.04) dt = 0.04;
      this.scarfLastSec = now;

      const needReset = !this.scarfChain ||
        Math.hypot(ax - this.scarfPrevAx, ay - this.scarfPrevAy) > 36;

      if (needReset) {
        this.scarfChain = [];
        for (let i = 0; i < N; i++) {
          const nx = ax - i * 0.35;
          const ny = ay - i * segLen;
          this.scarfChain.push({ x: nx, y: ny, ox: nx, oy: ny });
        }
        this.scarfPrevAx = ax;
        this.scarfPrevAy = ay;
      }

      const avx = (ax - this.scarfPrevAx) / dt;
      const avy = (ay - this.scarfPrevAy) / dt;
      const speed = Math.hypot(avx, avy);
      this.scarfPrevAx = ax;
      this.scarfPrevAy = ay;

      const rideFactor = Math.max(0, Math.min(1, (speed - 10) / 55));
      const chain = this.scarfChain;
      const damp = 0.88;
      const gravY = -175;

      chain[0].x = ax;
      chain[0].y = ay;
      chain[0].ox = ax;
      chain[0].oy = ay;

      for (let i = 1; i < N; i++) {
        const p = chain[i];
        const vx = (p.x - p.ox) * damp;
        const vy = (p.y - p.oy) * damp;
        p.ox = p.x;
        p.oy = p.y;

        const flutterY = rideFactor > 0.001
          ? Math.sin(now * 16.0 - i * 1.15) * 95 * rideFactor * (i / (N - 1))
          : 0;
        const dragX = rideFactor > 0.001 ? -avx * 0.14 * rideFactor : 0;

        p.x += vx + dragX * dt * dt * 60;
        p.y += vy + (gravY + flutterY) * dt * dt;
      }

      for (let iter = 0; iter < 5; iter++) {
        chain[0].x = ax;
        chain[0].y = ay;
        for (let i = 0; i < N - 1; i++) {
          const a = chain[i];
          const b = chain[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (d - segLen) / d;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      const traceRibbon = (yOff) => {
        c.beginPath();
        c.moveTo(this.qxf(chain[0].x), this.ryf(chain[0].y + yOff));
        for (let i = 1; i < N - 1; i++) {
          const cx0 = this.qxf(chain[i].x);
          const cy0 = this.ryf(chain[i].y + yOff);
          const mx = this.qxf((chain[i].x + chain[i + 1].x) * 0.5);
          const my = this.ryf((chain[i].y + chain[i + 1].y) * 0.5 + yOff);
          c.quadraticCurveTo(cx0, cy0, mx, my);
        }
        c.lineTo(this.qxf(chain[N - 1].x), this.ryf(chain[N - 1].y + yOff));
      };

      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      this.setRawRgb(cols.accFill);
      c.lineWidth = 2.15;
      traceRibbon(0);
      c.stroke();

      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(this.qxf(chain[0].x), this.ryf(chain[0].y - 0.5));
      for (let i = 1; i < N - 1; i++) {
        c.lineTo(this.qxf(chain[i].x), this.ryf(chain[i].y - 0.9 - i * 0.22));
      }
      c.stroke();

      const outlineTuple = this.darkTheme ? [238, 244, 252] : [20, 24, 34];
      c.save();
      c.translate(this.qxf(neckX), this.ryf(neckY));
      c.rotate(headAng);
      this.setRawRgb(cols.accFill);
      c.beginPath();
      c.ellipse(0, 0, 3.0, 1.45, 0, 0, Math.PI * 2);
      c.fill();
      this.setRawRgb(outlineTuple);
      c.lineWidth = 0.55;
      c.stroke();
      c.restore();

      c.restore();
    }

    drawRiderHeadAndGear(hdX, hdY, headAng, gearId, accId, cols, isNeon) {
      const c = this.ctx;
      const r = 4.0;
      const t = this.animSec || 0;
      const outlineTuple = this.darkTheme ? [238, 244, 252] : [20, 24, 34];
      const visorGlass = this.darkTheme ? [248, 250, 252] : [255, 255, 255];

      let topLift = 0;
      if (gearId === 'gear_wizard') topLift = -6.8;
      else if (gearId === 'gear_tophat') topLift = -6.0;
      else if (gearId === 'gear_fez' || gearId === 'gear_sombrero') topLift = -3.8;
      else if (gearId === 'gear_cowboy' || gearId === 'gear_police' || gearId === 'gear_grad') topLift = -2.8;
      else if (gearId === 'beanie' || gearId === 'gear_ushanka') topLift = -2.2;
      else if (gearId === 'gear_bucket' || gearId === 'gear_beret' || gearId === 'gear_hardhat' || gearId === 'gear_samurai_kabuto') topLift = -1.9;
      else if (gearId === 'cap' || gearId === 'gear_cap_fwd') topLift = -0.6;
      else if (customModsById.has(gearId)) topLift = customModsById.get(gearId).topLift || 0;

      c.save();
      c.translate(hdX, hdY);
      c.rotate(headAng);

      if (isNeon) {
        const haloTuple = (gearId === 'visor' || gearId === 'cross') ? cols.gearStroke : cols.head;
        const [hr, hg, hb] = this._dimRgbTuple(haloTuple);
        c.strokeStyle = `rgba(${hr},${hg},${hb},0.36)`;
        c.lineWidth = 3.6;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.stroke();
      }

      if (accId === 'mohawk') {
        c.save();
        c.translate(0, topLift);
        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(2.4, -3.2);
        c.lineTo(3.6, -7.2);
        c.lineTo(1.4, -4.6);
        c.lineTo(1.1, -9.2);
        c.lineTo(-0.5, -4.8);
        c.lineTo(-2.1, -9.0);
        c.lineTo(-2.2, -4.4);
        c.lineTo(-5.0, -7.2);
        c.lineTo(-3.4, -3.1);
        c.lineTo(-6.2, -4.1);
        c.lineTo(-3.9, -1.0);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55;
        c.stroke();
        c.restore();
      } else if (accId === 'horns') {
        c.save();
        c.translate(0, topLift);
        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(-2.6, -3.0);
        c.quadraticCurveTo(-5.0, -6.5, -2.8, -8.6);
        c.quadraticCurveTo(-2.0, -6.0, -0.6, -3.8);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55;
        c.stroke();

        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(0.8, -3.8);
        c.quadraticCurveTo(3.6, -6.4, 5.4, -8.2);
        c.quadraticCurveTo(4.4, -5.0, 2.8, -2.7);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55;
        c.stroke();
        c.restore();
      } else if (accId === 'ears') {
        c.save();
        c.translate(0, topLift);
        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(-3.3, -2.3);
        c.lineTo(-4.0, -7.4);
        c.lineTo(-0.5, -3.9);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65;
        c.stroke();

        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(0.4, -3.9);
        c.lineTo(3.3, -7.4);
        c.lineTo(3.4, -2.2);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65;
        c.stroke();
        c.restore();
      } else if (accId === 'acc_scarf' && this.inPreview) {

        const w = Math.sin(t * 7.2) * 2.0;
        this.setRawRgb(cols.accFill);
        c.lineWidth = 2.15;
        c.beginPath();
        c.moveTo(-2.4, 4.3);
        c.quadraticCurveTo(-8.0, 3.1 + w, -14.2, 5.0 - w * 0.7);
        c.stroke();
        c.lineWidth = 1.25;
        c.beginPath();
        c.moveTo(-2.4, 4.7);
        c.quadraticCurveTo(-7.0, 6.0 - w * 0.7, -11.8, 7.2 + w * 0.5);
        c.stroke();
        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.ellipse(-0.6, 4.4, 3.0, 1.45, 0, 0, Math.PI * 2);
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55;
        c.stroke();
      } else if (accId === 'acc_mohawk_spikes') {
        c.save();
        c.translate(0, topLift);
        for (const [ang, len] of [[-1.15, 4.2], [-1.58, 4.8], [-2.05, 4.4], [-2.52, 3.6]]) {
          c.save();
          c.rotate(ang);
          this.setRawRgb(cols.accFill);
          c.beginPath();
          c.moveTo(r - 0.3, -1.05);
          c.lineTo(r + len, 0);
          c.lineTo(r - 0.3, 1.05);
          c.closePath();
          c.fill();
          this.setRawRgb(outlineTuple);
          c.lineWidth = 0.55;
          c.stroke();
          c.restore();
        }
        c.restore();
      } else if (accId === 'acc_antenna') {

        c.save();
        c.translate(0, topLift);
        const sway = Math.sin(t * 6.0) * 1.35;
        const pulse = 0.55 + 0.45 * Math.sin(t * 10.0);
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-0.5, -3.9);
        c.quadraticCurveTo(-1.4 + sway * 0.5, -6.9, -1.9 + sway, -9.8);
        c.stroke();

        const [ar, ag, ab] = this._dimRgbTuple(cols.accFill);
        c.fillStyle = `rgba(${ar},${ag},${ab},${(0.35 * pulse).toFixed(3)})`;
        c.beginPath();
        c.arc(-1.9 + sway, -10.0, 2.9, 0, Math.PI * 2);
        c.fill();

        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.arc(-1.9 + sway, -10.0, 1.35, 0, Math.PI * 2);
        c.fill();
        c.restore();
      } else if (customModsById.has(accId) && customModsById.get(accId).layer === 'behind') {
        c.save();
        c.translate(0, topLift);
        this.drawModShapes(customModsById.get(accId).shapes, cols.accFill, cols.accStroke);
        c.restore();
      }

      const drawBareHead = () => {
        this.setRawRgb(cols.head);
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.stroke();
      };

      if (gearId === 'visor') {
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.arc(0, 0, r + 0.35, 0, Math.PI * 2); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.85; c.stroke();

        this.setRawRgb(visorGlass);
        c.fillRect(0.7, -1.75, 3.55, 2.8);
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.7;
        c.strokeRect(0.7, -1.75, 3.55, 2.8);
      } else if (gearId === 'cross') {
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.arc(0, 0, r + 0.15, 0, Math.PI * 2); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.75; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(0.6, -4.0); c.lineTo(7.4, -3.5); c.lineTo(3.5, -1.9); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.6; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(1.2, 3.8); c.lineTo(5.9, 1.9); c.lineTo(3.8, 0.5); c.lineTo(1.8, 1.6); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.6; c.stroke();

        this.setRawRgb(visorGlass);
        c.fillRect(1.3, -1.8, 2.8, 2.1);
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.6;
        c.strokeRect(1.3, -1.8, 2.8, 2.1);
      } else if (gearId === 'cap') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.arc(0, -0.4, r + 0.35, Math.PI, 0); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-3.4, -0.75); c.lineTo(-8.5, -0.55); c.stroke();
      } else if (gearId === 'beanie') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-4.2, -1.0);
        c.quadraticCurveTo(-5.8, -6.5, -1.2, -7.2);
        c.quadraticCurveTo(3.5, -6.6, 4.1, -1.1);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(outlineTuple);
        c.lineWidth = 1.05;
        c.beginPath(); c.moveTo(-4.2, -1.0); c.lineTo(4.1, -1.1); c.stroke();
      } else if (gearId === 'gear_cap_fwd') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.arc(0, -0.45, r + 0.35, Math.PI, 0); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.lineWidth = 1.85;
        c.beginPath(); c.moveTo(3.1, -0.65); c.lineTo(8.5, -0.35); c.stroke();
      } else if (gearId === 'gear_ushanka') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.roundRect(-4.6, -6.1, 9.2, 5.1, 2.0); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.roundRect(-4.8, -1.5, 2.7, 4.9, 1.1); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();

        this.setRawRgb(visorGlass);
        c.beginPath(); c.roundRect(-1.1, -4.8, 5.5, 3.4, 1.0); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (gearId === 'gear_bandana') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.roundRect(-4.2, -2.8, 8.4, 2.0, 0.75); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55; c.stroke();

        const w = Math.sin(t * 7.5) * 1.3;
        this.setRawRgb(cols.gearFill);
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-4.0, -2.0);
        c.quadraticCurveTo(-7.2, -3.0 + w, -10.3, -1.4 - w * 0.6);
        c.stroke();
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(-4.0, -1.3);
        c.quadraticCurveTo(-6.7, -0.2 - w, -9.3, 1.1 + w * 0.5);
        c.stroke();
      } else if (gearId === 'gear_bucket') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.6, -1.9); c.lineTo(-2.9, -5.9); c.lineTo(2.9, -5.9); c.lineTo(3.6, -1.9);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-6.0, -0.5);
        c.quadraticCurveTo(0, -2.9, 6.2, -0.35);
        c.lineTo(3.8, -2.1); c.lineTo(-3.8, -2.1);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (gearId === 'gear_tophat') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.1, -3.1); c.lineTo(-3.5, -9.6); c.lineTo(3.5, -9.6); c.lineTo(3.1, -3.1);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(visorGlass);
        c.fillRect(-3.0, -4.6, 6.0, 1.3);

        this.setRawRgb(outlineTuple);
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-5.5, -3.1); c.lineTo(5.5, -3.1); c.stroke();
      } else if (gearId === 'gear_cowboy') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.4, -2.7);
        c.lineTo(-2.5, -6.9);
        c.quadraticCurveTo(0, -5.5, 2.5, -6.9);
        c.lineTo(3.4, -2.7);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-6.9, -4.2);
        c.quadraticCurveTo(0, -1.1, 7.1, -4.0);
        c.quadraticCurveTo(0, -2.5, -6.9, -4.2);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (gearId === 'gear_beret') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.8, -1.7);
        c.quadraticCurveTo(-6.9, -5.9, -1.0, -6.1);
        c.quadraticCurveTo(4.4, -5.9, 4.2, -1.9);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();

        c.lineWidth = 0.95;
        c.beginPath(); c.moveTo(-1.1, -6.0); c.lineTo(-1.9, -7.4); c.stroke();
      } else if (gearId === 'gear_sombrero') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.3, -2.5); c.quadraticCurveTo(0, -9.4, 3.3, -2.5); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-8.8, -4.4); c.quadraticCurveTo(0, -0.6, 8.8, -4.4);
        c.quadraticCurveTo(0, -2.5, -8.8, -4.4); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (gearId === 'gear_fez') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.4, -2.3); c.lineTo(-2.5, -7.3); c.lineTo(2.5, -7.3); c.lineTo(3.4, -2.3);
        c.closePath(); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        const sw = Math.sin(t * 6.5) * 1.0;
        c.lineWidth = 0.85;
        c.beginPath(); c.moveTo(0, -7.3); c.quadraticCurveTo(-3.0, -6.9, -4.2 + sw * 0.4, -3.6); c.stroke();
      } else if (gearId === 'gear_wizard') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-3.8, -2.3); c.quadraticCurveTo(-1.0, -7.7, -3.1, -11.5);
        c.quadraticCurveTo(1.7, -8.6, 3.8, -2.3); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.ellipse(0, -2.4, 6.1, 1.15, 0, 0, Math.PI * 2); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (gearId === 'gear_samurai_kabuto') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.arc(0, -0.5, r + 0.45, Math.PI, 0); c.lineTo(5.4, 1.3); c.lineTo(-5.5, 1.5); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        this.setRawRgb(visorGlass);
        c.lineWidth = 1.15;
        c.beginPath(); c.moveTo(2.3, -4.2); c.lineTo(4.0, -8.2); c.moveTo(2.3, -4.2); c.lineTo(0.2, -7.8); c.stroke();
      } else if (gearId === 'gear_police') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath();
        c.moveTo(-4.0, -2.3); c.lineTo(-5.0, -5.9); c.lineTo(5.0, -6.3); c.lineTo(3.8, -2.3);
        c.closePath(); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        c.beginPath(); c.moveTo(1.9, -2.3); c.lineTo(7.1, -1.5); c.lineTo(3.4, -0.9); c.closePath(); c.fill();
        this.setRawRgb(visorGlass);
        c.beginPath(); c.arc(2.5, -4.4, 0.95, 0, Math.PI * 2); c.fill();
      } else if (gearId === 'gear_hardhat') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.arc(0, -0.7, r + 0.45, Math.PI, 0); c.lineTo(6.3, -0.7); c.lineTo(-4.6, -0.7); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.roundRect(-1.3, -5.7, 2.6, 2.1, 0.75); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (gearId === 'gear_grad') {
        drawBareHead();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.roundRect(-3.2, -4.6, 6.4, 2.5, 0.55); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65; c.stroke();
        this.setRawRgb(cols.gearFill);
        c.beginPath(); c.moveTo(-6.5, -4.8); c.lineTo(0, -6.3); c.lineTo(6.5, -4.8); c.lineTo(0, -3.4); c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
        this.setRawRgb(visorGlass);
        c.lineWidth = 0.85;
        c.beginPath(); c.moveTo(0, -4.8); c.lineTo(5.5, -4.6); c.lineTo(5.9, -1.5); c.stroke();
      } else if (customModsById.has(gearId)) {
        const md = customModsById.get(gearId);
        if (!md.hideBaseHead) drawBareHead();
        this.drawModShapes(md.shapes, cols.gearFill, cols.gearStroke);
      } else {
        drawBareHead();
      }

      if (accId === 'crown') {
        c.save();
        c.translate(0, topLift);
        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(-3.4, -3.7);
        c.lineTo(-4.0, -7.8);
        c.lineTo(-1.4, -5.6);
        c.lineTo(0.0, -8.6);
        c.lineTo(1.4, -5.6);
        c.lineTo(4.0, -7.8);
        c.lineTo(3.4, -3.7);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.6;
        c.stroke();
        c.restore();
      } else if (accId === 'halo') {
        c.save();
        c.translate(0, topLift);
        const [ar, ag, ab] = this._dimRgbTuple(cols.accStroke);
        c.strokeStyle = `rgba(${ar},${ag},${ab},0.34)`;
        c.lineWidth = 3.0;
        c.beginPath();
        c.ellipse(0, -7.5, 4.7, 1.35, 0, 0, Math.PI * 2);
        c.stroke();

        this.setRawRgb(cols.accStroke);
        c.lineWidth = 1.25;
        c.beginPath();
        c.ellipse(0, -7.5, 4.7, 1.35, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      } else if (accId === 'acc_shades') {
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.65;
        c.beginPath(); c.moveTo(-3.4, -1.1); c.lineTo(1.1, -1.1); c.stroke();

        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(0.8, -2.0);
        c.lineTo(4.8, -1.9);
        c.lineTo(4.1, 0.2);
        c.lineTo(1.0, -0.1);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
      } else if (accId === 'acc_cybervisor') {
        const [ar, ag, ab] = this._dimRgbTuple(cols.accFill);
        c.strokeStyle = `rgba(${ar},${ag},${ab},0.42)`;
        c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(0.4, -1.05); c.lineTo(5.0, -0.95); c.stroke();

        this.setRawRgb(cols.accStroke);
        c.lineWidth = 1.45;
        c.beginPath(); c.moveTo(-3.0, -1.05); c.lineTo(5.0, -0.95); c.stroke();

        this.setRawRgb(visorGlass);
        c.lineWidth = 0.55;
        c.beginPath(); c.moveTo(0.8, -1.05); c.lineTo(4.6, -0.95); c.stroke();
      } else if (accId === 'acc_wings') {
        this.setRawRgb(cols.accFill);
        c.beginPath();
        c.moveTo(-0.9, -0.4);
        c.lineTo(-8.4, -5.5);
        c.lineTo(-5.5, -2.3);
        c.lineTo(-8.8, -2.4);
        c.lineTo(-5.2, 0.0);
        c.lineTo(-7.6, 0.8);
        c.lineTo(-1.5, 1.5);
        c.closePath();
        c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55;
        c.stroke();
      } else if (accId === 'acc_propeller') {
        c.save();
        c.translate(0, topLift);
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.95;
        c.beginPath(); c.moveTo(0, -4.0); c.lineTo(0, -6.2); c.stroke();

        const bladeW = 1.15 + Math.abs(Math.cos(t * 14.0)) * 4.8;
        this.setRawRgb(cols.accFill);
        c.beginPath(); c.ellipse(-bladeW * 0.55, -6.3, bladeW * 0.55, 1.0, 0, 0, Math.PI * 2); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55; c.stroke();

        this.setRawRgb(cols.accFill);
        c.beginPath(); c.ellipse(bladeW * 0.55, -6.3, bladeW * 0.55, 1.0, 0, 0, Math.PI * 2); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();

        this.setRawRgb(visorGlass);
        c.beginPath(); c.arc(0, -6.3, 0.85, 0, Math.PI * 2); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
        c.restore();
      } else if (accId === 'acc_bandaid') {
        c.save();
        c.translate(-1.1, -1.1);
        c.rotate(0.75);
        this.setRawRgb(cols.accFill);
        c.beginPath(); c.roundRect(-2.2, -0.7, 4.4, 1.4, 0.45); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.45; c.stroke();
        c.rotate(Math.PI / 2);
        this.setRawRgb(cols.accFill);
        c.beginPath(); c.roundRect(-2.2, -0.7, 4.4, 1.4, 0.45); c.fill();
        this.setRawRgb(outlineTuple);
        c.stroke();
        c.restore();
      } else if (accId === 'acc_smoke_pipe') {
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.95;
        c.beginPath(); c.moveTo(3.2, 1.5); c.lineTo(6.5, 2.1); c.stroke();
        this.setRawRgb(cols.accFill);
        c.beginPath(); c.roundRect(5.9, 0.6, 1.9, 2.0, 0.45); c.fill();
        this.setRawRgb(outlineTuple);
        c.lineWidth = 0.55; c.stroke();
        const [sr, sg, sb] = this._dimRgbTuple(cols.accStroke);
        for (let k = 0; k < 3; k++) {
          const ph = (t * 0.9 + k * 0.33) % 1;
          c.strokeStyle = `rgba(${sr},${sg},${sb},${((1 - ph) * 0.72).toFixed(3)})`;
          c.lineWidth = 0.6;
          c.beginPath();
          c.arc(6.8 - ph * 3.2, 0.0 - ph * 6.0, 0.65 + ph * 1.3, 0, Math.PI * 2);
          c.stroke();
        }
      } else if (customModsById.has(accId) && customModsById.get(accId).layer !== 'behind') {
        c.save();
        c.translate(0, topLift);
        this.drawModShapes(customModsById.get(accId).shapes, cols.accFill, cols.accStroke);
        c.restore();
      }

      c.restore();
    }

    renderCustomizePreviewBike(previewCv, timeSec) {
      if (!previewCv) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(160, previewCv.clientWidth || 360);
      const cssH = Math.max(80, previewCv.clientHeight || 168);
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (previewCv.width !== bw || previewCv.height !== bh) {
        previewCv.width = bw;
        previewCv.height = bh;
      }

      const logW = 156;
      const logH = 74;
      const scale = Math.min(bw / logW, bh / logH);
      const offX = (bw - logW * scale) * 0.5;
      const offY = (bh - logH * scale) * 0.5;

      const prevCtx = this.ctx;
      const prevCamX = this.camX;
      const prevCamY = this.camY;
      const prevDimmed = this.dimmed;
      const prevScale = this.renderScale;
      const prevAnim = this.animSec;

      const pc = previewCv.getContext('2d');
      pc.setTransform(1, 0, 0, 1, 0, 0);
      pc.clearRect(0, 0, bw, bh);
      pc.fillStyle = this.darkTheme ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.78)';
      pc.fillRect(0, 0, bw, bh);

      pc.setTransform(scale, 0, 0, scale, offX, offY);
      pc.lineCap = 'round';
      pc.lineJoin = 'round';

      this.ctx = pc;
      this.camX = 0;
      this.camY = 0;
      this.dimmed = false;
      this.renderScale = scale;
      this.animSec = timeSec || 0;
      this.inPreview = true;

      try {
      const spPal = this.getSprayPalette();
      const cols = this.getRiderColors();

      pc.save();
      const bounce = Math.sin(timeSec * 3.0) * 1.1;
      pc.translate(82, 57 + bounce);
      pc.scale(1.42, 1.42);

      const gndY = 7 - bounce * 0.7;
      this.setRawRgb(spPal.fg);
      pc.lineWidth = 1.2;
      pc.beginPath();
      pc.moveTo(-48, gndY);
      pc.lineTo(44, gndY);
      pc.stroke();

      pc.strokeStyle = this.darkTheme ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.20)';
      pc.lineWidth = 1.3;
      pc.beginPath();
      pc.moveTo(-17, gndY - 0.8);
      pc.lineTo(18, gndY - 0.8);
      pc.stroke();

      const trailObjP = RIDER_TRAILS[this.custom.riderTrailIdx] || RIDER_TRAILS[0];
      if (trailObjP.id === 'trail_sparks') {
        const [sr, sg, sb] = cols.trailStroke;
        for (let k = 0; k < 8; k++) {
          const ph = (timeSec * 1.8 + hash01(k * 37)) % 1;
          const sx = -14 - ph * 26;
          const sy = 5.5 - ph * (4 + hash01(k * 71) * 9) + ph * ph * 6;
          pc.strokeStyle = `rgba(${sr},${sg},${sb},${((1 - ph) * 0.92).toFixed(3)})`;
          pc.lineWidth = 0.95;
          pc.beginPath(); pc.moveTo(sx, sy); pc.lineTo(sx + 3.2, sy + 0.8); pc.stroke();
        }
      } else if (trailObjP.id === 'trail_dust') {
        const [sr, sg, sb] = cols.trailStroke;
        const [fr, fg, fb] = cols.trailFill;
        for (let k = 0; k < 8; k++) {
          const ph = (timeSec * 1.3 + hash01(k * 43)) % 1;
          const sx = -14 - ph * 28;
          const sy = 5.8 - Math.sin(ph * Math.PI) * (3 + hash01(k * 19) * 6);
          pc.fillStyle = `rgba(${sr},${sg},${sb},${((1 - ph) * 0.65).toFixed(3)})`;
          pc.fillRect(sx, sy, 1.2, 1.2);
          pc.fillStyle = `rgba(${fr},${fg},${fb},${((1 - ph) * 0.28).toFixed(3)})`;
          pc.beginPath(); pc.arc(sx, sy, 1.4 + ph * 2.0, 0, Math.PI * 2); pc.fill();
        }
      }

      const wheelObj = RIDER_WHEELS[this.custom.riderWheelIdx] || RIDER_WHEELS[0];
      const wheelRot = timeSec * 4.2;
      const rwX = -12, rwY = 1, fwX = 13, fwY = -0.8, wR = 5.4;
      this.drawCustomWheel(rwX, rwY, wR, wheelRot, wheelObj.id, cols);
      this.drawCustomWheel(fwX, fwY, wR, wheelRot, wheelObj.id, cols);

      const toPhys = (pxVal) => Math.round(pxVal * 16384);
      const pAng = 0.08 + Math.sin(timeSec * 1.8) * 0.04;
      const ux = Math.round(Math.cos(pAng) * 65536);
      const uy = Math.round(Math.sin(pAng) * 65536);
      const px = -uy | 0;
      const py = ux;
      const prevAa = [
        { x: toPhys(-0.5), y: toPhys(1.5) },
        { x: toPhys(fwX),  y: toPhys(-fwY) },
        { x: toPhys(rwX),  y: toPhys(-rwY) },
        { x: toPhys(6.6),  y: toPhys(10.8) },
        { x: toPhys(-8.8), y: toPhys(8.2) }
      ];
      const frameObjP = RIDER_FRAMES[this.custom.riderFrameIdx] || RIDER_FRAMES[0];
      if (frameObjP.id === 'classic' || frameObjP.id === 'frame_classic_color') {
        this.rgb(128, 128, 128);
        pc.lineWidth = 1.0;
        pc.beginPath(); pc.moveTo(6.6, -10.8); pc.lineTo(fwX, fwY); pc.stroke();
      }
      this.drawCustomBikeFrame(prevAa, ux, uy, px, py, false);

      const ptsScreen = [
        [-2.2, -3.5],
        [-8.0, -9.8],
        [-3.2, -19.2],
        [-0.8, -24.5],
        [2.2,  -15.2],
        [-4.2, 0.2],
        [-4.2, 0.2],
        [6.4,  -12.0]
      ];
      const jx = this._jx;
      const jy = this._jy;
      for (let i = 0; i < 8; i++) {
        jx[i] = toPhys(ptsScreen[i][0]);
        jy[i] = toPhys(-ptsScreen[i][1]);
      }
      this.drawCustomRider(jx, jy, ux, uy);
      pc.restore();
      } finally {
      this.ctx = prevCtx;
      this.camX = prevCamX;
      this.camY = prevCamY;
      this.dimmed = prevDimmed;
      this.renderScale = prevScale;
      this.animSec = prevAnim;
      this.inPreview = false;
      }
    }

    renderCustomizePreviewSpray(previewCv, timeSec) {
      if (!previewCv) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(160, previewCv.clientWidth || 360);
      const cssH = Math.max(80, previewCv.clientHeight || 168);
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (previewCv.width !== bw || previewCv.height !== bh) {
        previewCv.width = bw;
        previewCv.height = bh;
      }

      const logW = 156;
      const logH = 74;
      const scale = Math.min(bw / logW, bh / logH);
      const offX = (bw - logW * scale) * 0.5;
      const offY = (bh - logH * scale) * 0.5;

      const prevCtx = this.ctx;
      const prevCamX = this.camX;
      const prevCamY = this.camY;
      const prevDimmed = this.dimmed;
      const prevScale = this.renderScale;
      const prevAnim = this.animSec;

      const pc = previewCv.getContext('2d');
      pc.setTransform(1, 0, 0, 1, 0, 0);
      pc.clearRect(0, 0, bw, bh);
      pc.fillStyle = this.darkTheme ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.78)';
      pc.fillRect(0, 0, bw, bh);

      pc.setTransform(scale, 0, 0, scale, offX, offY);
      pc.lineCap = 'round';
      pc.lineJoin = 'round';

      this.ctx = pc;
      this.camX = 0;
      this.camY = logH;
      this.dimmed = false;
      this.renderScale = scale;
      this.animSec = timeSec || 0;
      this.inPreview = true;

      try {
      const spPal = this.getSprayPalette();

      const roadPts = [
        [14, 56], [38, 52], [62, 58], [86, 49], [108, 53], [126, 47]
      ];
      pc.lineWidth = 1.05;
      this.setRawRgb(spPal.bg);
      pc.beginPath();
      for (let i = 0; i < roadPts.length; i++) {
        const [rx, ry] = roadPts[i];
        if (i === 0) pc.moveTo(rx - 3.5, ry - 8);
        else pc.lineTo(rx - 3.5, ry - 8);
      }
      pc.stroke();
      for (let i = 0; i < roadPts.length; i++) {
        const [rx, ry] = roadPts[i];
        pc.beginPath();
        pc.moveTo(rx, ry);
        pc.lineTo(rx - 3.5, ry - 8);
        pc.stroke();
      }
      pc.strokeStyle = `rgba(${spPal.fgStr}, 0.25)`;
      pc.lineWidth = 4.4;
      pc.beginPath();
      for (let i = 0; i < roadPts.length; i++) {
        const [rx, ry] = roadPts[i];
        if (i === 0) pc.moveTo(rx, ry);
        else pc.lineTo(rx, ry);
      }
      pc.stroke();

      for (let i = 0; i < roadPts.length - 1; i++) {
        const [x0, y0] = roadPts[i];
        const [x1, y1] = roadPts[i + 1];
        for (let d = 0; d < 6; d++) {
          const f = (d + hash01(i * 41 + d * 17)) / 6;
          const bx = x0 + (x1 - x0) * f;
          const by = y0 + (y1 - y0) * f + (hash01(i * 97 + d * 29) - 0.5) * 8.0;
          pc.fillStyle = `rgba(${spPal.fgStr}, 0.35)`;
          pc.beginPath();
          pc.arc(bx, by, 0.75 + hash01(i * 53 + d) * 0.95, 0, Math.PI * 2);
          pc.fill();
        }
        if (i === 2 || i === 4) {
          pc.strokeStyle = `rgba(${spPal.bgStr}, 0.42)`;
          pc.lineWidth = 1.15;
          pc.beginPath();
          pc.moveTo(x1, y1);
          pc.lineTo(x1, y1 + 8);
          pc.stroke();
        }
      }
      this.setRawRgb(spPal.fg);
      pc.lineWidth = 1.65;
      pc.beginPath();
      for (let i = 0; i < roadPts.length; i++) {
        const [rx, ry] = roadPts[i];
        if (i === 0) pc.moveTo(rx, ry);
        else pc.lineTo(rx, ry);
      }
      pc.stroke();

      const flagPhaseP = Math.floor((timeSec * 65536 * 2.2) % 229376);
      pc.save();
      pc.translate(28, 53);
      pc.scale(0.95, 0.95);
      this.camX = 0; this.camY = 0;
      this.drawFlag(0, 0, false, flagPhaseP);
      pc.restore();

      pc.save();
      pc.translate(86, 49);
      pc.scale(0.95, 0.95);
      this.camX = 0; this.camY = 0;
      this.drawFlag(0, 0, true, flagPhaseP);
      pc.restore();
      this.camX = 0; this.camY = logH;

      const tipX = 124 + Math.sin(timeSec * 2.2) * 3.5;
      const tipY = 47.5 + Math.cos(timeSec * 2.2) * 1.2;
      this.drawSprayCan(tipX, tipY, -0.25, timeSec, true, 1, 0);
      } finally {
      this.ctx = prevCtx;
      this.camX = prevCamX;
      this.camY = prevCamY;
      this.dimmed = prevDimmed;
      this.renderScale = prevScale;
      this.animSec = prevAnim;
      this.inPreview = false;
      }
    }

    drawGhostBike(ghost) {
      if (!ghost || !ghost.bike) return;
      const gBike = ghost.bike;
      gBike.copySnapshot();
      const aa = gBike.snap;
      let dx = (aa[3].x - aa[4].x) | 0;
      let dy = (aa[3].y - aa[4].y) | 0;
      const len = M.dist(dx, dy);
      if (len !== 0) { dx = M.div(dx, len); dy = M.div(dy, len); }
      const ux = dx, uy = dy;
      const px = -uy | 0, py = ux;

      const c = this.ctx;
      const col = ghost.color || (this.darkTheme ? '#4ade80' : '#16a34a');
      const alpha = typeof ghost.alpha === 'number' ? ghost.alpha : (this.darkTheme ? 0.44 : 0.38);

      c.save();
      c.globalAlpha = alpha;
      c.strokeStyle = col;
      c.fillStyle = col;
      c.lineWidth = 1;

      const rW = gBike.nodes[1].radius;
      const r1 = M.mul(rW, 58982);
      const w1x = (aa[1].x << 2) >> 16, w1y = (aa[1].y << 2) >> 16;
      const w2x = (aa[2].x << 2) >> 16, w2y = (aa[2].y << 2) >> 16;
      this.circlePx(w1x, w1y, ((rW + rW) << 2) >> 16);
      this.circlePx(w2x, w2y, ((rW + rW) << 2) >> 16);

      const cos72 = M.cos(82354), sin72 = M.sin(82354);
      for (const wIdx of [1, 2]) {
        let sx = M.mul(M.cos(aa[wIdx].rot), r1);
        let sy = M.mul(M.sin(aa[wIdx].rot), r1);
        for (let k = 0; k < 5; k++) {
          this.linePhys(aa[wIdx].x, aa[wIdx].y, (aa[wIdx].x + sx) | 0, (aa[wIdx].y + sy) | 0);
          const nsx = (M.mul(cos72, sx) + M.mul(-sin72, sy)) | 0;
          const nsy = (M.mul(sin72, sx) + M.mul(cos72, sy)) | 0;
          sx = nsx; sy = nsy;
        }
      }

      if (!gBike.broken) {
        this.linePhys(aa[3].x, aa[3].y, aa[1].x, aa[1].y);
        this.linePhys(aa[2].x, aa[2].y, aa[0].x, aa[0].y);
      }
      this.linePhys(aa[0].x, aa[0].y, aa[3].x, aa[3].y);
      this.linePhys(aa[0].x, aa[0].y, aa[4].x, aa[4].y);
      this.linePhys(aa[3].x, aa[3].y, aa[4].x, aa[4].y);

      const T = gBike.leanPose;
      let frac = 65536, arr = null, arrA = null, arrB = null;
      if (T < 32768) { arrA = P.POSE_D; arrB = P.POSE_WC; frac = M.mul(T, 131072); }
      else if (T > 32768) { arrA = P.POSE_WC; arrB = P.POSE_M; frac = M.mul((T - 32768) | 0, 131072); }
      else { arr = P.POSE_WC; }

      const jx = this._jx;
      const jy = this._jy;
      for (let k = 0; k < 8; k++) {
        let lx, ly;
        if (arrA) {
          lx = (M.mul(arrA[k][0], (65536 - frac) | 0) + M.mul(arrB[k][0], frac)) | 0;
          ly = (M.mul(arrA[k][1], (65536 - frac) | 0) + M.mul(arrB[k][1], frac)) | 0;
        } else {
          lx = arr[k][0]; ly = arr[k][1];
        }
        jx[k] = (aa[0].x + M.mul(px, lx) + M.mul(ux, ly)) | 0;
        jy[k] = (aa[0].y + M.mul(py, lx) + M.mul(uy, ly)) | 0;
      }

      this.linePhys(jx[5], jy[5], jx[0], jy[0]);
      this.linePhys(jx[0], jy[0], jx[1], jy[1]);
      this.linePhys(jx[1], jy[1], jx[2], jy[2]);
      this.linePhys(jx[2], jy[2], jx[4], jy[4]);
      this.linePhys(jx[4], jy[4], jx[7], jy[7]);
      const hx = (jx[3] << 2) >> 16;
      const hy = (jy[3] << 2) >> 16;
      this.circlePx(hx, hy, 8);

      if (ghost.label) {
        c.globalAlpha = Math.min(0.88, alpha + 0.32);
        c.font = 'bold 7.5px Consolas, monospace';
        c.textAlign = 'center';
        c.textBaseline = 'bottom';
        c.fillText(ghost.label, this.qx(hx), this.ry(hy) - 6);
      }
      c.restore();
    }

    computeSprayGeometry(world, progress) {
      const pts = world.points;
      const n = pts.length;
      if (n < 2) return null;

      const padPx = progress >= 0.999 ? 24 : 0;
      const leftT = Math.round((-this.camX - padPx) * 8192);
      const rightT = Math.round((-this.camX + this.w + padPx) * 8192);
      const segs = [];
      let totalLen = 0;

      const startI = this._findFirstSegIdx(pts, leftT);
      for (let i = startI; i < n - 1; i++) {
        const x0t = pts[i][0];
        if (x0t > rightT) break;
        const x1t = pts[i + 1][0];
        if (x1t < leftT) continue;
        const y0t = pts[i][1], y1t = pts[i + 1][1];
        const dxT = x1t - x0t;
        if (dxT <= 0) continue;

        let axT = x0t, ayT = y0t;
        let bxT = x1t, byT = y1t;
        if (axT < leftT) {
          const f = (leftT - x0t) / dxT;
          axT = leftT;
          ayT = y0t + (y1t - y0t) * f;
        }
        if (bxT > rightT) {
          const f = (rightT - x0t) / dxT;
          bxT = rightT;
          byT = y0t + (y1t - y0t) * f;
        }
        const sx0 = this.qxf((axT << 3) / 65536);
        const sy0 = this.ryf((ayT << 3) / 65536);
        const sx1 = this.qxf((bxT << 3) / 65536);
        const sy1 = this.ryf((byT << 3) / 65536);
        const len = Math.hypot(sx1 - sx0, sy1 - sy0);
        if (len < 0.05) continue;

        segs.push({ idx: i, axT, bxT, sx0, sy0, sx1, sy1, len, cumStart: totalLen });
        totalLen += len;
      }

      if (segs.length === 0 || totalLen <= 0.05) return null;
      const clamped = Math.max(0, Math.min(1, progress));
      const targetDist = clamped * totalLen;

      let activeSeg = segs[segs.length - 1];
      let localFrac = 1;
      for (let k = 0; k < segs.length; k++) {
        if (targetDist <= segs[k].cumStart + segs[k].len) {
          activeSeg = segs[k];
          localFrac = Math.max(0, Math.min(1, (targetDist - segs[k].cumStart) / segs[k].len));
          break;
        }
      }

      const cutX = activeSeg.axT + (activeSeg.bxT - activeSeg.axT) * localFrac;
      const tipX = activeSeg.sx0 + (activeSeg.sx1 - activeSeg.sx0) * localFrac;
      const tipY = activeSeg.sy0 + (activeSeg.sy1 - activeSeg.sy0) * localFrac;
      const slopeAng = Math.atan2(activeSeg.sy1 - activeSeg.sy0, activeSeg.sx1 - activeSeg.sx0);

      return { segs, totalLen, targetDist, cutX, tipX, tipY, slopeAng };
    }

    drawGraffitiOverspray(geom, alpha) {
      const c = this.ctx;
      const spPal = this.getSprayPalette();
      const paintRGB = spPal.fgStr;
      const deepRGB = spPal.bgStr;

      const b0 = [], b1 = [], b2 = [];
      const drips = [];
      const segs = geom.segs;
      const targetDist = geom.targetDist;

      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        if (s.cumStart >= targetDist) break;
        const maxFrac = Math.min(1, (targetDist - s.cumStart) / s.len);
        const dots = Math.max(2, Math.min(16, (s.len / 4.5) | 0));
        const dx = s.sx1 - s.sx0;
        const dy = s.sy1 - s.sy0;

        for (let d = 0; d < dots; d++) {
          const frac = (d + hash01(s.idx * 73 + d * 19)) / dots;
          if (frac > maxFrac) continue;
          const bx = s.sx0 + dx * frac + (hash01(s.idx * 197 + d * 53) - 0.5) * 3.0;
          const by = s.sy0 + dy * frac + (hash01(s.idx * 131 + d * 41) - 0.5) * 9.5;
          const r = 0.55 + hash01(s.idx * 251 + d * 67) * 1.15;
          const opLvl = hash01(s.idx * 311 + d * 83);
          const bucket = opLvl < 0.34 ? b0 : (opLvl < 0.68 ? b1 : b2);
          bucket.push(bx, by, r);
        }

        if (maxFrac >= 0.85 && hash01(s.idx * 409 + 7) > 0.68) {
          const dripLen = 5 + hash01(s.idx * 503 + 13) * 10;
          const grow = Math.min(1, (targetDist - (s.cumStart + s.len * 0.85)) / 26);
          const curLen = dripLen * grow;
          if (curLen > 1) drips.push(s.sx1, s.sy1, curLen);
        }
      }

      c.save();
      const buckets = [
        [b0, 0.17 * alpha],
        [b1, 0.26 * alpha],
        [b2, 0.35 * alpha]
      ];
      for (let bi = 0; bi < 3; bi++) {
        const arr = buckets[bi][0];
        if (arr.length === 0) continue;
        c.fillStyle = `rgba(${paintRGB}, ${buckets[bi][1].toFixed(3)})`;
        c.beginPath();
        for (let j = 0; j < arr.length; j += 3) {
          const x = arr[j], y = arr[j + 1], r = arr[j + 2];
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, Math.PI * 2);
        }
        c.fill();
      }

      if (drips.length > 0) {
        c.strokeStyle = `rgba(${deepRGB}, ${(0.28 * alpha).toFixed(3)})`;
        c.lineWidth = 1.25;
        c.beginPath();
        for (let j = 0; j < drips.length; j += 3) {
          c.moveTo(drips[j], drips[j + 1]);
          c.lineTo(drips[j], drips[j + 1] + drips[j + 2]);
        }
        c.stroke();

        c.fillStyle = `rgba(${deepRGB}, ${(0.34 * alpha).toFixed(3)})`;
        c.beginPath();
        for (let j = 0; j < drips.length; j += 3) {
          const x = drips[j], y = drips[j + 1] + drips[j + 2];
          c.moveTo(x + 1.15, y);
          c.arc(x, y, 1.15, 0, Math.PI * 2);
        }
        c.fill();
      }
      c.restore();
    }

    drawSprayCan(tipX, tipY, slopeAng, timeSec, spraying, canAlpha, pullFrac) {
      if (canAlpha <= 0.01) return;
      const c = this.ctx;
      const dark = this.darkTheme;

      const wobbleX = spraying ? Math.sin(timeSec * 36) * 0.65 : 0;
      const wobbleY = spraying ? Math.cos(timeSec * 44) * 0.55 : 0;
      const lift = pullFrac * 24;
      const nozzleX = tipX + 13 + wobbleX + lift * 0.5;
      const nozzleY = tipY - 14 + wobbleY - lift;

      c.save();
      c.globalAlpha = canAlpha;

      if (spraying) {
        const paintRGB = this.getSprayPalette().fgStr;
        const mistGrad = c.createRadialGradient(tipX, tipY, 0.5, tipX, tipY, 15);
        mistGrad.addColorStop(0, `rgba(${paintRGB}, 0.58)`);
        mistGrad.addColorStop(0.42, `rgba(${paintRGB}, 0.24)`);
        mistGrad.addColorStop(1, `rgba(${paintRGB}, 0)`);
        c.fillStyle = mistGrad;
        c.beginPath();
        c.arc(tipX, tipY, 15, 0, Math.PI * 2);
        c.fill();

        const jetGrad = c.createLinearGradient(nozzleX, nozzleY, tipX, tipY);
        jetGrad.addColorStop(0, `rgba(${paintRGB}, 0.42)`);
        jetGrad.addColorStop(1, `rgba(${paintRGB}, 0.08)`);
        c.fillStyle = jetGrad;
        c.beginPath();
        c.moveTo(nozzleX, nozzleY);
        c.lineTo(tipX - 6.5, tipY - 3.5);
        c.lineTo(tipX + 6.5, tipY + 5.5);
        c.closePath();
        c.fill();

        const dx = tipX - nozzleX;
        const dy = tipY - nozzleY;
        const px = -dy * 0.28;
        const py = dx * 0.28;
        for (let p = 0; p < 18; p++) {
          const t = ((timeSec * 4.8 + p * 0.173) % 1);
          const spread = (hash01(p * 97 + Math.floor(timeSec * 18)) - 0.5) * (0.25 + t * 1.45);
          const gx = nozzleX + dx * t + px * spread;
          const gy = nozzleY + dy * t + py * spread;
          const r = 0.55 + (1 - t) * 0.65;
          const op = (1 - t * 0.65) * 0.72;
          c.fillStyle = `rgba(${paintRGB}, ${op.toFixed(3)})`;
          c.beginPath();
          c.arc(gx, gy, r, 0, Math.PI * 2);
          c.fill();
        }
      }

      const tilt = -0.58 + Math.max(-0.22, Math.min(0.22, slopeAng * 0.25)) + (spraying ? Math.sin(timeSec * 22) * 0.04 : 0);
      c.translate(nozzleX, nozzleY);
      c.rotate(tilt);

      const outline = dark ? '#0f172a' : '#111827';
      const metalA = dark ? '#cbd5e1' : '#e2e8f0';
      const metalB = dark ? '#64748b' : '#94a3b8';
      const bandColor = this.getSprayPalette().band;
      const pressShift = spraying ? 0.9 : 0;

      c.fillStyle = '#f8fafc';
      c.strokeStyle = outline;
      c.lineWidth = 0.85;
      c.beginPath();
      c.roundRect(-2.4, -4.4 + pressShift, 4.8, 3.8, 1.1);
      c.fill();
      c.stroke();

      c.fillStyle = '#111827';
      c.beginPath();
      c.arc(-1.6, -2.6 + pressShift, 0.65, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#cbd5e1';
      c.fillRect(-0.8, -0.8 + pressShift, 1.6, 1.6);

      const domeGrad = c.createLinearGradient(-5.5, 0, 5.5, 0);
      domeGrad.addColorStop(0, metalB);
      domeGrad.addColorStop(0.38, '#ffffff');
      domeGrad.addColorStop(1, metalB);
      c.fillStyle = domeGrad;
      c.beginPath();
      c.moveTo(-5.2, 5.4);
      c.quadraticCurveTo(-5.0, 0.8, -1.7, 0.6);
      c.lineTo(1.7, 0.6);
      c.quadraticCurveTo(5.0, 0.8, 5.2, 5.4);
      c.closePath();
      c.fill();
      c.stroke();

      const bodyGrad = c.createLinearGradient(-5.5, 0, 5.5, 0);
      bodyGrad.addColorStop(0, metalB);
      bodyGrad.addColorStop(0.32, metalA);
      bodyGrad.addColorStop(0.48, '#ffffff');
      bodyGrad.addColorStop(1, metalB);
      c.fillStyle = bodyGrad;
      c.beginPath();
      c.roundRect(-5.4, 5.2, 10.8, 21.5, 1.4);
      c.fill();
      c.stroke();

      c.fillStyle = bandColor;
      c.fillRect(-4.9, 9.6, 9.8, 11.4);

      c.fillStyle = 'rgba(255, 255, 255, 0.34)';
      c.fillRect(-2.6, 9.6, 2.2, 11.4);

      c.fillStyle = dark ? '#052e16' : '#ffffff';
      c.fillRect(-3.6, 13.8, 7.2, 1.6);
      c.fillRect(-2.2, 16.4, 4.4, 1.2);

      c.fillStyle = 'rgba(0, 0, 0, 0.22)';
      c.fillRect(-4.9, 24.4, 9.8, 1.7);

      c.restore();
    }

    _getWallTileCanvas(tx, ty, dark, dimScale, sc) {
      const tileW = 176, tileH = 124, pad = 36;
      const seed = Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663);
      const pick = hash01(seed + 11);
      if (pick < 0.36) return null;

      const key = `${tx},${ty}`;
      if (this._wallTileCache.has(key)) {
        const hit = this._wallTileCache.get(key);

        this._wallTileCache.delete(key);
        this._wallTileCache.set(key, hit);
        return hit;
      }

      const logW = tileW + pad * 2;
      const logH = tileH + pad * 2;
      const cv = document.createElement('canvas');
      cv.width = Math.round(logW * sc);
      cv.height = Math.round(logH * sc);
      const c = cv.getContext('2d');
      c.setTransform(sc, 0, 0, sc, 0, 0);

      const accents = dark
        ? ['226, 232, 240', '74, 222, 128', '251, 113, 133', '56, 189, 248', '251, 146, 60', '192, 132, 252']
        : ['30, 41, 59',    '22, 163, 74',  '225, 29, 72',   '37, 99, 235',  '217, 119, 6',  '126, 34, 206'];

      const isEnLang = (typeof window !== 'undefined' && window.GDI18n && window.GDI18n.isEn());
      const fenceWords = isEnLang
        ? ['GAS IT!', 'RIDE OR DIE', 'WAS HERE', "PUNK'S NOT DEAD", 'GRAFFITI', 'FULL SEND', '2007', 'ZVX', 'KEEP OUT', 'NO ENTRY']
        : ['ХУЙ', 'ЦОЙ ЖИВ!', 'ЗДЕСЬ БЫЛ ВАСЯ', 'ПАНКИ ХОЙ!', 'КИНО', 'ХУЙ', '2007', 'ZVX', 'ГАЗ В ПОЛ!', 'НЕ ВЛЕЗАЙ'];

      const ox = pad + 34 + hash01(seed + 23) * (tileW - 68);
      const oy = pad + 26 + hash01(seed + 37) * (tileH - 52);
      const col = accents[Math.floor(hash01(seed + 53) * accents.length)];
      const op = (dark ? 0.145 : 0.13) * dimScale;
      const rot = (hash01(seed + 61) - 0.5) * 0.24;
      const scale = 0.85 + hash01(seed + 67) * 0.35;

      c.save();
      c.translate(ox, oy);
      c.rotate(rot);
      c.scale(scale, scale);

      const rad = 18 + hash01(seed + 71) * 14;
      const grad = c.createRadialGradient(0, 0, 1, 0, 0, rad);
      grad.addColorStop(0, `rgba(${col}, ${(op * 0.55).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      c.fillStyle = grad;
      c.beginPath();
      c.arc(0, 0, rad, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = `rgba(${col}, ${(op * 1.35).toFixed(3)})`;
      c.fillStyle = `rgba(${col}, ${(op * 1.35).toFixed(3)})`;
      c.lineCap = 'round';
      c.lineJoin = 'round';

      const kind = Math.floor(hash01(seed + 89) * 10);

      if (kind === 0 || kind === 1) {

        const flip = hash01(seed + 97) > 0.5 ? 1 : -1;
        c.scale(flip, 1);
        c.lineWidth = 2.1;
        c.beginPath();
        c.arc(-11, 5.5, 5.2, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(-11, -5.5, 5.2, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(-7, -4.4);
        c.lineTo(13, -4.4);
        c.arc(13, 0, 4.4, -Math.PI / 2, Math.PI / 2);
        c.lineTo(-7, 4.4);
        c.stroke();
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(14.5, 0);
        c.lineTo(17.4, 0);
        c.stroke();
        c.beginPath();
        c.moveTo(10.5, -4.2);
        c.quadraticCurveTo(9.2, 0, 10.5, 4.2);
        c.stroke();
        if (hash01(seed + 109) > 0.5) {
          c.lineWidth = 1.0;
          c.beginPath();
          c.moveTo(13, 4.6);
          c.lineTo(13, 13.5);
          c.stroke();
        }
      } else if (kind === 2) {

        c.lineWidth = 2.0;
        c.beginPath();
        c.arc(0, 0, 11.5, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(-8.5, 13);
        c.lineTo(0, -14.5);
        c.lineTo(8.5, 13);
        c.moveTo(-12.5, 3.5);
        c.lineTo(12.5, 1.5);
        c.stroke();
      } else if (kind === 3) {

        c.lineWidth = 1.9;
        c.beginPath();
        c.moveTo(0, 10);
        c.bezierCurveTo(-15, 2, -14, -12, 0, -4);
        c.bezierCurveTo(14, -12, 15, 2, 0, 10);
        c.stroke();
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-16, 7);
        c.lineTo(16, -7);
        c.moveTo(11, -8);
        c.lineTo(16, -7);
        c.lineTo(13, -3);
        c.stroke();
        c.font = 'bold 8.5px "Comic Sans MS", "Segoe UI", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(isEnLang ? 'M+F' : 'М+Ж', 0, 1.5);
      } else if (kind === 4) {

        c.lineWidth = 1.9;
        c.beginPath();
        c.moveTo(0, -13);
        c.lineTo(-7, -7);
        c.lineTo(-7, -1);
        c.lineTo(7, 5);
        c.lineTo(7, 11);
        c.lineTo(0, 15);
        c.lineTo(-7, 11);
        c.lineTo(-7, 5);
        c.moveTo(0, -13);
        c.lineTo(7, -7);
        c.lineTo(7, -1);
        c.moveTo(0, -7);
        c.lineTo(0, -1);
        c.lineTo(-7, 5);
        c.moveTo(0, 5);
        c.lineTo(0, 11);
        c.stroke();
      } else if (kind === 5) {

        c.lineWidth = 1.9;
        c.beginPath();
        c.arc(0, 0, 10.5, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(-3.6, -2.5, 1.3, 0, Math.PI * 2);
        c.arc(3.6, -2.5, 1.3, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(0, 1, 5.8, 0.2, Math.PI - 0.2);
        c.stroke();
      } else {

        const word = fenceWords[Math.floor(hash01(seed + 131) * fenceWords.length)];
        const isShort = word.length <= 4;
        const fontSize = isShort ? 17 : (word.length <= 9 ? 12.5 : 10.5);
        c.font = `900 ${fontSize}px "Comic Sans MS", "Segoe Print", "Segoe UI", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(word, 0, 0);

        const tw = c.measureText(word).width;
        if (hash01(seed + 149) > 0.45) {
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(-tw * 0.48, fontSize * 0.56);
          c.quadraticCurveTo(0, fontSize * 0.44, tw * 0.46, fontSize * 0.58);
          c.stroke();
        }
        if (hash01(seed + 163) > 0.45) {
          const dripX = (hash01(seed + 173) - 0.5) * tw * 0.7;
          const dripLen = 6 + hash01(seed + 181) * 9;
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(dripX, fontSize * 0.35);
          c.lineTo(dripX, fontSize * 0.35 + dripLen);
          c.stroke();
          c.beginPath();
          c.arc(dripX, fontSize * 0.35 + dripLen, 1.1, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.restore();

      if (this._wallTileCache.size >= 48) {
        const oldestKey = this._wallTileCache.keys().next().value;
        this._wallTileCache.delete(oldestKey);
      }
      this._wallTileCache.set(key, cv);
      return cv;
    }

    drawGraffitiWallBackdrop() {
      const c = this.ctx;
      const dark = this.darkTheme;
      const tileW = 176;
      const tileH = 124;
      const pad = 36;
      const parX = this.camX * 0.35;
      const parY = this.camY * 0.22;

      const startTX = Math.floor(-parX / tileW) - 1;
      const endTX = Math.ceil((this.w - parX) / tileW) + 1;
      const startTY = Math.floor(-parY / tileH) - 1;
      const endTY = Math.ceil((this.h - parY) / tileH) + 1;

      const dimScale = this.dimmed ? 0.55 : 1.0;
      const sc = Math.max(1, Math.min(2.5, Math.round((this.renderScale || 1) * 2) / 2));
      const langCode = (typeof window !== 'undefined' && window.GDI18n) ? window.GDI18n.getLang() : 'ru';
      const modeKey = `${dark ? 1 : 0}:${this.dimmed ? 1 : 0}:${sc}:${langCode}`;
      if (this._wallCacheKey !== modeKey) {
        this._wallTileCache.clear();
        this._wallCacheKey = modeKey;
      }

      const lineCol = dark
        ? `rgba(148, 163, 184, ${(0.055 * dimScale).toFixed(3)})`
        : `rgba(15, 23, 42, ${(0.05 * dimScale).toFixed(3)})`;

      c.save();

      c.strokeStyle = lineCol;
      c.lineWidth = 0.75;
      c.beginPath();
      for (let ty = startTY; ty <= endTY; ty++) {
        const sy = ty * tileH + parY;
        c.moveTo(0, sy);
        c.lineTo(this.w, sy);
        const rowShift = (ty & 1) ? (tileW * 0.5) : 0;
        for (let tx = startTX; tx <= endTX; tx++) {
          const sx = tx * tileW + parX + rowShift;
          c.moveTo(sx, sy);
          c.lineTo(sx, sy + tileH);
        }
      }
      c.stroke();

      const drawW = tileW + pad * 2;
      const drawH = tileH + pad * 2;
      for (let ty = startTY; ty <= endTY; ty++) {
        const dy = ty * tileH + parY - pad;
        for (let tx = startTX; tx <= endTX; tx++) {
          const tileCv = this._getWallTileCanvas(tx, ty, dark, dimScale, sc);
          if (tileCv) {
            c.drawImage(tileCv, tx * tileW + parX - pad, dy, drawW, drawH);
          }
        }
      }
      c.restore();
    }

    renderFrame(bike, hud) {
      const c = this.ctx;
      const sx = this.backingW / this.w;
      const sy = this.backingH / this.h;
      c.setTransform(sx, 0, 0, sy, 0, 0);

      c.imageSmoothingEnabled = false;
      if (this.renderScale > 1.05) {
        c.lineCap = 'round';
        c.lineJoin = 'round';
      } else {
        c.lineCap = 'butt';
        c.lineJoin = 'miter';
      }

      this.dimmed = !!hud.dimmed;
      this.animSec = performance.now() * 0.001;
      this._hudStartX = (hud && typeof hud.startX === 'number') ? hud.startX : null;
      this._hudFinishX = (hud && typeof hud.finishX === 'number') ? hud.finishX : null;

      if (this.darkTheme) {
        c.fillStyle = this.dimmed ? '#101622' : '#0b0f17';
      } else {
        c.fillStyle = this.dimmed ? '#f0f0f0' : '#ffffff';
      }
      c.fillRect(0, 0, this.w, this.h);

      bike.copySnapshot();
      if (hud.fixedCam) {
        this.camX = (-(hud.fixedCam.x | 0) + (this.w >> 1)) | 0;
        this.camY = ((hud.fixedCam.y | 0) + (this.h >> 1)) | 0;
        this._smoothCamInit = false;
      } else {
        const targetCamX = -bike.getCamX() + (this.w >> 1);
        const targetCamY = bike.getCamY() + (this.h >> 1);
        if (this.smoothCam) {
          const nowSec = this.animSec;
          const dtCam = this._smoothCamLastTs > 0 ? Math.min(0.05, Math.max(0.001, nowSec - this._smoothCamLastTs)) : 0.016;
          this._smoothCamLastTs = nowSec;
          if (!this._smoothCamInit || Math.hypot(targetCamX - this._smoothCamX, targetCamY - this._smoothCamY) > 140) {
            this._smoothCamX = targetCamX;
            this._smoothCamY = targetCamY;
            this._smoothCamInit = true;
          } else {
            const k = 1 - Math.exp(-10.5 * dtCam);
            this._smoothCamX += (targetCamX - this._smoothCamX) * k;
            this._smoothCamY += (targetCamY - this._smoothCamY) * k;
          }
          this.camX = this._smoothCamX;
          this.camY = this._smoothCamY;
        } else {
          this.camX = targetCamX | 0;
          this.camY = targetCamY | 0;
        }
      }
      bike.world.setViewBounds(-this.camX - 64, -this.camX + this.w + 64);

      const spray = hud.spray || null;
      let sprayGeom = null;
      const sceneAlpha = spray && typeof spray.sceneAlpha === 'number' ? spray.sceneAlpha : 1;

      if (spray && spray.phase === 'drawing') {
        sprayGeom = this.computeSprayGeometry(bike.world, spray.progress);
        this.sprayCutX = sprayGeom ? sprayGeom.cutX : null;
      } else if (spray && (spray.phase === 'pullaway' || spray.phase === 'riding' || spray.phase === 'fadeout')) {
        sprayGeom = this.computeSprayGeometry(bike.world, 1);
        this.sprayCutX = null;
      } else {
        this.sprayCutX = null;
        if (this.graffitiFx) {
          sprayGeom = this.computeSprayGeometry(bike.world, 1);
        }
      }

      if (this.graffitiFx) {
        this.drawGraffitiWallBackdrop();
      }

      const hideBike = !!(spray && spray.hideBike);

      c.save();
      if (sceneAlpha < 0.999) c.globalAlpha = Math.max(0, sceneAlpha);

      if (sprayGeom) {
        const oversprayAlpha = (!spray && this.graffitiFx)
          ? (this.dimmed ? 0.85 : 1.35) * sceneAlpha
          : sceneAlpha;
        this.drawGraffitiOverspray(sprayGeom, oversprayAlpha);
      }

      c.lineWidth = 1;
      this.drawBikeAndRider(bike, hideBike, hud.ghosts || null);

      if (spray && sprayGeom && (spray.phase === 'drawing' || spray.phase === 'pullaway')) {
        const isPull = spray.phase === 'pullaway';
        const pullFrac = isPull ? Math.max(0, Math.min(1, spray.pullFrac || 0)) : 0;
        const canAlpha = isPull ? Math.max(0, 1 - pullFrac) : Math.min(1, spray.progress * 10 + 0.25);
        this.drawSprayCan(
          sprayGeom.tipX,
          sprayGeom.tipY,
          sprayGeom.slopeAng,
          spray.timeSec || 0,
          !isPull,
          canAlpha * sceneAlpha,
          pullFrac
        );
      }
      c.restore();
      this.sprayCutX = null;

      if (!hud.dimmed) {
        const fs = this.fontScale || 1;

        if (hud.showTimer) {
          const cs = Math.floor(hud.timeMs / 10);
          const sec = Math.floor(cs / 100);
          const min = Math.floor(sec / 60);
          const s = sec % 60;
          const rem = cs % 100;
          const str = `${min}:${s < 10 ? '0' : ''}${s}.${rem < 10 ? '0' : ''}${rem}`;
          const tSize = Math.round(12 * fs * 10) / 10;
          c.font = `bold ${tSize}px Consolas, monospace`;
          c.textAlign = 'right';
          c.textBaseline = 'bottom';
          c.fillStyle = this.darkTheme ? '#f1f5f9' : '#0f172a';
          c.fillText(str, this.w - 6, this.h - 7);
        }

        if (hud.label) {
          const lSize = Math.round(10 * fs * 10) / 10;
          c.font = `bold ${lSize}px Consolas, monospace`;
          c.textAlign = 'left';
          c.textBaseline = 'top';
          if (hud.botMode) {
            c.fillStyle = hud.botMode.color || (this.darkTheme ? '#60a5fa' : '#2563eb');
          } else {
            c.fillStyle = this.darkTheme ? 'rgba(226, 232, 240, 0.78)' : 'rgba(15, 23, 42, 0.72)';
          }
          c.fillText(hud.label, 6, 5);
        }

        if (hud.botMode && hud.botMode.keys) {
          const bk = hud.botMode.keys;
          const blueOn = hud.botMode.color || (this.darkTheme ? '#60a5fa' : '#2563eb');
          const bgOff = this.darkTheme ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.72)';
          const brdOff = this.darkTheme ? 'rgba(148, 163, 184, 0.4)' : 'rgba(15, 23, 42, 0.28)';
          const bx = this.w - 42;
          const by = 5;
          const drawKey = (x, y, ch, active) => {
            c.fillStyle = active ? blueOn : bgOff;
            c.strokeStyle = active ? blueOn : brdOff;
            c.lineWidth = 0.8;
            c.fillRect(x, y, 11, 10);
            c.strokeRect(x, y, 11, 10);
            c.font = 'bold 7.5px Consolas, monospace';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = active ? '#ffffff' : (this.darkTheme ? '#94a3b8' : '#334155');
            c.fillText(ch, x + 5.5, y + 5.2);
          };
          drawKey(bx + 12, by,      '▲', !!bk.gas);
          drawKey(bx,      by + 11, '◄', !!bk.back);
          drawKey(bx + 12, by + 11, '▼', !!bk.brake);
          drawKey(bx + 24, by + 11, '►', !!bk.fwd);
          c.lineWidth = 1;
        }

        if (hud.notice) {
          const nSize = Math.round(16 * fs * 10) / 10;
          c.font = `bold ${nSize}px "Segoe UI", sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          const ny = Math.floor(this.h * 0.24);
          const padX = Math.round(18 * fs);
          const boxH = Math.round(26 * fs);
          const tw = c.measureText(hud.notice).width + padX;
          c.fillStyle = this.darkTheme ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.84)';
          c.fillRect((this.w - tw) / 2, ny - boxH / 2, tw, boxH);
          if (this.darkTheme) {
            c.strokeStyle = 'rgba(74, 222, 128, 0.5)';
            c.lineWidth = 0.75;
            c.strokeRect((this.w - tw) / 2, ny - boxH / 2, tw, boxH);
            c.lineWidth = 1;
          }
          c.fillStyle = this.darkTheme ? '#f8fafc' : '#0f172a';
          c.fillText(hud.notice, this.w / 2, ny);
        }

        const prog = Math.max(0, Math.min(65536, bike.getProgress()));
        c.fillStyle = this.darkTheme ? '#1e293b' : '#000000';
        c.fillRect(1, this.h - 4, this.w - 2, 3);
        c.fillStyle = hud.botMode
          ? (hud.botMode.color || (this.darkTheme ? '#60a5fa' : '#3b82f6'))
          : (this.darkTheme ? '#4ade80' : '#ffffff');
        const barW = M.mul((this.w - 4) << 16, prog) >> 16;
        c.fillRect(2, this.h - 3, Math.max(0, barW), 1);
      }
    }

    renderModDraftPreview(previewCv, draftItem, colorIdx, timeSec, closeUp) {
      if (!previewCv || !draftItem) return;
      const tmpMod = normalizeCustomMod({
        ...draftItem,
        id: 'mod___editor_draft__',
        enabled: true
      });
      if (!tmpMod) {
        if (draftItem.category === 'flag') this.renderCustomizePreviewSpray(previewCv, timeSec);
        else this.renderCustomizePreviewBike(previewCv, timeSec);
        return;
      }

      const prevCustom = Object.assign({}, this.custom);
      const list = TARGET_LISTS[tmpMod.category];
      const tempEntry = { id: tmpMod.id, name: tmpMod.name, isMod: true, modData: tmpMod };
      customModsById.set(tmpMod.id, tmpMod);
      list.push(tempEntry);
      try {
      const tempIdx = list.length - 1;
      const cIdx = Math.max(0, Math.min(PALETTE_COLORS.length - 1, colorIdx | 0));

      if (tmpMod.category === 'frame') {
        this.custom.riderFrameIdx = tempIdx; this.custom.riderFrameColorIdx = cIdx;
      } else if (tmpMod.category === 'mod') {
        this.custom.riderModIdx = tempIdx; this.custom.riderModColorIdx = cIdx;
      } else if (tmpMod.category === 'wheel') {
        this.custom.riderWheelIdx = tempIdx; this.custom.riderWheelColorIdx = cIdx;
      } else if (tmpMod.category === 'body') {
        this.custom.riderBodyIdx = tempIdx; this.custom.riderSuitIdx = cIdx;
      } else if (tmpMod.category === 'headgear') {
        this.custom.riderHeadgearIdx = tempIdx; this.custom.riderHeadgearColorIdx = cIdx;
      } else if (tmpMod.category === 'accessory') {
        this.custom.riderAccessoryIdx = tempIdx; this.custom.riderAccessoryColorIdx = cIdx;
      } else if (tmpMod.category === 'flag') {
        this.custom.riderFlagIdx = tempIdx; this.custom.riderFlagColorIdx = cIdx;
      }

      if (closeUp && (tmpMod.category === 'headgear' || tmpMod.category === 'accessory' || tmpMod.category === 'wheel')) {

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = Math.max(160, previewCv.clientWidth || 260);
        const cssH = Math.max(90, previewCv.clientHeight || 148);
        const bw = Math.round(cssW * dpr), bh = Math.round(cssH * dpr);
        if (previewCv.width !== bw || previewCv.height !== bh) {
          previewCv.width = bw; previewCv.height = bh;
        }

        const prevCtx = this.ctx, prevCamX = this.camX, prevCamY = this.camY;
        const prevDimmed = this.dimmed, prevScale = this.renderScale, prevAnim = this.animSec;

        const pc = previewCv.getContext('2d');
        pc.setTransform(1, 0, 0, 1, 0, 0);
        pc.clearRect(0, 0, bw, bh);
        pc.fillStyle = this.darkTheme ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.92)';
        pc.fillRect(0, 0, bw, bh);

        const logW = 54, logH = 30;
        const scale = Math.min(bw / logW, bh / logH);
        pc.setTransform(scale, 0, 0, scale, (bw - logW * scale) * 0.5, (bh - logH * scale) * 0.5);
        pc.lineCap = 'round'; pc.lineJoin = 'round';

        this.ctx = pc;
        this.camX = 0; this.camY = 0;
        this.dimmed = false;
        this.renderScale = scale;
        this.animSec = timeSec || 0;
        this.inPreview = true;

        try {
        const cols = this.getRiderColors();
        if (tmpMod.category === 'wheel') {
          this.drawCustomWheel(logW * 0.5, logH * 0.5, 11.2, (timeSec || 0) * 3.0, tmpMod.id, cols);
        } else {

          const sway = Math.sin((timeSec || 0) * 2.0) * 0.06;
          const cx = logW * 0.5, cy = logH * 0.62;
          const bodyTuple = this.darkTheme ? [96, 165, 250] : [25, 65, 195];
          this.setRawRgb(bodyTuple);
          pc.lineWidth = 1.6;
          pc.beginPath();
          pc.moveTo(cx - 5.5, cy + 12);
          pc.lineTo(cx - 2.4, cy + 5.2);
          pc.lineTo(cx + 4.5, cy + 9.2);
          pc.stroke();
          const gearId = tmpMod.category === 'headgear' ? tmpMod.id : 'none';
          const accId = tmpMod.category === 'accessory' ? tmpMod.id : 'none';
          this.drawRiderHeadAndGear(cx, cy, sway, gearId, accId, cols, false);
        }
        } finally {
        this.ctx = prevCtx; this.camX = prevCamX; this.camY = prevCamY;
        this.dimmed = prevDimmed; this.renderScale = prevScale;
        this.animSec = prevAnim; this.inPreview = false;
        }
      } else if (tmpMod.category === 'flag') {
        this.renderCustomizePreviewSpray(previewCv, timeSec);
      } else {
        this.renderCustomizePreviewBike(previewCv, timeSec);
      }
      } finally {
      list.pop();
      customModsById.delete(tmpMod.id);
      this.custom = prevCustom;
      }
    }

  }

  return { Renderer, CUSTOM_PRESETS, MOD_CATEGORIES, normalizeCustomMod, setCustomMods, applyLanguage };
})();
