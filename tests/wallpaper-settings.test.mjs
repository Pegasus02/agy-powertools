import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  BUILTIN_WALLPAPER_IDS,
  deleteCustomWallpaper,
  getGuiPresetPatch,
  GUI_CORNER_RADII,
  GUI_FONT_PACK_IDS,
  GUI_FONT_PACKS,
  GUI_GLASS_STYLES,
  GUI_PRESET_IDS,
  GUI_PRESETS,
  GUI_SKINS,
  GUI_THEME_MODES,
  importCustomWallpaperFromPath,
  isValidWallpaperId,
  listWallpapers,
  resolveWallpaperAsset,
  saveCustomWallpaper,
  WALLPAPER_FITS,
  WALLPAPER_MAX_BYTES,
  WALLPAPER_POSITIONS,
  WALLPAPER_SLIDESHOW_INTERVALS,
  wallpapersDir
} from '../lib/wallpaper-store.mjs';
import {
  createSettingsStore,
  DEFAULT_SETTINGS,
  exportSettingsPayload,
  NON_PORTABLE_SETTING_KEYS,
  normalizeSettings,
  sanitizeImportedSettings,
  SETTINGS_EXPORT_FORMAT
} from '../lib/settings.mjs';
import {
  decodeWebdavSnapshot,
  encodeWebdavSnapshot,
  portableSettings
} from '../lib/webdav-snapshot.mjs';

const FORBIDDEN_DOTS_RE = /[\u00B7\u2022\u2027\u30FB]/u;

const SAMPLE_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const SAMPLE_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
const SAMPLE_WEBP = Buffer.concat([
  Buffer.from('RIFF', 'ascii'),
  Buffer.from([0x1a, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP', 'ascii'),
  Buffer.from('VP8 ', 'ascii'),
  Buffer.alloc(8)
]);
const SAMPLE_GIF89 = Buffer.concat([Buffer.from('GIF89a', 'ascii'), Buffer.from([1, 0, 1, 0, 0, 0, 0])]);
const SAMPLE_GIF87 = Buffer.concat([Buffer.from('GIF87a', 'ascii'), Buffer.from([1, 0, 1, 0, 0, 0, 0])]);
const SAMPLE_AVIF_DIRECT = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x14]),
  Buffer.from('ftypavif', 'ascii'),
  Buffer.from([0x00, 0x00, 0x00, 0x00]),
  Buffer.from('mif1', 'ascii')
]);
const SAMPLE_AVIF_COMPAT = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x18]),
  Buffer.from('ftypmif1', 'ascii'),
  Buffer.from([0x00, 0x00, 0x00, 0x00]),
  Buffer.from('miafavis', 'ascii')
]);
const SAMPLE_SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0EA5E9"/></svg>',
  'utf8'
);

const ALL_25_KEYS = [
  'guiBeautifyEnabled',
  'guiPreset',
  'guiThemeMode',
  'guiSkin',
  'guiFontPack',
  'guiGlassStyle',
  'guiGlassStrength',
  'guiCornerRadius',
  'guiReadingSurface',
  'guiMarkdownPolish',
  'guiScrollbarPolish',
  'guiMacSeamlessFrame',
  'guiAmbientGlow',
  'guiYieldOnConflict',
  'wallpaperId',
  'wallpaperOpacity',
  'wallpaperBlur',
  'wallpaperScrim',
  'wallpaperBrightness',
  'wallpaperSaturation',
  'wallpaperFit',
  'wallpaperPosition',
  'wallpaperAutoPairTone',
  'wallpaperSlideshow',
  'wallpaperSlideshowIntervalMin'
];

test('wallpaper-store exports exact constants, 10 built-in wallpapers, 8 presets, 7 font packs, and zero middle dots', t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-constants-'));
  t.after(() => rmSync(dataDir, { recursive: true, force: true }));

  assert.deepEqual([...BUILTIN_WALLPAPER_IDS], [
    'none',
    'deep-ocean-glass',
    'liquid-prism-light',
    'sakura-mist-light',
    'gemini-aurora',
    'midnight-grid',
    'cyberpunk-neon-city',
    'organic-biophilic-grove',
    'aurora-obsidian',
    'nordic-frost-dawn'
  ]);
  assert.equal(GUI_PRESETS.length, 8);
  assert.deepEqual([...GUI_PRESET_IDS], [
    'liquid-dark',
    'liquid-light',
    'gemini-starlight',
    'cyberpunk-night',
    'organic-biophilic',
    'obsidian-aurora',
    'nordic-frost',
    'clean-native',
    'custom'
  ]);
  assert.deepEqual([...GUI_SKINS], ['default', 'cyberpunk', 'organic-biophilic', 'obsidian-aurora', 'nordic-frost']);
  assert.equal(GUI_FONT_PACKS.length, 7);
  assert.deepEqual([...GUI_FONT_PACK_IDS], ['auto', 'native', 'cyberpunk', 'organic-biophilic', 'wenkai', 'editorial', 'mono']);
  assert.deepEqual([...GUI_GLASS_STYLES], ['liquid', 'frosted', 'solid']);
  assert.deepEqual([...GUI_THEME_MODES], ['auto', 'light', 'dark']);
  assert.deepEqual([...GUI_CORNER_RADII], ['sharp', 'default', 'rounded']);
  assert.deepEqual([...WALLPAPER_FITS], ['cover', 'contain']);
  assert.deepEqual([...WALLPAPER_POSITIONS], ['center', 'top', 'bottom']);
  assert.deepEqual([...WALLPAPER_SLIDESHOW_INTERVALS], [5, 15, 30, 60, 180]);
  assert.equal(WALLPAPER_MAX_BYTES, 20 * 1024 * 1024);

  for (const preset of GUI_PRESETS) {
    for (const field of [preset.id, preset.icon, preset.zhName, preset.enName, preset.zhDesc, preset.enDesc, preset.tone]) {
      assert.equal(typeof field, 'string');
      assert.ok(field.length > 0);
      assert.equal(FORBIDDEN_DOTS_RE.test(field), false, `forbidden dot in preset ${preset.id}: ${field}`);
    }
  }
  for (const pack of GUI_FONT_PACKS) {
    for (const field of [pack.id, pack.icon, pack.zhName, pack.enName, pack.zhDesc, pack.enDesc]) {
      assert.equal(typeof field, 'string');
      assert.ok(field.length > 0);
      assert.equal(FORBIDDEN_DOTS_RE.test(field), false, `forbidden dot in font pack ${pack.id}: ${field}`);
    }
    assert.equal(typeof pack.uiStack, 'string');
    assert.equal(typeof pack.displayStack, 'string');
    assert.equal(typeof pack.codeStack, 'string');
  }

  const list = listWallpapers(dataDir);
  assert.equal(list.length, 10);
  assert.deepEqual(list.map(w => w.id), [...BUILTIN_WALLPAPER_IDS]);
  for (const wp of list) {
    assert.equal(wp.builtin, true);
    for (const field of [wp.name, wp.zhName, wp.enName]) {
      assert.equal(typeof field, 'string');
      assert.ok(field.length > 0);
      assert.equal(FORBIDDEN_DOTS_RE.test(field), false, `forbidden dot in wallpaper ${wp.id}: ${field}`);
    }
  }

  const noneItem = list.find(w => w.id === 'none');
  assert.equal(noneItem.kind, 'none');
  assert.equal(noneItem.dataUri, undefined);
  assert.equal(resolveWallpaperAsset(dataDir, 'none'), null);

  for (const svgId of [
    'deep-ocean-glass',
    'liquid-prism-light',
    'sakura-mist-light',
    'gemini-aurora',
    'midnight-grid',
    'organic-biophilic-grove',
    'aurora-obsidian',
    'nordic-frost-dawn'
  ]) {
    const item = list.find(w => w.id === svgId);
    assert.equal(item.kind, 'svg');
    assert.equal(item.mime, 'image/svg+xml');
    assert.ok(item.sizeBytes > 200);
    assert.ok(item.dataUri.startsWith('data:image/svg+xml;base64,'));
    const resolved = resolveWallpaperAsset(dataDir, svgId);
    assert.equal(resolved.id, svgId);
    assert.equal(resolved.kind, 'svg');
    assert.equal(resolved.mime, 'image/svg+xml');
    assert.equal(resolved.dataUri, item.dataUri);
    assert.ok(resolved.bytes.toString('utf8').includes('viewBox="0 0 1920 1080"'));
  }
});

test('cyberpunk-neon-city resolves bundled JPEG asset when present and falls back to SVG when absent', t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-cp-'));
  const emptyPluginRoot = mkdtempSync(join(tmpdir(), 'agy-wp-empty-root-'));
  t.after(() => {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(emptyPluginRoot, { recursive: true, force: true });
  });

  // Repo root contains assets/wallpapers/cyberpunk-neon-city.jpg
  const defaultList = listWallpapers(dataDir);
  const cpFile = defaultList.find(w => w.id === 'cyberpunk-neon-city');
  assert.equal(cpFile.kind, 'file');
  assert.equal(cpFile.mime, 'image/jpeg');
  assert.ok(cpFile.sizeBytes > 100000);
  assert.equal(Object.hasOwn(cpFile, 'dataUri'), false, 'file wallpaper list entry should omit large dataUri');

  const resolvedFile = resolveWallpaperAsset(dataDir, 'cyberpunk-neon-city');
  assert.equal(resolvedFile.id, 'cyberpunk-neon-city');
  assert.equal(resolvedFile.kind, 'file');
  assert.equal(resolvedFile.mime, 'image/jpeg');
  assert.equal(resolvedFile.bytes.length, cpFile.sizeBytes);
  assert.equal(resolvedFile.bytes[0], 0xff);
  assert.equal(resolvedFile.bytes[1], 0xd8);
  assert.ok(resolvedFile.dataUri.startsWith('data:image/jpeg;base64,'));

  // Cache hit returns identical dataUri
  const resolvedCached = resolveWallpaperAsset(dataDir, 'cyberpunk-neon-city');
  assert.equal(resolvedCached.dataUri, resolvedFile.dataUri);

  // Fallback SVG when asset is absent
  const fallbackList = listWallpapers(dataDir, { pluginRoot: emptyPluginRoot });
  const cpSvg = fallbackList.find(w => w.id === 'cyberpunk-neon-city');
  assert.equal(cpSvg.kind, 'svg');
  assert.equal(cpSvg.mime, 'image/svg+xml');
  assert.ok(cpSvg.dataUri.startsWith('data:image/svg+xml;base64,'));

  const resolvedSvg = resolveWallpaperAsset(dataDir, 'cyberpunk-neon-city', { pluginRoot: emptyPluginRoot });
  assert.equal(resolvedSvg.kind, 'svg');
  assert.equal(resolvedSvg.mime, 'image/svg+xml');
  assert.equal(resolvedSvg.dataUri, cpSvg.dataUri);
});

test('isValidWallpaperId accepts built-ins and safe custom IDs, rejects unsafe or malformed IDs', () => {
  for (const id of BUILTIN_WALLPAPER_IDS) {
    assert.equal(isValidWallpaperId(id), true, id);
  }
  for (const valid of [
    'custom:sunset.jpg',
    'custom:photo.jpeg',
    'custom:desk.png',
    'custom:gradient.webp',
    'custom:loop.gif',
    'custom:vector.svg',
    'custom:hdr.avif',
    'custom:风景_01.png'
  ]) {
    assert.equal(isValidWallpaperId(valid), true, valid);
  }
  for (const invalid of [
    '',
    null,
    undefined,
    123,
    'unknown-builtin',
    'custom:',
    'custom:.png',
    'custom:../escape.png',
    'custom:dir/escape.png',
    'custom:dir\\escape.png',
    'custom:a..b.png',
    'custom:CON.png',
    'custom:nul.jpg',
    'custom:COM1.webp',
    'custom:LPT9.avif',
    'custom:bad\u0000.png',
    'custom:bad\n.png',
    'custom: leading.png',
    'custom:trailing.png ',
    'custom:script.exe',
    'custom:notes.txt',
    `custom:${'a'.repeat(115)}.png`
  ]) {
    assert.equal(isValidWallpaperId(invalid), false, `should reject ${String(invalid)}`);
  }
});

test('saveCustomWallpaper validates magic bytes, blocks SVG XSS, oversize, traversal, and symlinks', t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-save-'));
  const outsideDir = mkdtempSync(join(tmpdir(), 'agy-wp-outside-'));
  t.after(() => {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(outsideDir, { recursive: true, force: true });
  });

  // Valid formats including data URI prefix
  const samples = [
    ['photo.jpg', `data:image/jpeg;base64,${SAMPLE_JPEG.toString('base64')}`, 'image/jpeg'],
    ['alt.jpeg', SAMPLE_JPEG.toString('base64'), 'image/jpeg'],
    ['ui.png', SAMPLE_PNG.toString('base64'), 'image/png'],
    ['scene.webp', SAMPLE_WEBP.toString('base64'), 'image/webp'],
    ['anim89.gif', SAMPLE_GIF89.toString('base64'), 'image/gif'],
    ['anim87.gif', SAMPLE_GIF87.toString('base64'), 'image/gif'],
    ['hdr1.avif', SAMPLE_AVIF_DIRECT.toString('base64'), 'image/avif'],
    ['hdr2.avif', SAMPLE_AVIF_COMPAT.toString('base64'), 'image/avif'],
    ['clean.svg', SAMPLE_SVG.toString('base64'), 'image/svg+xml']
  ];

  for (const [filename, dataBase64, expectedMime] of samples) {
    const res = saveCustomWallpaper(dataDir, { filename, dataBase64 });
    assert.equal(res.wallpaperId, `custom:${filename}`);
    assert.equal(res.item.id, res.wallpaperId);
    assert.equal(res.item.mime, expectedMime);
    assert.equal(res.item.kind, 'file');
    assert.equal(res.item.builtin, false);
    assert.equal(Object.hasOwn(res.item, 'dataUri'), false);
    const resolved = resolveWallpaperAsset(dataDir, res.wallpaperId);
    assert.equal(resolved.mime, expectedMime);
    assert.ok(resolved.dataUri.startsWith(`data:${expectedMime};base64,`));
  }

  // Magic byte mismatches
  for (const [filename, buf] of [
    ['fake.jpg', SAMPLE_PNG],
    ['fake.png', SAMPLE_JPEG],
    ['fake.webp', SAMPLE_PNG],
    ['fake.gif', SAMPLE_JPEG],
    ['fake.avif', Buffer.from('00000014ftypisom00000000', 'ascii')],
    ['not-svg.svg', Buffer.from('<html><body>hi</body></html>', 'utf8')]
  ]) {
    assert.throws(
      () => saveCustomWallpaper(dataDir, { filename, dataBase64: buf.toString('base64') }),
      /magic|SVG|svg/i,
      `should reject magic mismatch for ${filename}`
    );
  }

  // SVG XSS rejection
  for (const evilSvg of [
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><rect width="10" height="10"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><image href="x" onerror="alert(1)"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><rect width="10" height="10"/></a></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div>x</div></foreignObject></svg>'
  ]) {
    assert.throws(
      () => saveCustomWallpaper(dataDir, { filename: 'evil.svg', dataBase64: Buffer.from(evilSvg, 'utf8').toString('base64') }),
      /SVG/i
    );
  }

  // Empty and oversized
  assert.throws(() => saveCustomWallpaper(dataDir, { filename: 'empty.png', dataBase64: '' }));
  const oversized = Buffer.alloc(WALLPAPER_MAX_BYTES + 1, 0);
  SAMPLE_PNG.copy(oversized);
  assert.throws(
    () => saveCustomWallpaper(dataDir, { filename: 'huge.png', dataBase64: oversized.toString('base64') }),
    /20 MB/
  );

  // Path traversal, reserved names, bad extensions
  for (const badName of ['../evil.png', 'sub/evil.png', 'sub\\evil.png', 'CON.png', 'nul.jpg', 'bad\u0000.png', 'file.bmp', '']) {
    assert.throws(() => saveCustomWallpaper(dataDir, { filename: badName, dataBase64: SAMPLE_PNG.toString('base64') }));
  }

  // Symlink target inside wallpapersDir rejected by save, list, resolve, delete
  const secretFile = join(outsideDir, 'secret.png');
  writeFileSync(secretFile, SAMPLE_PNG);
  const symlinkTarget = join(wallpapersDir(dataDir), 'linked.png');
  symlinkSync(secretFile, symlinkTarget);
  assert.throws(
    () => saveCustomWallpaper(dataDir, { filename: 'linked.png', dataBase64: SAMPLE_PNG.toString('base64') }),
    /symbolic link/i
  );
  assert.equal(listWallpapers(dataDir).some(w => w.id === 'custom:linked.png'), false);
  assert.equal(resolveWallpaperAsset(dataDir, 'custom:linked.png'), null);
  assert.equal(deleteCustomWallpaper(dataDir, 'custom:linked.png').deleted, false);
  assert.deepEqual(readFileSync(secretFile), SAMPLE_PNG);

  // Symlink wallpapers directory itself rejected
  const symDataDir = mkdtempSync(join(tmpdir(), 'agy-wp-symdir-'));
  t.after(() => rmSync(symDataDir, { recursive: true, force: true }));
  symlinkSync(outsideDir, wallpapersDir(symDataDir));
  assert.throws(
    () => saveCustomWallpaper(symDataDir, { filename: 'ok.png', dataBase64: SAMPLE_PNG.toString('base64') }),
    /symbolic link/i
  );
  assert.equal(listWallpapers(symDataDir).length, 10);
});

test('importCustomWallpaperFromPath handles quotes, file:// URI, ~/, escaped spaces, and rejects symlinks/oversize', t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'agy-wp-import-'));
  const fakeHome = mkdtempSync(join(tmpdir(), 'agy-wp-home-'));
  t.after(() => {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(fakeHome, { recursive: true, force: true });
  });

  const directPath = join(fakeHome, 'direct.png');
  writeFileSync(directPath, SAMPLE_PNG);
  const r1 = importCustomWallpaperFromPath(dataDir, `"${directPath}"`, { home: fakeHome });
  assert.equal(r1.wallpaperId, 'custom:direct.png');

  const spacedPath = join(fakeHome, 'my wallpaper.jpg');
  writeFileSync(spacedPath, SAMPLE_JPEG);
  const fileUri = `file://${encodeURI(spacedPath)}`;
  const r2 = importCustomWallpaperFromPath(dataDir, fileUri, { home: fakeHome });
  assert.equal(r2.wallpaperId, 'custom:my_wallpaper.jpg');

  const tildeSub = join(fakeHome, 'pics');
  mkdirSync(tildeSub, { recursive: true });
  writeFileSync(join(tildeSub, 'home-shot.webp'), SAMPLE_WEBP);
  const r3 = importCustomWallpaperFromPath(dataDir, '~/pics/home-shot.webp', { home: fakeHome });
  assert.equal(r3.wallpaperId, 'custom:home-shot.webp');

  const escapedArg = spacedPath.replace(/ /g, '\\ ');
  const r4 = importCustomWallpaperFromPath(dataDir, escapedArg, { home: fakeHome });
  assert.equal(r4.wallpaperId, 'custom:my_wallpaper.jpg');

  // Cache invalidates when file mtime/content changes
  const firstAsset = resolveWallpaperAsset(dataDir, 'custom:direct.png');
  const nextPng = Buffer.concat([SAMPLE_PNG, Buffer.from([1, 2, 3, 4])]);
  const storedPath = join(wallpapersDir(dataDir), 'direct.png');
  writeFileSync(storedPath, nextPng);
  utimesSync(storedPath, new Date(Date.now() + 5000), new Date(Date.now() + 5000));
  const updatedAsset = resolveWallpaperAsset(dataDir, 'custom:direct.png');
  assert.notEqual(updatedAsset.dataUri, firstAsset.dataUri);
  assert.equal(updatedAsset.bytes.length, nextPng.length);

  // Reject symlink source
  const symSource = join(fakeHome, 'sym-pic.png');
  symlinkSync(directPath, symSource);
  assert.throws(() => importCustomWallpaperFromPath(dataDir, symSource, { home: fakeHome }), /symbolic link/i);

  // Reject directory, missing file, bad magic
  assert.throws(() => importCustomWallpaperFromPath(dataDir, tildeSub, { home: fakeHome }), /regular file/i);
  assert.throws(() => importCustomWallpaperFromPath(dataDir, join(fakeHome, 'missing.png'), { home: fakeHome }), /not found/i);
  const badMagic = join(fakeHome, 'spoof.png');
  writeFileSync(badMagic, SAMPLE_JPEG);
  assert.throws(() => importCustomWallpaperFromPath(dataDir, badMagic, { home: fakeHome }), /magic/i);

  // Delete custom wallpaper safely
  const del = deleteCustomWallpaper(dataDir, 'custom:direct.png');
  assert.equal(del.deleted, true);
  assert.equal(del.wallpapers.some(w => w.id === 'custom:direct.png'), false);
  assert.equal(resolveWallpaperAsset(dataDir, 'custom:direct.png'), null);
  assert.equal(deleteCustomWallpaper(dataDir, 'custom:direct.png').deleted, false);
  assert.equal(deleteCustomWallpaper(dataDir, 'deep-ocean-glass').deleted, false);
  assert.equal(deleteCustomWallpaper(dataDir, 'custom:../direct.png').deleted, false);
});

test('getGuiPresetPatch returns valid settings patches for all 8 presets and null otherwise', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-wp-presets-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const store = createSettingsStore(dir);

  for (const preset of GUI_PRESETS) {
    const patch = getGuiPresetPatch(preset.id);
    assert.ok(patch);
    assert.equal(patch.guiPreset, preset.id);
    for (const [k, v] of Object.entries(preset.patch)) {
      assert.equal(patch[k], v);
    }
    const saved = store.set(patch);
    assert.equal(saved.guiPreset, preset.id);
    assert.equal(saved.wallpaperId, preset.patch.wallpaperId);
  }
  assert.equal(getGuiPresetPatch('custom'), null);
  assert.equal(getGuiPresetPatch('nonexistent'), null);
});

test('settings.mjs validates, persists, exports, and imports all 25 GUI beautify & wallpaper keys', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-wp-settings-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const store = createSettingsStore(dir);

  // Exact defaults for all 25 keys
  const expectedDefaults = {
    guiBeautifyEnabled: false,
    guiPreset: 'liquid-dark',
    guiThemeMode: 'auto',
    guiSkin: 'default',
    guiFontPack: 'auto',
    guiGlassStyle: 'liquid',
    guiGlassStrength: 82,
    guiCornerRadius: 'default',
    guiReadingSurface: true,
    guiMarkdownPolish: true,
    guiScrollbarPolish: true,
    guiMacSeamlessFrame: true,
    guiAmbientGlow: true,
    guiYieldOnConflict: false,
    wallpaperId: 'deep-ocean-glass',
    wallpaperOpacity: 95,
    wallpaperBlur: 0,
    wallpaperScrim: 36,
    wallpaperBrightness: 96,
    wallpaperSaturation: 112,
    wallpaperFit: 'cover',
    wallpaperPosition: 'center',
    wallpaperAutoPairTone: true,
    wallpaperSlideshow: false,
    wallpaperSlideshowIntervalMin: 30
  };
  assert.equal(Object.keys(expectedDefaults).length, 25);
  for (const [key, val] of Object.entries(expectedDefaults)) {
    assert.equal(DEFAULT_SETTINGS[key], val, `default mismatch for ${key}`);
    assert.equal(NON_PORTABLE_SETTING_KEYS.has(key), false, `${key} should be portable`);
  }

  // Valid boundary updates
  const customPatch = {
    guiBeautifyEnabled: true,
    guiPreset: 'obsidian-aurora',
    guiThemeMode: 'dark',
    guiSkin: 'obsidian-aurora',
    guiFontPack: 'wenkai',
    guiGlassStyle: 'frosted',
    guiGlassStrength: 20,
    guiCornerRadius: 'rounded',
    guiReadingSurface: false,
    guiMarkdownPolish: false,
    guiScrollbarPolish: false,
    guiMacSeamlessFrame: false,
    guiAmbientGlow: false,
    guiYieldOnConflict: true,
    wallpaperId: 'custom:my-lake.avif',
    wallpaperOpacity: 10,
    wallpaperBlur: 32,
    wallpaperScrim: 90,
    wallpaperBrightness: 50,
    wallpaperSaturation: 160,
    wallpaperFit: 'contain',
    wallpaperPosition: 'top',
    wallpaperAutoPairTone: false,
    wallpaperSlideshow: true,
    wallpaperSlideshowIntervalMin: 180
  };
  const updated = store.set(customPatch);
  for (const [key, val] of Object.entries(customPatch)) {
    assert.equal(updated[key], val, `persisted mismatch for ${key}`);
  }
  assert.equal(createSettingsStore(dir).get().wallpaperId, 'custom:my-lake.avif');

  // Upper/other boundaries
  store.set({
    guiGlassStrength: 100,
    wallpaperOpacity: 100,
    wallpaperBlur: 0,
    wallpaperScrim: 0,
    wallpaperBrightness: 140,
    wallpaperSaturation: 50,
    wallpaperPosition: 'bottom',
    wallpaperSlideshowIntervalMin: 5
  });

  // Invalid values rejected without modifying settings.json
  const before = readFileSync(join(dir, 'settings.json'), 'utf8');
  for (const bad of [
    { guiBeautifyEnabled: 'true' },
    { guiPreset: 'invalid-preset' },
    { guiThemeMode: 'sepia' },
    { guiSkin: 'matrix' },
    { guiFontPack: 'comic-sans' },
    { guiGlassStyle: 'crystal' },
    { guiGlassStrength: 19 },
    { guiGlassStrength: 101 },
    { guiGlassStrength: 50.5 },
    { guiCornerRadius: 'pill' },
    { guiReadingSurface: 1 },
    { guiYieldOnConflict: 'yes' },
    { wallpaperId: 'custom:../evil.png' },
    { wallpaperId: 'custom:CON.png' },
    { wallpaperId: 'nonexistent-builtin' },
    { wallpaperOpacity: 9 },
    { wallpaperOpacity: 101 },
    { wallpaperBlur: -1 },
    { wallpaperBlur: 33 },
    { wallpaperScrim: -1 },
    { wallpaperScrim: 91 },
    { wallpaperBrightness: 49 },
    { wallpaperBrightness: 141 },
    { wallpaperSaturation: 49 },
    { wallpaperSaturation: 161 },
    { wallpaperFit: 'stretch' },
    { wallpaperPosition: 'left' },
    { wallpaperAutoPairTone: 0 },
    { wallpaperSlideshow: 'on' },
    { wallpaperSlideshowIntervalMin: 10 }
  ]) {
    assert.throws(() => store.set(bad), /设置/, `should reject ${JSON.stringify(bad)}`);
  }
  assert.equal(readFileSync(join(dir, 'settings.json'), 'utf8'), before);

  // Export & import round-trip
  store.set(customPatch);
  const exported = exportSettingsPayload(store.get());
  for (const key of ALL_25_KEYS) {
    assert.equal(exported.settings[key], customPatch[key], `export mismatch for ${key}`);
  }
  const imported = sanitizeImportedSettings(JSON.stringify(exported));
  for (const key of ALL_25_KEYS) {
    assert.equal(imported.patch[key], customPatch[key], `import mismatch for ${key}`);
  }

  // Bad imported values skipped cleanly
  const badImport = sanitizeImportedSettings({
    format: SETTINGS_EXPORT_FORMAT,
    schemaVersion: 1,
    settings: {
      guiBeautifyEnabled: true,
      guiGlassStrength: 999,
      wallpaperId: 'custom:../escape.png',
      wallpaperSlideshowIntervalMin: 7
    }
  });
  assert.deepEqual(badImport.patch, { guiBeautifyEnabled: true });
  assert.deepEqual(badImport.skippedKeys.sort(), ['guiGlassStrength', 'wallpaperId', 'wallpaperSlideshowIntervalMin']);

  // normalizeSettings falls back to defaults on invalid raw data
  const normalized = normalizeSettings({ guiGlassStrength: 5, wallpaperId: 'custom:../x.png' });
  assert.equal(normalized.guiGlassStrength, DEFAULT_SETTINGS.guiGlassStrength);
  assert.equal(normalized.wallpaperId, DEFAULT_SETTINGS.wallpaperId);
});

test('webdav-snapshot includes all 25 GUI beautify & wallpaper keys and enforces strict validation', () => {
  const sample = {
    guiBeautifyEnabled: true,
    guiPreset: 'nordic-frost',
    guiThemeMode: 'light',
    guiSkin: 'nordic-frost',
    guiFontPack: 'editorial',
    guiGlassStyle: 'frosted',
    guiGlassStrength: 78,
    guiCornerRadius: 'sharp',
    guiReadingSurface: true,
    guiMarkdownPolish: false,
    guiScrollbarPolish: true,
    guiMacSeamlessFrame: false,
    guiAmbientGlow: false,
    guiYieldOnConflict: true,
    wallpaperId: 'nordic-frost-dawn',
    wallpaperOpacity: 97,
    wallpaperBlur: 6,
    wallpaperScrim: 18,
    wallpaperBrightness: 101,
    wallpaperSaturation: 106,
    wallpaperFit: 'contain',
    wallpaperPosition: 'bottom',
    wallpaperAutoPairTone: false,
    wallpaperSlideshow: true,
    wallpaperSlideshowIntervalMin: 60
  };

  const lenient = portableSettings({ ...DEFAULT_SETTINGS, ...sample });
  for (const key of ALL_25_KEYS) {
    assert.equal(lenient[key], sample[key], `webdav lenient mismatch for ${key}`);
  }

  const strict = portableSettings(sample, { strict: true });
  assert.deepEqual(strict, sample);

  const { bytes, fingerprint } = encodeWebdavSnapshot({ settings: sample });
  const decoded = decodeWebdavSnapshot(bytes, fingerprint);
  assert.deepEqual(decoded.settings, sample);

  // Strict rejects out-of-range or invalid values
  assert.throws(() => portableSettings({ guiGlassStrength: 10 }, { strict: true }), { code: 'webdavSnapshot' });
  assert.throws(() => portableSettings({ wallpaperId: 'custom:../bad.png' }, { strict: true }), { code: 'webdavSnapshot' });
  assert.throws(() => portableSettings({ wallpaperSlideshowIntervalMin: 12 }, { strict: true }), { code: 'webdavSnapshot' });
  assert.throws(() => portableSettings({ guiBeautifyEnabled: 'yes' }, { strict: true }), { code: 'webdavSnapshot' });
});
