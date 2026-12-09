import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SOURCE_PATH = join(__dirname, '..', 'lib', 'native-appearance.js');
const SOURCE = readFileSync(SOURCE_PATH, 'utf8');

const SAMPLE_SVG_DARK = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22%3E%3Crect fill=%22%23090d16%22 width=%2210%22 height=%2210%22/%3E%3C/svg%3E';
const SAMPLE_SVG_LIGHT = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22%3E%3Crect fill=%22%23f4f7fc%22 width=%2210%22 height=%2210%22/%3E%3C/svg%3E';
const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function createHarness({ html = '<!doctype html><html><head></head><body><div id="root"></div></body></html>', prefersDark = false } = {}) {
  const dom = new JSDOM(html, { url: 'http://127.0.0.1/' });
  const { window } = dom;
  let currentMatches = Boolean(prefersDark);
  const mediaListeners = new Set();

  const matchMedia = query => ({
    media: query,
    get matches() {
      return query.includes('dark') ? currentMatches : !currentMatches;
    },
    addEventListener(type, fn) {
      if (type === 'change') mediaListeners.add(fn);
    },
    removeEventListener(type, fn) {
      if (type === 'change') mediaListeners.delete(fn);
    }
  });

  const sandbox = {
    window,
    document: window.document,
    matchMedia,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    console
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  const script = new vm.Script(SOURCE, { filename: 'lib/native-appearance.js' });
  const context = vm.createContext(sandbox);
  script.runInContext(context);

  const api = sandbox.__agyAppearance;
  assert.ok(api, 'globalThis.__agyAppearance should be exposed');

  return {
    dom,
    window,
    document: window.document,
    api,
    mediaListeners,
    setPrefersDark(next) {
      currentMatches = Boolean(next);
      for (const fn of [...mediaListeners]) {
        fn({ matches: currentMatches, media: '(prefers-color-scheme: dark)' });
      }
    }
  };
}

function baseOptions(overrides = {}) {
  return {
    enabled: true,
    guiBeautifyEnabled: true,
    guiPreset: 'liquid-dark',
    guiThemeMode: 'dark',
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
    wallpaperSlideshowIntervalMin: 30,
    customFont: '',
    userBubbleTint: false,
    animationFps: 0,
    ...overrides
  };
}

test('compiles cleanly with vm.Script, exposes presets and fontPacks, and contains zero middle dots', () => {
  assert.doesNotMatch(SOURCE, /[\u00b7\u2022\u2027\u30fb]/, 'Must not contain any middle dot characters');
  assert.doesNotThrow(() => new vm.Script(SOURCE, { filename: 'lib/native-appearance.js' }));

  const { api } = createHarness();
  try {
    assert.equal(api.presets.length, 8);
    assert.deepEqual(
      Array.from(api.presets, p => p.id),
      [
        'liquid-dark',
        'liquid-light',
        'gemini-starlight',
        'cyberpunk-night',
        'organic-biophilic',
        'obsidian-aurora',
        'nordic-frost',
        'clean-native'
      ]
    );
    for (const preset of api.presets) {
      assert.ok(preset.icon && preset.zhName && preset.enName && preset.zhDesc && preset.enDesc && preset.tone && preset.patch);
      for (const field of [preset.zhName, preset.enName, preset.zhDesc, preset.enDesc]) {
        assert.doesNotMatch(field, /[\u00b7\u2022\u2027\u30fb]/);
      }
    }

    assert.equal(api.fontPacks.length, 7);
    assert.deepEqual(
      Array.from(api.fontPacks, f => f.id),
      ['auto', 'native', 'cyberpunk', 'organic-biophilic', 'wenkai', 'editorial', 'mono']
    );
    for (const pack of api.fontPacks) {
      assert.ok(pack.icon && pack.zhName && pack.enName && pack.zhDesc && pack.enDesc);
      assert.equal(typeof pack.uiStack, 'string');
      assert.equal(typeof pack.displayStack, 'string');
      assert.equal(typeof pack.codeStack, 'string');
    }
  } finally {
    api.dispose();
  }
});

test('mounts #agy-pt-gui-style strictly BEFORE #agy-powertools-custom-css in document.head', () => {
  const { document, api } = createHarness();
  try {
    const customStyle = document.createElement('style');
    customStyle.id = 'agy-powertools-custom-css';
    customStyle.textContent = 'body { --primary: #ff00ff !important; }';
    document.head.appendChild(customStyle);

    api.setCatalog([{ id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK }]);
    api.sync(baseOptions());

    const guiStyle = document.getElementById('agy-pt-gui-style');
    assert.ok(guiStyle, '#agy-pt-gui-style should be mounted');
    const children = [...document.head.children];
    assert.ok(
      children.indexOf(guiStyle) < children.indexOf(customStyle),
      '#agy-pt-gui-style must appear before #agy-powertools-custom-css'
    );

    // Even if custom CSS is re-appended or gui style re-synced, order remains intact
    document.head.insertBefore(customStyle, guiStyle);
    api.sync(baseOptions({ guiGlassStrength: 60 }));
    const updatedChildren = [...document.head.children];
    assert.ok(
      updatedChildren.indexOf(guiStyle) < updatedChildren.indexOf(customStyle),
      'Re-sync should keep #agy-pt-gui-style before #agy-powertools-custom-css'
    );
  } finally {
    api.dispose();
  }
});

test('renders dual-crossfade wallpaper layer as first child of body with optics and ambient glow', () => {
  const { document, api } = createHarness();
  try {
    api.setCatalog([
      { id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK },
      { id: 'gemini-aurora', tone: 'dark', dataUri: SAMPLE_PNG }
    ]);

    api.sync(baseOptions({
      wallpaperId: 'deep-ocean-glass',
      wallpaperOpacity: 85,
      wallpaperBlur: 12,
      wallpaperScrim: 45,
      wallpaperBrightness: 110,
      wallpaperSaturation: 125,
      wallpaperFit: 'contain',
      wallpaperPosition: 'top',
      guiAmbientGlow: true
    }));

    const layer = document.getElementById('agy-pt-wallpaper-layer');
    assert.ok(layer, 'wallpaper layer should be mounted');
    assert.equal(document.body.firstChild, layer, 'wallpaper layer must be first child of body');
    assert.equal(layer.style.zIndex, '0');
    assert.equal(layer.style.pointerEvents, 'none');

    const slots = [...layer.querySelectorAll('.agy-pt-wp-img')];
    assert.equal(slots.length, 2, 'should have 2 dual-crossfade slots');
    assert.equal(slots[0].dataset.active, '1');
    assert.equal(slots[1].dataset.active, '0');
    assert.equal(slots[0].style.opacity, '0.85');
    assert.equal(slots[0].style.inset, '-12px');
    assert.equal(slots[0].style.backgroundSize, 'contain');
    assert.equal(slots[0].style.backgroundPosition, 'center top');
    assert.match(slots[0].style.filter, /blur\(12px\)/);
    assert.match(slots[0].style.filter, /brightness\(1\.10\)/);
    assert.match(slots[0].style.filter, /saturate\(1\.25\)/);
    assert.ok(layer.querySelector('.agy-pt-wp-scrim'));
    assert.ok(layer.querySelector('.agy-pt-wp-glow'));

    // Switching wallpaper crossfades to slot 1
    api.sync(baseOptions({ wallpaperId: 'gemini-aurora', guiAmbientGlow: false }));
    assert.equal(slots[0].dataset.active, '0');
    assert.equal(slots[0].style.opacity, '0');
    assert.equal(slots[1].dataset.active, '1');
    assert.equal(layer.querySelector('.agy-pt-wp-glow'), null, 'ambient glow should be removed when disabled');
  } finally {
    api.dispose();
  }
});

test('supports all 3 glass styles and scales dynamically with guiGlassStrength', () => {
  const { document, api } = createHarness();
  try {
    api.setCatalog([{ id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK }]);

    api.sync(baseOptions({ guiGlassStyle: 'liquid', guiGlassStrength: 20 }));
    const cssLow = document.getElementById('agy-pt-gui-style').textContent;
    assert.equal(document.documentElement.getAttribute('data-agy-pt-glass'), 'liquid');
    assert.match(cssLow, /--agy-pt-glass-strength:\s*20%/);

    api.sync(baseOptions({ guiGlassStyle: 'liquid', guiGlassStrength: 100 }));
    const cssHigh = document.getElementById('agy-pt-gui-style').textContent;
    assert.match(cssHigh, /--agy-pt-glass-strength:\s*100%/);
    assert.notEqual(cssLow, cssHigh);
    assert.match(cssHigh, /backdrop-filter:\s*blur\(28px\)/);

    api.sync(baseOptions({ guiGlassStyle: 'frosted', guiGlassStrength: 75 }));
    const cssFrosted = document.getElementById('agy-pt-gui-style').textContent;
    assert.equal(document.documentElement.getAttribute('data-agy-pt-glass'), 'frosted');
    assert.match(cssFrosted, /backdrop-filter:\s*blur\(15px\)/);

    api.sync(baseOptions({ guiGlassStyle: 'solid', guiGlassStrength: 80 }));
    const cssSolid = document.getElementById('agy-pt-gui-style').textContent;
    assert.equal(document.documentElement.getAttribute('data-agy-pt-glass'), 'solid');
    assert.match(cssSolid, /backdrop-filter:\s*none\s*!important/);
    assert.doesNotMatch(cssSolid, /backdrop-filter:\s*blur\(/);
  } finally {
    api.dispose();
  }
});

test('supports all 5 atmosphere skins with distinct visual tokens', () => {
  const { document, api } = createHarness();
  try {
    api.setCatalog([{ id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK }]);

    const expectedSignatures = [
      ['default', /--primary:\s*#60a5fa/],
      ['cyberpunk', /--primary:\s*#00f5ff/],
      ['organic-biophilic', /--background:\s*#f5f1e8/],
      ['obsidian-aurora', /--primary:\s*#34d399/],
      ['nordic-frost', /--background:\s*#f0f5fa/]
    ];

    for (const [skin, pattern] of expectedSignatures) {
      api.sync(baseOptions({ guiSkin: skin }));
      assert.equal(document.documentElement.getAttribute('data-agy-pt-skin'), skin);
      const css = document.getElementById('agy-pt-gui-style').textContent;
      assert.match(css, pattern, `skin ${skin} should emit expected token`);
    }
  } finally {
    api.dispose();
  }
});

test('switches light/dark/auto themes, reacts to matchMedia in auto mode, and restores original host theme cleanly', () => {
  const harness = createHarness({
    html: '<!doctype html><html class="dark"><head></head><body data-agy-theme="dark"><div id="root"></div></body></html>',
    prefersDark: false
  });
  const { document, api, mediaListeners } = harness;

  try {
    // Override host dark theme to light
    api.sync(baseOptions({ guiThemeMode: 'light', wallpaperId: 'none' }));
    assert.equal(document.documentElement.classList.contains('dark'), false);
    assert.equal(document.documentElement.classList.contains('light'), true);
    assert.equal(document.body.getAttribute('data-agy-theme'), 'light');
    assert.equal(document.documentElement.getAttribute('data-agy-pt-theme'), 'light');
    assert.match(document.getElementById('agy-pt-gui-style').textContent, /color-scheme:\s*light\s*!important/);

    // Switch to dark
    api.sync(baseOptions({ guiThemeMode: 'dark', wallpaperId: 'none' }));
    assert.equal(document.documentElement.classList.contains('dark'), true);
    assert.equal(document.body.getAttribute('data-agy-theme'), 'dark');
    assert.equal(document.documentElement.getAttribute('data-agy-pt-theme'), 'dark');
    assert.match(document.getElementById('agy-pt-gui-style').textContent, /color-scheme:\s*dark\s*!important/);

    // Switch back to auto -> original host dark class & data-agy-theme restored, matchMedia listener attached
    api.sync(baseOptions({ guiThemeMode: 'auto', wallpaperId: 'none' }));
    assert.equal(document.documentElement.classList.contains('dark'), true);
    assert.equal(document.documentElement.classList.contains('light'), false);
    assert.equal(document.documentElement.getAttribute('data-agy-theme'), null);
    assert.equal(document.body.getAttribute('data-agy-theme'), 'dark');
    assert.equal(mediaListeners.size, 1);

    // Disable -> restores host theme and detaches matchMedia listener
    api.sync(baseOptions({ guiBeautifyEnabled: false }));
    assert.equal(mediaListeners.size, 0);
    assert.equal(document.documentElement.classList.contains('dark'), true);
    assert.equal(document.body.getAttribute('data-agy-theme'), 'dark');
  } finally {
    api.dispose();
  }

  // Test matchMedia live switching when host has no explicit class
  const autoHarness = createHarness({ prefersDark: true });
  try {
    autoHarness.api.setCatalog([
      { id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK },
      { id: 'liquid-prism-light', tone: 'light', dataUri: SAMPLE_SVG_LIGHT }
    ]);
    autoHarness.api.sync(baseOptions({ guiThemeMode: 'auto', wallpaperId: 'deep-ocean-glass', wallpaperAutoPairTone: true }));
    assert.equal(autoHarness.document.documentElement.getAttribute('data-agy-pt-theme'), 'dark');

    autoHarness.setPrefersDark(false);
    assert.equal(autoHarness.document.documentElement.getAttribute('data-agy-pt-theme'), 'light');
    // Auto-paired opposite-tone wallpaper to light prism
    const activeSlot = autoHarness.document.querySelector('#agy-pt-wallpaper-layer .agy-pt-wp-img[data-active="1"]');
    assert.ok(activeSlot);
    assert.ok(activeSlot.style.backgroundImage.includes('f4f7fc'), 'should auto-pair to liquid-prism-light in light mode');
  } finally {
    autoHarness.api.dispose();
  }
});

test('falls back gracefully when a custom wallpaper URI fails to load', () => {
  const { document, api } = createHarness();
  try {
    const requested = [];
    api.setCatalog([
      { id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK },
      { id: 'liquid-prism-light', tone: 'light', dataUri: SAMPLE_SVG_LIGHT }
    ]);

    api.sync(baseOptions({ guiThemeMode: 'dark', wallpaperId: 'custom:missing.png' }), {
      requestWallpaperUri: id => requested.push(id)
    });
    assert.deepEqual(requested, ['custom:missing.png']);

    // Signal load failure -> falls back to deep-ocean-glass in dark mode
    api.setWallpaperUri('custom:missing.png', '');
    const activeDark = document.querySelector('#agy-pt-wallpaper-layer .agy-pt-wp-img[data-active="1"]');
    assert.ok(activeDark);
    assert.ok(activeDark.style.backgroundImage.includes('090d16'));

    // In light mode -> falls back to liquid-prism-light
    api.sync(baseOptions({ guiThemeMode: 'light', wallpaperId: 'custom:missing.png' }));
    const activeLight = document.querySelector('#agy-pt-wallpaper-layer .agy-pt-wp-img[data-active="1"]');
    assert.ok(activeLight);
    assert.ok(activeLight.style.backgroundImage.includes('f4f7fc'));
  } finally {
    api.dispose();
  }
});

test('applies corner radius modes, font pack precedence vs customFont, and userBubbleTint harmony', () => {
  const { document, api } = createHarness();
  try {
    for (const [mode, expectedComposerRadius] of [['sharp', '8px'], ['default', '20px'], ['rounded', '26px']]) {
      api.sync(baseOptions({ guiCornerRadius: mode, wallpaperId: 'none' }));
      assert.equal(document.documentElement.getAttribute('data-agy-pt-radius'), mode);
      const css = document.getElementById('agy-pt-gui-style').textContent;
      assert.match(css, new RegExp(`--agy-pt-radius-composer:\\s*${expectedComposerRadius}`));
    }

    // Explicit font pack applied when customFont is empty
    api.sync(baseOptions({ guiFontPack: 'wenkai', customFont: '', wallpaperId: 'none' }));
    let css = document.getElementById('agy-pt-gui-style').textContent;
    assert.match(css, /LXGW WenKai/);
    assert.match(css, /\.katex/);

    // Auto font pack matches cyberpunk skin
    api.sync(baseOptions({ guiFontPack: 'auto', guiSkin: 'cyberpunk', customFont: '', wallpaperId: 'none' }));
    css = document.getElementById('agy-pt-gui-style').textContent;
    assert.match(css, /Chakra Petch/);

    // customFont takes precedence over guiFontPack
    api.sync(baseOptions({ guiFontPack: 'wenkai', customFont: 'Inter', wallpaperId: 'none' }));
    css = document.getElementById('agy-pt-gui-style').textContent;
    assert.doesNotMatch(css, /LXGW WenKai/);
    assert.doesNotMatch(css, /--font-sans:/);

    // userBubbleTint harmony: must NOT override user bubble background when enabled
    for (const skin of ['default', 'cyberpunk', 'organic-biophilic', 'obsidian-aurora', 'nordic-frost']) {
      api.sync(baseOptions({ guiSkin: skin, userBubbleTint: true, wallpaperId: 'none' }));
      css = document.getElementById('agy-pt-gui-style').textContent;
      assert.doesNotMatch(
        css,
        /\[data-testid="user-message-bubble"\][^{]*\{[^}]*background\s*:/,
        `userBubbleTint=true must not set background on user-message-bubble for skin ${skin}`
      );
    }

    // When userBubbleTint is false, bubble rule is safely guarded with html:not([data-agy-user-bubble])
    api.sync(baseOptions({ guiSkin: 'default', userBubbleTint: false, wallpaperId: 'none' }));
    css = document.getElementById('agy-pt-gui-style').textContent;
    assert.match(css, /html:not\(\[data-agy-user-bubble\]\)\s*\[data-testid="user-message-bubble"\]/);
  } finally {
    api.dispose();
  }
});

test('emits wide-table .md-table-host containment, management page glass rules, reading surface, and scrollbar polish', () => {
  const { document, api } = createHarness();
  try {
    api.setCatalog([{ id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK }]);
    api.sync(baseOptions({
      guiMarkdownPolish: true,
      guiReadingSurface: true,
      guiScrollbarPolish: true,
      guiMacSeamlessFrame: true
    }));

    const css = document.getElementById('agy-pt-gui-style').textContent;
    assert.match(css, /\.md-table-host/);
    assert.match(css, /\.md-table-scroll/);
    assert.match(css, /overflow-x:\s*clip\s*!important/);
    assert.match(css, /\[data-agy-management-page\]/);
    assert.match(css, /\.agy-sheet\[data-sheet-inset\]/);
    assert.match(css, /\[data-side-panel-body\]/);
    assert.match(css, /\[data-testid="planner-response-text"\]/);
    assert.match(css, /::-webkit-scrollbar-thumb/);

    // Turning toggles off removes those sections cleanly
    api.sync(baseOptions({
      guiMarkdownPolish: false,
      guiReadingSurface: false,
      guiScrollbarPolish: false,
      guiMacSeamlessFrame: false
    }));
    const minimalCss = document.getElementById('agy-pt-gui-style').textContent;
    assert.doesNotMatch(minimalCss, /\.md-table-host/);
    assert.doesNotMatch(minimalCss, /::-webkit-scrollbar-thumb/);
    assert.doesNotMatch(minimalCss, /\.agy-sheet\[data-sheet-inset\]/);
    assert.doesNotMatch(minimalCss, /\[data-testid="planner-response-text"\]/);
    assert.match(minimalCss, /\[data-agy-management-page\]/);
  } finally {
    api.dispose();
  }
});

test('sanitizes wallpaper URIs strictly against disallowed schemes and CSS breakouts', () => {
  const { document, api } = createHarness();
  try {
    // Disallowed schemes are rejected
    for (const badUri of [
      'javascript:alert(1)',
      'https://evil.example.com/bg.png',
      'file:///etc/passwd',
      'data:text/html,<script>alert(1)</script>',
      'http://127.0.0.1.evil.com/x.png'
    ]) {
      assert.equal(api.setWallpaperUri('test-bad', badUri), false, `should reject ${badUri}`);
    }

    // Allowed schemes accepted and dangerous characters stripped
    assert.equal(api.setWallpaperUri('local-1', 'http://127.0.0.1:4321/wp.png");background:red\n'), true);
    api.sync(baseOptions({ wallpaperId: 'local-1' }));
    const slot = document.querySelector('#agy-pt-wallpaper-layer .agy-pt-wp-img[data-active="1"]');
    assert.ok(slot);
    assert.ok(slot.style.backgroundImage.includes('http://127.0.0.1:4321/wp.png'));
    assert.doesNotMatch(slot.style.backgroundImage, /\n/);
    // Ensure quote breakout was stripped (only the outer url(...) quotes remain)
    const inner = slot.style.backgroundImage.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');
    assert.doesNotMatch(inner, /["\)\r\n]/);

    assert.equal(api.setWallpaperUri('local-2', 'http://localhost:8080/bg.webp'), true);
    assert.equal(api.setWallpaperUri('local-3', 'blob:http://127.0.0.1:8080/abc-123'), true);
    assert.equal(api.setWallpaperUri('local-4', SAMPLE_PNG), true);
  } finally {
    api.dispose();
  }
});

test('detects agy-beautify conflicts, yields when guiYieldOnConflict is true, and clears external residue', () => {
  const { document, api } = createHarness();
  try {
    assert.deepEqual({ ...api.detectConflict() }, { active: false, source: '', nodes: 0 });

    const extLayer = document.createElement('div');
    extLayer.id = 'agy-beautify-wallpaper-layer';
    document.body.prepend(extLayer);

    const extStyle = document.createElement('style');
    extStyle.id = 'agy-beautify-wallpaper-style';
    document.head.appendChild(extStyle);

    const extTheme = document.createElement('style');
    extTheme.id = 'agy-beautify-theme-style';
    document.head.appendChild(extTheme);

    document.documentElement.setAttribute('data-agy-beautify-theme', 'dark');

    assert.deepEqual({ ...api.detectConflict() }, { active: true, source: 'agy-beautify', nodes: 4 });

    // With guiYieldOnConflict=true, sync yields and leaves zero powertools appearance DOM
    const res = api.sync(baseOptions({ guiYieldOnConflict: true }));
    assert.equal(res.active, false);
    assert.equal(res.yielded, true);
    assert.equal(document.getElementById('agy-pt-gui-style'), null);
    assert.equal(document.getElementById('agy-pt-wallpaper-layer'), null);
    assert.equal(document.documentElement.hasAttribute('data-agy-pt-gui'), false);

    // Clear external residue removes all 4 markers
    const cleared = api.clearExternalResidue();
    assert.deepEqual({ ...cleared }, { removed: 4 });
    assert.deepEqual({ ...api.detectConflict() }, { active: false, source: '', nodes: 0 });

    // Now sync activates cleanly
    api.setCatalog([{ id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK }]);
    const activeRes = api.sync(baseOptions({ guiYieldOnConflict: true }));
    assert.equal(activeRes.active, true);
    assert.ok(document.getElementById('agy-pt-gui-style'));
    assert.ok(document.getElementById('agy-pt-wallpaper-layer'));
  } finally {
    api.dispose();
  }
});

test('rotates wallpapers on slideshow timer, pauses while document.hidden, and cleans up timer on dispose', t => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const { document, api } = createHarness();
  try {
    api.setCatalog([
      { id: 'none', tone: 'both' },
      { id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK },
      { id: 'gemini-aurora', tone: 'dark', dataUri: SAMPLE_PNG }
    ]);

    const advances = [];
    let hidden = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });

    api.sync(baseOptions({
      wallpaperId: 'deep-ocean-glass',
      wallpaperSlideshow: true,
      wallpaperSlideshowIntervalMin: 5
    }), {
      onSlideshowAdvance: nextId => advances.push(nextId)
    });

    // While hidden, timer should pause
    hidden = true;
    t.mock.timers.tick(5 * 60 * 1000);
    assert.deepEqual(advances, []);

    // When visible, advances to next eligible wallpaper
    hidden = false;
    t.mock.timers.tick(5 * 60 * 1000);
    assert.deepEqual(advances, ['gemini-aurora']);

    // Without onSlideshowAdvance callback, advances visually
    api.sync(baseOptions({
      wallpaperId: 'deep-ocean-glass',
      wallpaperSlideshow: true,
      wallpaperSlideshowIntervalMin: 5
    }));
    const beforeBg = document.querySelector('#agy-pt-wallpaper-layer .agy-pt-wp-img[data-active="1"]').style.backgroundImage;
    t.mock.timers.tick(5 * 60 * 1000);
    const afterBg = document.querySelector('#agy-pt-wallpaper-layer .agy-pt-wp-img[data-active="1"]').style.backgroundImage;
    assert.notEqual(afterBg, beforeBg);

    api.dispose();
    t.mock.timers.tick(15 * 60 * 1000);
    assert.equal(document.getElementById('agy-pt-wallpaper-layer'), null);
  } finally {
    api.dispose();
  }
});

test('achieves 100% zero-residue cleanup on disable and dispose', () => {
  const { document, api, mediaListeners } = createHarness({
    html: '<!doctype html><html><head></head><body><div id="root"></div></body></html>',
    prefersDark: false
  });
  try {
    api.setCatalog([{ id: 'deep-ocean-glass', tone: 'dark', dataUri: SAMPLE_SVG_DARK }]);
    api.sync(baseOptions({ guiThemeMode: 'dark', wallpaperId: 'deep-ocean-glass' }));

    assert.ok(document.getElementById('agy-pt-gui-style'));
    assert.ok(document.getElementById('agy-pt-wallpaper-layer'));
    for (const attr of [
      'data-agy-pt-gui',
      'data-agy-pt-glass',
      'data-agy-pt-skin',
      'data-agy-pt-radius',
      'data-agy-pt-wallpaper',
      'data-agy-pt-theme'
    ]) {
      assert.ok(document.documentElement.hasAttribute(attr), `expected ${attr} to be set while active`);
    }

    // Disable via enabled: false
    api.sync(baseOptions({ enabled: false }));
    assert.equal(document.getElementById('agy-pt-gui-style'), null);
    assert.equal(document.getElementById('agy-pt-wallpaper-layer'), null);
    assert.equal(document.documentElement.classList.contains('dark'), false);
    assert.equal(document.documentElement.classList.contains('light'), false);
    assert.equal(document.documentElement.getAttribute('data-agy-theme'), null);
    assert.equal(document.body.getAttribute('data-agy-theme'), null);
    for (const attr of [
      'data-agy-pt-gui',
      'data-agy-pt-glass',
      'data-agy-pt-skin',
      'data-agy-pt-radius',
      'data-agy-pt-wallpaper',
      'data-agy-pt-theme'
    ]) {
      assert.equal(document.documentElement.hasAttribute(attr), false, `expected ${attr} removed after disable`);
    }

    // Re-enable in auto mode then dispose()
    api.sync(baseOptions({ guiThemeMode: 'auto', wallpaperId: 'deep-ocean-glass' }));
    assert.equal(mediaListeners.size, 1);
    api.dispose();
    assert.equal(mediaListeners.size, 0);
    assert.equal(document.getElementById('agy-pt-gui-style'), null);
    assert.equal(document.getElementById('agy-pt-wallpaper-layer'), null);
    assert.equal(document.documentElement.attributes.length, 0);
    assert.equal(document.body.attributes.length, 0);
  } finally {
    api.dispose();
  }
});
