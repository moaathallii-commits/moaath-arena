import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', 'www', 'android', '.git', 'vendor'].includes(e.name)) continue;
      walkFiles(p, exts, out);
    } else if (exts.some((ext) => e.name.endsWith(ext))) {
      out.push(p);
    }
  }
  return out;
}

const jsFiles = [
  ...walkFiles(path.join(ROOT, 'js'), ['.js', '.mjs']),
  ...walkFiles(path.join(ROOT, 'worker'), ['.js', '.mjs']),
  ...walkFiles(path.join(ROOT, 'scripts'), ['.js', '.mjs'])
];
if (fs.existsSync(path.join(ROOT, 'sw.js'))) jsFiles.push(path.join(ROOT, 'sw.js'));

for (const f of jsFiles) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (err) { errors.push('[SYNTAX] ' + path.relative(ROOT, f) + ': ' + String(err.stderr || err.message).slice(0, 140)); }
}

const g3d = fs.readFileSync(path.join(ROOT, 'js', 'engine3d', 'game_3d.js'), 'utf8');
if (g3d.includes('!p.isShard && !isOvercharge) this._triggerElementalSet4Proc(p.x')) {
  errors.push('[RUNTIME CRASH] game_3d.js _castContinuousLaser undeclared p');
}
if ((g3d.match(/bus\.on\('gfx:quality_changed'/g) || []).length > 1) {
  warnings.push('[DUPLICATE LISTENER] game_3d.js gfx:quality_changed');
}

const allGlbs = walkFiles(path.join(ROOT, 'assets', 'models'), ['.glb']);
for (const gFile of allGlbs) {
  const rel = path.relative(ROOT, gFile);
  const buf = fs.readFileSync(gFile);
  if (buf.length < 10240 || buf.toString('ascii', 0, 4) !== 'glTF') {
    errors.push('[INVALID GLB] ' + rel);
    continue;
  }
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  if (!gltf.images?.length && !gltf.materials?.length) {
    errors.push('[UNTEXTURED GLB] ' + rel);
  }
}

const bannedRe = new RegExp('(?:^|[^\\u0621-\\u064A])(\\u0625\\u0644\\u0647|\\u0622\\u0644\\u0647\\u0629)(?:$|[^\\u0621-\\u064A])|Raid ' + 'God|\\bgod-' + 'mode\\b', 'i');
const secretRe = new RegExp('\\b(?:' + 'ghp_' + '[A-Za-z0-9]{25,}|' + 'hf_' + '[A-Za-z0-9]{25,}|' + 'AIza' + '[0-9A-Za-z_-]{30,})\\b');
for (const f of jsFiles) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  if (rel === 'scripts/audit_repo.mjs') continue;
  const txt = fs.readFileSync(f, 'utf8');
  if (bannedRe.test(txt)) errors.push('[BANNED TERM] ' + rel);
  if (secretRe.test(txt)) errors.push('[LEAKED SECRET] ' + rel);
}

console.log(`[AUDIT] Checked ${jsFiles.length} JS/MJS files & ${allGlbs.length} GLBs | ERRORS=${errors.length} | WARNINGS=${warnings.length}`);
for (const e of errors) console.log('  [ERROR] ' + e);
for (const w of warnings) console.log('  [WARN ] ' + w);
if (errors.length > 0 || (process.argv.includes('--strict') && warnings.length > 0)) process.exit(1);
