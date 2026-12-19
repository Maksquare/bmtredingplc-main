import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const standaloneDir = path.join(rootDir, '.next', 'standalone');

if (!fs.existsSync(standaloneDir)) {
  console.log('[prepare-standalone] No .next/standalone folder found; skipping standalone asset sync.');
  process.exit(0);
}

// 1. Copy .next/static into .next/standalone/.next/static
const srcStatic = path.join(rootDir, '.next', 'static');
const destStatic = path.join(standaloneDir, '.next', 'static');
if (fs.existsSync(srcStatic)) {
  fs.mkdirSync(path.dirname(destStatic), { recursive: true });
  fs.cpSync(srcStatic, destStatic, { recursive: true, force: true });
}

// 2. Copy public/ into .next/standalone/public/
const srcPublic = path.join(rootDir, 'public');
const destPublic = path.join(standaloneDir, 'public');
if (fs.existsSync(srcPublic)) {
  fs.cpSync(srcPublic, destPublic, { recursive: true, force: true });
}

// 3. Ensure writable upload subdirectories exist inside standalone public/assets/uploads
for (const folder of ['products', 'categories', 'company', 'documents', 'gallery', 'specs', 'brand', 'general']) {
  fs.mkdirSync(path.join(destPublic, 'assets', 'uploads', folder), { recursive: true });
}

// 4. Copy production env file into standalone root (prefer .env.production so localhost .env does not ship)
const prodEnvPath = path.join(rootDir, '.env.production');
const devEnvPath = path.join(rootDir, '.env');
if (fs.existsSync(prodEnvPath) && fs.readFileSync(prodEnvPath, 'utf8').trim().length > 0) {
  fs.copyFileSync(prodEnvPath, path.join(standaloneDir, '.env.production'));
} else if (fs.existsSync(devEnvPath) && fs.readFileSync(devEnvPath, 'utf8').trim().length > 0) {
  fs.copyFileSync(devEnvPath, path.join(standaloneDir, '.env'));
}

// 5. Remove any dev/non-production dotfiles or folders if traced
for (const extra of ['.env', '.env.local', '.git', '.github', '.agents', 'cpanel-starter-kit', 'cpanel-storage']) {
  const target = path.join(standaloneDir, extra);
  if (extra === '.env' && fs.existsSync(prodEnvPath)) {
    fs.rmSync(target, { recursive: true, force: true });
  } else if (extra !== '.env') {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

// 6. Enhance Next-generated standalone server.js so cPanel loads .env* & binds 0.0.0.0
const standaloneServerPath = path.join(standaloneDir, 'server.js');
const LOADER_MARKER = '// __BMTRADING_STANDALONE_ENV_LOADER__';

if (fs.existsSync(standaloneServerPath)) {
  const original = fs.readFileSync(standaloneServerPath, 'utf8');
  if (!original.includes(LOADER_MARKER)) {
    const bootstrap = `${LOADER_MARKER}
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
process.env.HOSTNAME = process.env.HOST || '0.0.0.0';
(function loadStandaloneEnv() {
  const fsMod = require('fs');
  const pathMod = require('path');
  const mode = process.env.NODE_ENV === 'development' ? 'development' : 'production';
  const files = [\`.env.\${mode}.local\`, '.env.local', \`.env.\${mode}\`, '.env'];
  for (const name of files) {
    try {
      const p = pathMod.join(__dirname, name);
      if (!fsMod.existsSync(p)) continue;
      for (const raw of fsMod.readFileSync(p, 'utf8').split(/\\r?\\n/)) {
        const line = raw.trim();
        if (!line || line.startsWith('#')) continue;
        const eq = line.indexOf('=');
        if (eq === -1) continue;
        const k = line.slice(0, eq).trim();
        let v = line.slice(eq + 1).trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1);
        }
        if (k && process.env[k] === undefined) {
          process.env[k] = v;
        }
      }
    } catch (err) {
      console.error('[standalone] Error loading env file:', name, err);
    }
  }
})();
`;
    fs.writeFileSync(standaloneServerPath, bootstrap + '\n' + original, 'utf8');
  }
}

console.log('[prepare-standalone] Standalone cPanel bundle prepared at .next/standalone');
