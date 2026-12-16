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
    const mountTarget = options.mountTo
      ? (typeof options.mountTo === 'string' ? document.querySelector(options.mountTo) : options.mountTo)
      : null;
    if (mountTarget) {
      btn.style.cssText = [
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'flex-shrink:0',
        'background:rgba(15,23,42,0.88)',
        'color:#f8fafc',
        'border:1px solid rgba(251,191,36,0.45)',
        'border-radius:999px',
        'padding:7px 14px',
        'min-height:36px',
        'font:700 13px/1 -apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC",sans-serif',
        'cursor:pointer',
        'touch-action:manipulation',
        '-webkit-tap-highlight-color:transparent'
      ].join(';');
      mountTarget.insertBefore(btn, mountTarget.firstChild || null);
    } else {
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
      document.body.appendChild(btn);
    }
    btn.addEventListener('click', function onBack() {
      goHub(options.gameId, options.getState, options.hubPath || '../../index.html');
    });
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
    let manifest = { sprites: {}, backgrounds: {}, ui: {}, tiles: {}, vfx: {}, frames: {} };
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
          for (const group of ['sprites', 'backgrounds', 'ui', 'tiles', 'vfx', 'frames']) {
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
      const img = get('ui', key) || get('frames', key);
      if (!img || !ctx) return false;
      ctx.save();
      if (typeof alpha === 'number') ctx.globalAlpha = alpha;
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
      return true;
    }

    function drawTile(ctx, key, x, y, w, h, opts) {
      const img = get('tiles', key) || get('sprites', key) || (opts && opts.fallbackKey ? (get('tiles', opts.fallbackKey) || get('sprites', opts.fallbackKey)) : null);
      if (!img || !ctx) return false;
      const o = opts || {};
      ctx.save();
      if (typeof o.alpha === 'number') ctx.globalAlpha = o.alpha;
      if (o.pixelated) ctx.imageSmoothingEnabled = false;
      if (o.glow) {
        ctx.shadowColor = o.glow;
        ctx.shadowBlur = o.glowBlur || 10;
      }
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
      return true;
    }

    function drawFrame(ctx, key, x, y, w, h, opts) {
      const img = get('frames', key) || get('ui', key);
      if (!img || !ctx) return false;
      const o = opts || {};
      ctx.save();
      if (typeof o.alpha === 'number') ctx.globalAlpha = o.alpha;
      if (o.glow) {
        ctx.shadowColor = o.glow;
        ctx.shadowBlur = o.glowBlur || 12;
      }
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
      return true;
    }

    function drawSprite(ctx, key, x, y, size, opts) {
      const o = opts || {};
      const grp = o.group || 'sprites';
      const img = get(grp, key) || get('sprites', key) || get('vfx', key) || (o.fallbackKey ? get('sprites', o.fallbackKey) : null);
      if (!img || !ctx) return false;
      const t = typeof o.time === 'number' ? o.time : 0;
      const bob = o.bob ? Math.sin(t * (o.bobSpeed || 5)) * (o.bobAmp || 2.5) : 0;
      const breathe = o.breathe ? 1 + Math.sin(t * 4.2) * 0.045 : 1;
      const squashX = typeof o.scaleX === 'number' ? o.scaleX : 1;
      const squashY = typeof o.scaleY === 'number' ? o.scaleY : 1;
      const flipX = o.flipX ? -1 : 1;
      const rot = typeof o.rotation === 'number' ? o.rotation : 0;
      const w = (o.width || size) * breathe * squashX;
      const h = (o.height || size) * (2 - breathe) * squashY;

      ctx.save();
      ctx.translate(x, y + bob);
      if (rot) ctx.rotate(rot);
      if (flipX < 0) ctx.scale(-1, 1);
      if (typeof o.alpha === 'number') ctx.globalAlpha = o.alpha;
      if (o.pixelated) ctx.imageSmoothingEnabled = false;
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

    function drawVfx(ctx, key, x, y, size, opts) {
      return drawSprite(ctx, key, x, y, size, Object.assign({ group: 'vfx' }, opts || {}));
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
      drawTile,
      drawFrame,
      drawSprite,
      drawVfx,
      drawAnimSprite,
      getManifest: function () { return manifest; }
    };
  }

  /* =========================================================================
   * RL_JUICE — Shared Commercial Game-Feel Engine (v2.0 iPad Flagship)
   * Provides Hitstop, Screen Shake, Ghost Damage Bar, Spring Physics,
   * Pentatonic Pitch-Escalating Web Audio, and Unified VFX/Projectile Pool.
   * ========================================================================= */
  const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function createHitstop() {
    let remaining = 0;
    return {
      trigger: function (ms) {
        const sec = safeNum(ms, 35, 0, 250) / 1000;
        if (sec > remaining) remaining = sec;
      },
      step: function (dtSec) {
        const dt = safeNum(dtSec, 0.016, 0, 0.1);
        if (remaining > 0) {
          remaining = Math.max(0, remaining - dt);
          return 0;
        }
        return dt;
      },
      isFrozen: function () { return remaining > 0; }
    };
  }

  function createShake() {
    let mag = 0;
    let time = 0;
    let maxTime = 0.2;
    return {
      add: function (intensity, durationSec) {
        const i = safeNum(intensity, 6, 0, 40);
        const d = safeNum(durationSec, 0.18, 0.04, 1.0);
        if (i >= mag) mag = i;
        if (d >= time) { time = d; maxTime = d; }
      },
      step: function (dtSec) {
        const dt = safeNum(dtSec, 0.016, 0, 0.1);
        if (time <= 0) { mag = 0; return { x: 0, y: 0 }; }
        time = Math.max(0, time - dt);
        const decay = maxTime > 0 ? (time / maxTime) : 0;
        const cur = mag * decay;
        return {
          x: (Math.random() * 2 - 1) * cur,
          y: (Math.random() * 2 - 1) * cur
        };
      }
    };
  }

  function createGhostBar(initialRatio) {
    let cur = safeNum(initialRatio, 1, 0, 1);
    let ghost = cur;
    let hold = 0;
    return {
      setTarget: function (ratio) {
        const next = safeNum(ratio, 0, 0, 1);
        if (next < cur) hold = 0.22;
        if (next > ghost) ghost = next;
        cur = next;
      },
      step: function (dtSec) {
        const dt = safeNum(dtSec, 0.016, 0, 0.1);
        if (hold > 0) {
          hold = Math.max(0, hold - dt);
        } else if (ghost > cur) {
          ghost = Math.max(cur, ghost - dt * 0.75);
        } else {
          ghost = cur;
        }
        return { value: cur, ghost: ghost };
      }
    };
  }

  function createSpring(initial, stiffness, damping) {
    let val = safeNum(initial, 0, -1e6, 1e6);
    let target = val;
    let vel = 0;
    const k = safeNum(stiffness, 260, 10, 2000);
    const d = safeNum(damping, 22, 1, 200);
    return {
      setTarget: function (v) { target = safeNum(v, target, -1e6, 1e6); },
      impulse: function (dv) { vel += safeNum(dv, 0, -1e5, 1e5); },
      get: function () { return val; },
      step: function (dtSec) {
        const dt = safeNum(dtSec, 0.016, 0, 0.05);
        const force = (target - val) * k - vel * d;
        vel += force * dt;
        val += vel * dt;
        return val;
      }
    };
  }

  function createAudio() {
    let ctx = null;
    let muted = false;
    function getCtx() {
      if (muted || typeof window === 'undefined') return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          try { ctx = new AC(); } catch (e) { return null; }
        }
      }
      if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    function tone(opts) {
      const c = getCtx();
      if (!c) return;
      const o = opts || {};
      const now = c.currentTime + safeNum(o.delay, 0, 0, 1);
      const dur = safeNum(o.dur, 0.09, 0.015, 1.5);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = o.type || 'triangle';
      const f0 = safeNum(o.freq, 440, 40, 6000);
      const f1 = o.endFreq ? safeNum(o.endFreq, f0, 40, 6000) : f0;
      osc.frequency.setValueAtTime(f0, now);
      if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
      const vol = safeNum(o.vol, 0.08, 0.001, 0.4);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }
    return {
      getContext: getCtx,
      unlock: function () { unlockAudio(getCtx); },
      setMuted: function (m) { muted = !!m; },
      isMuted: function () { return muted; },
      tone: tone,
      playScale: function (stepIdx, opts) {
        const idx = Math.max(0, Math.min(PENTATONIC_HZ.length - 1, Math.floor(stepIdx || 0)));
        tone(Object.assign({ freq: PENTATONIC_HZ[idx], dur: 0.08, type: 'sine', vol: 0.075 }, opts || {}));
      },
      playClick: function () { tone({ freq: 520, endFreq: 680, dur: 0.045, type: 'triangle', vol: 0.06 }); },
      playConfirm: function () {
        tone({ freq: 523.25, dur: 0.07, type: 'triangle', vol: 0.08 });
        tone({ freq: 783.99, dur: 0.11, delay: 0.055, type: 'triangle', vol: 0.085 });
      },
      playError: function () { tone({ freq: 210, endFreq: 135, dur: 0.12, type: 'sawtooth', vol: 0.07 }); },
      playCoin: function (combo) {
        const idx = Math.min(PENTATONIC_HZ.length - 1, (combo || 0) % PENTATONIC_HZ.length);
        tone({ freq: PENTATONIC_HZ[idx], endFreq: PENTATONIC_HZ[idx] * 1.25, dur: 0.09, type: 'sine', vol: 0.075 });
      },
      playHit: function (isCrit) {
        if (isCrit) {
          tone({ freq: 260, endFreq: 95, dur: 0.11, type: 'sawtooth', vol: 0.11 });
          tone({ freq: 980, endFreq: 1480, dur: 0.09, delay: 0.02, type: 'triangle', vol: 0.08 });
        } else {
          tone({ freq: 190, endFreq: 90, dur: 0.065, type: 'square', vol: 0.06 });
        }
      },
      playForge: function () {
        tone({ freq: 880, endFreq: 660, dur: 0.18, type: 'triangle', vol: 0.1 });
        tone({ freq: 1320, endFreq: 1100, dur: 0.22, delay: 0.04, type: 'sine', vol: 0.08 });
      },
      playFanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone({ freq: f, dur: 0.16, delay: i * 0.07, type: 'triangle', vol: 0.09 });
        });
      }
    };
  }

  function createVfxPool(maxItems) {
    const cap = safeNum(maxItems, 180, 32, 600);
    const floaters = [];
    const projectiles = [];
    const bursts = [];
    const spriteFx = [];

    return {
      clear: function () {
        floaters.length = 0;
        projectiles.length = 0;
        bursts.length = 0;
        spriteFx.length = 0;
      },
      spawnFloater: function (o) {
        if (!o) return;
        if (floaters.length >= cap) floaters.shift();
        floaters.push({
          x: safeNum(o.x, 0),
          y: safeNum(o.y, 0),
          vx: safeNum(o.vx, (Math.random() - 0.5) * 28),
          vy: safeNum(o.vy, o.crit ? -82 : -54),
          text: String(o.text || ''),
          color: o.color || (o.crit ? '#fde047' : '#ffffff'),
          stroke: o.stroke || '#09090b',
          size: safeNum(o.size, o.crit ? 24 : 16, 10, 48),
          crit: !!o.crit,
          life: safeNum(o.life, o.crit ? 0.95 : 0.72, 0.15, 3),
          maxLife: safeNum(o.life, o.crit ? 0.95 : 0.72, 0.15, 3)
        });
      },
      spawnProjectile: function (o) {
        if (!o) return;
        if (projectiles.length >= cap) projectiles.shift();
        projectiles.push({
          x0: safeNum(o.x, 0),
          y0: safeNum(o.y, 0),
          x1: safeNum(o.tx, 0),
          y1: safeNum(o.ty, 0),
          spriteKey: o.spriteKey || null,
          group: o.group || 'vfx',
          color: o.color || '#facc15',
          size: safeNum(o.size, 36, 12, 140),
          arc: safeNum(o.arc, 40, -180, 180),
          t: 0,
          dur: safeNum(o.dur, 0.32, 0.08, 2.0),
          spin: safeNum(o.spin, 0, -20, 20),
          glow: o.glow || null,
          onArrive: typeof o.onArrive === 'function' ? o.onArrive : null
        });
      },
      spawnBurst: function (o) {
        if (!o) return;
        const count = safeNum(o.count, 10, 1, 32);
        for (let i = 0; i < count; i++) {
          if (bursts.length >= cap) bursts.shift();
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
          const spd = safeNum(o.speed, 110, 20, 500) * (0.55 + Math.random() * 0.65);
          const life = safeNum(o.life, 0.42, 0.1, 2);
          bursts.push({
            x: safeNum(o.x, 0),
            y: safeNum(o.y, 0),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: safeNum(o.size, 4.5, 1.5, 16),
            color: o.color || '#fbbf24',
            life: life,
            maxLife: life
          });
        }
      },
      spawnSpriteFx: function (o) {
        if (!o) return;
        if (spriteFx.length >= cap) spriteFx.shift();
        const keys = Array.isArray(o.keys) ? o.keys : [o.key || o.spriteKey];
        const life = safeNum(o.life, 0.35, 0.08, 2.5);
        spriteFx.push({
          x: safeNum(o.x, 0),
          y: safeNum(o.y, 0),
          keys: keys,
          group: o.group || 'vfx',
          size: safeNum(o.size, 72, 16, 260),
          rotation: safeNum(o.rotation, 0),
          glow: o.glow || null,
          t: 0,
          life: life
        });
      },
      step: function (dtSec) {
        const dt = safeNum(dtSec, 0.016, 0, 0.1);
        for (let i = floaters.length - 1; i >= 0; i--) {
          const f = floaters[i];
          f.life -= dt;
          if (f.life <= 0) { floaters.splice(i, 1); continue; }
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.vy += 90 * dt;
        }
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.t += dt / p.dur;
          if (p.t >= 1) {
            if (p.onArrive) { try { p.onArrive(p.x1, p.y1); } catch (e) {} }
            projectiles.splice(i, 1);
          }
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.life -= dt;
          if (b.life <= 0) { bursts.splice(i, 1); continue; }
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vx *= 0.94;
          b.vy *= 0.94;
        }
        for (let i = spriteFx.length - 1; i >= 0; i--) {
          const s = spriteFx[i];
          s.t += dt;
          if (s.t >= s.life) spriteFx.splice(i, 1);
        }
      },
      draw: function (ctx, assets) {
        if (!ctx) return;
        for (let i = 0; i < bursts.length; i++) {
          const b = bursts[i];
          const a = Math.max(0, b.life / b.maxLife);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * a, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        for (let i = 0; i < projectiles.length; i++) {
          const p = projectiles[i];
          const u = Math.max(0, Math.min(1, p.t));
          const x = p.x0 + (p.x1 - p.x0) * u;
          const y = p.y0 + (p.y1 - p.y0) * u - Math.sin(u * Math.PI) * p.arc;
          const dx = (p.x1 - p.x0);
          const dy = (p.y1 - p.y0) - Math.cos(u * Math.PI) * Math.PI * p.arc;
          const ang = p.spin ? (u * p.spin * Math.PI * 2) : Math.atan2(dy, dx);
          let drawn = false;
          if (assets && p.spriteKey && typeof assets.drawSprite === 'function') {
            drawn = assets.drawSprite(ctx, p.spriteKey, x, y, p.size, { group: p.group, rotation: ang, glow: p.glow });
          }
          if (!drawn) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(ang);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 0.32, p.size * 0.14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        for (let i = 0; i < spriteFx.length; i++) {
          const s = spriteFx[i];
          const u = Math.max(0, Math.min(0.999, s.t / s.life));
          const idx = Math.floor(u * s.keys.length);
          const k = s.keys[idx];
          const alpha = u > 0.72 ? (1 - (u - 0.72) / 0.28) : 1;
          const scale = 0.8 + u * 0.35;
          if (assets && k && typeof assets.drawSprite === 'function') {
            assets.drawSprite(ctx, k, s.x, s.y, s.size * scale, { group: s.group, rotation: s.rotation, alpha: alpha, glow: s.glow });
          }
        }
        for (let i = 0; i < floaters.length; i++) {
          const f = floaters[i];
          const u = Math.max(0, f.life / f.maxLife);
          const pop = u > 0.82 ? (1 + (u - 0.82) * 2.2) : 1;
          ctx.save();
          ctx.globalAlpha = Math.min(1, u * 1.6);
          ctx.font = '900 ' + Math.round(f.size * pop) + 'px -apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = f.crit ? 5 : 3.5;
          ctx.strokeStyle = f.stroke;
          ctx.strokeText(f.text, f.x, f.y);
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, f.x, f.y);
          ctx.restore();
        }
      }
    };
  }

  global.RL_REGISTER = registerPart;
  global.RL_ASSETS = { create: createAssetManager };
  global.RL_JUICE = {
    PENTATONIC_HZ,
    createHitstop,
    createShake,
    createGhostBar,
    createSpring,
    createAudio,
    createVfxPool
  };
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
