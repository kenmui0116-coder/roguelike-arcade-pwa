#!/usr/bin/env node
'use strict';

/**
 * Roguelike Arcade PWA — Automated QA Runner (Stages 1–6 + Manifest Extractor)
 * Usage:
 *   node scripts/qa-runner.mjs \
 *     --input /path/to/exported.txt \
 *     --expected-step S01 \
 *     --expected-attempt 1 \
 *     --expected-rev 3 \
 *     --expected-path games/survivor/engine-core.js \
 *     [--manifest docs/specs/manifest_survivor.json] \
 *     [--dump-manifest docs/specs/manifest_survivor.json] \
 *     [--allow-functions] \
 *     [--write-out games/survivor/engine-core.js]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[k] = true;
    } else {
      args[k] = next;
      i++;
    }
  }
  return args;
}

// Stage 1: Sanitize Google Docs plain-text export artifacts (including U+EC02/U+EC03 caught in S00)
function sanitizeExport(raw) {
  const removed = { bom: 0, crlf: 0, nbsp: 0, zeroWidth: 0, gdocsPua: 0 };
  let out = raw;
  if (out.startsWith('\uFEFF')) { removed.bom = 1; out = out.slice(1); }
  const crMatches = out.match(/\r\n/g);
  if (crMatches) { removed.crlf = crMatches.length; out = out.replace(/\r\n/g, '\n'); }
  const nbspMatches = out.match(/\u00A0/g);
  if (nbspMatches) { removed.nbsp = nbspMatches.length; out = out.replace(/\u00A0/g, ' '); }
  const zwMatches = out.match(/[\u200B-\u200D\uFEFF]/g);
  if (zwMatches) { removed.zeroWidth = zwMatches.length; out = out.replace(/[\u200B-\u200D\uFEFF]/g, ''); }
  const puaMatches = out.match(/[\uEC02\uEC03]/g);
  if (puaMatches) { removed.gdocsPua = puaMatches.length; out = out.replace(/[\uEC02\uEC03]/g, ''); }
  return { clean: out, removed };
}

// Stage 2: Extract header metadata and BEGIN_FILE / END_FILE sentinels
function extractEnvelope(clean) {
  const step = clean.match(/^STEP:\s*(.+)$/m)?.[1]?.trim() || null;
  const attempt = clean.match(/^ATTEMPT:\s*(.+)$/m)?.[1]?.trim() || null;
  const protocolRev = clean.match(/^PROTOCOL_REV:\s*(.+)$/m)?.[1]?.trim() || null;
  const targetPath = clean.match(/^TARGET_PATH:\s*(.+)$/m)?.[1]?.trim() || null;
  const m = clean.match(/<<<BEGIN_FILE:\s*([^>\n]+)>>>\n([\s\S]*?)\n<<<END_FILE>>>/);
  return {
    step,
    attempt,
    protocolRev,
    targetPath,
    sentinelPath: m ? m[1].trim() : null,
    code: m ? m[2] : null
  };
}

// Extract inline <script> blocks from HTML (excluding external src scripts)
function extractHtmlScripts(html) {
  const scripts = [];
  const rx = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  let idx = 0;
  while ((match = rx.exec(html)) !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    scripts.push({ index: idx++, code: body });
  }
  return scripts;
}

// Stage 3: node --check syntax validation
function checkJsSyntax(code, label) {
  const tmpFile = path.join(os.tmpdir(), `rla_qa_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}.js`);
  try {
    fs.writeFileSync(tmpFile, code, 'utf8');
    execFileSync(process.execPath, ['--check', tmpFile], { stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, label };
  } catch (err) {
    const stderr = err.stderr ? err.stderr.toString('utf8') : err.message;
    return { ok: false, label, error: stderr.trim() };
  } finally {
    try { fs.unlinkSync(tmpFile); } catch {}
  }
}

// Stage 4: Scan JS outside strings/templates/comments for curly quotes or em-dash corruption
function findBadPunctuationOutsideLiterals(code) {
  const badChars = new Set(['\u201C', '\u201D', '\u2018', '\u2019', '\u2014']);
  const hits = [];
  let state = 'code'; // code | single | double | template | lineComment | blockComment
  let line = 1;
  let col = 0;
  const templateBraceStack = [];

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '\n') { line++; col = 0; } else { col++; }

    if (state === 'lineComment') {
      if (ch === '\n') state = 'code';
      continue;
    }
    if (state === 'blockComment') {
      if (ch === '*' && next === '/') { state = 'code'; i++; col++; }
      continue;
    }
    if (state === 'single') {
      if (ch === '\\') { i++; col++; continue; }
      if (ch === "'") state = 'code';
      continue;
    }
    if (state === 'double') {
      if (ch === '\\') { i++; col++; continue; }
      if (ch === '"') state = 'code';
      continue;
    }
    if (state === 'template') {
      if (ch === '\\') { i++; col++; continue; }
      if (ch === '`') { state = 'code'; continue; }
      if (ch === '$' && next === '{') {
        templateBraceStack.push(0);
        state = 'code';
        i++; col++;
      }
      continue;
    }

    // state === 'code'
    if (ch === '/' && next === '/') { state = 'lineComment'; i++; col++; continue; }
    if (ch === '/' && next === '*') { state = 'blockComment'; i++; col++; continue; }
    if (ch === "'") { state = 'single'; continue; }
    if (ch === '"') { state = 'double'; continue; }
    if (ch === '`') { state = 'template'; continue; }
    if (templateBraceStack.length > 0) {
      if (ch === '{') templateBraceStack[templateBraceStack.length - 1]++;
      else if (ch === '}') {
        if (templateBraceStack[templateBraceStack.length - 1] === 0) {
          templateBraceStack.pop();
          state = 'template';
          continue;
        }
        templateBraceStack[templateBraceStack.length - 1]--;
      }
    }

    if (badChars.has(ch)) {
      hits.push({ line, col, char: ch, hex: 'U+' + ch.codePointAt(0).toString(16).toUpperCase() });
    }
  }
  return hits;
}

// Stage 5: Forbidden patterns & root-absolute path checks
function scanForbiddenPatterns(code, isHtml) {
  const rules = [
    { name: 'external_url', rx: /https?:\/\//i },
    { name: 'todo_marker', rx: /\bTODO\b/ },
    { name: 'ellipsis_placeholder', rx: /\/\/[^\n]*\.\.\.|\/\*\*?[\s\S]*?\.\.\.[\s\S]*?\*\// },
    { name: 'cn_omitted', rx: /省略|其餘同理|同上|以此類推/ },
    { name: 'eval_call', rx: /\beval\s*\(/ },
    { name: 'new_function', rx: /\bnew\s+Function\b/ }
  ];
  if (isHtml) {
    rules.push({ name: 'root_abs_href', rx: /\bhref\s*=\s*["']\//i });
    rules.push({ name: 'root_abs_src', rx: /\bsrc\s*=\s*["']\//i });
  }
  const hits = [];
  for (const r of rules) {
    const m = code.match(r.rx);
    if (m) hits.push({ rule: r.name, snippet: m[0].slice(0, 60) });
  }
  return hits;
}

// Recursively check a data payload for disallowed functions and collect DSL effect references
function inspectDataPayload(obj, pathStr, findings) {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'function') {
    findings.functions.push(pathStr);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => inspectDataPayload(v, `${pathStr}[${i}]`, findings));
    return;
  }
  if (typeof obj === 'object') {
    if (typeof obj.effect === 'string') {
      findings.effects.push({ path: pathStr, effect: obj.effect, key: obj.key || null, trigger: obj.trigger || null });
    }
    if (typeof obj.id === 'string') {
      findings.ids.push({ path: pathStr, id: obj.id });
    }
    for (const [k, v] of Object.entries(obj)) {
      inspectDataPayload(v, `${pathStr}.${k}`, findings);
    }
  }
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.input) {
    console.error('Usage: node scripts/qa-runner.mjs --input <file> [--expected-step S01] [--expected-attempt 1] [--expected-rev 3] [--expected-path path]');
    process.exit(2);
  }

  const report = {
    input: args.input,
    stages: {},
    errors: [],
    warnings: [],
    pass: false
  };

  const raw = fs.readFileSync(args.input, 'utf8');
  const { clean, removed } = sanitizeExport(raw);
  report.stages.stage1_sanitize = { ok: true, removed };

  const env = extractEnvelope(clean);
  const envErrors = [];
  if (!env.code) envErrors.push('Missing <<<BEGIN_FILE: path>>> ... <<<END_FILE>>> sentinels (possible truncation)');
  if (args['expected-step'] && env.step !== String(args['expected-step'])) {
    envErrors.push(`STEP mismatch: got "${env.step}", expected "${args['expected-step']}"`);
  }
  if (args['expected-attempt'] && env.attempt !== String(args['expected-attempt'])) {
    envErrors.push(`ATTEMPT mismatch: got "${env.attempt}", expected "${args['expected-attempt']}"`);
  }
  if (args['expected-rev'] && env.protocolRev !== String(args['expected-rev'])) {
    envErrors.push(`PROTOCOL_REV mismatch (stale read!): got "${env.protocolRev}", expected "${args['expected-rev']}"`);
  }
  if (args['expected-path']) {
    if (env.targetPath !== args['expected-path']) {
      envErrors.push(`TARGET_PATH mismatch: got "${env.targetPath}", expected "${args['expected-path']}"`);
    }
    if (env.sentinelPath && env.sentinelPath !== args['expected-path']) {
      envErrors.push(`BEGIN_FILE path mismatch: got "${env.sentinelPath}", expected "${args['expected-path']}"`);
    }
  }
  report.stages.stage2_envelope = { ok: envErrors.length === 0, metadata: { step: env.step, attempt: env.attempt, protocolRev: env.protocolRev, targetPath: env.targetPath }, errors: envErrors };
  if (envErrors.length) {
    report.errors.push(...envErrors);
    console.log(JSON.stringify(report, null, 2));
    process.exit(1);
  }

  const code = env.code;
  const lineCount = code.split('\n').length;
  const isHtml = (env.targetPath || '').toLowerCase().endsWith('.html');
  const isJs = (env.targetPath || '').toLowerCase().endsWith('.js');
  const isEngineCore = (env.targetPath || '').endsWith('engine-core.js');
  const isDataPack = /\/data[^/]*\.js$/i.test(env.targetPath || '');

  // Stage 3: Syntax check
  const syntaxResults = [];
  if (isJs) {
    syntaxResults.push(checkJsSyntax(code, env.targetPath));
  } else if (isHtml) {
    const scripts = extractHtmlScripts(code);
    if (scripts.length === 0) syntaxResults.push({ ok: false, label: env.targetPath, error: 'No inline <script> found in HTML' });
    for (const s of scripts) {
      syntaxResults.push(checkJsSyntax(s.code, `${env.targetPath}#script[${s.index}]`));
    }
  }
  const syntaxOk = syntaxResults.every((r) => r.ok);
  report.stages.stage3_syntax = { ok: syntaxOk, lineCount, checks: syntaxResults };
  if (!syntaxOk) report.errors.push('JS syntax check failed');

  // Stage 4: Curly quote / em-dash outside literals
  const punctHits = [];
  if (isJs) {
    punctHits.push(...findBadPunctuationOutsideLiterals(code));
  } else if (isHtml) {
    for (const s of extractHtmlScripts(code)) {
      punctHits.push(...findBadPunctuationOutsideLiterals(s.code));
    }
  }
  report.stages.stage4_punctuation = { ok: punctHits.length === 0, hits: punctHits };
  if (punctHits.length) report.errors.push(`Found ${punctHits.length} curly-quote/em-dash chars outside strings/comments`);

  // Stage 5: Forbidden patterns
  const forbiddenHits = scanForbiddenPatterns(code, isHtml);
  report.stages.stage5_forbidden = { ok: forbiddenHits.length === 0, hits: forbiddenHits };
  if (forbiddenHits.length) report.errors.push(`Forbidden pattern hits: ${forbiddenHits.map((h) => h.rule).join(', ')}`);

  // Stage 6: VM load + Manifest / DSL validation
  if (isJs && syntaxOk) {
    const registered = [];
    const sandbox = {
      console,
      Math,
      Date,
      JSON,
      Number,
      String,
      Array,
      Object,
      Map,
      Set,
      window: {
        RL_REGISTER: (gameId, partName, payload) => registered.push({ gameId, partName, payload }),
        RL_BRIDGE: {
          safeNum: (v, fb = 0, min, max) => {
            const n = Number(v);
            if (!Number.isFinite(n)) return fb;
            let o = n;
            if (typeof min === 'number' && o < min) o = min;
            if (typeof max === 'number' && o > max) o = max;
            return o;
          }
        }
      }
    };
    sandbox.globalThis = sandbox;
    sandbox.self = sandbox.window;

    try {
      vm.runInNewContext(code, sandbox, { filename: env.targetPath, timeout: 3000 });
      const stage6 = { ok: true, registeredCount: registered.length };

      if (isEngineCore) {
        const manifest = sandbox.window.ENGINE_MANIFEST || sandbox.ENGINE_MANIFEST;
        if (!manifest || typeof manifest !== 'object') {
          stage6.ok = false;
          stage6.error = 'engine-core.js did not export window.ENGINE_MANIFEST';
          report.errors.push(stage6.error);
        } else {
          const reqKeys = ['gameId', 'schemaVersion', 'triggers', 'effects', 'stats', 'quotas'];
          const missingKeys = reqKeys.filter((k) => !(k in manifest));
          stage6.manifestSummary = {
            gameId: manifest.gameId,
            schemaVersion: manifest.schemaVersion,
            triggersCount: Array.isArray(manifest.triggers) ? manifest.triggers.length : 0,
            effectsCount: manifest.effects ? Object.keys(manifest.effects).length : 0,
            customEffectsCount: Array.isArray(manifest.customEffects) ? manifest.customEffects.length : 0
          };
          if (missingKeys.length) {
            stage6.ok = false;
            stage6.missingManifestKeys = missingKeys;
            report.errors.push(`ENGINE_MANIFEST missing keys: ${missingKeys.join(', ')}`);
          } else if (args['dump-manifest']) {
            fs.mkdirSync(path.dirname(args['dump-manifest']), { recursive: true });
            fs.writeFileSync(args['dump-manifest'], JSON.stringify(manifest, null, 2), 'utf8');
            stage6.dumpedManifest = args['dump-manifest'];
          }
        }
      }

      if (isDataPack) {
        if (registered.length === 0) {
          stage6.ok = false;
          stage6.error = 'Data pack did not call window.RL_REGISTER(...)';
          report.errors.push(stage6.error);
        } else {
          const findings = { functions: [], effects: [], ids: [] };
          for (const reg of registered) {
            inspectDataPayload(reg.payload, `${reg.gameId}.${reg.partName}`, findings);
          }
          stage6.registeredParts = registered.map((r) => `${r.gameId}:${r.partName}`);
          stage6.totalIds = findings.ids.length;
          stage6.totalEffects = findings.effects.length;

          // Check duplicate IDs within this pack
          const seen = new Set();
          const dups = [];
          for (const item of findings.ids) {
            if (seen.has(item.id)) dups.push(item.id);
            seen.add(item.id);
          }
          if (dups.length) {
            stage6.ok = false;
            stage6.duplicateIds = dups;
            report.errors.push(`Duplicate IDs in pack: ${dups.join(', ')}`);
          }

          if (!args['allow-functions'] && findings.functions.length > 0) {
            stage6.ok = false;
            stage6.disallowedFunctions = findings.functions;
            report.errors.push(`Data pack contains ${findings.functions.length} disallowed JS function callbacks (must be pure declarative DSL)`);
          }

          // Validate against ENGINE_MANIFEST if provided
          if (args.manifest && fs.existsSync(args.manifest)) {
            const manifest = JSON.parse(fs.readFileSync(args.manifest, 'utf8'));
            const validEffects = new Set(Object.keys(manifest.effects || {}));
            const validCustom = new Set(manifest.customEffects || []);
            const validTriggers = new Set(manifest.triggers || []);
            const badEffects = [];
            for (const ef of findings.effects) {
              if (ef.effect === 'custom') {
                if (!ef.key || !validCustom.has(ef.key)) badEffects.push({ ...ef, reason: 'unknown_custom_key' });
              } else if (!validEffects.has(ef.effect)) {
                badEffects.push({ ...ef, reason: 'unknown_effect' });
              }
              if (ef.trigger && validTriggers.size > 0 && !validTriggers.has(ef.trigger)) {
                badEffects.push({ ...ef, reason: 'unknown_trigger' });
              }
            }
            if (badEffects.length) {
              stage6.ok = false;
              stage6.invalidEffects = badEffects.slice(0, 20);
              report.errors.push(`Found ${badEffects.length} effect/trigger mismatches against ENGINE_MANIFEST`);
            }
          }
        }
      }

      report.stages.stage6_vm_schema = stage6;
    } catch (err) {
      report.stages.stage6_vm_schema = { ok: false, error: err.stack || err.message };
      report.errors.push(`VM execution failed: ${err.message}`);
    }
  }

  // Size budget warning
  if (isEngineCore && lineCount > 900) report.warnings.push(`Engine core has ${lineCount} lines (target <= 800)`);
  if (isDataPack && lineCount > 750) report.warnings.push(`Data pack has ${lineCount} lines (target 400–600)`);

  report.pass = report.errors.length === 0;

  if (report.pass && args['write-out']) {
    fs.mkdirSync(path.dirname(args['write-out']), { recursive: true });
    fs.writeFileSync(args['write-out'], code + '\n', 'utf8');
    report.writtenTo = args['write-out'];
  }

  console.log(JSON.stringify(report, null, 2));
  process.exit(report.pass ? 0 : 1);
}

main();
