import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { collectPackage, validatePackage } from '../lib/package.mjs';
import { atomicJson, installationPaths, installPlugin } from '../lib/lifecycle.mjs';
import { nativeSource, startNativeIntegration } from '../lib/native-host.mjs';
import { startSidecarWebUi } from '../lib/sidecar-ui.mjs';
import { createSettingsStore } from '../lib/settings.mjs';
import { resolveWallpaperAsset, WALLPAPER_MAX_BYTES } from '../lib/wallpaper-store.mjs';

const repoRoot = resolve('.');
const origin = 'https://127.0.0.1:54997';
const FORBIDDEN_DOT_RE = /[\u00b7\u2022\u2027\u30fb]/;

// Valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

async function startTestHost(t, {
  platform = process.platform,
  env = {},
  initialSettings = {},
  evaluateProbe = () => ({ result: { value: { isHub: true } } }),
  getSidecarOrigin
} = {}) {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-int-'));
  const portFile = join(dataDir, 'DevToolsActivePort');
  writeFileSync(portFile, '54997');
  const target = {
    id: 'hub',
    type: 'page',
    url: origin,
    title: 'Antigravity',
    webSocketDebuggerUrl: 'ws://127.0.0.1:54997/devtools/page/hub'
  };
  t.mock.method(globalThis, 'fetch', async () => ({ json: async () => [target] }));

  const settings = createSettingsStore(dataDir);
  if (Object.keys(initialSettings).length) settings.set(initialSettings);

  const replies = new Map();
  const replyChunks = new Map();
  let receive;
  let requestId = 0;
  const contextId = 1;

  const rpc = async (method, payload = {}) => {
    const id = ++requestId;
    await receive({
      method: 'Runtime.bindingCalled',
      params: {
        name: '__agyPowertoolsHost',
        executionContextId: contextId,
        payload: JSON.stringify({ ...payload, id, method })
      }
    });
    return replies.get(id);
  };

  const host = startNativeIntegration({
    dataDir,
    portFile,
    platform,
    env,
    wsl: false,
    home: dataDir,
    pluginDir: repoRoot,
    settings,
    getSidecarOrigin,
    parseSessionData: () => ({}),
    onStatus() {},
    discover: async () => [],
    connect: async () => ({
      socket: { addEventListener() {}, close() {} },
      onEvent(fn) { receive = fn; },
      async send(method, params = {}) {
        if (method === 'Page.getFrameTree') return { frameTree: { frame: { id: 'frame' } } };
        if (method === 'Runtime.enable') {
          await receive({
            method: 'Runtime.executionContextCreated',
            params: { context: { id: contextId, origin, auxData: { isDefault: true, frameId: 'frame' } } }
          });
        }
        if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'script' };
        if (method === 'Runtime.evaluate' && params.expression.includes('const isHub=')) {
          return evaluateProbe(params);
        }
        if (method === 'Runtime.evaluate' && params.expression.startsWith('globalThis.__agyPowertoolsReceive?.(')) {
          vm.runInNewContext(params.expression, {
            __agyPowertoolsReceive: (id, value) => replies.set(id, JSON.parse(JSON.stringify(value)))
          });
        }
        if (method === 'Runtime.evaluate' && params.expression.startsWith('globalThis.__agyPowertoolsReceiveChunk?.(')) {
          let chunkResult = 'ok';
          vm.runInNewContext(params.expression, {
            __agyPowertoolsReceiveChunk: (id, index, total, chunk) => {
              if (index < 0) { replyChunks.delete(id); chunkResult = 'abort'; return 'abort'; }
              let slot = replyChunks.get(id);
              if (!slot || slot.total !== total) { slot = { total, received: 0, parts: new Array(total) }; replyChunks.set(id, slot); }
              if (slot.parts[index] === undefined) slot.received += 1;
              slot.parts[index] = chunk;
              if (slot.received >= slot.total) {
                replyChunks.delete(id);
                replies.set(id, JSON.parse(slot.parts.join('')));
              }
              return 'ok';
            }
          });
          return { result: { value: chunkResult } };
        }
        return { result: { value: false } };
      }
    })
  });

  t.after(async () => {
    await host();
    rmSync(dataDir, { recursive: true, force: true });
  });
  await host.ready;
  return { dataDir, settings, rpc, host };
}

test('packaging includes wallpaper runtime, locale, and built-in asset and passes validation with zero middle dots in docs', () => {
  const bundle = collectPackage(repoRoot);
  validatePackage(bundle);
  const paths = new Set(bundle.files.map(file => file.path));
  assert.equal(paths.has('lib/wallpaper-store.mjs'), true);
  assert.equal(paths.has('lib/native-appearance.js'), true);
  assert.equal(paths.has('lib/locales/wallpaper-gui.mjs'), true);
  assert.equal(paths.has('assets/wallpapers/cyberpunk-neon-city.jpg'), true);

  for (const rel of ['README.md', 'README_EN.md', 'docs/CUSTOM_CSS_AGENT.md']) {
    const content = readFileSync(join(repoRoot, rel), 'utf8');
    assert.equal(FORBIDDEN_DOT_RE.test(content), false, `${rel} must not contain middle dots`);
  }
});

test('nativeSource compiles cleanly with vm.Script and embeds native-appearance.js before native-panels.js plus __agyWallpapers', () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-src-'));
  try {
    const src = nativeSource(origin, [], { dataDir, pluginRoot: repoRoot });
    assert.doesNotThrow(() => new vm.Script(src));
    assert.ok(src.includes('globalThis.__agyWallpapers='), 'nativeSource must inject globalThis.__agyWallpapers');
    const appearanceIdx = src.indexOf('globalThis.__agyAppearance');
    const panelsIdx = src.indexOf('function WallpaperGuiStudioSetting');
    assert.ok(appearanceIdx > 0, 'nativeSource must embed native-appearance.js');
    assert.ok(panelsIdx > appearanceIdx, 'native-appearance.js must appear before native-panels.js');
  } finally {
    rmSync(dataDir, { recursive: true, force: true });
  }
});

test('host wallpaper RPCs support list, get (sidecar URL + SVG/fallback dataUri), upload (including >512KB), importPath, delete, and disabled allowlist', async t => {
  let activeSidecarOrigin = 'http://127.0.0.1:43210';
  const { dataDir, settings, rpc } = await startTestHost(t, {
    getSidecarOrigin: () => activeSidecarOrigin
  });

  // 1. wallpaper.list
  const listed = await rpc('wallpaper.list');
  assert.ok(Array.isArray(listed.wallpapers) && listed.wallpapers.length >= 10);
  assert.ok(Array.isArray(listed.presets) && listed.presets.length === 8);
  assert.equal(listed.maxBytes, WALLPAPER_MAX_BYTES);
  assert.equal(typeof listed.dir, 'string');

  // 2. wallpaper.get for built-in SVG returns dataUri and empty url
  const svgRes = await rpc('wallpaper.get', { wallpaperId: 'deep-ocean-glass' });
  assert.equal(svgRes.wallpaperId, 'deep-ocean-glass');
  assert.equal(svgRes.mime, 'image/svg+xml');
  assert.equal(svgRes.url, '');
  assert.ok(svgRes.dataUri.startsWith('data:image/svg+xml;base64,'));

  // 3. wallpaper.get for built-in file asset uses sidecar URL when sidecarOrigin is active
  const fileWithSidecar = await rpc('wallpaper.get', { wallpaperId: 'cyberpunk-neon-city' });
  assert.equal(fileWithSidecar.wallpaperId, 'cyberpunk-neon-city');
  assert.equal(fileWithSidecar.mime, 'image/jpeg');
  assert.equal(fileWithSidecar.url, 'http://127.0.0.1:43210/api/wallpaper?id=cyberpunk-neon-city');
  assert.equal(fileWithSidecar.dataUri, '');

  // Fallback to dataUri when sidecarOrigin is unavailable
  activeSidecarOrigin = '';
  const fileWithoutSidecar = await rpc('wallpaper.get', { wallpaperId: 'cyberpunk-neon-city' });
  assert.equal(fileWithoutSidecar.url, '');
  assert.ok(fileWithoutSidecar.dataUri.startsWith('data:image/jpeg;base64,'));
  activeSidecarOrigin = 'http://127.0.0.1:43210';

  // 4. wallpaper.upload (>512KB PNG payload to verify large upload limit on __agyPowertoolsHost)
  const paddedPng = Buffer.concat([TINY_PNG, Buffer.alloc(600 * 1024, 0x00)]);
  const uploaded = await rpc('wallpaper.upload', {
    filename: 'my-4k-wall.png',
    dataBase64: paddedPng.toString('base64')
  });
  assert.equal(uploaded.wallpaperId, 'custom:my-4k-wall.png');
  assert.equal(uploaded.settings.wallpaperId, 'custom:my-4k-wall.png');
  assert.equal(uploaded.settings.guiBeautifyEnabled, true);
  assert.equal(uploaded.settings.guiPreset, 'custom');
  assert.ok(uploaded.wallpapers.some(item => item.id === 'custom:my-4k-wall.png'));

  // 5. wallpaper.importPath in local window
  const externalImg = join(dataDir, 'imported-sample.png');
  writeFileSync(externalImg, TINY_PNG);
  const imported = await rpc('wallpaper.importPath', { path: externalImg });
  assert.equal(imported.wallpaperId, 'custom:imported-sample.png');
  assert.equal(imported.settings.wallpaperId, 'custom:imported-sample.png');
  assert.equal(imported.settings.guiBeautifyEnabled, true);

  // 6. wallpaper.delete resets active wallpaperId to deep-ocean-glass
  const deleted = await rpc('wallpaper.delete', { wallpaperId: 'custom:imported-sample.png' });
  assert.equal(deleted.deleted, true);
  assert.equal(deleted.activeWallpaperId, 'deep-ocean-glass');
  assert.equal(deleted.settings.wallpaperId, 'deep-ocean-glass');
  assert.equal(deleted.wallpapers.some(item => item.id === 'custom:imported-sample.png'), false);

  // 7. Wallpaper RPCs remain accessible when Powertools is disabled (allowlist parity with customCss.*)
  settings.set({ enabled: false });
  const listWhileDisabled = await rpc('wallpaper.list');
  assert.ok(Array.isArray(listWhileDisabled.wallpapers) && listWhileDisabled.wallpapers.length >= 10);
  const getWhileDisabled = await rpc('wallpaper.get', { wallpaperId: 'deep-ocean-glass' });
  assert.equal(getWhileDisabled.wallpaperId, 'deep-ocean-glass');
  const delWhileDisabled = await rpc('wallpaper.delete', { wallpaperId: 'custom:my-4k-wall.png' });
  assert.equal(delWhileDisabled.deleted, true);
});

test('wallpaper.importPath enforces SSH guard on both renderer SSH and host SSH', async t => {
  for (const windowSsh of [true, false]) {
    await t.test(windowSsh ? 'renderer SSH' : 'host SSH', async sub => {
      const { dataDir, rpc } = await startTestHost(sub, {
        platform: 'linux',
        env: windowSsh ? {} : { SSH_CONNECTION: '127.0.0.1 12345 127.0.0.1 22' },
        evaluateProbe: () => ({ result: { value: { isHub: true, sshKind: windowSsh ? 'ssh' : '' } } })
      });
      const samplePath = join(dataDir, 'ssh-blocked.png');
      writeFileSync(samplePath, TINY_PNG);
      const res = await rpc('wallpaper.importPath', { path: samplePath });
      assert.match(res?.error || '', /SSH/);
    });
  }
});

test('sidecar loopback GET /api/wallpaper streams valid wallpapers with security/cache/CORS headers and returns 400/404 cleanly', async t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-http-'));
  const wpDir = join(dataDir, 'wallpapers');
  mkdirSync(wpDir, { recursive: true });
  writeFileSync(join(wpDir, 'custom-test.png'), TINY_PNG);

  // Pick a random free port via ephemeral server probe
  const { createServer } = await import('node:net');
  const port = await new Promise((resolvePort, rejectPort) => {
    const probe = createServer();
    probe.once('error', rejectPort);
    probe.listen(0, '127.0.0.1', () => {
      const assigned = probe.address().port;
      probe.close(() => resolvePort(assigned));
    });
  });

  const close = await startSidecarWebUi({
    port,
    token: 'test-token',
    version: '2.20.0',
    resolveWallpaperAsset: id => resolveWallpaperAsset(dataDir, id, { pluginRoot: repoRoot })
  });
  t.after(async () => {
    await close();
    rmSync(dataDir, { recursive: true, force: true });
  });

  const base = close.origin;

  // Built-in JPEG asset
  const resBuiltin = await fetch(`${base}/api/wallpaper?id=cyberpunk-neon-city`);
  assert.equal(resBuiltin.status, 200);
  assert.equal(resBuiltin.headers.get('content-type'), 'image/jpeg');
  assert.equal(resBuiltin.headers.get('cache-control'), 'private, max-age=3600');
  assert.equal(resBuiltin.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(resBuiltin.headers.get('access-control-allow-origin'), '*');
  const builtinBuf = Buffer.from(await resBuiltin.arrayBuffer());
  assert.ok(builtinBuf.length > 50000);

  // Custom PNG asset
  const resCustom = await fetch(`${base}/api/wallpaper?id=${encodeURIComponent('custom:custom-test.png')}`);
  assert.equal(resCustom.status, 200);
  assert.equal(resCustom.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await resCustom.arrayBuffer()), TINY_PNG);

  // Invalid IDs -> 400
  for (const bad of ['', 'none', '../etc/passwd', 'custom:../secret.png', 'bad id!']) {
    const resBad = await fetch(`${base}/api/wallpaper?id=${encodeURIComponent(bad)}`);
    assert.equal(resBad.status, 400, `expected 400 for id=${JSON.stringify(bad)}`);
  }

  // Valid custom ID that does not exist -> 404
  const resMissing = await fetch(`${base}/api/wallpaper?id=${encodeURIComponent('custom:missing.png')}`);
  assert.equal(resMissing.status, 404);
});

test('dry-run installPlugin records wallpaper runtime, locale, and built-in asset in .agy-install.json', async () => {
  const root = mkdtempSync(join(tmpdir(), 'agy-wp-install-'));
  const home = join(root, 'home');
  const paths = installationPaths(home);
  mkdirSync(join(paths.root, 'config'), { recursive: true });
  atomicJson(paths.config, { plugins: {}, userSettings: { language: 'zh-CN' } });

  try {
    await installPlugin({
      source: repoRoot,
      home,
      stop: async () => {}
    });
    const receiptPath = join(paths.installed, '.agy-install.json');
    assert.equal(existsSync(receiptPath), true);
    const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
    const recorded = new Set(receipt.files.map(entry => entry.path));
    assert.equal(recorded.has('lib/wallpaper-store.mjs'), true);
    assert.equal(recorded.has('lib/native-appearance.js'), true);
    assert.equal(recorded.has('lib/locales/wallpaper-gui.mjs'), true);
    assert.equal(recorded.has('assets/wallpapers/cyberpunk-neon-city.jpg'), true);
    assert.equal(existsSync(join(paths.installed, 'lib', 'wallpaper-store.mjs')), true);
    assert.equal(existsSync(join(paths.installed, 'lib', 'native-appearance.js')), true);
    assert.equal(existsSync(join(paths.installed, 'lib', 'locales', 'wallpaper-gui.mjs')), true);
    assert.equal(existsSync(join(paths.installed, 'assets', 'wallpapers', 'cyberpunk-neon-city.jpg')), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
