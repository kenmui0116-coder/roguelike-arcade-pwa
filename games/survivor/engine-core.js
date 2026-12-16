'use strict';
(function initSurvivorCore(globalScope) {
const POOL_BULLETS = 450, POOL_ENEMIES = 280, POOL_GEMS = 240, POOL_FLOATERS = 90;
const GRID_CELL = 96, MAX_DAMAGE = 1e7, MAX_CDR = 0.65;
const ENGINE_MANIFEST = {
gameId: "survivor",
schemaVersion: 1,
triggers: ["onFire", "onHit", "onKill", "onTick", "onDash", "onUltimate", "onLevelUp", "onShrinePick"],
patterns: ["projectile", "spread", "homing", "orbit", "beam", "chain", "nova", "boomerang", "mine", "drone"],
effects: {
dealDamage: { amount: "number[0,1e7]", scaleStat: "enum" },
applySlow: { pct: "number[0.05,0.85]", duration: "number[0.2,15]" },
applyBurn: { dps: "number[1,5e5]", duration: "number[0.5,15]" },
applyShock: { pct: "number[0.05,1]", duration: "number[0.2,10]" },
applyVuln: { pct: "number[0.05,2]", duration: "number[0.5,15]" },
lifesteal: { pct: "number[0.01,0.5]", flat: "number[0,500]" },
knockback: { force: "number[0,800]" },
pierce: { count: "number[0,50]" },
split: { count: "number[1,12]", dmgRatio: "number[0.1,1]" },
buffStat: { stat: "enum", pct: "number[-0.9,10]", flat: "number[-500,5000]" },
curseTradeoff: { enemySpeedPct: "number[-0.5,3]", enemyHpPct: "number[-0.5,5]", enemyDmgPct: "number[-0.5,3]", playerStat: "enum", playerPct: "number[-0.9,5]" },
shieldGain: { amount: "number[1,5000]" },
xpMagnet: { rangeBonus: "number[10,2000]" },
reviveCharge: { count: "number[1,3]", hpPct: "number[0.1,1]" }
},
stats: ["maxHp", "atk", "atkSpeed", "critRate", "critDmg", "moveSpeed", "area", "projectileCount", "cdr", "armor", "pickupRange", "xpGain", "regen"],
quotas: { mechs: 5, weapons: 16, passives: 14, evolutions: 12, bosses: 6, shrines: 12, metaTalents: 8 },
customEffects: ["orbitalLaserSweep", "timeDilationField", "empStunNova", "mirrorClone", "blackHolePull"] };
function safeNum(val, fallback, min, max) {
if (globalScope.RL_BRIDGE && typeof globalScope.RL_BRIDGE.safeNum === "function") {
return globalScope.RL_BRIDGE.safeNum(val, fallback, min, max); }
const fb = typeof fallback === "number" && Number.isFinite(fallback) ? fallback : 0;
const n = typeof val === "number" ? val : Number(val);
if (!Number.isFinite(n)) return fb;
let res = n;
if (typeof min === "number" && Number.isFinite(min) && res < min) res = min;
if (typeof max === "number" && Number.isFinite(max) && res > max) res = max;
return res; }
function hashSeed(seed) {


if (typeof seed === "number" && Number.isFinite(seed)) return (seed >>> 0) || 1;
const str = String(seed || "survivor-default");
let h = 2166136261;
for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
return (h >>> 0) || 1; }

function createRng(seed) {
let a = hashSeed(seed);
return function nextRandom() {
a = (a + 0x6d2b79f5) | 0;
let t = Math.imul(a ^ (a >>> 15), 1 | a);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function getFallbackContent() {
return {
isVerticalSlice: true,
mechs: [{
id: "m01", name: "先鋒衛士 V-01", color: "#00f3ff", startWeapon: "w01",
baseStats: { maxHp: 140, atk: 1.0, atkSpeed: 1.0, critRate: 0.08, critDmg: 1.75, moveSpeed: 185, area: 1.0, projectileCount: 0, cdr: 0.0, armor: 2, pickupRange: 95, xpGain: 1.0, regen: 0.8 },
passiveEffect: { trigger: "onTick", effect: "buffStat", params: { stat: "atk", pct: 0.1 } },
ultimate: { name: "軌道淨化光束", cooldown: 18, effect: "custom", key: "orbitalLaserSweep", params: { damage: 160, width: 85, duration: 2.0 } }
}],
weapons: [
{
id: "w01", name: "脈衝直線雷射", pattern: "projectile", color: "#00f3ff",
baseCooldown: 0.68, baseDamage: 24, speed: 540, radius: 7, pierce: 1, range: 520,
levels: [{ level: 1, dmgMult: 1.0, count: 1, cdMult: 1.0, pierceBonus: 0 }, { level: 2, dmgMult: 1.25, count: 1, cdMult: 0.94, pierceBonus: 1 }, { level: 3, dmgMult: 1.45, count: 2, cdMult: 0.9, pierceBonus: 1 }, { level: 4, dmgMult: 1.75, count: 2, cdMult: 0.84, pierceBonus: 2 }, { level: 5, dmgMult: 2.15, count: 3, cdMult: 0.78, pierceBonus: 2 }],
onHitEffect: { trigger: "onHit", effect: "knockback", params: { force: 60 } }
},
{
id: "w02", name: "環繞電漿力場", pattern: "orbit", color: "#ff2a85",
baseCooldown: 0.25, baseDamage: 16, speed: 3.1, radius: 16, orbitRadius: 76,
levels: [{ level: 1, dmgMult: 1.0, count: 2, areaMult: 1.0 }, { level: 2, dmgMult: 1.25, count: 3, areaMult: 1.08 }, { level: 3, dmgMult: 1.5, count: 3, areaMult: 1.15 }, { level: 4, dmgMult: 1.8, count: 4, areaMult: 1.22 }, { level: 5, dmgMult: 2.2, count: 5, areaMult: 1.32 }],
onHitEffect: { trigger: "onHit", effect: "applySlow", params: { pct: 0.22, duration: 1.2 } }
},
{
id: "w03", name: "連鎖弧光閃電", pattern: "chain", color: "#ffe600",
baseCooldown: 1.15, baseDamage: 30, range: 260, chainCount: 3,
levels: [{ level: 1, dmgMult: 1.0, count: 1, chainBonus: 0, cdMult: 1.0 }, { level: 2, dmgMult: 1.2, count: 1, chainBonus: 1, cdMult: 0.94 }, { level: 3, dmgMult: 1.45, count: 2, chainBonus: 2, cdMult: 0.88 }, { level: 4, dmgMult: 1.75, count: 2, chainBonus: 3, cdMult: 0.82 }, { level: 5, dmgMult: 2.1, count: 3, chainBonus: 4, cdMult: 0.76 }],
onHitEffect: { trigger: "onHit", effect: "applyShock", params: { pct: 0.2, duration: 2.5 } } }
],
passives: [
{ id: "p01", name: "超頻電容核心", maxLevel: 5, perLevel: [{ trigger: "onTick", effect: "buffStat", params: { stat: "atkSpeed", pct: 0.08 } }, { trigger: "onTick", effect: "buffStat", params: { stat: "cdr", flat: 0.05 } }] },
{ id: "p02", name: "獵殺暴擊晶片", maxLevel: 5, perLevel: [{ trigger: "onTick", effect: "buffStat", params: { stat: "critRate", flat: 0.06 } }, { trigger: "onTick", effect: "buffStat", params: { stat: "critDmg", flat: 0.18 } }] }
],
evolutions: [{
id: "evo01", name: "終極：超新星軌道砲", weaponId: "w01", passiveId: "p01", pattern: "beam", color: "#39ff14",
baseCooldown: 0.52, baseDamage: 88, range: 640, radius: 20, pierce: 12,
customEffect: { trigger: "onFire", effect: "custom", key: "empStunNova", params: { damage: 45, radius: 110 } }
}],
bosses: [{
id: "b01", name: "深淵監視者 MK-I", hp: 1600, speed: 78, radius: 34, damage: 24, xpValue: 180, metaReward: 15, color: "#ff0055",
phases: [{ hpPct: 1.0, fireInterval: 2.4, bulletCount: 8, bulletSpeed: 190 }, { hpPct: 0.5, fireInterval: 1.5, bulletCount: 14, bulletSpeed: 235 }]
}],
shrines: [
{ id: "sh01", name: "超載血契祭壇", desc: "敵人移速 +20%，我方暴擊率 +18%、暴傷 +45%", effects: [{ trigger: "onShrinePick", effect: "curseTradeoff", params: { enemySpeedPct: 0.2, playerStat: "critRate", playerPct: 0.18 } }, { trigger: "onShrinePick", effect: "buffStat", params: { stat: "critDmg", flat: 0.45 } }] },
{ id: "sh02", name: "鋼鐵代價祭壇", desc: "敵人血量 +25%，我方攻擊力 +30%、護甲 +6", effects: [{ trigger: "onShrinePick", effect: "curseTradeoff", params: { enemyHpPct: 0.25, playerStat: "atk", playerPct: 0.3 } }, { trigger: "onShrinePick", effect: "buffStat", params: { stat: "armor", flat: 6 } }] },
{ id: "sh03", name: "重力虹吸祭壇", desc: "敵人傷害 +20%，我方拾取範圍 +120、經驗倍率 +35%", effects: [{ trigger: "onShrinePick", effect: "curseTradeoff", params: { enemyDmgPct: 0.2, playerStat: "xpGain", playerPct: 0.35 } }, { trigger: "onShrinePick", effect: "xpMagnet", params: { rangeBonus: 120 } }] }
],
metaTalents: [
{ id: "mt01", name: "奈米裝甲鍍層", maxLevel: 5, stat: "maxHp", flatPerLv: 15 },
{ id: "mt02", name: "超導武器校準", maxLevel: 5, stat: "atk", pctPerLv: 0.06 },
{ id: "mt03", name: "量子冷卻迴路", maxLevel: 5, stat: "cdr", flatPerLv: 0.03 },
{ id: "mt04", name: "緊急備份核心", maxLevel: 1, stat: "reviveCharge", flatPerLv: 1 }
] };
}
function resolveContent(drainResult) {
const p = drainResult && drainResult.isComplete ? (drainResult.accepted || drainResult.parts) : null;
if (p) {
const a = p.part_a || {}, b = p.part_b || {}, c = p.part_c || {}, fb = getFallbackContent();
const weapons = [].concat(Array.isArray(a.weapons) ? a.weapons : [], Array.isArray(b.weapons) ? b.weapons : []);
return {
isVerticalSlice: false,
mechs: Array.isArray(a.mechs) && a.mechs.length ? a.mechs : fb.mechs,
weapons: weapons.length ? weapons : fb.weapons,
passives: Array.isArray(b.passives) && b.passives.length ? b.passives : fb.passives,
evolutions: Array.isArray(c.evolutions) && c.evolutions.length ? c.evolutions : fb.evolutions,
bosses: Array.isArray(c.bosses) && c.bosses.length ? c.bosses : fb.bosses,
shrines: Array.isArray(c.shrines) && c.shrines.length ? c.shrines : fb.shrines,
metaTalents: Array.isArray(c.metaTalents) && c.metaTalents.length ? c.metaTalents : fb.metaTalents };
}
return getFallbackContent(); }
function createPool(capacity, factory) {
const items = new Array(capacity);
for (let i = 0; i < capacity; i++) items[i] = factory(i);
return items; }
function createSpatialGrid() {
let cells = Object.create(null);
return {
clear() { cells = Object.create(null); },
insert(idx, x, y) {
const key = Math.floor(x / GRID_CELL) + "," + Math.floor(y / GRID_CELL);
(cells[key] || (cells[key] = [])).push(idx);
},
query(x, y, radius, outList) {
outList.length = 0;
const r = Math.max(0, radius);
const minCx = Math.floor((x - r) / GRID_CELL), maxCx = Math.floor((x + r) / GRID_CELL);
const minCy = Math.floor((y - r) / GRID_CELL), maxCy = Math.floor((y + r) / GRID_CELL);
for (let cx = minCx; cx <= maxCx; cx++) {
for (let cy = minCy; cy <= maxCy; cy++) {
const b = cells[cx + "," + cy];
if (b && b.length) for (let i = 0; i < b.length; i++) outList.push(b[i]); }
}
return outList; }
}; }
function computeScale(elapsedSec) {
const min = Math.max(0, elapsedSec / 60);
return safeNum(1 + 0.18 * min + 0.015 * min * min, 1, 1, 1e5); }
function createGame(options) {
const opts = options || {};
const content = opts.content && Array.isArray(opts.content.weapons) ? opts.content : getFallbackContent();
const seed = opts.seed !== undefined ? opts.seed : 1337;
const rng = createRng(seed), grid = createSpatialGrid(), queryBuf = [];
const mechs = content.mechs || [];
let mech = mechs[0];
if (opts.mechId) for (let i = 0; i < mechs.length; i++) if (mechs[i].id === opts.mechId) { mech = mechs[i]; break; }
const weaponsById = Object.create(null), passivesById = Object.create(null), evolutionsById = Object.create(null);
for (let i = 0; i < content.weapons.length; i++) weaponsById[content.weapons[i].id] = content.weapons[i];
for (let i = 0; i < content.passives.length; i++) passivesById[content.passives[i].id] = content.passives[i];
for (let i = 0; i < content.evolutions.length; i++) evolutionsById[content.evolutions[i].id] = content.evolutions[i];
const bullets = createPool(POOL_BULLETS, () => ({ active: false, fromEnemy: false, pattern: "projectile", x: 0, y: 0, vx: 0, vy: 0, radius: 6, damage: 10, pierceLeft: 0, life: 0, maxLife: 1, color: "#00f3ff", weaponId: "", age: 0, returning: false, armDelay: 0, angle: 0, orbitRadius: 70, fireCd: 0, onHitEffect: null, hitTimers: Object.create(null) }));
const enemies = createPool(POOL_ENEMIES, (idx) => ({ active: false, idx: idx, isBoss: false, isElite: false, bossId: "", x: 0, y: 0, radius: 14, hp: 30, maxHp: 30, speed: 70, damage: 10, xpValue: 5, color: "#ff4466", slowPct: 0, slowTimer: 0, burnDps: 0, burnTimer: 0, shockPct: 0, shockTimer: 0, vulnPct: 0, vulnTimer: 0, fireTimer: 0, hitFlash: 0 }));
const gems = createPool(POOL_GEMS, () => ({ active: false, x: 0, y: 0, value: 5, isChest: false, magnetized: false }));
const floaters = createPool(POOL_FLOATERS, () => ({ active: false, x: 0, y: 0, vy: -28, isCrit: false, life: 0, text: "" }));
const fields = [], clones = [];
const state = {
seed: seed, elapsedSec: 0, wave: 1, scale: 1, anomalies: 0, kills: 0, metaEarned: 0,
maxSingleHit: 0, hadNonFinite: false, gameOver: false, paused: false,
nextShrineSec: 150, nextBossSec: 300, nextSpawnTimer: 0.4, nextEliteSec: 60,
pendingChoices: null, choiceType: "", input: { moveX: 0, moveY: 0, aimX: 1, aimY: 0, manualAim: false },
player: {
mechId: mech.id, x: 0, y: 0, aimX: 1, aimY: 0,
hp: mech.baseStats.maxHp || 120, maxHp: mech.baseStats.maxHp || 120, shield: 0,
level: 1, xp: 0, nextXp: 25, revives: 0, invulnTimer: 0,
dashCd: 0, dashTimer: 0, dashDirX: 1, dashDirY: 0, ultCd: 0,
stats: Object.assign({}, mech.baseStats), enemyMods: { speedPct: 0, hpPct: 0, dmgPct: 0 },
weapons: [{ id: mech.startWeapon || content.weapons[0].id, level: 1, cd: 0, evolvedId: null }],
passives: [], evolutions: [], curses: []
},
bullets: bullets, enemies: enemies, gems: gems, floaters: floaters, fields: fields, clones: clones };
const meta = opts.meta || {}, metaLevels = meta.talents || {}, talents = content.metaTalents || [];
for (let i = 0; i < talents.length; i++) {
const t = talents[i], lv = safeNum(metaLevels[t.id], 0, 0, t.maxLevel || 5);
if (lv > 0 && t.stat === "reviveCharge") state.player.revives += lv * (t.flatPerLv || 1); }
if (opts.checkpoint && typeof opts.checkpoint === "object") {
const cp = opts.checkpoint;
state.elapsedSec = safeNum(cp.elapsedSec, 0, 0, 1e6);
state.wave = safeNum(cp.wave, 1, 1, 1e5);
state.kills = safeNum(cp.kills, 0, 0, 1e9);
state.metaEarned = safeNum(cp.metaEarned, 0, 0, 1e9);
state.player.level = safeNum(cp.level, 1, 1, 9999);
state.player.xp = safeNum(cp.xp, 0, 0, 1e9);
state.player.nextXp = safeNum(cp.nextXp, 25, 10, 1e9);
state.player.maxHp = safeNum(cp.maxHp, state.player.stats.maxHp, 10, 1e7);
state.player.hp = safeNum(cp.hp, state.player.maxHp, 1, state.player.maxHp);
state.player.shield = safeNum(cp.shield, 0, 0, 1e6);
state.player.revives = safeNum(cp.revives, state.player.revives, 0, 10);
if (Array.isArray(cp.weapons) && cp.weapons.length) {
state.player.weapons = cp.weapons.slice(0, 6).map((w) => ({ id: w.id, level: safeNum(w.level, 1, 1, 5), cd: 0, evolvedId: w.evolvedId || null }));
}
if (Array.isArray(cp.passives)) state.player.passives = cp.passives.slice(0, 6).map((ps) => ({ id: ps.id, level: safeNum(ps.level, 1, 1, 5) }));
if (Array.isArray(cp.evolutions)) state.player.evolutions = cp.evolutions.slice(0, 6);
if (Array.isArray(cp.curses)) state.player.curses = cp.curses.slice(0, 30);
state.nextShrineSec = Math.floor(state.elapsedSec / 150 + 1) * 150;
state.nextBossSec = Math.floor(state.elapsedSec / 300 + 1) * 300; }
function recomputeStats(isInitial) {
const base = mech.baseStats, addB = Object.create(null), mulB = Object.create(null), keys = ENGINE_MANIFEST.stats;
for (let i = 0; i < keys.length; i++) { addB[keys[i]] = 0; mulB[keys[i]] = 1; }
for (let i = 0; i < talents.length; i++) {
const t = talents[i], lv = safeNum(metaLevels[t.id], 0, 0, t.maxLevel || 5);
if (lv > 0 && t.stat !== "reviveCharge") {
if (t.flatPerLv) addB[t.stat] = (addB[t.stat] || 0) + t.flatPerLv * lv;
if (t.pctPerLv) mulB[t.stat] = (mulB[t.stat] || 1) * (1 + t.pctPerLv * lv); }
}
for (let i = 0; i < state.player.passives.length; i++) {
const pDef = passivesById[state.player.passives[i].id];
if (!pDef || !Array.isArray(pDef.perLevel)) continue;
const lv = safeNum(state.player.passives[i].level, 1, 1, pDef.maxLevel || 5);
for (let j = 0; j < pDef.perLevel.length; j++) {
const ef = pDef.perLevel[j];
if (ef.effect === "buffStat" && ef.params) {
if (ef.params.flat) addB[ef.params.stat] = (addB[ef.params.stat] || 0) + ef.params.flat * lv;
if (ef.params.pct) mulB[ef.params.stat] = (mulB[ef.params.stat] || 1) * (1 + ef.params.pct * lv); }
} }
state.player.enemyMods.speedPct = 0; state.player.enemyMods.hpPct = 0; state.player.enemyMods.dmgPct = 0;
for (let i = 0; i < state.player.curses.length; i++) {
const effs = state.player.curses[i].effects || [];
for (let j = 0; j < effs.length; j++) {
const ef = effs[j], pr = ef.params || {};
if (ef.effect === "curseTradeoff") {
state.player.enemyMods.speedPct += safeNum(pr.enemySpeedPct, 0, -0.5, 3);
state.player.enemyMods.hpPct += safeNum(pr.enemyHpPct, 0, -0.5, 5);
state.player.enemyMods.dmgPct += safeNum(pr.enemyDmgPct, 0, -0.5, 3);
if (pr.playerStat) mulB[pr.playerStat] = (mulB[pr.playerStat] || 1) * (1 + safeNum(pr.playerPct, 0, -0.9, 5));
} else if (ef.effect === "buffStat" && pr.stat) {
if (pr.flat) addB[pr.stat] = (addB[pr.stat] || 0) + pr.flat;
if (pr.pct) mulB[pr.stat] = (mulB[pr.stat] || 1) * (1 + pr.pct);
} else if (ef.effect === "xpMagnet") { addB.pickupRange = (addB.pickupRange || 0) + safeNum(pr.rangeBonus, 0, 0, 2000); }
} }
if (mech.passiveEffect && mech.passiveEffect.effect === "buffStat" && mech.passiveEffect.params) {
const mp = mech.passiveEffect.params;
if (mp.stat && mp.pct) mulB[mp.stat] = (mulB[mp.stat] || 1) * (1 + mp.pct); }
const out = state.player.stats;
for (let i = 0; i < keys.length; i++) {
const k = keys[i], bVal = safeNum(base[k], 0, -1e4, 1e6);
out[k] = safeNum((bVal + addB[k]) * mulB[k], bVal, 0, 1e6); }
out.cdr = safeNum(out.cdr, 0, 0, MAX_CDR);
if (out.critRate > 1.0) {
const overflow = out.critRate - 1.0;
out.critRate = 1.0;
out.critDmg = safeNum(out.critDmg + overflow * 1.5, 1.75, 1.0, 20); }
const prevMax = state.player.maxHp;
state.player.maxHp = safeNum(out.maxHp, 120, 10, 1e7);
if (isInitial && !opts.checkpoint) state.player.hp = state.player.maxHp;
else if (state.player.maxHp > prevMax) state.player.hp = Math.min(state.player.maxHp, state.player.hp + (state.player.maxHp - prevMax));
else state.player.hp = Math.min(state.player.maxHp, state.player.hp);
}
recomputeStats(true);
function spawnFloater(x, y, text, isCrit) {
for (let i = 0; i < POOL_FLOATERS; i++) {
const f = floaters[i];
if (!f.active) { f.active = true; f.x = x; f.y = y; f.vy = -34; f.text = String(text); f.isCrit = !!isCrit; f.life = 0.65; return; }
} }
function spawnGem(x, y, value, isChest) {
let freeSlot = null, mergeSlot = null;
for (let i = 0; i < POOL_GEMS; i++) {
const g = gems[i];
if (!g.active) { freeSlot = g; break; }
if (!g.isChest && !mergeSlot) mergeSlot = g; }
if (freeSlot) {
freeSlot.active = true; freeSlot.x = x; freeSlot.y = y;
freeSlot.value = safeNum(value, 5, 1, 1e6); freeSlot.isChest = !!isChest; freeSlot.magnetized = false;
} else if (mergeSlot) { mergeSlot.value = safeNum(mergeSlot.value + value, 10, 1, 1e6); }
}
function spawnBullet(cfg) {
for (let i = 0; i < POOL_BULLETS; i++) {
const b = bullets[i];
if (!b.active) {
b.active = true; b.fromEnemy = !!cfg.fromEnemy; b.pattern = cfg.pattern || "projectile";
b.x = cfg.x || 0; b.y = cfg.y || 0; b.vx = cfg.vx || 0; b.vy = cfg.vy || 0;
b.radius = safeNum(cfg.radius, 6, 2, 180); b.damage = safeNum(cfg.damage, 10, 0, MAX_DAMAGE);
b.pierceLeft = safeNum(cfg.pierce, 0, 0, 50); b.life = safeNum(cfg.life, 1.5, 0.05, 30);
b.maxLife = b.life; b.color = cfg.color || "#00f3ff"; b.weaponId = cfg.weaponId || "";
b.age = 0; b.returning = false; b.armDelay = safeNum(cfg.armDelay, 0, 0, 5);
b.angle = cfg.angle || 0; b.orbitRadius = safeNum(cfg.orbitRadius, 74, 20, 260);
b.fireCd = 0; b.onHitEffect = cfg.onHitEffect || null; b.hitTimers = Object.create(null);
return b; }
}
return null; }
function applyCustomEffect(key, params, originX, originY) {
const pr = params || {};
if (key === "orbitalLaserSweep") {
fields.push({ type: "orbitalLaserSweep", x: originX, y: originY, angle: rng() * Math.PI * 2, width: safeNum(pr.width, 80, 20, 240), damage: safeNum(pr.damage, 150, 1, MAX_DAMAGE) * state.player.stats.atk, life: safeNum(pr.duration, 1.8, 0.2, 8), tickCd: 0 });
} else if (key === "timeDilationField") {
fields.push({ type: "timeDilationField", x: originX, y: originY, radius: safeNum(pr.radius, 150, 40, 400), slowPct: safeNum(pr.slowPct, 0.55, 0.1, 0.85), life: safeNum(pr.duration, 4.5, 0.5, 15), tickCd: 0 });
} else if (key === "empStunNova") {
const rad = safeNum(pr.radius, 140, 30, 400) * state.player.stats.area, dmg = safeNum(pr.damage, 60, 0, MAX_DAMAGE) * state.player.stats.atk;
grid.query(originX, originY, rad + 36, queryBuf);
for (let i = 0; i < queryBuf.length; i++) {
const e = enemies[queryBuf[i]];
if (!e.active) continue;
if ((e.x - originX) * (e.x - originX) + (e.y - originY) * (e.y - originY) <= (rad + e.radius) * (rad + e.radius)) {
damageEnemy(e, dmg, false, originX, originY);
e.slowPct = Math.max(e.slowPct, 0.75); e.slowTimer = Math.max(e.slowTimer, 1.8); }
}
} else if (key === "mirrorClone") {
clones.push({ x: originX + (rng() - 0.5) * 60, y: originY + (rng() - 0.5) * 60, life: safeNum(pr.duration, 6.0, 1, 20), fireCd: 0.2, damage: safeNum(pr.damage, 25, 1, MAX_DAMAGE) * state.player.stats.atk });
} else if (key === "blackHolePull") {
fields.push({ type: "blackHolePull", x: originX + (rng() - 0.5) * 140, y: originY + (rng() - 0.5) * 140, radius: safeNum(pr.radius, 165, 40, 380), pullForce: safeNum(pr.pullForce, 190, 20, 600), dps: safeNum(pr.dps, 42, 1, MAX_DAMAGE) * state.player.stats.atk, life: safeNum(pr.duration, 4.0, 0.5, 12), tickCd: 0 });
} }
function applyDeclaredEffect(effObj, targetEnemy, srcX, srcY) {
if (!effObj || !effObj.effect) return;
const pr = effObj.params || {}, eff = effObj.effect;
if (eff === "custom") applyCustomEffect(effObj.key, pr, srcX, srcY);
else if (eff === "dealDamage" && targetEnemy) damageEnemy(targetEnemy, safeNum(pr.amount, 15, 0, MAX_DAMAGE), false, srcX, srcY);
else if (eff === "applySlow" && targetEnemy) { targetEnemy.slowPct = Math.max(targetEnemy.slowPct, safeNum(pr.pct, 0.25, 0.05, 0.85)); targetEnemy.slowTimer = Math.max(targetEnemy.slowTimer, safeNum(pr.duration, 1.5, 0.2, 15)); }
else if (eff === "applyBurn" && targetEnemy) { targetEnemy.burnDps = Math.max(targetEnemy.burnDps, safeNum(pr.dps, 12, 1, 5e5)); targetEnemy.burnTimer = Math.max(targetEnemy.burnTimer, safeNum(pr.duration, 3.0, 0.5, 15)); }
else if (eff === "applyShock" && targetEnemy) { targetEnemy.shockPct = Math.max(targetEnemy.shockPct, safeNum(pr.pct, 0.2, 0.05, 1)); targetEnemy.shockTimer = Math.max(targetEnemy.shockTimer, safeNum(pr.duration, 2.0, 0.2, 10)); }
else if (eff === "applyVuln" && targetEnemy) { targetEnemy.vulnPct = Math.max(targetEnemy.vulnPct, safeNum(pr.pct, 0.25, 0.05, 2)); targetEnemy.vulnTimer = Math.max(targetEnemy.vulnTimer, safeNum(pr.duration, 3.0, 0.5, 15)); }
else if (eff === "lifesteal") state.player.hp = Math.min(state.player.maxHp, state.player.hp + safeNum(pr.flat, 2, 0, 500) + state.player.maxHp * safeNum(pr.pct, 0, 0, 0.5));
else if (eff === "knockback" && targetEnemy && !targetEnemy.isBoss) {
const dx = targetEnemy.x - srcX, dy = targetEnemy.y - srcY, dist = Math.hypot(dx, dy) || 1, f = safeNum(pr.force, 50, 0, 800) * 0.22;
targetEnemy.x += (dx / dist) * f; targetEnemy.y += (dy / dist) * f;
} else if (eff === "shieldGain") state.player.shield = Math.min(state.player.maxHp, state.player.shield + safeNum(pr.amount, 10, 1, 5000));
else if (eff === "split" && targetEnemy) {
const cnt = Math.min(6, safeNum(pr.count, 2, 1, 12)), ratio = safeNum(pr.dmgRatio, 0.5, 0.1, 1);
for (let k = 0; k < cnt; k++) {
const ang = (Math.PI * 2 * k) / cnt + rng() * 0.3;
spawnBullet({ x: targetEnemy.x, y: targetEnemy.y, vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320, damage: 14 * state.player.stats.atk * ratio, radius: 5, life: 0.6, color: "#39ff14" });
} }
}
function damageEnemy(enemy, rawDmg, canCrit, srcX, srcY) {
if (!enemy || !enemy.active) return 0;
let dmg = safeNum(rawDmg, 0, 0, MAX_DAMAGE), isCrit = false;
if (canCrit && rng() < state.player.stats.critRate) { isCrit = true; dmg *= state.player.stats.critDmg; }
if (enemy.vulnTimer > 0) dmg *= (1 + enemy.vulnPct);
if (enemy.shockTimer > 0) dmg *= (1 + enemy.shockPct);
dmg = safeNum(dmg, 0, 0, MAX_DAMAGE);
if (!Number.isFinite(dmg)) { state.hadNonFinite = true; dmg = 0; }
if (dmg > state.maxSingleHit) state.maxSingleHit = dmg;
enemy.hp -= dmg; enemy.hitFlash = 0.12;
if (dmg >= 1) spawnFloater(enemy.x, enemy.y - enemy.radius, Math.round(dmg), isCrit);
if (enemy.hp <= 0) {
enemy.active = false; state.kills += 1;
spawnGem(enemy.x, enemy.y, enemy.xpValue, enemy.isBoss || enemy.isElite);
if (enemy.isBoss) state.metaEarned += 15; }
return dmg; }
function findNearestEnemy(x, y, maxRange) {
let best = null, bestD2 = maxRange * maxRange;
for (let i = 0; i < POOL_ENEMIES; i++) {
const e = enemies[i];
if (!e.active) continue;
const d2 = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y);
if (d2 < bestD2) { bestD2 = d2; best = e; } }
return best; }
function fireWeapon(slot) {
const evo = slot.evolvedId ? evolutionsById[slot.evolvedId] : null;
const def = evo || weaponsById[slot.id];
if (!def) return;
const lvIdx = Math.min(Math.max(0, (slot.level || 1) - 1), (def.levels ? def.levels.length - 1 : 0));
const lvSpec = def.levels && def.levels[lvIdx] ? def.levels[lvIdx] : {};
const stats = state.player.stats;
const baseDmg = safeNum(def.baseDamage, 15, 1, 1e6) * safeNum(lvSpec.dmgMult, 1, 0.1, 20) * stats.atk;
const count = Math.max(1, Math.round(safeNum(lvSpec.count, 1, 1, 20) + stats.projectileCount));
const area = safeNum(stats.area, 1, 0.3, 6) * safeNum(lvSpec.areaMult, 1, 0.5, 4);
const pierce = safeNum(def.pierce, 0, 0, 50) + safeNum(lvSpec.pierceBonus, 0, 0, 30);
const pattern = def.pattern || "projectile", px = state.player.x, py = state.player.y;
let aimAngle = Math.atan2(state.player.aimY, state.player.aimX);
if (!state.input.manualAim) {
const nearest = findNearestEnemy(px, py, 560);
if (nearest) aimAngle = Math.atan2(nearest.y - py, nearest.x - px); }
if (evo && evo.customEffect) applyDeclaredEffect(evo.customEffect, null, px, py);
if (pattern === "projectile" || pattern === "spread" || pattern === "homing" || pattern === "boomerang") {
const spd = safeNum(def.speed, pattern === "homing" ? 330 : 480, 80, 1400);
const total = pattern === "spread" ? Math.max(3, count + 2) : count;
const arc = pattern === "spread" ? 0.65 : (pattern === "homing" ? 0.35 : 0.1);
for (let k = 0; k < total; k++) {
const ang = pattern === "spread" ? aimAngle - arc / 2 + (arc * k) / Math.max(1, total - 1) : aimAngle + (k - (total - 1) / 2) * arc;
spawnBullet({
pattern: pattern, x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
damage: pattern === "spread" ? baseDmg * 0.78 : baseDmg,
radius: safeNum(def.radius, pattern === "boomerang" ? 13 : 7, 2, 60) * area,
pierce: pattern === "boomerang" ? 25 : (pattern === "homing" ? 0 : pierce),
life: pattern === "homing" ? 2.2 : (pattern === "boomerang" ? 1.6 : (pattern === "spread" ? 0.85 : 1.3)),
color: def.color, weaponId: def.id, onHitEffect: def.onHitEffect });
}
} else if (pattern === "orbit" || pattern === "drone") {
let activeCnt = 0;
for (let i = 0; i < POOL_BULLETS; i++) if (bullets[i].active && bullets[i].pattern === pattern && bullets[i].weaponId === def.id) activeCnt++;
for (let k = 0; k < count - activeCnt; k++) {
spawnBullet({
pattern: pattern, x: px, y: py, damage: pattern === "drone" ? baseDmg * 0.65 : baseDmg,
radius: safeNum(def.radius, pattern === "drone" ? 10 : 14, 6, 45) * area,
orbitRadius: safeNum(def.orbitRadius, pattern === "drone" ? 56 : 76, 30, 220) * area,
angle: (Math.PI * 2 * (activeCnt + k)) / count, pierce: 50, life: pattern === "drone" ? 8.0 : 3.2,
color: def.color, weaponId: def.id, onHitEffect: def.onHitEffect });
}
} else if (pattern === "beam") {
const range = safeNum(def.range, 560, 100, 1200) * area, beamW = safeNum(def.radius, 18, 6, 80) * area;
const dirX = Math.cos(aimAngle), dirY = Math.sin(aimAngle);
for (let i = 0; i < POOL_ENEMIES; i++) {
const e = enemies[i];
if (!e.active) continue;
const rx = e.x - px, ry = e.y - py, proj = rx * dirX + ry * dirY;
if (proj >= -e.radius && proj <= range && Math.abs(rx * -dirY + ry * dirX) <= beamW + e.radius) damageEnemy(e, baseDmg, true, px, py);
}
spawnBullet({ pattern: "beam", x: px + dirX * range * 0.5, y: py + dirY * range * 0.5, vx: dirX, vy: dirY, damage: 0, radius: beamW, life: 0.16, color: def.color, weaponId: def.id });
} else if (pattern === "chain") {
const maxJump = safeNum(def.chainCount, 3, 1, 15) + safeNum(lvSpec.chainBonus, 0, 0, 10), range = safeNum(def.range, 260, 80, 600) * area;
let currX = px, currY = py;
const hitSet = Object.create(null);
for (let hop = 0; hop < maxJump; hop++) {
let nextTarget = null, bestD2 = range * range;
grid.query(currX, currY, range, queryBuf);
for (let q = 0; q < queryBuf.length; q++) {
const e = enemies[queryBuf[q]];
if (!e.active || hitSet[e.idx]) continue;
const d2 = (e.x - currX) * (e.x - currX) + (e.y - currY) * (e.y - currY);
if (d2 < bestD2) { bestD2 = d2; nextTarget = e; } }
if (!nextTarget) break;
hitSet[nextTarget.idx] = true;
damageEnemy(nextTarget, baseDmg * Math.pow(0.9, hop), true, currX, currY);
if (def.onHitEffect) applyDeclaredEffect(def.onHitEffect, nextTarget, currX, currY);
currX = nextTarget.x; currY = nextTarget.y; }
} else if (pattern === "nova") {
const rad = safeNum(def.range, 130, 40, 450) * area;
grid.query(px, py, rad + 40, queryBuf);
for (let q = 0; q < queryBuf.length; q++) {
const e = enemies[queryBuf[q]];
if (!e.active) continue;
if ((e.x - px) * (e.x - px) + (e.y - py) * (e.y - py) <= (rad + e.radius) * (rad + e.radius)) {
damageEnemy(e, baseDmg, true, px, py);
if (def.onHitEffect) applyDeclaredEffect(def.onHitEffect, e, px, py); }
}
spawnBullet({ pattern: "nova", x: px, y: py, damage: 0, radius: rad, life: 0.25, color: def.color, weaponId: def.id });
} else if (pattern === "mine") {
for (let k = 0; k < count; k++) {
const ang = rng() * Math.PI * 2, dist = 35 + rng() * 65;
spawnBullet({ pattern: "mine", x: px + Math.cos(ang) * dist, y: py + Math.sin(ang) * dist, damage: baseDmg * 1.4, radius: 36 * area, armDelay: 0.35, life: 9.0, color: def.color, weaponId: def.id, onHitEffect: def.onHitEffect });
} }
}
function buildLevelChoices(chestOnly) {
const pool = [], pWeapons = state.player.weapons, pPassives = state.player.passives;
for (let i = 0; i < pWeapons.length; i++) {
const wSlot = pWeapons[i];
if (!wSlot.evolvedId && wSlot.level >= 5) {
for (let j = 0; j < content.evolutions.length; j++) {
const ev = content.evolutions[j];
if (ev.weaponId === wSlot.id && pPassives.some((p) => p.id === ev.passiveId)) pool.push({ kind: "evolve", id: ev.id, weaponId: wSlot.id, label: ev.name });
} }
}
if (!chestOnly || !pool.length) {
for (let i = 0; i < content.weapons.length; i++) {
const w = content.weapons[i], owned = pWeapons.find((s) => s.id === w.id);
if (owned && owned.level < 5 && !owned.evolvedId) pool.push({ kind: "weapon", id: w.id, nextLevel: owned.level + 1, label: w.name + " Lv." + (owned.level + 1) });
else if (!owned && pWeapons.length < 6) pool.push({ kind: "weapon", id: w.id, nextLevel: 1, label: "新武器：" + w.name });
}
for (let i = 0; i < content.passives.length; i++) {
const p = content.passives[i], owned = pPassives.find((s) => s.id === p.id);
if (owned && owned.level < (p.maxLevel || 5)) pool.push({ kind: "passive", id: p.id, nextLevel: owned.level + 1, label: p.name + " Lv." + (owned.level + 1) });
else if (!owned && pPassives.length < 6) pool.push({ kind: "passive", id: p.id, nextLevel: 1, label: "新插件：" + p.name });
} }
if (!pool.length) pool.push({ kind: "heal", id: "heal_pack", label: "緊急修復 +35% HP" });
const picks = [];
while (picks.length < 3 && pool.length > 0) picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
state.pendingChoices = picks;
state.choiceType = chestOnly ? "chest" : "levelup"; }
function buildShrineChoices() {
const copy = (content.shrines || []).slice(), picks = [];
while (picks.length < 3 && copy.length > 0) {
const s = copy.splice(Math.floor(rng() * copy.length), 1)[0];
picks.push({ kind: "shrine", id: s.id, label: s.name, desc: s.desc, shrine: s }); }
if (picks.length) { state.pendingChoices = picks; state.choiceType = "shrine"; } }
function pickChoice(index) {
if (!state.pendingChoices || !state.pendingChoices.length) return false;
const ch = state.pendingChoices[Math.max(0, Math.min(state.pendingChoices.length - 1, index | 0))];
if (ch.kind === "evolve") {
const w = state.player.weapons.find((s) => s.id === ch.weaponId);
if (w) { w.evolvedId = ch.id; state.player.evolutions.push(ch.id); }
} else if (ch.kind === "weapon") {
const owned = state.player.weapons.find((s) => s.id === ch.id);
if (owned) owned.level = ch.nextLevel; else state.player.weapons.push({ id: ch.id, level: 1, cd: 0, evolvedId: null });
} else if (ch.kind === "passive") {
const owned = state.player.passives.find((s) => s.id === ch.id);
if (owned) owned.level = ch.nextLevel; else state.player.passives.push({ id: ch.id, level: 1 });
recomputeStats();
} else if (ch.kind === "shrine" && ch.shrine) {
state.player.curses.push(ch.shrine);
recomputeStats();
} else if (ch.kind === "heal") {
state.player.hp = Math.min(state.player.maxHp, state.player.hp + state.player.maxHp * 0.35); }
state.pendingChoices = null; state.choiceType = "";
return true; }
function spawnEnemy(isBoss, isElite) {
for (let i = 0; i < POOL_ENEMIES; i++) {
const e = enemies[i];
if (!e.active) {
const ang = rng() * Math.PI * 2, dist = isBoss ? 360 : 380 + rng() * 140, sc = state.scale, anomalyMult = 1 + state.anomalies * 0.2;
e.active = true; e.isBoss = !!isBoss; e.isElite = !!isElite;
e.x = state.player.x + Math.cos(ang) * dist; e.y = state.player.y + Math.sin(ang) * dist;
e.slowPct = 0; e.slowTimer = 0; e.burnDps = 0; e.burnTimer = 0; e.shockPct = 0; e.shockTimer = 0; e.vulnPct = 0; e.vulnTimer = 0; e.hitFlash = 0;
if (isBoss) {
const bList = content.bosses || [], bDef = bList[Math.floor(rng() * bList.length)] || { id: "b01", hp: 1500, speed: 78, radius: 34, damage: 22, xpValue: 160, color: "#ff0055" };
e.bossId = bDef.id;
e.maxHp = safeNum(bDef.hp * sc * anomalyMult * (1 + state.player.enemyMods.hpPct), 1500, 100, 1e8);
e.hp = e.maxHp; e.speed = safeNum(bDef.speed * (1 + state.player.enemyMods.speedPct), 75, 20, 420);
e.radius = bDef.radius || 34; e.damage = safeNum(bDef.damage * sc * (1 + state.player.enemyMods.dmgPct), 20, 1, 1e6);
e.xpValue = bDef.xpValue || 160; e.color = bDef.color || "#ff0055"; e.fireTimer = 1.5;
} else {
const baseHp = isElite ? 160 : 28;
e.bossId = "";
e.maxHp = safeNum(baseHp * sc * anomalyMult * (1 + state.player.enemyMods.hpPct), 28, 5, 1e7);
e.hp = e.maxHp; e.speed = safeNum((isElite ? 92 : 76 + rng() * 24) * (1 + state.player.enemyMods.speedPct), 80, 20, 420);
e.radius = isElite ? 21 : 13; e.damage = safeNum((isElite ? 16 : 9) * sc * (1 + state.player.enemyMods.dmgPct), 10, 1, 1e6);
e.xpValue = isElite ? 32 : 6; e.color = isElite ? "#bb44ff" : "#ff4466"; e.fireTimer = 0; }
return e; }
}
return null; }
function applyPlayerDamage(amount) {
const p = state.player;
let rem = safeNum(amount, 1, 0, MAX_DAMAGE);
if (p.shield > 0) { const ab = Math.min(p.shield, rem); p.shield -= ab; rem -= ab; }
p.hp -= rem;
if (p.hp <= 0) {
if (p.revives > 0) { p.revives -= 1; p.hp = p.maxHp * 0.5; p.invulnTimer = 2.0; }
else { p.hp = 0; state.gameOver = true; } }
}
function setInput(inp, moveY, aimX, aimY, manualAim) {
if (typeof inp === "number") {
state.input.moveX = safeNum(inp, 0, -1, 1); state.input.moveY = safeNum(moveY, 0, -1, 1);
if (manualAim) { state.input.manualAim = true; state.input.aimX = safeNum(aimX, 1, -1, 1); state.input.aimY = safeNum(aimY, 0, -1, 1); }
else state.input.manualAim = false;
return; }
if (!inp) return;
state.input.moveX = safeNum(inp.moveX, 0, -1, 1); state.input.moveY = safeNum(inp.moveY, 0, -1, 1);
if (inp.manualAim) { state.input.manualAim = true; state.input.aimX = safeNum(inp.aimX, 1, -1, 1); state.input.aimY = safeNum(inp.aimY, 0, -1, 1); }
else state.input.manualAim = false; }
function triggerDash() {
if (state.gameOver || state.player.dashCd > 0) return false;
const mx = state.input.moveX, my = state.input.moveY, mag = Math.hypot(mx, my);
state.player.dashDirX = mag > 0.05 ? mx / mag : (state.player.aimX || 1);
state.player.dashDirY = mag > 0.05 ? my / mag : (state.player.aimY || 0);
state.player.dashTimer = 0.18; state.player.invulnTimer = Math.max(state.player.invulnTimer, 0.25);
state.player.dashCd = Math.max(1.2, 3.2 * (1 - state.player.stats.cdr));
return true; }
function triggerUltimate() {
if (state.gameOver || state.player.ultCd > 0) return false;
const ult = mech.ultimate || { cooldown: 18, effect: "custom", key: "orbitalLaserSweep", params: { damage: 150 } };
applyDeclaredEffect(ult, null, state.player.x, state.player.y);
state.player.ultCd = Math.max(4, safeNum(ult.cooldown, 18, 4, 60) * (1 - state.player.stats.cdr));
return true; }
function step(rawDt) {
if (state.gameOver || state.paused || state.pendingChoices) return;
const dt = safeNum(rawDt, 0.016, 0.001, 0.1), p = state.player;
state.elapsedSec += dt; state.scale = computeScale(state.elapsedSec);
state.anomalies = Math.floor(state.elapsedSec / 300); state.wave = 1 + Math.floor(state.elapsedSec / 30);
if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
if (p.ultCd > 0) p.ultCd = Math.max(0, p.ultCd - dt);
if (p.stats.regen > 0 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.stats.regen * dt);
if (p.dashTimer > 0) {
p.dashTimer = Math.max(0, p.dashTimer - dt);
p.x += p.dashDirX * p.stats.moveSpeed * 2.9 * dt; p.y += p.dashDirY * p.stats.moveSpeed * 2.9 * dt;
} else {
const mag = Math.hypot(state.input.moveX, state.input.moveY);
if (mag > 0.01) {
const nx = state.input.moveX / Math.max(1, mag), ny = state.input.moveY / Math.max(1, mag);
p.x += nx * p.stats.moveSpeed * dt; p.y += ny * p.stats.moveSpeed * dt;
if (!state.input.manualAim) { p.aimX = nx; p.aimY = ny; } }
}
if (state.input.manualAim) {
const am = Math.hypot(state.input.aimX, state.input.aimY);
if (am > 0.01) { p.aimX = state.input.aimX / am; p.aimY = state.input.aimY / am; } }
if (state.elapsedSec >= state.nextShrineSec) { state.nextShrineSec += 150; buildShrineChoices(); if (state.pendingChoices) return; }
if (state.elapsedSec >= state.nextBossSec) { state.nextBossSec += 300; spawnEnemy(true, false); }
if (state.elapsedSec >= state.nextEliteSec) { state.nextEliteSec += 60; spawnEnemy(false, true); }
if ((state.nextSpawnTimer -= dt) <= 0) { state.nextSpawnTimer = Math.max(0.14, 0.9 - state.elapsedSec * 0.0012); spawnEnemy(false, false); }
grid.clear();
for (let i = 0; i < POOL_ENEMIES; i++) if (enemies[i].active) grid.insert(i, enemies[i].x, enemies[i].y);
for (let i = 0; i < p.weapons.length; i++) {
const slot = p.weapons[i];
if ((slot.cd -= dt) <= 0) {
const def = (slot.evolvedId ? evolutionsById[slot.evolvedId] : null) || weaponsById[slot.id];
const lvIdx = Math.min(Math.max(0, slot.level - 1), (def && def.levels ? def.levels.length - 1 : 0));
const cdMult = def && def.levels && def.levels[lvIdx] ? safeNum(def.levels[lvIdx].cdMult, 1, 0.2, 2) : 1;
slot.cd = Math.max(0.08, ((def ? safeNum(def.baseCooldown, 0.8, 0.1, 10) : 0.8) * cdMult * (1 - p.stats.cdr)) / Math.max(0.2, p.stats.atkSpeed));
fireWeapon(slot); }
}
for (let i = fields.length - 1; i >= 0; i--) {
const f = fields[i];
f.life -= dt; f.tickCd -= dt;
if (f.life <= 0) { fields.splice(i, 1); continue; }
if (f.type === "orbitalLaserSweep") {
f.angle += 2.1 * dt;
if (f.tickCd <= 0) {
f.tickCd = 0.2;
const dx = Math.cos(f.angle), dy = Math.sin(f.angle);
for (let k = 0; k < POOL_ENEMIES; k++) {
const e = enemies[k];
if (e.active && Math.abs((e.x - p.x) * -dy + (e.y - p.y) * dx) <= f.width * 0.5 + e.radius) damageEnemy(e, f.damage * 0.25, true, p.x, p.y);
} }
} else if (f.type === "timeDilationField") {
grid.query(f.x, f.y, f.radius, queryBuf);
for (let q = 0; q < queryBuf.length; q++) {
const e = enemies[queryBuf[q]];
if (e.active) { e.slowPct = Math.max(e.slowPct, f.slowPct); e.slowTimer = Math.max(e.slowTimer, 0.25); }
}
} else if (f.type === "blackHolePull") {
grid.query(f.x, f.y, f.radius, queryBuf);
for (let q = 0; q < queryBuf.length; q++) {
const e = enemies[queryBuf[q]];
if (!e.active) continue;
const dx = f.x - e.x, dy = f.y - e.y, dist = Math.hypot(dx, dy) || 1;
if (dist <= f.radius && !e.isBoss) { e.x += (dx / dist) * f.pullForce * dt; e.y += (dy / dist) * f.pullForce * dt; }
if (f.tickCd <= 0 && dist <= f.radius * 0.75) damageEnemy(e, f.dps * 0.25, false, f.x, f.y); }
if (f.tickCd <= 0) f.tickCd = 0.25; }
}
for (let i = clones.length - 1; i >= 0; i--) {
const cl = clones[i];
cl.life -= dt; cl.fireCd -= dt;
if (cl.life <= 0) { clones.splice(i, 1); continue; }
if (cl.fireCd <= 0) {
cl.fireCd = 0.45;
const target = findNearestEnemy(cl.x, cl.y, 400);
if (target) {
const ang = Math.atan2(target.y - cl.y, target.x - cl.x);
spawnBullet({ x: cl.x, y: cl.y, vx: Math.cos(ang) * 460, vy: Math.sin(ang) * 460, damage: cl.damage, radius: 6, life: 1.0, color: "#00ffcc" });
} }
}
for (let i = 0; i < POOL_BULLETS; i++) {
const b = bullets[i];
if (!b.active) continue;
b.age += dt; b.life -= dt;
if (b.life <= 0) { b.active = false; continue; }
if (b.fromEnemy) {
b.x += b.vx * dt; b.y += b.vy * dt;
if ((b.x - p.x) * (b.x - p.x) + (b.y - p.y) * (b.y - p.y) <= (b.radius + 14) * (b.radius + 14)) {
b.active = false;
if (p.invulnTimer <= 0) applyPlayerDamage(Math.max(1, b.damage - p.stats.armor)); }
continue; }
if (b.pattern === "beam" || b.pattern === "nova") continue;
if (b.pattern === "orbit" || b.pattern === "drone") {
b.angle += (b.pattern === "orbit" ? 3.2 : 1.4) * dt;
b.x = p.x + Math.cos(b.angle) * b.orbitRadius; b.y = p.y + Math.sin(b.angle) * b.orbitRadius;
if (b.pattern === "drone") {
if ((b.fireCd -= dt) <= 0) {
b.fireCd = 0.55;
const tgt = findNearestEnemy(b.x, b.y, 340);
if (tgt) {
const ang = Math.atan2(tgt.y - b.y, tgt.x - b.x);
spawnBullet({ x: b.x, y: b.y, vx: Math.cos(ang) * 440, vy: Math.sin(ang) * 440, damage: b.damage, radius: 5, life: 0.9, color: b.color });
} }
continue; }
} else if (b.pattern === "homing") {
const tgt = findNearestEnemy(b.x, b.y, 420);
if (tgt) {
const desired = Math.atan2(tgt.y - b.y, tgt.x - b.x), spd = Math.hypot(b.vx, b.vy) || 320, cur = Math.atan2(b.vy, b.vx);
let diff = desired - cur;
while (diff > Math.PI) diff -= Math.PI * 2;
while (diff < -Math.PI) diff += Math.PI * 2;
const nextAng = cur + Math.max(-5 * dt, Math.min(5 * dt, diff));
b.vx = Math.cos(nextAng) * spd; b.vy = Math.sin(nextAng) * spd; }
b.x += b.vx * dt; b.y += b.vy * dt;
} else if (b.pattern === "boomerang") {
if (!b.returning && b.age >= b.maxLife * 0.45) b.returning = true;
if (b.returning) {
const dx = p.x - b.x, dy = p.y - b.y, dist = Math.hypot(dx, dy) || 1;
b.vx = (dx / dist) * 440; b.vy = (dy / dist) * 440;
if (dist < 18) { b.active = false; continue; } }
b.x += b.vx * dt; b.y += b.vy * dt;
} else if (b.pattern === "mine") {
if (b.armDelay > 0) { b.armDelay -= dt; continue; }
} else { b.x += b.vx * dt; b.y += b.vy * dt; }
grid.query(b.x, b.y, b.radius + 36, queryBuf);
for (let q = 0; q < queryBuf.length; q++) {
const e = enemies[queryBuf[q]];
if (!e.active) continue;
const rSum = e.radius + b.radius;
if ((e.x - b.x) * (e.x - b.x) + (e.y - b.y) * (e.y - b.y) <= rSum * rSum) {
if (b.pattern === "mine") {
for (let m = 0; m < queryBuf.length; m++) if (enemies[queryBuf[m]].active) damageEnemy(enemies[queryBuf[m]], b.damage, true, b.x, b.y);
b.active = false; break; }
const lastHit = b.hitTimers[e.idx];
const hitInterval = b.pattern === "orbit" ? 0.25 : 0.35;
if (lastHit !== undefined && state.elapsedSec - lastHit < hitInterval) continue;
b.hitTimers[e.idx] = state.elapsedSec;
damageEnemy(e, b.damage, true, b.x, b.y);
if (b.onHitEffect) applyDeclaredEffect(b.onHitEffect, e, b.x, b.y);
if (b.pattern !== "orbit") { if (b.pierceLeft > 0) b.pierceLeft -= 1; else { b.active = false; break; } }
} }
}
for (let i = 0; i < POOL_ENEMIES; i++) {
const e = enemies[i];
if (!e.active) continue;
if (e.slowTimer > 0) e.slowTimer -= dt; else e.slowPct = 0;
if (e.shockTimer > 0) e.shockTimer -= dt; else e.shockPct = 0;
if (e.vulnTimer > 0) e.vulnTimer -= dt; else e.vulnPct = 0;
if (e.hitFlash > 0) e.hitFlash -= dt;
if (e.burnTimer > 0) { e.burnTimer -= dt; damageEnemy(e, e.burnDps * dt, false, e.x, e.y); if (!e.active) continue; }
const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, effSpd = e.speed * (1 - e.slowPct);
e.x += (dx / dist) * effSpd * dt; e.y += (dy / dist) * effSpd * dt;
if (e.isBoss && (e.fireTimer -= dt) <= 0) {
const p2 = e.hp < e.maxHp * 0.5;
e.fireTimer = p2 ? 1.5 : 2.4;
const cnt = p2 ? 14 : 8, bSpd = p2 ? 235 : 190;
for (let k = 0; k < cnt; k++) {
const ang = (Math.PI * 2 * k) / cnt + state.elapsedSec;
spawnBullet({ fromEnemy: true, x: e.x, y: e.y, vx: Math.cos(ang) * bSpd, vy: Math.sin(ang) * bSpd, damage: e.damage * 0.75, radius: 7, life: 4.0, color: "#ff0055" });
} }
if (dist <= e.radius + 14 && p.invulnTimer <= 0) { applyPlayerDamage(Math.max(1, e.damage - p.stats.armor)); p.invulnTimer = 0.35; }
}
const pickR2 = p.stats.pickupRange * p.stats.pickupRange;
for (let i = 0; i < POOL_GEMS; i++) {
const g = gems[i];
if (!g.active) continue;
const dx = p.x - g.x, dy = p.y - g.y, d2 = dx * dx + dy * dy;
if (d2 <= pickR2) g.magnetized = true;
if (g.magnetized) {
const d = Math.sqrt(d2) || 1;
g.x += (dx / d) * 440 * dt; g.y += (dy / d) * 440 * dt;
if (d <= 20) {
g.active = false; p.xp += g.value * p.stats.xpGain;
if (g.isChest) { buildLevelChoices(true); if (state.pendingChoices) break; }
if (p.xp >= p.nextXp) {
p.xp -= p.nextXp; p.level += 1; p.nextXp = Math.round(25 + p.level * 14 + p.level * p.level * 1.8);
buildLevelChoices(false); break; }
} }
}
for (let i = 0; i < POOL_FLOATERS; i++) {
const f = floaters[i];
if (f.active) { f.life -= dt; f.y += f.vy * dt; if (f.life <= 0) f.active = false; } }
}
function serializeCheckpoint() {
const p = state.player;
return {
schemaVersion: ENGINE_MANIFEST.schemaVersion, seed: state.seed, elapsedSec: Math.round(state.elapsedSec * 100) / 100,
wave: state.wave, mechId: p.mechId, hp: Math.round(p.hp), maxHp: Math.round(p.maxHp), shield: Math.round(p.shield),
level: p.level, xp: Math.round(p.xp), nextXp: p.nextXp, revives: p.revives,
weapons: p.weapons.map((w) => ({ id: w.id, level: w.level, cd: Math.max(0, Math.round((w.cd || 0) * 100) / 100), evolvedId: w.evolvedId || null })),
passives: p.passives.map((ps) => ({ id: ps.id, level: ps.level })), evolutions: p.evolutions.slice(),
curses: p.curses.map((c) => ({ id: c.id, name: c.name, effects: c.effects })), kills: state.kills, metaEarned: state.metaEarned
}; }
return { state: state, setInput: setInput, triggerDash: triggerDash, triggerUltimate: triggerUltimate, pickChoice: pickChoice, step: step, serializeCheckpoint: serializeCheckpoint };
}
function runHeadlessSim(seed, durationSec, mechId, content) {
const dur = safeNum(durationSec, 120, 1, 7200), sim = createGame({ seed: seed, mechId: mechId, content: content });
const dt = 0.05, steps = Math.floor(dur / dt);
for (let s = 0; s < steps; s++) {
if (sim.state.gameOver) break;
if (sim.state.pendingChoices) {
let bestIdx = 0;
for (let c = 0; c < sim.state.pendingChoices.length; c++) if (sim.state.pendingChoices[c].kind === "evolve") { bestIdx = c; break; }
sim.pickChoice(bestIdx); }
const p = sim.state.player;
let nearestEnemy = null, minED2 = 1e9;
for (let i = 0; i < POOL_ENEMIES; i++) {
const e = sim.state.enemies[i];
if (!e.active) continue;
const d2 = (e.x - p.x) * (e.x - p.x) + (e.y - p.y) * (e.y - p.y);
if (d2 < minED2) { minED2 = d2; nearestEnemy = e; } }
let mx = 0, my = 0;
if (nearestEnemy && minED2 < 140 * 140) {
const dx = p.x - nearestEnemy.x, dy = p.y - nearestEnemy.y, d = Math.hypot(dx, dy) || 1;
mx = dx / d; my = dy / d;
if (minED2 < 65 * 65) sim.triggerDash();
} else {
let nearestGem = null, minGD2 = 1e9;
for (let i = 0; i < POOL_GEMS; i++) {
const g = sim.state.gems[i];
if (!g.active) continue;
const d2 = (g.x - p.x) * (g.x - p.x) + (g.y - p.y) * (g.y - p.y);
if (d2 < minGD2) { minGD2 = d2; nearestGem = g; } }
if (nearestGem) { const dx = nearestGem.x - p.x, dy = nearestGem.y - p.y, d = Math.hypot(dx, dy) || 1; mx = dx / d; my = dy / d; }
else { mx = Math.cos(s * 0.05); my = Math.sin(s * 0.05); } }
sim.setInput({ moveX: mx, moveY: my, manualAim: false });
if (s % 40 === 0) sim.triggerUltimate();
sim.step(dt); }
const st = sim.state, nums = [st.elapsedSec, st.kills, st.player.level, st.maxSingleHit, st.scale, st.player.hp];
for (let i = 0; i < nums.length; i++) if (!Number.isFinite(nums[i])) st.hadNonFinite = true;
return {
survivedSec: Math.round(st.elapsedSec * 100) / 100, kills: st.kills, level: st.player.level,
maxSingleHit: Math.round(st.maxSingleHit), finalScale: Math.round(st.scale * 1000) / 1000,
hadNonFinite: st.hadNonFinite, gameOver: st.gameOver };
}
globalScope.ENGINE_MANIFEST = ENGINE_MANIFEST;
globalScope.SURVIVOR_CORE = {
createRng: createRng, safeNum: safeNum, getFallbackContent: getFallbackContent,
resolveContent: resolveContent, createGame: createGame, runHeadlessSim: runHeadlessSim };
if (typeof module !== "undefined" && module.exports) {
module.exports = { ENGINE_MANIFEST: ENGINE_MANIFEST, SURVIVOR_CORE: globalScope.SURVIVOR_CORE }; }
})(typeof window !== "undefined" ? window : globalThis);
