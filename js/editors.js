window.GDEditors = (function () {
  'use strict';

  function createEditors(api) {
    const _t = (s) => (typeof window !== 'undefined' && window.GDI18n) ? window.GDI18n.tr(s) : s;
    let activeEditor = null;

    const lvlOverlay = document.getElementById('gd-level-editor');
    const lvlCanvas = document.getElementById('gd-le-canvas');
    const lvlCtx = lvlCanvas ? lvlCanvas.getContext('2d') : null;
    const lvlNameInput = document.getElementById('gd-le-name');
    const lvlDiffSel = document.getElementById('gd-le-diff');
    const lvlPresetSel = document.getElementById('gd-le-preset');
    const lvlSnapBtn = document.getElementById('gd-le-snap');
    const lvlStatusEl = document.getElementById('gd-le-status');
    const lvlToolBtns = lvlOverlay ? Array.from(lvlOverlay.querySelectorAll('[data-le-tool]')) : [];

    const le = {
      points: [
        [-40, 0], [0, 0], [60, 0], [115, 16], [175, 16],
        [235, -10], [300, 12], [365, 28], [430, 4], [520, 4], [580, 42]
      ],
      startX: 20,
      finishX: 470,
      tool: 'edit',
      snapStep: 10,
      camX: 240,
      camY: 15,
      zoom: 1.85,
      dragIdx: -1,
      dragFlag: null,
      dragUndoPending: false,
      hoverFlag: null,
      panning: false,
      panMoved: false,
      panRightHitIdx: -1,
      panStartMx: 0,
      panStartMy: 0,
      panStartCamX: 0,
      panStartCamY: 0,
      hoverIdx: -1,
      mouseWorldX: 0,
      mouseWorldY: 0,
      mouseInside: false,
      undoStack: [],
      redoStack: []
    };

    function cloneLeState() {
      return {
        points: le.points.map((p) => [p[0], p[1]]),
        startX: le.startX,
        finishX: le.finishX
      };
    }

    function pushLeUndo() {
      le.undoStack.push(cloneLeState());
      if (le.undoStack.length > 60) le.undoStack.shift();
      le.redoStack.length = 0;
    }

    function leUndo() {
      if (le.undoStack.length === 0) return;
      le.redoStack.push(cloneLeState());
      const prev = le.undoStack.pop();
      le.points = prev.points;
      le.startX = prev.startX;
      le.finishX = prev.finishX;
      renderLevelEditor();
    }

    function leRedo() {
      if (le.redoStack.length === 0) return;
      le.undoStack.push(cloneLeState());
      const next = le.redoStack.pop();
      le.points = next.points;
      le.startX = next.startX;
      le.finishX = next.finishX;
      renderLevelEditor();
    }

    function leSnap(v) {
      if (!le.snapStep) return Math.round(v);
      return Math.round(v / le.snapStep) * le.snapStep;
    }

    function leSurfaceYAt(wx) {
      const pts = le.points;
      if (pts.length === 0) return 0;
      if (wx <= pts[0][0]) return pts[0][1];
      if (wx >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
      for (let i = 0; i < pts.length - 1; i++) {
        const x0 = pts[i][0], y0 = pts[i][1];
        const x1 = pts[i + 1][0], y1 = pts[i + 1][1];
        if (wx >= x0 && wx <= x1) {
          const dx = x1 - x0;
          if (dx === 0) return y0;
          return y0 + (y1 - y0) * ((wx - x0) / dx);
        }
      }
      return pts[pts.length - 1][1];
    }

    function leWorldToScreen(wx, wy, cw, ch) {
      return [
        cw * 0.5 + (wx - le.camX) * le.zoom,
        ch * 0.5 - (wy - le.camY) * le.zoom
      ];
    }

    function leScreenToWorld(sx, sy, cw, ch) {
      return [
        le.camX + (sx - cw * 0.5) / le.zoom,
        le.camY - (sy - ch * 0.5) / le.zoom
      ];
    }

    function leFitView() {
      if (!lvlCanvas || le.points.length === 0) return;
      const cw = lvlCanvas.clientWidth || 800;
      const ch = lvlCanvas.clientHeight || 480;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < le.points.length; i++) {
        const [x, y] = le.points[i];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      const spanX = Math.max(160, maxX - minX + 100);
      const spanY = Math.max(120, maxY - minY + 110);
      le.camX = (minX + maxX) * 0.5;
      le.camY = (minY + maxY) * 0.5 + 12;
      le.zoom = Math.max(0.25, Math.min(4.5, Math.min(cw / spanX, ch / spanY)));
      renderLevelEditor();
    }

    function leLoadPreset(presetId) {
      pushLeUndo();
      if (presetId === 'flat') {
        le.points = [[-40, 0], [0, 0], [80, 0], [200, 0], [340, 0], [480, 0], [560, 0], [600, 35]];
        le.startX = 20; le.finishX = 500;
      } else if (presetId === 'jumps') {
        le.points = [
          [-40, 0], [0, 0], [70, 0], [120, 24], [150, 38], [162, -18],
          [220, -18], [275, 16], [310, 34], [326, -10], [390, 0], [490, 0], [540, 36]
        ];
        le.startX = 20; le.finishX = 440;
      } else if (presetId === 'hills') {
        le.points = [
          [-40, 0], [0, 0], [60, 0], [110, 18], [160, 34], [210, 16],
          [260, -8], [320, 10], [380, 42], [440, 22], [500, 8], [580, 8], [630, 44]
        ];
        le.startX = 20; le.finishX = 530;
      } else if (presetId === 'downhill') {
        le.points = [
          [-40, 80], [0, 80], [60, 80], [120, 56], [180, 62], [250, 24],
          [310, 30], [380, -12], [450, -34], [520, -24], [600, -24], [650, 16]
        ];
        le.startX = 20; le.finishX = 550;
      } else {
        le.points = [
          [-40, 0], [0, 0], [60, 0], [115, 16], [175, 16],
          [235, -10], [300, 12], [365, 28], [430, 4], [520, 4], [580, 42]
        ];
        le.startX = 20; le.finishX = 470;
      }
      leFitView();
    }

    function leInsertSurfacePoint(clean, targetX) {
      for (let i = 0; i < clean.length; i++) {
        if (Math.abs(clean[i][0] - targetX) <= 1) {
          clean[i][0] = targetX;
          return i;
        }
      }
      let ins = clean.findIndex((p) => p[0] > targetX);
      if (ins < 0) ins = clean.length;
      let y = 0;
      if (ins === 0) y = clean[0][1];
      else if (ins === clean.length) y = clean[clean.length - 1][1];
      else {
        const [x0, y0] = clean[ins - 1];
        const [x1, y1] = clean[ins];
        const dx = x1 - x0;
        y = dx !== 0 ? Math.round(y0 + (y1 - y0) * ((targetX - x0) / dx)) : y0;
      }
      clean.splice(ins, 0, [targetX, y]);
      return ins;
    }

    function leBuildTrackObject() {
      const pts = le.points.slice().sort((a, b) => a[0] - b[0]);
      const clean = [];
      for (let i = 0; i < pts.length; i++) {
        let x = Math.round(pts[i][0]);
        const y = Math.round(pts[i][1]);
        if (clean.length > 0 && x <= clean[clean.length - 1][0]) {
          x = clean[clean.length - 1][0] + 1;
        }
        clean.push([x, y]);
      }
      if (clean.length < 2) {
        clean.push([-40, 0], [0, 0], [260, 0], [340, 32]);
      }

      const minX = clean[0][0];
      const maxX = clean[clean.length - 1][0];
      const sxPx = Math.max(minX + 12, Math.min(maxX - 36, Math.round(le.startX)));
      const fxPx = Math.max(sxPx + 32, Math.min(maxX - 8, Math.round(le.finishX)));

      leInsertSurfacePoint(clean, sxPx);
      const finIdx = leInsertSurfacePoint(clean, fxPx);

      const lastPt = clean[clean.length - 1];
      const finY = clean[finIdx][1];
      if (lastPt[0] < fxPx + 42) {
        if (clean.length - 1 === finIdx) {
          clean.push([fxPx + 55, finY]);
          clean.push([fxPx + 95, finY + 34]);
        } else {
          clean.push([Math.max(lastPt[0] + 35, fxPx + 85), lastPt[1] + 30]);
        }
      } else if (clean.length - 1 === finIdx) {
        clean.push([fxPx + 50, finY]);
      }

      const syPx = Math.round(leSurfaceYAt(sxPx) + 22);
      const fyPx = Math.round(finY);

      const body = {
        startX: (sxPx * 8192) | 0,
        startY: (syPx * 8192) | 0,
        finishX: (fxPx * 8192) | 0,
        finishY: (fyPx * 8192) | 0,
        points: clean
      };
      const name = (lvlNameInput && lvlNameInput.value.trim()) || _t('Мой уровень');
      const diff = lvlDiffSel ? Math.max(0, Math.min(3, parseInt(lvlDiffSel.value, 10) || 0)) : 0;
      const hash = GDLevels.computeTrackHash(body);
      const safeFile = name.replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'level';
      return {
        hash,
        name: name.slice(0, 39),
        difficulty: diff,
        source: `mods/levels/${safeFile}.mrg`,
        pointCount: clean.length,
        startX: body.startX,
        startY: body.startY,
        finishX: body.finishX,
        finishY: body.finishY,
        points: clean,
        body
      };
    }

    function leLoadFromTrack(tr) {
      if (!tr || !Array.isArray(tr.points) || tr.points.length < 2) return;
      pushLeUndo();
      le.points = tr.points.map((p) => [Math.round(p[0]), Math.round(p[1])]);
      le.startX = Math.round((tr.startX || 163840) / 8192);
      le.finishX = Math.round((tr.finishX || 3932160) / 8192);
      if (lvlNameInput) lvlNameInput.value = tr.name || _t('Мой уровень');
      if (lvlDiffSel) lvlDiffSel.value = String(Math.max(0, Math.min(3, tr.difficulty | 0)));
      leFitView();
    }

    function setLeTool(t) {
      le.tool = t;
      lvlToolBtns.forEach((b) => b.classList.toggle('active', b.dataset.leTool === t));
      renderLevelEditor();
    }

    function leHitTestFlag(sx, sy, cw, ch) {
      const stY = leSurfaceYAt(le.startX);
      const [stSx, stSy] = leWorldToScreen(le.startX, stY, cw, ch);
      if (sx >= stSx - 12 && sx <= stSx + Math.max(24, 22 * le.zoom) && sy <= stSy + 8 && sy >= stSy - Math.max(44, 42 * le.zoom)) {
        return 'start';
      }
      const fnY = leSurfaceYAt(le.finishX);
      const [fnSx, fnSy] = leWorldToScreen(le.finishX, fnY, cw, ch);
      if (sx >= fnSx - 12 && sx <= fnSx + Math.max(24, 22 * le.zoom) && sy <= fnSy + 8 && sy >= fnSy - Math.max(44, 42 * le.zoom)) {
        return 'finish';
      }
      return null;
    }

    function leSmoothTrack() {
      if (le.points.length < 4) return;
      pushLeUndo();
      const next = le.points.map((p) => [p[0], p[1]]);
      for (let i = 1; i < le.points.length - 1; i++) {
        const avgY = le.points[i - 1][1] * 0.25 + le.points[i][1] * 0.5 + le.points[i + 1][1] * 0.25;
        next[i][1] = Math.round(avgY);
      }
      le.points = next;
      renderLevelEditor();
      api.onNotify('Рельеф сглажен');
    }

    function leExtendTrack() {
      if (le.points.length < 2) return;
      pushLeUndo();
      const last = le.points[le.points.length - 1];
      const prev = le.points[le.points.length - 2];

      const baseY = (last[1] - prev[1] > 20 && last[0] - prev[0] <= 70) ? prev[1] : last[1];
      le.points.push([last[0] + 60, baseY]);
      le.points.push([last[0] + 130, baseY]);
      le.finishX = last[0] + 85;
      leFitView();
      api.onNotify('Трасса продлена (+130)');
    }

    function leClampFlagsToTrack() {
      if (le.points.length < 2) return;
      const minX = le.points[0][0];
      const maxX = le.points[le.points.length - 1][0];
      le.startX = Math.max(minX + 10, Math.min(maxX - 36, le.startX));
      le.finishX = Math.max(le.startX + 30, Math.min(maxX - 8, le.finishX));
    }

    function leFindNearestPoint(sx, sy, cw, ch) {
      let best = -1, bestD = 15;
      for (let i = 0; i < le.points.length; i++) {
        const [px, py] = leWorldToScreen(le.points[i][0], le.points[i][1], cw, ch);
        const d = Math.hypot(px - sx, py - sy);
        if (d < bestD) { bestD = d; best = i; }
      }
      return best;
    }

    function renderLevelEditor() {
      if (activeEditor !== 'level' || !lvlCanvas || !lvlCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(200, lvlCanvas.clientWidth || 800);
      const ch = Math.max(150, lvlCanvas.clientHeight || 480);
      const bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
      if (lvlCanvas.width !== bw || lvlCanvas.height !== bh) {
        lvlCanvas.width = bw; lvlCanvas.height = bh;
      }

      const dark = api.getDarkTheme();
      const c = lvlCtx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = dark ? '#0b0f17' : '#f8fafc';
      c.fillRect(0, 0, cw, ch);

      const rawStep = le.snapStep || 10;
      let gridStep = rawStep;
      while (gridStep * le.zoom < 14) gridStep *= 2;
      const [wLeft, wTop] = leScreenToWorld(0, 0, cw, ch);
      const [wRight, wBot] = leScreenToWorld(cw, ch, cw, ch);

      c.lineWidth = 1;
      c.strokeStyle = dark ? 'rgba(148,163,184,0.11)' : 'rgba(15,23,42,0.08)';
      const xStart = Math.floor(wLeft / gridStep) * gridStep;
      for (let gx = xStart; gx <= wRight; gx += gridStep) {
        const [sx] = leWorldToScreen(gx, 0, cw, ch);
        c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, ch); c.stroke();
      }
      const yStart = Math.floor(wBot / gridStep) * gridStep;
      for (let gy = yStart; gy <= wTop; gy += gridStep) {
        const [, sy] = leWorldToScreen(0, gy, cw, ch);
        c.beginPath(); c.moveTo(0, sy); c.lineTo(cw, sy); c.stroke();
      }

      const [ox, oy] = leWorldToScreen(0, 0, cw, ch);
      c.strokeStyle = dark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.22)';
      c.beginPath(); c.moveTo(0, oy); c.lineTo(cw, oy); c.moveTo(ox, 0); c.lineTo(ox, ch); c.stroke();

      const pts = le.points;
      const spPal = api.renderer.getSprayPalette();
      if (pts.length >= 2) {
        c.strokeStyle = `rgba(${spPal.bgStr}, 0.55)`;
        c.lineWidth = 1.4;
        c.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const [sx, sy] = leWorldToScreen(pts[i][0] - 4, pts[i][1] + 10, cw, ch);
          if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
        }
        c.stroke();
        for (let i = 0; i < pts.length; i++) {
          const [sx0, sy0] = leWorldToScreen(pts[i][0], pts[i][1], cw, ch);
          const [sx1, sy1] = leWorldToScreen(pts[i][0] - 4, pts[i][1] + 10, cw, ch);
          c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx1, sy1); c.stroke();
        }

        c.strokeStyle = `rgba(${spPal.fgStr}, 0.25)`;
        c.lineWidth = Math.max(4, 3.6 * le.zoom);
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const [sx, sy] = leWorldToScreen(pts[i][0], pts[i][1], cw, ch);
          if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
        }
        c.stroke();

        c.strokeStyle = `rgb(${spPal.fgStr})`;
        c.lineWidth = Math.max(1.8, 1.4 * le.zoom);
        c.stroke();

        for (let i = 0; i < pts.length - 1; i++) {
          const dx = pts[i + 1][0] - pts[i][0];
          const dy = pts[i + 1][1] - pts[i][1];
          if (dx > 0 && dy > 0) {
            const angDeg = Math.atan2(dy, dx) * 180 / Math.PI;
            if (angDeg > 62) {
              const [sx0, sy0] = leWorldToScreen(pts[i][0], pts[i][1], cw, ch);
              const [sx1, sy1] = leWorldToScreen(pts[i + 1][0], pts[i + 1][1], cw, ch);
              c.strokeStyle = '#f59e0b';
              c.lineWidth = Math.max(2.6, 2.0 * le.zoom);
              c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx1, sy1); c.stroke();
            }
          }
        }
      }

      const stY = leSurfaceYAt(le.startX);
      const [stSx, stSy] = leWorldToScreen(le.startX, stY, cw, ch);
      c.strokeStyle = dark ? '#e2e8f0' : '#111827';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(stSx, stSy); c.lineTo(stSx, stSy - 34 * le.zoom); c.stroke();
      c.fillStyle = '#16a34a';
      c.fillRect(stSx, stSy - 34 * le.zoom, 15 * le.zoom, 9 * le.zoom);
      c.font = 'bold 11px Consolas, monospace';
      if (le.hoverFlag === 'start' || le.dragFlag === 'start') {
        c.strokeStyle = '#f59e0b'; c.lineWidth = 2;
        c.strokeRect(stSx - 5, stSy - 36 * le.zoom, 24 * le.zoom, 38 * le.zoom);
      }
      c.fillStyle = (le.hoverFlag === 'start' || le.dragFlag === 'start') ? '#f59e0b' : (dark ? '#4ade80' : '#15803d');
      c.fillText(_t('СТАРТ'), stSx + 4, stSy - 38 * le.zoom);

      const [bkCx, bkCy] = leWorldToScreen(le.startX, stY + 12, cw, ch);
      const rW = 5.6 * le.zoom;
      c.save();
      c.strokeStyle = dark ? 'rgba(96,165,250,0.58)' : 'rgba(37,99,235,0.52)';
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(bkCx - 13 * le.zoom, bkCy + 5 * le.zoom, rW, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(bkCx + 13 * le.zoom, bkCy + 5 * le.zoom, rW, 0, Math.PI * 2); c.stroke();
      c.beginPath();
      c.moveTo(bkCx - 13 * le.zoom, bkCy + 5 * le.zoom);
      c.lineTo(bkCx - 8 * le.zoom, bkCy - 6 * le.zoom);
      c.lineTo(bkCx + 8 * le.zoom, bkCy - 8 * le.zoom);
      c.lineTo(bkCx + 13 * le.zoom, bkCy + 5 * le.zoom);
      c.stroke();
      c.beginPath(); c.arc(bkCx - 1 * le.zoom, bkCy - 21 * le.zoom, 4 * le.zoom, 0, Math.PI * 2); c.stroke();
      c.restore();

      const fnY = leSurfaceYAt(le.finishX);
      const [fnSx, fnSy] = leWorldToScreen(le.finishX, fnY, cw, ch);
      c.strokeStyle = dark ? '#e2e8f0' : '#111827';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(fnSx, fnSy); c.lineTo(fnSx, fnSy - 34 * le.zoom); c.stroke();
      for (let col = 0; col < 3; col++) {
        for (let row = 0; row < 2; row++) {
          c.fillStyle = (col + row) % 2 === 0 ? '#111827' : '#ffffff';
          c.fillRect(fnSx + col * 5 * le.zoom, fnSy - (34 - row * 4.5) * le.zoom, 5 * le.zoom, 4.5 * le.zoom);
        }
      }
      c.font = 'bold 11px Consolas, monospace';
      if (le.hoverFlag === 'finish' || le.dragFlag === 'finish') {
        c.strokeStyle = '#f59e0b'; c.lineWidth = 2;
        c.strokeRect(fnSx - 5, fnSy - 36 * le.zoom, 24 * le.zoom, 38 * le.zoom);
      }
      c.fillStyle = (le.hoverFlag === 'finish' || le.dragFlag === 'finish') ? '#f59e0b' : (dark ? '#f8fafc' : '#0f172a');
      c.fillText(_t('ФИНИШ'), fnSx + 4, fnSy - 38 * le.zoom);

      if (le.mouseInside && le.tool === 'edit' && le.hoverIdx < 0 && le.dragIdx < 0 && !le.hoverFlag && !le.dragFlag && !le.panning) {
        const gx = leSnap(le.mouseWorldX);
        const gy = leSnap(le.mouseWorldY);
        const [psx, psy] = leWorldToScreen(gx, gy, cw, ch);
        c.save();
        c.setLineDash([4, 4]);
        c.strokeStyle = dark ? 'rgba(74,222,128,0.65)' : 'rgba(22,163,74,0.65)';
        c.lineWidth = 1.5;
        let ins = pts.findIndex((p) => p[0] > gx);
        if (ins < 0) ins = pts.length;
        c.beginPath();
        if (ins > 0) {
          const [ax, ay] = leWorldToScreen(pts[ins - 1][0], pts[ins - 1][1], cw, ch);
          c.moveTo(ax, ay); c.lineTo(psx, psy);
        }
        if (ins < pts.length) {
          const [bx, by] = leWorldToScreen(pts[ins][0], pts[ins][1], cw, ch);
          c.moveTo(psx, psy); c.lineTo(bx, by);
        }
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = dark ? '#4ade80' : '#16a34a';
        c.beginPath(); c.arc(psx, psy, 4.5, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      for (let i = 0; i < pts.length; i++) {
        const [sx, sy] = leWorldToScreen(pts[i][0], pts[i][1], cw, ch);
        const isHov = (i === le.hoverIdx || i === le.dragIdx);
        c.fillStyle = isHov
          ? (le.tool === 'delete' ? '#ef4444' : '#f59e0b')
          : (dark ? '#f8fafc' : '#0f172a');
        c.strokeStyle = dark ? '#0f172a' : '#ffffff';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(sx, sy, isHov ? 6 : 4, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }

      if (lvlStatusEl) {
        const lenPx = pts.length >= 2 ? (pts[pts.length - 1][0] - pts[0][0]) : 0;
        let maxUpDeg = 0;
        for (let k = 0; k < pts.length - 1; k++) {
          const dx = pts[k + 1][0] - pts[k][0], dy = pts[k + 1][1] - pts[k][1];
          if (dx > 0 && dy > 0) {
            const ang = Math.atan2(dy, dx) * 180 / Math.PI;
            if (ang > maxUpDeg) maxUpDeg = ang;
          }
        }
        const slopeWarn = maxUpDeg > 62 ? ` · Крутой подъём: ${Math.round(maxUpDeg)}°!` : ` · Макс. подъём: ${Math.round(maxUpDeg)}°`;
        lvlStatusEl.textContent = _t(
          `Точек: ${pts.length} · Длина: ${lenPx}${slopeWarn} · Старт: ${le.startX} · Финиш: ${le.finishX} · ` +
          `(${leSnap(le.mouseWorldX)}, ${leSnap(le.mouseWorldY)}) · ${Math.round(le.zoom * 100)}%`
        );
      }
    }

    if (lvlCanvas) {
      lvlCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
      lvlCanvas.addEventListener('mousedown', (e) => {
        const rect = lvlCanvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const cw = rect.width, ch = rect.height;

        if (e.button === 1 || e.button === 2) {
          le.panning = true;
          le.panMoved = false;
          le.panRightHitIdx = (e.button === 2) ? leFindNearestPoint(sx, sy, cw, ch) : -1;
          le.panStartMx = sx; le.panStartMy = sy;
          le.panStartCamX = le.camX; le.panStartCamY = le.camY;
          return;
        }
        if (e.button !== 0) return;

        const [wx, wy] = leScreenToWorld(sx, sy, cw, ch);
        const hit = leFindNearestPoint(sx, sy, cw, ch);
        const hitFlag = leHitTestFlag(sx, sy, cw, ch);

        if (le.tool === 'delete') {
          if (hit >= 0 && le.points.length > 2) {
            pushLeUndo();
            le.points.splice(hit, 1);
            leClampFlagsToTrack();
            le.hoverIdx = -1;
            renderLevelEditor();
          }
          return;
        }
        if (le.tool === 'start') {
          pushLeUndo();
          le.startX = leSnap(wx);
          leClampFlagsToTrack();
          renderLevelEditor();
          return;
        }
        if (le.tool === 'finish') {
          pushLeUndo();
          le.finishX = leSnap(wx);
          leClampFlagsToTrack();
          renderLevelEditor();
          return;
        }

        if (hit >= 0) {
          le.dragIdx = hit;
          le.dragUndoPending = true;
          renderLevelEditor();
          return;
        }
        if (hitFlag) {
          le.dragFlag = hitFlag;
          le.dragUndoPending = true;
          renderLevelEditor();
          return;
        }

        pushLeUndo();
        let nx = leSnap(wx);
        const ny = leSnap(wy);
        let ins = le.points.findIndex((p) => p[0] > nx);
        if (ins < 0) ins = le.points.length;
        if (ins > 0 && nx <= le.points[ins - 1][0]) nx = le.points[ins - 1][0] + 2;
        if (ins < le.points.length && nx >= le.points[ins][0]) nx = le.points[ins][0] - 2;
        if ((ins === 0 || nx > le.points[ins - 1][0]) && (ins === le.points.length || nx < le.points[ins][0])) {
          le.points.splice(ins, 0, [nx, ny]);
          le.dragIdx = ins;
          leClampFlagsToTrack();
          renderLevelEditor();
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (activeEditor !== 'level') return;
        const rect = lvlCanvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const cw = rect.width, ch = rect.height;
        le.mouseInside = (sx >= 0 && sy >= 0 && sx <= cw && sy <= ch);

        if (le.panning) {
          if (Math.hypot(sx - le.panStartMx, sy - le.panStartMy) > 4) le.panMoved = true;
          le.camX = le.panStartCamX - (sx - le.panStartMx) / le.zoom;
          le.camY = le.panStartCamY + (sy - le.panStartMy) / le.zoom;
          renderLevelEditor();
          return;
        }
        const [wx, wy] = leScreenToWorld(sx, sy, cw, ch);
        le.mouseWorldX = wx;
        le.mouseWorldY = wy;

        if (le.dragFlag) {
          const snappedX = leSnap(wx);
          const prevVal = le.dragFlag === 'start' ? le.startX : le.finishX;
          if (snappedX !== prevVal) {
            if (le.dragUndoPending) { pushLeUndo(); le.dragUndoPending = false; }
            if (le.dragFlag === 'start') le.startX = snappedX;
            else le.finishX = snappedX;
            leClampFlagsToTrack();
            renderLevelEditor();
          }
          return;
        }

        if (le.dragIdx >= 0 && le.dragIdx < le.points.length) {
          let nx = leSnap(wx);
          const ny = leSnap(wy);
          const minX = le.dragIdx > 0 ? le.points[le.dragIdx - 1][0] + 2 : -100000;
          const maxX = le.dragIdx < le.points.length - 1 ? le.points[le.dragIdx + 1][0] - 2 : 100000;
          nx = Math.max(minX, Math.min(maxX, nx));
          const curPt = le.points[le.dragIdx];
          if (nx !== curPt[0] || ny !== curPt[1]) {
            if (le.dragUndoPending) { pushLeUndo(); le.dragUndoPending = false; }
            le.points[le.dragIdx] = [nx, ny];
            leClampFlagsToTrack();
            renderLevelEditor();
          }
          return;
        }

        if (le.mouseInside) {
          le.hoverIdx = leFindNearestPoint(sx, sy, cw, ch);
          le.hoverFlag = (le.hoverIdx < 0 && le.tool === 'edit') ? leHitTestFlag(sx, sy, cw, ch) : null;
          lvlCanvas.style.cursor = (le.hoverIdx >= 0 || le.hoverFlag) ? 'grab' : 'crosshair';
          renderLevelEditor();
        }
      });

      window.addEventListener('mouseup', () => {
        if (activeEditor !== 'level') return;

        if (le.panning && !le.panMoved && le.panRightHitIdx >= 0 && le.points.length > 2) {
          pushLeUndo();
          le.points.splice(le.panRightHitIdx, 1);
          leClampFlagsToTrack();
          le.hoverIdx = -1;
          renderLevelEditor();
        }
        le.dragIdx = -1;
        le.dragFlag = null;
        le.dragUndoPending = false;
        le.panning = false;
        le.panRightHitIdx = -1;
      });

      lvlCanvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const rect = lvlCanvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const cw = rect.width, ch = rect.height;
        const [beforeX, beforeY] = leScreenToWorld(sx, sy, cw, ch);
        const factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
        le.zoom = Math.max(0.2, Math.min(6.0, le.zoom * factor));
        const [afterX, afterY] = leScreenToWorld(sx, sy, cw, ch);
        le.camX += beforeX - afterX;
        le.camY += beforeY - afterY;
        renderLevelEditor();
      }, { passive: false });
    }

    lvlToolBtns.forEach((b) => b.addEventListener('click', () => setLeTool(b.dataset.leTool)));
    const bindClick = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    if (lvlPresetSel) {
      lvlPresetSel.addEventListener('change', () => {
        if (lvlPresetSel.value) { leLoadPreset(lvlPresetSel.value); lvlPresetSel.value = ''; }
      });
    }

    bindClick('gd-le-undo', leUndo);
    bindClick('gd-le-redo', leRedo);
    if (lvlSnapBtn) {
      const steps = [10, 20, 5, 0];
      lvlSnapBtn.addEventListener('click', () => {
        const idx = (steps.indexOf(le.snapStep) + 1) % steps.length;
        le.snapStep = steps[idx];
        lvlSnapBtn.textContent = _t(le.snapStep ? `Сетка: ${le.snapStep}` : 'Сетка: Выкл.');
        renderLevelEditor();
      });
    }
    bindClick('gd-le-zoom-out', () => { le.zoom = Math.max(0.2, le.zoom / 1.25); renderLevelEditor(); });
    bindClick('gd-le-zoom-in', () => { le.zoom = Math.min(6.0, le.zoom * 1.25); renderLevelEditor(); });
    bindClick('gd-le-fit', leFitView);
    bindClick('gd-le-smooth', leSmoothTrack);
    bindClick('gd-le-extend', leExtendTrack);
    bindClick('gd-le-new', () => {
      leLoadPreset('default');
      if (lvlNameInput) lvlNameInput.value = _t('Мой уровень');
      api.onNotify('Создана новая заготовка уровня');
    });
    bindClick('gd-le-test', () => {
      const tr = leBuildTrackObject();
      closeEditors(true);
      if (api.onTestLevel) api.onTestLevel(tr);
    });
    bindClick('gd-le-save-game', async () => {
      const tr = leBuildTrackObject();
      if (api.onSaveLevelToGame) await api.onSaveLevelToGame(tr);
    });
    bindClick('gd-le-export-mrg', () => {
      const tr = leBuildTrackObject();
      const bodyBytes = GDLevels.encodeTrackBody(tr.body);
      const { headerBuf } = GDLevels.buildMrgHeaderFromMeta([{
        name: tr.name, difficulty: tr.difficulty, byteLen: bodyBytes.length
      }]);
      const mrgParts = [headerBuf, bodyBytes];
      if (tr.difficulty === 3 && GDLevels.encodeMrgAiTrailer) {
        mrgParts.push(GDLevels.encodeMrgAiTrailer({ format: 'graffiti-defied-ai-runs', version: 1, forceDifficulty: 3, entries: {} }));
      }
      const blob = new Blob(mrgParts, { type: 'application/octet-stream' });
      const safeName = tr.name.replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'level';
      if (api.onDownloadBlob) api.onDownloadBlob(blob, `${safeName}.mrg`);
      api.onNotify(`Скачан ${safeName}.mrg`);
    });
    bindClick('gd-le-export-json', () => {
      const tr = leBuildTrackObject();
      const payload = {
        format: 'graffiti-defied-tracks',
        version: 1,
        tracks: [{
          name: tr.name, difficulty: tr.difficulty,
          startX: tr.startX, startY: tr.startY,
          finishX: tr.finishX, finishY: tr.finishY,
          points: tr.points
        }]
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const safeName = tr.name.replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'level';
      if (api.onDownloadBlob) api.onDownloadBlob(blob, `${safeName}.json`);
      api.onNotify(`Скачан ${safeName}.json`);
    });
    bindClick('gd-le-close', () => closeEditors(false));

    const ceOverlay = document.getElementById('gd-custom-editor');
    const ceCanvas = document.getElementById('gd-ce-canvas');
    const ceCtx = ceCanvas ? ceCanvas.getContext('2d') : null;
    const cePreviewCv = document.getElementById('gd-ce-preview');
    const cePrevZoomBtn = document.getElementById('gd-ce-prev-zoom');
    const ceNameInput = document.getElementById('gd-ce-name');
    const ceCatSel = document.getElementById('gd-ce-cat');
    const ceAuthorInput = document.getElementById('gd-ce-author');
    const ceLayersEl = document.getElementById('gd-ce-layers');
    const ceCatOptsEl = document.getElementById('gd-ce-cat-opts');
    const cePalBar = document.getElementById('gd-ce-preview-pal');
    const ceStatusEl = document.getElementById('gd-ce-status');
    const ceColorSel = document.getElementById('gd-ce-color');
    const ceHexInput = document.getElementById('gd-ce-hex');
    const ceStrokeColorSel = document.getElementById('gd-ce-stroke-color');
    const ceFillChk = document.getElementById('gd-ce-fill');
    const ceStrokeChk = document.getElementById('gd-ce-stroke');
    const ceLwInput = document.getElementById('gd-ce-lw');
    const ceLwValEl = document.getElementById('gd-ce-lw-val');
    const ceAlphaInput = document.getElementById('gd-ce-alpha');
    const ceAlphaValEl = document.getElementById('gd-ce-alpha-val');
    const ceSnapBtn = document.getElementById('gd-ce-snap');
    const ceImportInput = document.getElementById('gd-ce-import-input');
    const ceToolBtns = ceOverlay ? Array.from(ceOverlay.querySelectorAll('[data-ce-tool]')) : [];

    const CAT_VIEWS = {
      headgear:  { cx: 0, cy: -2.0, span: 24, grid: 1.0 },
      accessory: { cx: -1, cy: -1.5, span: 26, grid: 1.0 },
      frame:     { cx: 0, cy: -4.5, span: 52, grid: 2.0 },
      mod:       { cx: -4, cy: -6.0, span: 52, grid: 2.0 },
      wheel:     { cx: 0, cy: 0, span: 24, grid: 1.0 },
      body:      { cx: 0, cy: 0, span: 22, grid: 1.0 },
      flag:      { cx: 8, cy: 6, span: 28, grid: 1.0 }
    };

    const CAT_TEMPLATES = {
      headgear: () => [
        { type: 'poly', points: [[-3.5, -2.5], [-4.5, -7.0], [0, -5.5], [4.5, -7.0], [3.5, -2.5]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.7, alpha: 1 }
      ],
      accessory: () => [
        { type: 'poly', points: [[0.8, -2.0], [5.0, -1.8], [4.2, 0.3], [0.9, 0.0]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.65, alpha: 1 },
        { type: 'line', points: [[-3.5, -1.1], [1.0, -1.1]], color: 'outline', strokeColor: 'outline', fill: false, stroke: true, lw: 0.65, alpha: 1 }
      ],
      frame: () => [
        { type: 'poly', points: [[-15, -9], [-4, -8], [7, -12], [11, -9], [2, -2], [-6, -2]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.85, alpha: 1 },
        { type: 'line', points: [[-14.2, 0.8], [-5, -2]], color: 'outline', strokeColor: 'outline', fill: false, stroke: true, lw: 1.3, alpha: 1 }
      ],
      mod: () => [
        { type: 'line', points: [[-15.5, -8.5], [-18.5, -19.5]], color: 'outline', strokeColor: 'outline', fill: false, stroke: true, lw: 1.0, alpha: 1 },
        { type: 'poly', points: [[-18.5, -19.5], [-26.5, -17.5], [-18.0, -15.5]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.7, alpha: 1 }
      ],
      wheel: () => [
        { type: 'poly', points: [[0, -1.1], [7.6, -0.4], [5.6, 1.4], [0, 0.8]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.55, alpha: 1 }
      ],
      body: () => [
        { type: 'rect', x: -5.5, y: -3.0, w: 11.0, h: 6.0, r: 1.8, color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.8, alpha: 1 }
      ],
      flag: () => [
        { type: 'poly', points: [[1, 0], [15, 3], [11, 5], [15, 8], [1, 9]], color: 'primary', strokeColor: 'outline', fill: true, stroke: true, lw: 0.7, alpha: 1 }
      ]
    };

    const ce = {
      editingId: '',
      category: 'headgear',
      shapes: [],
      selectedIdx: -1,
      tool: 'poly',
      snap: 0.5,
      previewColorIdx: 0,
      previewCloseUp: true,
      zoomMul: 1.0,
      panOffX: 0,
      panOffY: 0,
      panning: false,
      panStartMx: 0,
      panStartMy: 0,
      panStartOffX: 0,
      panStartOffY: 0,
      hideBaseHead: false,
      topLift: 0,
      layer: 'front',
      symmetry: 5,
      hideTire: false,
      showFork: true,
      hideDefaultLimbs: false,
      hidePole: false,
      drawing: false,
      startPt: null,
      curPt: null,
      polyPts: [],
      dragMoveIdx: -1,
      dragVertexIdx: -1,
      dragPrevPt: null,
      dragUndoPending: false,
      sliderUndoArmed: true,
      cachedDraft: null,
      undoStack: [],
      redoStack: []
    };

    function ceCloneShapes() { return JSON.parse(JSON.stringify(ce.shapes)); }
    function ceInvalidateDraft() { ce.cachedDraft = null; }

    function pushCeUndo() {
      ce.undoStack.push(ceCloneShapes());
      if (ce.undoStack.length > 60) ce.undoStack.shift();
      ce.redoStack.length = 0;
      ceInvalidateDraft();
    }
    function ceUndo() {
      if (ce.undoStack.length === 0) return;
      ce.redoStack.push(ceCloneShapes());
      ce.shapes = ce.undoStack.pop();
      ce.selectedIdx = Math.min(ce.selectedIdx, ce.shapes.length - 1);
      ceInvalidateDraft();
      rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
    }
    function ceRedo() {
      if (ce.redoStack.length === 0) return;
      ce.undoStack.push(ceCloneShapes());
      ce.shapes = ce.redoStack.pop();
      ce.selectedIdx = Math.min(ce.selectedIdx, ce.shapes.length - 1);
      ceInvalidateDraft();
      rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
    }

    function ceResetView() {
      ce.zoomMul = 1.0;
      ce.panOffX = 0;
      ce.panOffY = 0;
      renderCustomEditor();
    }

    function ceGetView(cw, ch) {
      const cfg = CAT_VIEWS[ce.category] || CAT_VIEWS.headgear;
      const scale = (Math.min(cw, ch) / cfg.span) * ce.zoomMul;
      return { cx: cfg.cx + ce.panOffX, cy: cfg.cy + ce.panOffY, scale, grid: cfg.grid };
    }

    function ceScreenToLocal(sx, sy, cw, ch) {
      const v = ceGetView(cw, ch);
      let lx = v.cx + (sx - cw * 0.5) / v.scale;
      let ly = v.cy + (sy - ch * 0.5) / v.scale;
      if (ce.snap > 0) {
        lx = Math.round(lx / ce.snap) * ce.snap;
        ly = Math.round(ly / ce.snap) * ce.snap;
      } else {
        lx = Math.round(lx * 100) / 100;
        ly = Math.round(ly * 100) / 100;
      }
      return [lx, ly];
    }

    function ceUpdateSliderLabels() {
      if (ceLwValEl && ceLwInput) ceLwValEl.textContent = Number(ceLwInput.value).toFixed(1);
      if (ceAlphaValEl && ceAlphaInput) ceAlphaValEl.textContent = `${Math.round(Number(ceAlphaInput.value) * 100)}%`;
    }

    function ceCurrentStyle() {
      const colVal = ceColorSel ? ceColorSel.value : 'primary';
      const color = colVal === 'custom' ? (ceHexInput ? ceHexInput.value : '#ff0000') : colVal;
      const scVal = ceStrokeColorSel ? ceStrokeColorSel.value : 'outline';
      return {
        color, strokeColor: scVal,
        fill: ceFillChk ? ceFillChk.checked : true,
        stroke: ceStrokeChk ? ceStrokeChk.checked : true,
        lw: ceLwInput ? parseFloat(ceLwInput.value) || 0.8 : 0.8,
        alpha: ceAlphaInput ? parseFloat(ceAlphaInput.value) || 1.0 : 1.0
      };
    }

    function ceApplyStyleToSelected(skipUndo) {
      ceUpdateSliderLabels();
      if (ce.selectedIdx < 0 || ce.selectedIdx >= ce.shapes.length) return;
      if (!skipUndo) pushCeUndo();
      else ceInvalidateDraft();
      const st = ceCurrentStyle();
      const sh = ce.shapes[ce.selectedIdx];
      sh.color = st.color; sh.strokeColor = st.strokeColor;
      sh.fill = st.fill; sh.stroke = st.stroke;
      sh.lw = st.lw; sh.alpha = st.alpha;
      renderCustomEditor();
    }

    function ceSyncControlsFromSelected() {
      if (ce.selectedIdx < 0 || ce.selectedIdx >= ce.shapes.length) {
        ceUpdateSliderLabels();
        return;
      }
      const sh = ce.shapes[ce.selectedIdx];
      if (ceColorSel) {
        if (['primary', 'outline', 'white', 'frame'].includes(sh.color)) {
          ceColorSel.value = sh.color;
          if (ceHexInput) ceHexInput.hidden = true;
        } else {
          ceColorSel.value = 'custom';
          if (ceHexInput) { ceHexInput.value = sh.color || '#ef4444'; ceHexInput.hidden = false; }
        }
      }
      if (ceStrokeColorSel) ceStrokeColorSel.value = sh.strokeColor || 'outline';
      if (ceFillChk) ceFillChk.checked = !!sh.fill;
      if (ceStrokeChk) ceStrokeChk.checked = !!sh.stroke;
      if (ceLwInput) ceLwInput.value = String(sh.lw || 0.8);
      if (ceAlphaInput) ceAlphaInput.value = String(sh.alpha || 1.0);
      ceUpdateSliderLabels();
    }

    function ceBuildDraftItem() {
      if (ce.cachedDraft) return ce.cachedDraft;
      const name = (ceNameInput && ceNameInput.value.trim()) || _t('Мой элемент');
      const author = (ceAuthorInput && ceAuthorInput.value.trim()) || '';
      const id = ce.editingId || ('mod_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999));
      ce.cachedDraft = {
        id, name, author, category: ce.category, enabled: true,
        hideBaseHead: ce.hideBaseHead, topLift: ce.topLift, layer: ce.layer,
        symmetry: ce.category === 'wheel' ? ce.symmetry : 1,
        hideTire: ce.hideTire, showFork: ce.showFork,
        hideDefaultLimbs: ce.hideDefaultLimbs, hidePole: ce.hidePole,
        shapes: ceCloneShapes()
      };
      return ce.cachedDraft;
    }

    function ceLoadDraftItem(item) {
      if (!item) return;
      ce.editingId = item.id || '';
      ce.category = item.category || 'headgear';
      if (ceCatSel) ceCatSel.value = ce.category;
      if (ceNameInput) ceNameInput.value = item.name || _t('Мой элемент');
      if (ceAuthorInput) ceAuthorInput.value = item.author || '';
      ce.hideBaseHead = !!item.hideBaseHead;
      ce.topLift = typeof item.topLift === 'number' ? item.topLift : 0;
      ce.layer = item.layer === 'behind' ? 'behind' : 'front';
      ce.symmetry = [1, 3, 4, 5, 6, 8].includes(item.symmetry | 0) ? (item.symmetry | 0) : (ce.category === 'wheel' ? 5 : 1);
      ce.hideTire = !!item.hideTire;
      ce.showFork = item.showFork !== false;
      ce.hideDefaultLimbs = !!item.hideDefaultLimbs;
      ce.hidePole = !!item.hidePole;
      ce.shapes = Array.isArray(item.shapes) ? JSON.parse(JSON.stringify(item.shapes)) : [];
      ce.selectedIdx = ce.shapes.length > 0 ? 0 : -1;
      ce.polyPts = []; ce.undoStack = []; ce.redoStack = [];
      ce.zoomMul = 1.0; ce.panOffX = 0; ce.panOffY = 0;
      ceInvalidateDraft();
      rebuildCeCatOptions(); rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
    }

    function ceDuplicateSelected() {
      if (ce.selectedIdx < 0 || ce.selectedIdx >= ce.shapes.length) return;
      pushCeUndo();
      const copy = JSON.parse(JSON.stringify(ce.shapes[ce.selectedIdx]));
      ceMoveShape(copy, 1.0, 1.0);
      ce.shapes.push(copy);
      ce.selectedIdx = ce.shapes.length - 1;
      ceInvalidateDraft();
      rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
    }

    function ceMirrorSelectedX() {
      if (ce.selectedIdx < 0 || ce.selectedIdx >= ce.shapes.length) return;
      pushCeUndo();
      const sh = ce.shapes[ce.selectedIdx];
      if (sh.type === 'line' || sh.type === 'poly') {
        for (let k = 0; k < sh.points.length; k++) sh.points[k][0] = Math.round(-sh.points[k][0] * 100) / 100;
      } else if (sh.type === 'rect') {
        sh.x = Math.round(-(sh.x + sh.w) * 100) / 100;
      } else if (sh.type === 'ellipse') {
        sh.x = Math.round(-sh.x * 100) / 100;
        sh.rot = Math.round(-(sh.rot || 0) * 100) / 100;
      } else if (sh.type === 'arc') {
        sh.x = Math.round(-sh.x * 100) / 100;
        const na0 = 180 - (sh.a1 || 180);
        const na1 = 180 - (sh.a0 || 0);
        sh.a0 = na0; sh.a1 = na1;
      } else {
        sh.x = Math.round(-sh.x * 100) / 100;
      }
      ceInvalidateDraft();
      renderCustomEditor();
    }

    function rebuildCeCatOptions() {
      if (!ceCatOptsEl) return;
      ceCatOptsEl.innerHTML = '';
      const addChk = (label, val, onChange) => {
        const lbl = document.createElement('label'); lbl.className = 'gd-ed-chk';
        const inp = document.createElement('input'); inp.type = 'checkbox'; inp.checked = !!val;
        inp.addEventListener('change', () => { onChange(inp.checked); ceInvalidateDraft(); renderCustomEditor(); });
        lbl.appendChild(inp); lbl.appendChild(document.createTextNode(' ' + _t(label)));
        ceCatOptsEl.appendChild(lbl);
      };
      const addSel = (label, optsArr, curVal, onChange) => {
        const wrap = document.createElement('label'); wrap.className = 'gd-ed-field';
        wrap.textContent = _t(label) + ' ';
        const sel = document.createElement('select'); sel.className = 'gd-ed-select';
        optsArr.forEach(([v, txt]) => {
          const o = document.createElement('option'); o.value = String(v); o.textContent = _t(txt);
          if (String(v) === String(curVal)) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener('change', () => { onChange(sel.value); ceInvalidateDraft(); renderCustomEditor(); });
        wrap.appendChild(sel); ceCatOptsEl.appendChild(wrap);
      };

      if (ce.category === 'headgear') {
        addChk('Закрытый шлем (скрыть круг головы)', ce.hideBaseHead, (v) => { ce.hideBaseHead = v; });
        addSel('Подъём аксессуаров:', [[0, '0 (обычный)'], [-2, '-2 (кепка/шапка)'], [-4, '-4 (высокая)'], [-6, '-6 (цилиндр)']], ce.topLift, (v) => { ce.topLift = parseFloat(v) || 0; });
      } else if (ce.category === 'accessory') {
        addSel('Слой:', [['front', 'Поверх головы'], ['behind', 'За головой']], ce.layer, (v) => { ce.layer = v; });
      } else if (ce.category === 'wheel') {
        addSel('Симметрия спиц:', [[1, '1× (без повтора)'], [3, '3× луча'], [4, '4× луча'], [5, '5× спиц'], [6, '6× лопастей'], [8, '8× спиц']], ce.symmetry, (v) => { ce.symmetry = parseInt(v, 10) || 1; });
        addChk('Скрыть стандартную шину', ce.hideTire, (v) => { ce.hideTire = v; });
      } else if (ce.category === 'frame') {
        addChk('Показывать переднюю вилку', ce.showFork, (v) => { ce.showFork = v; });
      } else if (ce.category === 'body') {
        addChk('Скрыть стандартные руки и ноги', ce.hideDefaultLimbs, (v) => { ce.hideDefaultLimbs = v; });
      } else if (ce.category === 'flag') {
        addChk('Скрыть стандартный флагшток', ce.hidePole, (v) => { ce.hidePole = v; });
      }

      if (cePrevZoomBtn) {
        const supportsCloseUp = (ce.category === 'headgear' || ce.category === 'accessory' || ce.category === 'wheel');
        cePrevZoomBtn.hidden = !supportsCloseUp;
        cePrevZoomBtn.textContent = _t(ce.previewCloseUp ? 'Вид: Крупно' : 'Вид: На байке');
      }
    }

    function rebuildCeLayers() {
      if (!ceLayersEl) return;
      ceLayersEl.innerHTML = '';
      const typeNames = { line: 'Линия', poly: 'Полигон', rect: 'Прямоуг.', circle: 'Круг', ellipse: 'Овал', arc: 'Дуга' };
      if (ce.shapes.length === 0) {
        const em = document.createElement('div'); em.className = 'gd-ed-empty';
        em.textContent = _t('Нарисуйте фигуры на холсте слева или нажмите «Шаблон»');
        ceLayersEl.appendChild(em); return;
      }
      for (let i = ce.shapes.length - 1; i >= 0; i--) {
        const sh = ce.shapes[i];
        const row = document.createElement('div');
        row.className = 'gd-ed-layer' + (i === ce.selectedIdx ? ' active' : '');
        const title = document.createElement('span');
        title.className = 'gd-ed-layer-name';
        title.textContent = `#${i + 1} ${_t(typeNames[sh.type] || sh.type)}`;
        row.appendChild(title);

        const btns = document.createElement('div'); btns.className = 'gd-ed-layer-btns';
        const mkBtn = (txt, tip, fn) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'gd-ed-mini'; b.textContent = txt; b.title = _t(tip);
          b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
          return b;
        };
        btns.appendChild(mkBtn('▲', 'Выше', () => {
          if (i >= ce.shapes.length - 1) return;
          pushCeUndo();
          const tmp = ce.shapes[i]; ce.shapes[i] = ce.shapes[i + 1]; ce.shapes[i + 1] = tmp;
          ce.selectedIdx = i + 1; rebuildCeLayers(); renderCustomEditor();
        }));
        btns.appendChild(mkBtn('▼', 'Ниже', () => {
          if (i <= 0) return;
          pushCeUndo();
          const tmp = ce.shapes[i]; ce.shapes[i] = ce.shapes[i - 1]; ce.shapes[i - 1] = tmp;
          ce.selectedIdx = i - 1; rebuildCeLayers(); renderCustomEditor();
        }));
        btns.appendChild(mkBtn('×', 'Удалить', () => {
          pushCeUndo(); ce.shapes.splice(i, 1);
          if (ce.selectedIdx >= ce.shapes.length) ce.selectedIdx = ce.shapes.length - 1;
          rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
        }));
        row.appendChild(btns);
        row.addEventListener('click', () => {
          ce.selectedIdx = i; ceSyncControlsFromSelected(); rebuildCeLayers(); renderCustomEditor();
        });
        ceLayersEl.appendChild(row);
      }
    }

    function ceHitTestSelectedVertex(lx, ly, viewScale) {
      if (ce.selectedIdx < 0 || ce.selectedIdx >= ce.shapes.length) return -1;
      const sh = ce.shapes[ce.selectedIdx];
      if (!sh.points || sh.points.length === 0) return -1;
      const tol = Math.max(0.55, 9 / viewScale);
      let best = -1, bestD = tol;
      for (let k = 0; k < sh.points.length; k++) {
        const d = Math.hypot(lx - sh.points[k][0], ly - sh.points[k][1]);
        if (d < bestD) { bestD = d; best = k; }
      }
      return best;
    }

    function ceHitTestShape(lx, ly) {
      for (let i = ce.shapes.length - 1; i >= 0; i--) {
        const sh = ce.shapes[i];
        if (sh.type === 'circle' || sh.type === 'arc') {
          if (Math.hypot(lx - sh.x, ly - sh.y) <= sh.r + 1.2) return i;
        } else if (sh.type === 'ellipse') {
          const rad = -((sh.rot || 0) * Math.PI) / 180;
          const cosR = Math.cos(rad), sinR = Math.sin(rad);
          const rx0 = lx - sh.x, ry0 = ly - sh.y;
          const tx = rx0 * cosR - ry0 * sinR;
          const ty = rx0 * sinR + ry0 * cosR;
          const dx = tx / (sh.rx + 1.0), dy = ty / (sh.ry + 1.0);
          if (dx * dx + dy * dy <= 1.2) return i;
        } else if (sh.type === 'rect') {
          const x0 = Math.min(sh.x, sh.x + sh.w) - 1, x1 = Math.max(sh.x, sh.x + sh.w) + 1;
          const y0 = Math.min(sh.y, sh.y + sh.h) - 1, y1 = Math.max(sh.y, sh.y + sh.h) + 1;
          if (lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1) return i;
        } else if (sh.type === 'line' || sh.type === 'poly') {
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (let k = 0; k < sh.points.length; k++) {
            const [px, py] = sh.points[k];
            if (px < minX) minX = px; if (px > maxX) maxX = px;
            if (py < minY) minY = py; if (py > maxY) maxY = py;
          }
          if (lx >= minX - 1.2 && lx <= maxX + 1.2 && ly >= minY - 1.2 && ly <= maxY + 1.2) return i;
        }
      }
      return -1;
    }

    function ceMoveShape(sh, dx, dy) {
      if (sh.type === 'line' || sh.type === 'poly') {
        for (let k = 0; k < sh.points.length; k++) {
          sh.points[k][0] = Math.round((sh.points[k][0] + dx) * 100) / 100;
          sh.points[k][1] = Math.round((sh.points[k][1] + dy) * 100) / 100;
        }
      } else {
        sh.x = Math.round((sh.x + dx) * 100) / 100;
        sh.y = Math.round((sh.y + dy) * 100) / 100;
      }
    }

    function drawCeBlueprintGuide(c, dark) {
      c.save();
      c.strokeStyle = dark ? 'rgba(148,163,184,0.34)' : 'rgba(15,23,42,0.26)';
      c.fillStyle = dark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.07)';
      c.lineWidth = 0.45;
      c.setLineDash([0.8, 0.7]);

      if (ce.category === 'headgear' || ce.category === 'accessory') {
        c.beginPath(); c.arc(0, 0, 4.0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.setLineDash([]);
        c.beginPath(); c.moveTo(4.6, 0); c.lineTo(7.4, 0); c.lineTo(6.5, -0.8); c.moveTo(7.4, 0); c.lineTo(6.5, 0.8); c.stroke();
        c.setLineDash([0.6, 0.6]);
        c.beginPath(); c.moveTo(-0.6, 4.0); c.lineTo(-2.5, 8.2); c.stroke();
      } else if (ce.category === 'frame' || ce.category === 'mod') {
        c.beginPath(); c.arc(-14.25, 0.8, 5.8, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(14.25, -0.8, 5.8, 0, Math.PI * 2); c.stroke();
        c.beginPath();
        c.moveTo(-14.25, 0.8); c.lineTo(-4.8, -5.2); c.lineTo(-10.8, -9.2);
        c.lineTo(7.6, -11.4); c.lineTo(14.25, -0.8);
        c.moveTo(-14.25, 0.8); c.lineTo(-4.8, -1.5); c.lineTo(0.5, -1.5); c.lineTo(7.6, -11.4);
        c.stroke();
        c.beginPath(); c.arc(-0.8, -26.0, 4.0, 0, Math.PI * 2); c.stroke();
      } else if (ce.category === 'wheel') {
        c.beginPath(); c.arc(0, 0, 9.4, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, 7.4, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, 2.0, 0, Math.PI * 2); c.fill(); c.stroke();
      } else if (ce.category === 'body') {
        c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.stroke();
        c.beginPath(); c.arc(-6, 0, 1.0, 0, Math.PI * 2); c.arc(6, 0, 1.0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(9.5, -1.0, 3.6, 0, Math.PI * 2); c.stroke();
      } else if (ce.category === 'flag') {
        c.setLineDash([]); c.lineWidth = 0.7;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.stroke();
        c.setLineDash([0.8, 0.7]);
        c.strokeRect(1, 0, 13, 8);
      }
      c.restore();
    }

    function renderCustomEditor() {
      if (activeEditor !== 'custom' || !ceCanvas || !ceCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(200, ceCanvas.clientWidth || 520);
      const ch = Math.max(200, ceCanvas.clientHeight || 460);
      const bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
      if (ceCanvas.width !== bw || ceCanvas.height !== bh) { ceCanvas.width = bw; ceCanvas.height = bh; }

      const dark = api.getDarkTheme();
      const c = ceCtx;
      const v = ceGetView(cw, ch);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = dark ? '#0b0f17' : '#f8fafc';
      c.fillRect(0, 0, cw, ch);

      c.save();
      c.translate(cw * 0.5 - v.cx * v.scale, ch * 0.5 - v.cy * v.scale);
      c.scale(v.scale, v.scale);

      const halfW = (cw * 0.5) / v.scale + 4;
      const halfH = (ch * 0.5) / v.scale + 4;
      const gStep = v.grid;
      c.strokeStyle = dark ? 'rgba(148,163,184,0.11)' : 'rgba(15,23,42,0.08)';
      c.lineWidth = 1 / v.scale;
      for (let gx = Math.floor((v.cx - halfW) / gStep) * gStep; gx <= v.cx + halfW; gx += gStep) {
        c.beginPath(); c.moveTo(gx, v.cy - halfH); c.lineTo(gx, v.cy + halfH); c.stroke();
      }
      for (let gy = Math.floor((v.cy - halfH) / gStep) * gStep; gy <= v.cy + halfH; gy += gStep) {
        c.beginPath(); c.moveTo(v.cx - halfW, gy); c.lineTo(v.cx + halfW, gy); c.stroke();
      }
      c.strokeStyle = dark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.22)';
      c.beginPath(); c.moveTo(v.cx - halfW, 0); c.lineTo(v.cx + halfW, 0); c.moveTo(0, v.cy - halfH); c.lineTo(0, v.cy + halfH); c.stroke();

      drawCeBlueprintGuide(c, dark);

      const pal = GDRenderer.CUSTOM_PRESETS.PALETTE_COLORS[ce.previewColorIdx] || GDRenderer.CUSTOM_PRESETS.PALETTE_COLORS[0];
      const primFill = dark ? pal.fillD : pal.fillL;
      const primStroke = dark ? pal.dark : pal.light;

      const prevCtx = api.renderer.ctx;
      const prevDim = api.renderer.dimmed;
      api.renderer.ctx = c;
      api.renderer.dimmed = false;

      try {
      if (ce.category === 'wheel' && ce.symmetry > 1) {
        for (let k = 0; k < ce.symmetry; k++) {
          c.save();
          c.rotate((k * Math.PI * 2) / ce.symmetry);
          if (k > 0) c.globalAlpha = 0.55;
          api.renderer.drawModShapes(ce.shapes, primFill, primStroke);
          c.restore();
        }
      } else {
        api.renderer.drawModShapes(ce.shapes, primFill, primStroke);
      }

      const previewShape = ceBuildInProgressShape();
      if (previewShape) {
        c.save(); c.globalAlpha = 0.78;
        api.renderer.drawModShapes([previewShape], primFill, primStroke);
        c.restore();
      }
      if (ce.tool === 'poly' && ce.polyPts.length > 0) {
        c.save();
        c.strokeStyle = dark ? '#4ade80' : '#16a34a';
        c.lineWidth = 1.6 / v.scale;
        c.beginPath();
        c.moveTo(ce.polyPts[0][0], ce.polyPts[0][1]);
        for (let k = 1; k < ce.polyPts.length; k++) c.lineTo(ce.polyPts[k][0], ce.polyPts[k][1]);
        if (ce.curPt) c.lineTo(ce.curPt[0], ce.curPt[1]);
        c.stroke();
        for (let k = 0; k < ce.polyPts.length; k++) {
          c.fillStyle = k === 0 ? '#f59e0b' : (dark ? '#4ade80' : '#16a34a');
          c.beginPath(); c.arc(ce.polyPts[k][0], ce.polyPts[k][1], 4 / v.scale, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }

      if (ce.selectedIdx >= 0 && ce.selectedIdx < ce.shapes.length) {
        const sh = ce.shapes[ce.selectedIdx];
        c.save();
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 1.6 / v.scale;
        c.setLineDash([4 / v.scale, 3 / v.scale]);
        if (sh.type === 'circle' || sh.type === 'arc') {
          c.beginPath(); c.arc(sh.x, sh.y, sh.r + 0.5, 0, Math.PI * 2); c.stroke();
        } else if (sh.type === 'ellipse') {
          c.beginPath(); c.ellipse(sh.x, sh.y, sh.rx + 0.5, sh.ry + 0.5, ((sh.rot || 0) * Math.PI) / 180, 0, Math.PI * 2); c.stroke();
        } else if (sh.type === 'rect') {
          c.strokeRect(sh.x - 0.4, sh.y - 0.4, sh.w + 0.8, sh.h + 0.8);
        } else if (sh.points && sh.points.length > 0) {
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (const [px, py] of sh.points) {
            if (px < minX) minX = px; if (px > maxX) maxX = px;
            if (py < minY) minY = py; if (py > maxY) maxY = py;
          }
          c.strokeRect(minX - 0.5, minY - 0.5, (maxX - minX) + 1, (maxY - minY) + 1);
          if (ce.tool === 'select') {
            c.setLineDash([]);
            for (let k = 0; k < sh.points.length; k++) {
              const [px, py] = sh.points[k];
              c.fillStyle = (k === ce.dragVertexIdx) ? '#ef4444' : '#f59e0b';
              c.strokeStyle = dark ? '#0f172a' : '#ffffff';
              c.lineWidth = 1.5 / v.scale;
              c.beginPath(); c.arc(px, py, 5 / v.scale, 0, Math.PI * 2); c.fill(); c.stroke();
            }
          }
        }
        c.restore();
      }

      } finally {
      api.renderer.ctx = prevCtx;
      api.renderer.dimmed = prevDim;
      c.restore();
      }

      if (cePreviewCv) {
        api.renderer.renderModDraftPreview(cePreviewCv, ceBuildDraftItem(), ce.previewColorIdx, performance.now() * 0.001, ce.previewCloseUp);
      }

      if (ceStatusEl) {
        const ptStr = ce.curPt ? `(${ce.curPt[0].toFixed(1)}, ${ce.curPt[1].toFixed(1)})` : '—';
        const hint = ce.tool === 'poly'
          ? 'ЛКМ: добавить угол · ПКМ / Enter: замкнуть · Колесо: масштаб'
          : (ce.tool === 'select'
            ? 'ЛКМ: перетащить фигуру или жёлтый угол · Ctrl+D: дубль · Del: удалить'
            : 'Зажмите ЛКМ и потяните · ПКМ+движение: сдвиг · F: сброс вида');
        ceStatusEl.textContent = _t(`Фигур: ${ce.shapes.length} · ${ptStr} · ${Math.round(ce.zoomMul * 100)}% · ${hint}`);
      }
    }

    function ceBuildInProgressShape() {
      if (!ce.drawing || !ce.startPt || !ce.curPt) return null;
      const st = ceCurrentStyle();
      const [x0, y0] = ce.startPt, [x1, y1] = ce.curPt;
      if (ce.tool === 'line') {
        return { type: 'line', points: [[x0, y0], [x1, y1]], color: st.color, strokeColor: st.strokeColor, fill: false, stroke: true, lw: st.lw, alpha: st.alpha };
      }
      if (ce.tool === 'rect') {
        const rx = Math.min(x0, x1), ry = Math.min(y0, y1), rw = Math.abs(x1 - x0), rh = Math.abs(y1 - y0);
        if (rw < 0.2 && rh < 0.2) return null;
        return { type: 'rect', x: rx, y: ry, w: rw, h: rh, r: 0.4, ...st };
      }
      if (ce.tool === 'circle') {
        const rad = Math.hypot(x1 - x0, y1 - y0);
        if (rad < 0.25) return null;
        return { type: 'circle', x: x0, y: y0, r: Math.round(rad * 100) / 100, ...st };
      }
      if (ce.tool === 'ellipse') {
        const rx = Math.abs(x1 - x0) * 0.5, ry = Math.abs(y1 - y0) * 0.5;
        if (rx < 0.2 || ry < 0.2) return null;
        return { type: 'ellipse', x: (x0 + x1) * 0.5, y: (y0 + y1) * 0.5, rx, ry, rot: 0, ...st };
      }
      return null;
    }

    function ceFinishPoly() {
      if (ce.polyPts.length >= 2) {
        pushCeUndo();
        const st = ceCurrentStyle();
        const isPoly = ce.polyPts.length >= 3;
        ce.shapes.push({
          type: isPoly ? 'poly' : 'line',
          points: ce.polyPts.map((p) => [p[0], p[1]]),
          color: st.color, strokeColor: st.strokeColor,
          fill: isPoly ? st.fill : false, stroke: st.stroke,
          lw: st.lw, alpha: st.alpha
        });
        ce.selectedIdx = ce.shapes.length - 1;
        ceInvalidateDraft();
        rebuildCeLayers();
      }
      ce.polyPts = [];
      renderCustomEditor();
    }

    function setCeTool(t) {
      if (ce.tool === 'poly' && ce.polyPts.length >= 2) ceFinishPoly();
      ce.polyPts = []; ce.drawing = false; ce.tool = t;
      ceToolBtns.forEach((b) => b.classList.toggle('active', b.dataset.ceTool === t));
      renderCustomEditor();
    }

    if (ceCanvas) {
      ceCanvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (ce.tool === 'poly' && ce.polyPts.length >= 2) ceFinishPoly();
      });
      ceCanvas.addEventListener('dblclick', () => {
        if (ce.tool === 'poly' && ce.polyPts.length >= 2) {
          if (ce.polyPts.length > 2) ce.polyPts.pop();
          ceFinishPoly();
        }
      });
      ceCanvas.addEventListener('mousedown', (e) => {
        const rect = ceCanvas.getBoundingClientRect();
        const sx = e.clientX - rect.left, sy = e.clientY - rect.top;

        if (e.button === 1 || (e.button === 2 && !(ce.tool === 'poly' && ce.polyPts.length >= 2))) {
          ce.panning = true;
          ce.panStartMx = sx; ce.panStartMy = sy;
          ce.panStartOffX = ce.panOffX; ce.panStartOffY = ce.panOffY;
          return;
        }
        if (e.button !== 0) return;

        const v = ceGetView(rect.width, rect.height);
        const [lx, ly] = ceScreenToLocal(sx, sy, rect.width, rect.height);
        ce.curPt = [lx, ly];

        if (ce.tool === 'select') {

          const vHit = ceHitTestSelectedVertex(lx, ly, v.scale);
          if (vHit >= 0) {
            ce.dragVertexIdx = vHit;
            ce.dragUndoPending = true;
            renderCustomEditor();
            return;
          }
          const hit = ceHitTestShape(lx, ly);
          ce.selectedIdx = hit;
          if (hit >= 0) {
            ce.dragMoveIdx = hit; ce.dragPrevPt = [lx, ly];
            ce.dragUndoPending = true;
            ceSyncControlsFromSelected();
          }
          rebuildCeLayers(); renderCustomEditor();
          return;
        }
        if (ce.tool === 'poly') {
          if (ce.polyPts.length >= 3 && Math.hypot(lx - ce.polyPts[0][0], ly - ce.polyPts[0][1]) <= Math.max(0.75, 10 / v.scale)) {
            ceFinishPoly(); return;
          }
          ce.polyPts.push([lx, ly]); renderCustomEditor();
          return;
        }
        ce.drawing = true; ce.startPt = [lx, ly]; renderCustomEditor();
      });

      window.addEventListener('mousemove', (e) => {
        if (activeEditor !== 'custom') return;
        const rect = ceCanvas.getBoundingClientRect();
        const sx = e.clientX - rect.left, sy = e.clientY - rect.top;

        if (ce.panning) {
          const v = ceGetView(rect.width, rect.height);
          ce.panOffX = ce.panStartOffX - (sx - ce.panStartMx) / v.scale;
          ce.panOffY = ce.panStartOffY - (sy - ce.panStartMy) / v.scale;
          renderCustomEditor();
          return;
        }

        if (sx < -40 || sy < -40 || sx > rect.width + 40 || sy > rect.height + 40) return;
        const [lx, ly] = ceScreenToLocal(sx, sy, rect.width, rect.height);
        ce.curPt = [lx, ly];

        if (ce.dragVertexIdx >= 0 && ce.selectedIdx >= 0 && ce.shapes[ce.selectedIdx] && ce.shapes[ce.selectedIdx].points) {
          const curV = ce.shapes[ce.selectedIdx].points[ce.dragVertexIdx];
          if (curV[0] !== lx || curV[1] !== ly) {
            if (ce.dragUndoPending) { pushCeUndo(); ce.dragUndoPending = false; }
            ce.shapes[ce.selectedIdx].points[ce.dragVertexIdx] = [lx, ly];
            ceInvalidateDraft();
            renderCustomEditor();
          }
          return;
        }
        if (ce.dragMoveIdx >= 0 && ce.dragPrevPt) {
          const dx = lx - ce.dragPrevPt[0], dy = ly - ce.dragPrevPt[1];
          if (dx !== 0 || dy !== 0) {
            if (ce.dragUndoPending) { pushCeUndo(); ce.dragUndoPending = false; }
            ceMoveShape(ce.shapes[ce.dragMoveIdx], dx, dy);
            ce.dragPrevPt = [lx, ly];
            ceInvalidateDraft();
            renderCustomEditor();
          }
          return;
        }
        if (ce.drawing || ce.polyPts.length > 0 || (sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height)) {
          renderCustomEditor();
        }
      });

      window.addEventListener('mouseup', () => {
        if (activeEditor !== 'custom') return;
        if (ce.panning) { ce.panning = false; return; }
        if (ce.dragVertexIdx >= 0) { ce.dragVertexIdx = -1; ce.dragUndoPending = false; return; }
        if (ce.dragMoveIdx >= 0) { ce.dragMoveIdx = -1; ce.dragPrevPt = null; ce.dragUndoPending = false; return; }
        if (ce.drawing) {
          const built = ceBuildInProgressShape();
          ce.drawing = false; ce.startPt = null;
          if (built) {
            pushCeUndo(); ce.shapes.push(built); ce.selectedIdx = ce.shapes.length - 1;
            ceInvalidateDraft();
            rebuildCeLayers();
          }
          renderCustomEditor();
        }
      });

      ceCanvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
        ce.zoomMul = Math.max(0.45, Math.min(4.0, ce.zoomMul * factor));
        renderCustomEditor();
      }, { passive: false });
    }

    ceToolBtns.forEach((b) => b.addEventListener('click', () => setCeTool(b.dataset.ceTool)));
    if (ceCatSel) {
      ceCatSel.addEventListener('change', () => {
        ce.category = ceCatSel.value;
        ce.editingId = '';
        ce.polyPts = [];
        ce.zoomMul = 1.0; ce.panOffX = 0; ce.panOffY = 0;
        if (ce.category === 'wheel' && ce.symmetry === 1) ce.symmetry = 5;
        ceInvalidateDraft();
        rebuildCeCatOptions(); renderCustomEditor();
      });
    }
    if (ceNameInput) ceNameInput.addEventListener('input', ceInvalidateDraft);
    if (ceAuthorInput) ceAuthorInput.addEventListener('input', ceInvalidateDraft);
    if (ceColorSel) {
      ceColorSel.addEventListener('change', () => {
        if (ceHexInput) ceHexInput.hidden = ceColorSel.value !== 'custom';
        ceApplyStyleToSelected(false);
      });
    }
    if (ceHexInput) ceHexInput.addEventListener('input', () => ceApplyStyleToSelected(true));
    if (ceStrokeColorSel) ceStrokeColorSel.addEventListener('change', () => ceApplyStyleToSelected(false));
    if (ceFillChk) ceFillChk.addEventListener('change', () => ceApplyStyleToSelected(false));
    if (ceStrokeChk) ceStrokeChk.addEventListener('change', () => ceApplyStyleToSelected(false));

    for (const inp of [ceLwInput, ceAlphaInput]) {
      if (!inp) continue;
      inp.addEventListener('pointerdown', () => { ce.sliderUndoArmed = true; });
      inp.addEventListener('input', () => {
        if (ce.sliderUndoArmed) {
          ce.sliderUndoArmed = false;
          ceApplyStyleToSelected(false);
        } else {
          ceApplyStyleToSelected(true);
        }
      });
      inp.addEventListener('change', () => { ce.sliderUndoArmed = true; });
    }

    if (ceSnapBtn) {
      const snaps = [0.5, 1.0, 0.25, 0];
      ceSnapBtn.addEventListener('click', () => {
        const idx = (snaps.indexOf(ce.snap) + 1) % snaps.length;
        ce.snap = snaps[idx];
        ceSnapBtn.textContent = _t(ce.snap ? `Привязка: ${ce.snap}` : 'Привязка: Выкл.');
      });
    }
    if (cePrevZoomBtn) {
      cePrevZoomBtn.addEventListener('click', () => {
        ce.previewCloseUp = !ce.previewCloseUp;
        cePrevZoomBtn.textContent = _t(ce.previewCloseUp ? 'Вид: Крупно' : 'Вид: На байке');
        renderCustomEditor();
      });
    }
    bindClick('gd-ce-undo', ceUndo);
    bindClick('gd-ce-redo', ceRedo);
    bindClick('gd-ce-dup', ceDuplicateSelected);
    bindClick('gd-ce-mirror', ceMirrorSelectedX);
    bindClick('gd-ce-template', () => {
      const fn = CAT_TEMPLATES[ce.category] || CAT_TEMPLATES.headgear;
      pushCeUndo();
      ce.editingId = '';
      ce.shapes = fn();
      ce.selectedIdx = ce.shapes.length > 0 ? 0 : -1;
      ce.polyPts = [];
      ceInvalidateDraft();
      rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
      api.onNotify('Загружен шаблон для выбранной категории');
    });
    bindClick('gd-ce-clear', () => {
      if (ce.shapes.length === 0) return;
      pushCeUndo(); ce.shapes = []; ce.selectedIdx = -1; ce.polyPts = [];
      ceInvalidateDraft();
      rebuildCeLayers(); renderCustomEditor();
    });
    bindClick('gd-ce-save-mod', () => {
      if (ce.polyPts.length >= 2) ceFinishPoly();
      if (ce.shapes.length === 0) { api.onNotify('Нарисуйте хотя бы одну фигуру перед сохранением'); return; }
      ceInvalidateDraft();
      const item = ceBuildDraftItem();
      ce.editingId = item.id;
      if (api.onSaveMod) api.onSaveMod(item);
    });
    bindClick('gd-ce-export-json', () => {
      if (ce.polyPts.length >= 2) ceFinishPoly();
      if (ce.shapes.length === 0) { api.onNotify('Нарисуйте хотя бы одну фигуру перед экспортом'); return; }
      ceInvalidateDraft();
      const item = ceBuildDraftItem();
      const payload = { format: 'graffiti-defied-custom-mod', version: 1, item };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const safeName = item.name.replace(/[^a-zA-Z0-9А-Яа-яЁё_-]+/g, '_') || 'custom-mod';
      if (api.onDownloadBlob) api.onDownloadBlob(blob, `${safeName}.json`);
      api.onNotify(`Сохранён JSON-мод: ${safeName}.json`);
    });
    bindClick('gd-ce-import-btn', () => { if (ceImportInput) ceImportInput.click(); });
    if (ceImportInput) {
      ceImportInput.addEventListener('change', async () => {
        const f = ceImportInput.files && ceImportInput.files[0];
        ceImportInput.value = '';
        if (!f) return;
        try {
          const parsed = JSON.parse(await f.text());
          const rawItem = parsed && parsed.item
            ? parsed.item
            : (parsed && Array.isArray(parsed.items) ? parsed.items[0] : parsed);
          const norm = GDRenderer.normalizeCustomMod(rawItem);
          if (!norm) { api.onNotify('Неверный формат JSON-мода'); return; }
          ceLoadDraftItem(norm);
          api.onNotify(`Открыт мод: ${norm.name}`);
        } catch (_) {
          api.onNotify('Ошибка чтения JSON');
        }
      });
    }
    bindClick('gd-ce-close', () => closeEditors(false));

    const cePalBtns = [];
    if (cePalBar) {
      const pal = GDRenderer.CUSTOM_PRESETS.PALETTE_COLORS;
      pal.forEach((p, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gd-swatch' + (idx === ce.previewColorIdx ? ' active' : '');
        b.style.backgroundColor = p.swatch;
        b.title = p.name;
        b.addEventListener('click', () => {
          ce.previewColorIdx = idx;
          cePalBtns.forEach((sb, i) => sb.classList.toggle('active', i === idx));
          renderCustomEditor();
        });
        cePalBtns.push(b); cePalBar.appendChild(b);
      });
    }
    function refreshLanguage() {
      if (lvlSnapBtn) lvlSnapBtn.textContent = _t(le.snapStep ? `Сетка: ${le.snapStep}` : 'Сетка: Выкл.');
      if (ceSnapBtn) ceSnapBtn.textContent = _t(ce.snap ? `Привязка: ${ce.snap}` : 'Привязка: Выкл.');
      if (cePrevZoomBtn) cePrevZoomBtn.textContent = _t(ce.previewCloseUp ? 'Вид: Крупно' : 'Вид: На байке');
      const pal = GDRenderer.CUSTOM_PRESETS.PALETTE_COLORS;
      for (let i = 0; i < cePalBtns.length && i < pal.length; i++) cePalBtns[i].title = pal[i].name;
      rebuildCeCatOptions();
      rebuildCeLayers();
      if (activeEditor === 'level') renderLevelEditor();
      else if (activeEditor === 'custom') renderCustomEditor();
    }

    window.addEventListener('keydown', (e) => {
      if (!activeEditor) return;
      const tag = document.activeElement && document.activeElement.tagName;
      const typing = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
      if (e.code === 'Escape') {
        e.preventDefault();
        if (activeEditor === 'custom' && ce.polyPts.length > 0) { ce.polyPts = []; renderCustomEditor(); return; }
        closeEditors(false); return;
      }
      if (typing) return;
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault(); if (activeEditor === 'level') leUndo(); else ceUndo(); return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') {
        e.preventDefault(); if (activeEditor === 'level') leRedo(); else ceRedo(); return;
      }
      if (activeEditor === 'level') {
        const panStep = 65 / le.zoom;
        if (e.code === 'KeyF') { e.preventDefault(); leFitView(); return; }
        if (e.code === 'KeyT') {
          e.preventDefault();
          const tr = leBuildTrackObject();
          closeEditors(true);
          if (api.onTestLevel) api.onTestLevel(tr);
          return;
        }
        if ((e.code === 'Delete' || e.code === 'Backspace') && le.hoverIdx >= 0 && le.points.length > 2) {
          e.preventDefault();
          pushLeUndo();
          le.points.splice(le.hoverIdx, 1);
          leClampFlagsToTrack();
          le.hoverIdx = -1;
          renderLevelEditor();
          return;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); le.camX -= panStep; renderLevelEditor(); return; }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); le.camX += panStep; renderLevelEditor(); return; }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); le.camY += panStep; renderLevelEditor(); return; }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); le.camY -= panStep; renderLevelEditor(); return; }
      }
      if (activeEditor === 'custom') {
        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyD') {
          e.preventDefault(); ceDuplicateSelected();
        } else if (e.code === 'KeyF') {
          e.preventDefault(); ceResetView();
        } else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && ce.tool === 'poly' && ce.polyPts.length >= 2) {
          e.preventDefault(); ceFinishPoly();
        } else if ((e.code === 'Delete' || e.code === 'Backspace') && ce.selectedIdx >= 0) {
          e.preventDefault();
          pushCeUndo(); ce.shapes.splice(ce.selectedIdx, 1);
          ce.selectedIdx = Math.min(ce.selectedIdx, ce.shapes.length - 1);
          ceInvalidateDraft(); rebuildCeLayers(); ceSyncControlsFromSelected(); renderCustomEditor();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (activeEditor === 'level') renderLevelEditor();
      else if (activeEditor === 'custom') renderCustomEditor();
    });

    function openLevelEditor(initialTrack) {
      activeEditor = 'level';
      if (ceOverlay) ceOverlay.hidden = true;
      if (lvlOverlay) lvlOverlay.hidden = false;
      if (initialTrack) leLoadFromTrack(initialTrack);
      setLeTool(le.tool);
      requestAnimationFrame(() => leFitView());
    }

    function openCustomEditor(existingMod) {
      activeEditor = 'custom';
      if (lvlOverlay) lvlOverlay.hidden = true;
      if (ceOverlay) ceOverlay.hidden = false;
      if (existingMod) {
        ceLoadDraftItem(existingMod);
      } else {
        if (ce.editingId) {
          ce.editingId = '';
          ce.shapes = [];
          ce.selectedIdx = -1;
          ce.undoStack = [];
          ce.redoStack = [];
          if (ceNameInput) ceNameInput.value = _t('Мой элемент');
        }
        if (ce.shapes.length === 0) {
          ce.category = ceCatSel ? ceCatSel.value : 'headgear';
          const tmplFn = CAT_TEMPLATES[ce.category] || CAT_TEMPLATES.headgear;
          ce.shapes = tmplFn();
          ce.selectedIdx = ce.shapes.length > 0 ? 0 : -1;
        }
        ce.polyPts = [];
        ceInvalidateDraft();
        rebuildCeCatOptions(); rebuildCeLayers(); ceSyncControlsFromSelected();
      }
      setCeTool(ce.tool);
      requestAnimationFrame(() => renderCustomEditor());
    }

    function closeEditors(silent) {
      const was = activeEditor;
      activeEditor = null;
      if (lvlOverlay) lvlOverlay.hidden = true;
      if (ceOverlay) ceOverlay.hidden = true;
      if (!silent && was && api.onClose) api.onClose(was);
    }

    function tick(timeSec) {
      if (activeEditor === 'custom' && cePreviewCv) {
        api.renderer.renderModDraftPreview(cePreviewCv, ceBuildDraftItem(), ce.previewColorIdx, timeSec, ce.previewCloseUp);
      }
    }

    return {
      isOpen: () => activeEditor !== null,
      getActive: () => activeEditor,
      openLevelEditor,
      openCustomEditor,
      closeEditors,
      refreshLanguage,
      tick
    };
  }

  return { createEditors };
})();
