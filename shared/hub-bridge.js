'use strict';

/**
 * Roguelike Arcade PWA — Shared Hub Bridge (Owned by Antigravity)
 * Enforces D9 / D11 / C5 / I2 / I4 / I5 / I6 contracts across all 4 games.
 */
(function initRoguelikeHubBridge(global) {
  const STORAGE_PREFIX = 'rl_hub_v1_';
  const KNOWN_GAMES = ['survivor', 'dungeon', 'kingdom', 'backpack'];
  const MAX_ACTIVE_RUN_BYTES = 200 * 1024; // 200KB
  const MAX_GHOST_POOL_COUNT = 60;
  const MAX_GHOST_POOL_BYTES = 300 * 1024; // 300KB
  const CODE_HEADER = 'RLA1:';

  // Preserve any parts queued before hub-bridge.js executed
  const registry = global.__RL_PART_QUEUE__ && typeof global.__RL_PART_QUEUE__ === 'object'
    ? global.__RL_PART_QUEUE__
    : Object.create(null);
  global.__RL_PART_QUEUE__ = registry;

  function registerPart(gameId, partName, payload) {
    if (!gameId || !partName || !payload || typeof payload !== 'object') return false;
    if (!registry[gameId]) registry[gameId] = Object.create(null);
    registry[gameId][partName] = payload;
    return true;
  }

  function drainParts(gameId, expectedSchemaVersion, requiredParts) {
    const bucket = registry[gameId] || Object.create(null);
    const accepted = Object.create(null);
    const rejected = [];
    const missing = [];

    const reqList = Array.isArray(requiredParts) ? requiredParts : [];
    for (const partName of Object.keys(bucket)) {
      const part = bucket[partName];
      const ver = part && typeof part.schemaVersion === 'number' ? part.schemaVersion : null;
      if (expectedSchemaVersion != null && ver !== expectedSchemaVersion) {
        rejected.push({ partName, reason: 'schema_mismatch', found: ver, expected: expectedSchemaVersion });
      } else {
        accepted[partName] = part;
      }
    }
    for (const req of reqList) {
      if (!accepted[req]) missing.push(req);
    }

    return {
      accepted,
      rejected,
      missing,
      isComplete: missing.length === 0 && rejected.length === 0
    };
  }

  function showPackWarningBadge(info) {
    if (typeof document === 'undefined' || !info || info.isComplete) return;
    let el = document.getElementById('rla-pack-warning');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rla-pack-warning';
      el.style.cssText = [
        'position:fixed',
        'top:calc(env(safe-area-inset-top, 0px) + 10px)',
        'right:calc(env(safe-area-inset-right, 0px) + 10px)',
        'z-index:9999',
        'background:rgba(180,83,9,0.92)',
        'color:#fef3c7',
        'border:1px solid rgba(251,191,36,0.7)',
        'border-radius:999px',
        'padding:4px 10px',
        'font:600 11px/1.3 -apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC",sans-serif',
        'backdrop-filter:blur(6px)',
        'pointer-events:none'
      ].join(';');
      document.body.appendChild(el);
    }
    const label = info.rejected.length > 0 ? '內容包版本不符（試玩模式）' : '內容包缺失（試玩模式）';
    el.textContent = label;
  }

  function safeNum(val, fallback, min, max) {
    const fb = typeof fallback === 'number' && Number.isFinite(fallback) ? fallback : 0;
    const n = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(n)) return fb;
    let out = n;
    if (typeof min === 'number' && out < min) out = min;
    if (typeof max === 'number' && out > max) out = max;
    return out;
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      return source !== undefined ? source : target;
    }
    const out = Array.isArray(target) ? target.slice() : Object.assign({}, target);
    for (const key of Object.keys(source)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      const sv = source[key];
      const tv = out[key];
      if (sv && typeof sv === 'object' && !Array.isArray(sv) && tv && typeof tv === 'object' && !Array.isArray(tv)) {
        out[key] = deepMerge(tv, sv);
      } else if (sv !== undefined) {
        out[key] = sv;
      }
    }
    return out;
  }

  function defaultState(gameId) {
    return {
      schemaVersion: 1,
      gameVersion: '0.1.0',
      summary: {
        bestScore: 0,
        bestLabel: '尚未遊玩',
        wins: 0,
        totalRuns: 0,
        metaCurrency: 0,
        unlockedCount: 0,
        totalUnlockables: 0,
        hasActiveRun: false,
        lastPlayedAt: null
      },
      meta: {},
      activeRun: null,
      settings: {
        muted: false,
        speed: 1
      }
    };
  }

  function keyFor(gameId) {
    return STORAGE_PREFIX + gameId;
  }

  function byteLength(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length;
    return str.length * 2;
  }

  function enforceBudgets(state) {
    const next = Object.assign({}, state);
    if (next.meta && Array.isArray(next.meta.ghosts)) {
      let ghosts = next.meta.ghosts.slice(-MAX_GHOST_POOL_COUNT);
      while (ghosts.length > 0 && byteLength(JSON.stringify(ghosts)) > MAX_GHOST_POOL_BYTES) {
        ghosts.shift();
      }
      next.meta = Object.assign({}, next.meta, { ghosts });
    }
    if (next.activeRun != null) {
      const activeBytes = byteLength(JSON.stringify(next.activeRun));
      if (activeBytes > MAX_ACTIVE_RUN_BYTES) {
        console.warn('[RL_BRIDGE] activeRun exceeded 200KB budget (' + activeBytes + 'B); trimming transient fields');
        if (next.activeRun && typeof next.activeRun === 'object') {
          const trimmed = Object.assign({}, next.activeRun);
          delete trimmed.particles;
          delete trimmed.logs;
          delete trimmed.history;
          next.activeRun = byteLength(JSON.stringify(trimmed)) <= MAX_ACTIVE_RUN_BYTES ? trimmed : null;
        } else {
          next.activeRun = null;
        }
      }
    }
    next.summary = Object.assign({}, defaultState().summary, next.summary || {}, {
      hasActiveRun: next.activeRun != null,
      lastPlayedAt: new Date().toISOString()
    });
    return next;
  }

  function load(gameId, customDefaults) {
    const base = deepMerge(defaultState(gameId), customDefaults || {});
    if (typeof localStorage === 'undefined') return base;
    try {
      const raw = localStorage.getItem(keyFor(gameId));
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return deepMerge(base, parsed);
    } catch (err) {
      console.warn('[RL_BRIDGE] Failed to load state for ' + gameId + ':', err);
      return base;
    }
  }

  function save(gameId, state) {
    if (typeof localStorage === 'undefined' || !gameId || !state) return false;
    try {
      const normalized = enforceBudgets(state);
      localStorage.setItem(keyFor(gameId), JSON.stringify(normalized));
      return true;
    } catch (err) {
      console.error('[RL_BRIDGE] Failed to persist state for ' + gameId + ':', err);
      return false;
    }
  }

  function bindAutoSave(gameId, getStateFn) {
    if (typeof document === 'undefined' || typeof window === 'undefined') return function noop() {};
    const flush = function flushState() {
      try {
        const s = typeof getStateFn === 'function' ? getStateFn() : null;
        if (s) save(gameId, s);
      } catch (e) {
        console.warn('[RL_BRIDGE] Auto-save failed:', e);
      }
    };
    const onVis = function onVisibilityChange() {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', flush);
    return function unbind() {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', flush);
    };
  }

  function goHub(gameId, getStateFn, hubRelPath) {
    if (gameId && typeof getStateFn === 'function') {
      try {
        const s = getStateFn();
        if (s) save(gameId, s);
      } catch (e) {
        console.warn('[RL_BRIDGE] Save before hub navigation failed:', e);
      }
    }
    if (typeof window !== 'undefined') {
      window.location.href = hubRelPath || '../../index.html';
    }
  }

  function renderBackButton(opts) {
    if (typeof document === 'undefined') return null;
    const options = opts || {};
    const existing = document.getElementById('rla-back-hub-btn');
    if (existing) return existing;
    const btn = document.createElement('button');
    btn.id = 'rla-back-hub-btn';
    btn.type = 'button';
    btn.textContent = options.label || '← 大廳';
    btn.setAttribute('aria-label', '返回遊戲大廳');
    btn.style.cssText = [
      'position:fixed',
      'top:calc(env(safe-area-inset-top, 0px) + 10px)',
      'left:calc(env(safe-area-inset-left, 0px) + 10px)',
      'z-index:9998',
      'background:rgba(15,23,42,0.85)',
      'color:#e2e8f0',
      'border:1px solid rgba(148,163,184,0.4)',
      'border-radius:999px',
      'padding:7px 13px',
      'font:600 13px/1 -apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC",sans-serif',
      'backdrop-filter:blur(8px)',
      'cursor:pointer',
      'touch-action:manipulation',
      '-webkit-tap-highlight-color:transparent'
    ].join(';');
    btn.addEventListener('click', function onBack() {
      goHub(options.gameId, options.getState, options.hubPath || '../../index.html');
    });
    document.body.appendChild(btn);
    return btn;
  }

  function unlockAudio(getCtxFn) {
    if (typeof window === 'undefined') return;
    let unlocked = false;
    const tryUnlock = function tryUnlockAudio() {
      if (unlocked) return;
      try {
        const ctx = typeof getCtxFn === 'function' ? getCtxFn() : getCtxFn;
        if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          ctx.resume().then(function onResumed() { unlocked = true; }).catch(function ignore() {});
        } else if (ctx && ctx.state === 'running') {
          unlocked = true;
        }
      } catch (e) {
        // Ignore unlock errors on restricted contexts
      }
    };
    window.addEventListener('pointerdown', tryUnlock, { passive: true });
    window.addEventListener('touchstart', tryUnlock, { passive: true });
  }

  function fnv1aHex(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }

  function toBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64Utf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function getStorageStats() {
    const breakdown = Object.create(null);
    let totalBytes = 0;
    if (typeof localStorage !== 'undefined') {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(STORAGE_PREFIX)) continue;
        const v = localStorage.getItem(k) || '';
        const sz = byteLength(k) + byteLength(v);
        breakdown[k.slice(STORAGE_PREFIX.length)] = sz;
        totalBytes += sz;
      }
    }
    return {
      totalBytes,
      budgetBytes: 2 * 1024 * 1024, // Safe 2MB self-imposed ceiling on shared github.io origin
      breakdown
    };
  }

  function getAllSummaries() {
    const out = Object.create(null);
    for (const id of KNOWN_GAMES) {
      const st = load(id);
      out[id] = st.summary;
    }
    return out;
  }

  function exportAllCode() {
    const games = Object.create(null);
    if (typeof localStorage !== 'undefined') {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(STORAGE_PREFIX)) continue;
        try {
          games[k.slice(STORAGE_PREFIX.length)] = JSON.parse(localStorage.getItem(k));
        } catch (e) {
          // Skip corrupted key
        }
      }
    }
    const envelope = {
      format: 'roguelike-arcade-backup',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      games
    };
    const json = JSON.stringify(envelope);
    const checksum = fnv1aHex(json);
    return CODE_HEADER + checksum + ':' + toBase64Utf8(json);
  }

  function parseImportCode(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed.startsWith(CODE_HEADER)) {
      return { ok: false, error: '存檔碼格式不正確（缺少 RLA1: 開頭）' };
    }
    const rest = trimmed.slice(CODE_HEADER.length);
    const sep = rest.indexOf(':');
    if (sep !== 8) {
      return { ok: false, error: '存檔碼校驗碼區段損毀' };
    }
    const expectedHash = rest.slice(0, 8).toLowerCase();
    const b64 = rest.slice(9);
    let json = '';
    try {
      json = fromBase64Utf8(b64);
    } catch (e) {
      return { ok: false, error: '存檔碼 Base64 解碼失敗，請確認是否複製完整' };
    }
    const actualHash = fnv1aHex(json);
    if (actualHash !== expectedHash) {
      return { ok: false, error: '校驗碼不符（存檔碼可能被截斷或竄改）' };
    }
    let data = null;
    try {
      data = JSON.parse(json);
    } catch (e) {
      return { ok: false, error: '存檔內容 JSON 解析失敗' };
    }
    if (!data || data.format !== 'roguelike-arcade-backup' || !data.games || typeof data.games !== 'object') {
      return { ok: false, error: '存檔結構版本不支援' };
    }
    return { ok: true, data };
  }

  function applyImportData(data) {
    if (!data || !data.games || typeof localStorage === 'undefined') return { ok: false, imported: [] };
    const imported = [];
    for (const gameId of Object.keys(data.games)) {
      if (!KNOWN_GAMES.includes(gameId)) continue;
      if (save(gameId, data.games[gameId])) {
        imported.push(gameId);
      }
    }
    return { ok: true, imported };
  }

  function createAssetManager(gameId, baseRelPath) {
    const base = baseRelPath || ('../../assets/' + gameId + '/');
    const images = Object.create(null);
    let manifest = { sprites: {}, backgrounds: {}, ui: {} };
    let ready = false;

    const fileCache = Object.create(null);

    function loadImg(key, relFile) {
      if (fileCache[relFile]) {
        return fileCache[relFile].then(function (img) {
          if (img) images[key] = img;
          return !!img;
        });
      }
      const p = new Promise(function (resolve) {
        if (typeof Image === 'undefined') { resolve(null); return; }
        const img = new Image();
        img.decoding = 'async';
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = base + relFile;
      });
      fileCache[relFile] = p;
      return p.then(function (img) {
        if (img) images[key] = img;
        return !!img;
      });
    }

    async function preload() {
      if (typeof fetch !== 'function') { ready = true; return manifest; }
      try {
        const res = await fetch(base + 'art-manifest.json', { cache: 'no-cache' });
        if (res && res.ok) {
          const data = await res.json();
          if (data && typeof data === 'object') manifest = data;
          const jobs = [];
          for (const group of ['sprites', 'backgrounds', 'ui']) {
            const map = manifest[group];
            if (!map || typeof map !== 'object') continue;
            for (const key of Object.keys(map)) {
              const entry = map[key];
              const file = typeof entry === 'string' ? entry : (entry && entry.file);
              if (file) jobs.push(loadImg(group + ':' + key, file));
            }
          }
          await Promise.all(jobs);
        }
      } catch (e) {
        // Manifest optional until Nano Banana art is ingested
      }
      ready = true;
      return manifest;
    }

    function get(group, key) {
      return images[group + ':' + key] || null;
    }

    function getUrl(group, key) {
      const map = manifest && manifest[group];
      if (!map || !map[key]) return null;
      const entry = map[key];
      const file = typeof entry === 'string' ? entry : (entry && entry.file);
      return file ? (base + file) : null;
    }

    function drawBackground(ctx, key, w, h, alpha) {
      const img = get('backgrounds', key);
      if (!img || !ctx) return false;
      ctx.save();
      if (typeof alpha === 'number') ctx.globalAlpha = alpha;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.restore();
      return true;
    }

    function drawPanel(ctx, key, x, y, w, h, alpha) {
      const img = get('ui', key);
      if (!img || !ctx) return false;
      ctx.save();
      if (typeof alpha === 'number') ctx.globalAlpha = alpha;
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
      return true;
    }

    function drawSprite(ctx, key, x, y, size, opts) {
      const img = get('sprites', key) || (opts && opts.fallbackKey ? get('sprites', opts.fallbackKey) : null);
      if (!img || !ctx) return false;
      const o = opts || {};
      const t = typeof o.time === 'number' ? o.time : 0;
      const bob = o.bob ? Math.sin(t * (o.bobSpeed || 5)) * (o.bobAmp || 2.5) : 0;
      const breathe = o.breathe ? 1 + Math.sin(t * 4.2) * 0.045 : 1;
      const flipX = o.flipX ? -1 : 1;
      const rot = typeof o.rotation === 'number' ? o.rotation : 0;
      const w = (o.width || size) * breathe;
      const h = (o.height || size) * (2 - breathe);

      ctx.save();
      ctx.translate(x, y + bob);
      if (rot) ctx.rotate(rot);
      if (flipX < 0) ctx.scale(-1, 1);
      if (typeof o.alpha === 'number') ctx.globalAlpha = o.alpha;
      if (o.glow) {
        ctx.shadowColor = o.glow;
        ctx.shadowBlur = o.glowBlur || 12;
      }
      if (o.hitFlash) {
        if ('filter' in ctx) ctx.filter = 'brightness(2.2) contrast(1.15)';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 16;
      }
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return true;
    }

    function drawAnimSprite(ctx, keys, x, y, size, opts) {
      const list = Array.isArray(keys) ? keys : [keys];
      const o = opts || {};
      const t = typeof o.time === 'number' ? o.time : 0;
      const fps = o.fps || 4;
      const idx = list.length > 1 ? Math.floor(t * fps) % list.length : 0;
      return drawSprite(ctx, list[idx], x, y, size, o);
    }

    return {
      preload,
      get,
      getUrl,
      has: function (group, key) { return !!get(group, key); },
      isReady: function () { return ready; },
      drawBackground,
      drawPanel,
      drawSprite,
      drawAnimSprite,
      getManifest: function () { return manifest; }
    };
  }

  global.RL_REGISTER = registerPart;
  global.RL_ASSETS = { create: createAssetManager };
  global.RL_BRIDGE = {
    STORAGE_PREFIX,
    KNOWN_GAMES,
    registerPart,
    drainParts,
    showPackWarningBadge,
    safeNum,
    deepMerge,
    defaultState,
    load,
    save,
    bindAutoSave,
    goHub,
    renderBackButton,
    unlockAudio,
    getStorageStats,
    getAllSummaries,
    exportAllCode,
    parseImportCode,
    applyImportData,
    createAssetManager
  };
})(typeof window !== 'undefined' ? window : globalThis);
