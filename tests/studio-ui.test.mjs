import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { getLocalePack } from '../lib/locales/index.mjs';
import { wallpaperGuiUiEntries } from '../lib/locales/wallpaper-gui.mjs';
import { toZhTw } from '../lib/zh-tw.mjs';

const PACK_LANGUAGES = ['fr', 'ja', 'ko', 'de', 'es', 'ru', 'vi', 'pt-BR', 'tr', 'th'];
const FORBIDDEN_DOT_RE = /[\u00b7\u2022\u2027\u30fb]/u;
const CJK_RE = /[\u4e00-\u9fff]/u;

function createStudioHarness(initialOpts = {}, envOverrides = {}, globals = {}) {
  const componentStates = new Map();
  let activeComponent = 'default';
  let hookIdx = 0;
  const effects = [];

  const React = {
    Component: class Component {
      constructor(props) { this.props = props; this.state = {}; }
    },
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    Fragment: 'fragment',
    useId: () => 'studio-id-1',
    useRef: initial => {
      if (!componentStates.has(activeComponent)) componentStates.set(activeComponent, []);
      return componentStates.get(activeComponent)[hookIdx++] ??= { current: initial };
    },
    useState: init => {
      if (!componentStates.has(activeComponent)) componentStates.set(activeComponent, []);
      const states = componentStates.get(activeComponent);
      const i = hookIdx++;
      if (!(i in states)) states[i] = typeof init === 'function' ? init() : init;
      return [states[i], val => { states[i] = typeof val === 'function' ? val(states[i]) : val; }];
    },
    useEffect: (fn, deps) => {
      effects.push({ fn, deps });
    },
    useSyncExternalStore: (_, getSnap) => getSnap()
  };

  const dashboardCode = readFileSync(new URL('../lib/dashboard.mjs', import.meta.url), 'utf8').replaceAll('export function', 'function');
  const helperCode = readFileSync(new URL('../lib/account-helpers.mjs', import.meta.url), 'utf8').replaceAll('export function', 'function');
  const panelsCode = readFileSync(new URL('../lib/native-panels.js', import.meta.url), 'utf8');

  const storageMap = new Map();
  const localStorage = {
    getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => { storageMap.set(k, String(v)); },
    removeItem: k => { storageMap.delete(k); }
  };

  const context = vm.createContext({
    React,
    Intl,
    URL,
    btoa: str => Buffer.from(str, 'binary').toString('base64'),
    __agyToZhTw: toZhTw,
    window: { addEventListener() {}, removeEventListener() {} },
    location: { pathname: '/' },
    localStorage,
    document: { createElement: () => ({ dataset: {}, remove() {} }), head: { append() {} }, querySelector: () => null },
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    clearTimeout: () => {},
    UP: 'row',
    TP: 'card',
    VP: 'section',
    Uy: 'button',
    XP: 'switch',
    k0: 'disclosure',
    dq: props => ({ type: 'icon', props, children: [] }),
    Sy: 'tooltip',
    navigator: { clipboard: { writeText: async () => {} } },
    HC: 'popover',
    IC: 'popover-trigger',
    JC: 'popover-content',
    kT: 'select',
    lT: 'select-trigger',
    mT: 'select-menu',
    nT: 'select-item',
    ...globals
  });

  vm.runInContext(
    `(() => { ${dashboardCode}\n${helperCode}\nglobalThis.__agyDashboard = { modelIdentity, timestampToMs, resolveWeeklyQuotaWindow, dateRange, summarizeRequests, subscriptionIdentity, distributionModels, summarizeDevices, distributionDevices, projectIdentity, summarizeProjects, distributionProjects }; globalThis.__agyAccounts = { resolveCurrentAccount, quotaGroupMeta, resolveModelQuotaGroup, accountBucketStatus, summarizeAccountQuota, formatRelativeTime, formatResetCountdown, formatCompactCountdown, accountInitials, selectAutoSwitchCandidate, weeklyPaceSummary }; globalThis.__agyQuota = { weeklyPaceSummary }; })();`,
    context
  );
  vm.runInContext(panelsCode, context);

  const currentOpts = {
    enabled: true,
    language: 'zh-CN',
    titlebarQuickPanel: true,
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
    wallpaperSlideshowIntervalMin: 30,
    ...initialOpts
  };
  const changes = [];
  let rev = 1;
  const env = {
    version: '2.20.0',
    platform: 'darwin',
    t: s => s,
    options: () => currentOpts,
    revision: () => rev,
    subscribe: () => () => {},
    change: async patch => {
      changes.push(patch);
      Object.assign(currentOpts, patch);
      rev++;
      return currentOpts;
    },
    dashboard: () => null,
    accounts: () => null,
    account: () => null,
    capabilities: () => ({}),
    proxyStatus: () => null,
    updateNotice: () => null,
    settingsError: () => null,
    customCssText: () => '',
    customCssTheme: () => 'default',
    ...envOverrides
  };

  const panels = context.__agyPanels(env);

  function renderTree(node, keyPrefix = 'root') {
    if (node == null || typeof node === 'boolean') return null;
    if (typeof node === 'string' || typeof node === 'number') return node;
    if (Array.isArray(node)) return node.map((item, idx) => renderTree(item, `${keyPrefix}[${idx}]`));
    if (typeof node.type === 'function') {
      const prevComp = activeComponent;
      const prevIdx = hookIdx;
      activeComponent = `${keyPrefix}:${node.type.name || 'anon'}`;
      hookIdx = 0;
      const rendered = node.type(node.props);
      activeComponent = prevComp;
      hookIdx = prevIdx;
      return renderTree(rendered, `${keyPrefix}>${node.type.name || 'anon'}`);
    }
    return {
      ...node,
      props: node.props ? {
        ...node.props,
        rightElement: node.props.rightElement ? renderTree(node.props.rightElement, `${keyPrefix}.right`) : node.props.rightElement
      } : {},
      children: (node.children || []).map((child, idx) => renderTree(child, `${keyPrefix}.${idx}`))
    };
  }

  function walk(node, visit) {
    if (node == null || typeof node === 'boolean') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item, visit);
      return;
    }
    if (typeof node !== 'object') return;
    visit(node);
    if (node.props?.rightElement) walk(node.props.rightElement, visit);
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child, visit);
    }
  }

  function find(tree, testId) {
    let found = null;
    walk(tree, node => {
      if (!found && node.props?.['data-testid'] === testId) found = node;
    });
    return found;
  }

  function collectText(node) {
    if (node == null || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(collectText).join(' ');
    if (typeof node === 'object') {
      const parts = [];
      if (typeof node.props?.label === 'string') parts.push(node.props.label);
      if (typeof node.props?.description === 'string') parts.push(node.props.description);
      if (node.props?.rightElement) parts.push(collectText(node.props.rightElement));
      if (Array.isArray(node.children)) parts.push(node.children.map(collectText).join(' '));
      return parts.join(' ');
    }
    return '';
  }

  const flushEffects = () => {
    const queue = effects.splice(0, effects.length);
    for (const item of queue) item.fn();
  };

  return {
    panels,
    currentOpts,
    changes,
    storageMap,
    find,
    collectText,
    flushEffects,
    renderSettings: () => {
      effects.length = 0;
      activeComponent = 'Settings';
      hookIdx = 0;
      return renderTree(panels.Settings(), 'Settings');
    },
    renderStudio: () => {
      effects.length = 0;
      activeComponent = 'WallpaperGuiStudioSetting';
      hookIdx = 0;
      return renderTree(panels.WallpaperGuiStudioSetting(), 'Studio');
    },
    renderQuickPopover: () => {
      effects.length = 0;
      activeComponent = 'QuickPopover';
      hookIdx = 0;
      return renderTree(panels.QuickPopover(), 'QuickPopover');
    }
  };
}

test('lib/native-panels.js parses cleanly with vm.Script and exposes WallpaperGuiStudioSetting', () => {
  const source = readFileSync(new URL('../lib/native-panels.js', import.meta.url), 'utf8');
  assert.doesNotThrow(() => new vm.Script(source, { filename: 'lib/native-panels.js' }));
  const ui = createStudioHarness();
  assert.equal(typeof ui.panels.WallpaperGuiStudioSetting, 'function');
  assert.equal(typeof ui.panels.QuickPopover, 'function');
  assert.equal(typeof ui.panels.Settings, 'function');
});

test('lib/locales/wallpaper-gui.mjs has full 10-language parity, zero middle dots, and zero CJK in non-ja packs', () => {
  const raw = readFileSync(new URL('../lib/locales/wallpaper-gui.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(raw, FORBIDDEN_DOT_RE, 'wallpaper-gui.mjs must not contain forbidden middle dots');

  const baseEntries = wallpaperGuiUiEntries('fr');
  const baseKeys = Object.keys(baseEntries).sort();
  assert.ok(baseKeys.length >= 100, `Expected >= 100 wallpaper-gui locale keys, got ${baseKeys.length}`);

  for (const lang of PACK_LANGUAGES) {
    const entries = wallpaperGuiUiEntries(lang);
    assert.deepEqual(Object.keys(entries).sort(), baseKeys, `${lang}: key parity mismatch`);
    const pack = getLocalePack(lang);
    assert.ok(pack, `Missing locale pack for ${lang}`);
    for (const key of baseKeys) {
      const val = entries[key];
      assert.ok(typeof val === 'string' && val.trim().length > 0, `${lang}: empty translation for ${key}`);
      assert.doesNotMatch(val, FORBIDDEN_DOT_RE, `${lang}: forbidden dot in "${val}"`);
      if (lang !== 'ja') {
        assert.doesNotMatch(val, CJK_RE, `${lang}: literal CJK found in "${val}" for key "${key}"`);
      }
      assert.equal(pack.uiEntries[key], val, `${lang}: index.mjs merge mismatch for ${key}`);
    }
  }
});

test('Settings mounts WallpaperGuiStudioSetting in general-main before customCss and supports cross-category search', () => {
  const ui = createStudioHarness({ guiBeautifyEnabled: false });
  let tree = ui.renderSettings();

  assert.ok(ui.find(tree, 'agy-setting-row-guiBeautify'));
  assert.ok(ui.find(tree, 'agy-setting-guiBeautifyEnabled'));
  assert.ok(ui.find(tree, 'agy-gui-studio-toggle'));
  assert.ok(ui.find(tree, 'agy-setting-row-customCss'));
  assert.equal(ui.find(tree, 'agy-gui-studio-panel'), null);
  assert.doesNotMatch(ui.collectText(tree), FORBIDDEN_DOT_RE);

  // Search works in both zh and en
  ui.find(tree, 'agy-settings-search').props.onChange({ target: { value: '液态玻璃' } });
  tree = ui.renderSettings();
  assert.ok(ui.find(tree, 'agy-setting-row-guiBeautify'));

  ui.find(tree, 'agy-settings-search').props.onChange({ target: { value: 'liquid glass' } });
  tree = ui.renderSettings();
  assert.ok(ui.find(tree, 'agy-setting-row-guiBeautify'));
});

test('WallpaperGuiStudioSetting handles presets, conflict banner, optics, gallery delete confirm, upload, paste, and SSH path guard', async () => {
  const appliedPresets = [];
  const clearedCalls = [];
  const uploaded = [];
  const importedPaths = [];
  const deletedIds = [];
  const loadedUris = [];
  let conflictActive = true;

  const customCatalog = [
    { id: 'none', zhName: '无壁纸', enName: 'No wallpaper', tone: 'both', builtin: true, kind: 'none' },
    { id: 'deep-ocean-glass', zhName: '深海琉璃', enName: 'Deep Ocean Glass', tone: 'dark', builtin: true, kind: 'svg', dataUri: 'data:image/svg+xml;base64,PHN2Zy8+' },
    { id: 'cyberpunk-neon-city', zhName: '赛博霓虹城', enName: 'Cyberpunk Neon City', tone: 'dark', builtin: true, kind: 'file' },
    { id: 'custom:my-photo.png', name: 'my-photo.png', tone: 'custom', builtin: false, kind: 'file' }
  ];

  const ui = createStudioHarness(
    { guiBeautifyEnabled: true, wallpaperId: 'deep-ocean-glass', wallpaperSlideshow: true },
    {
      wallpapers: () => customCatalog,
      loadWallpapers: async () => ({ wallpapers: customCatalog, maxBytes: 20 * 1024 * 1024 }),
      loadWallpaperUri: async id => {
        loadedUris.push(id);
        return { wallpaperId: id, dataUri: `data:image/png;base64,FAKE_${id}` };
      },
      applyGuiPreset: async id => {
        appliedPresets.push(id);
        await ui.panels && Object.assign(ui.currentOpts, { guiBeautifyEnabled: true, guiPreset: id });
      },
      uploadWallpaper: async (filename, dataBase64) => {
        uploaded.push({ filename, dataBase64 });
        return { wallpaperId: `custom:${filename}`, wallpapers: customCatalog };
      },
      importWallpaperPath: async localPath => {
        importedPaths.push(localPath);
        return { wallpaperId: 'custom:imported.jpg', wallpapers: customCatalog };
      },
      deleteWallpaper: async id => {
        deletedIds.push(id);
        return { deleted: true, wallpapers: customCatalog.filter(w => w.id !== id) };
      },
      appearanceConflict: () => ({ active: conflictActive, source: 'agy-beautify', nodes: 2 }),
      clearAppearanceConflictResidue: async () => {
        clearedCalls.push(true);
        conflictActive = false;
      }
    }
  );

  let tree = ui.renderStudio();
  ui.flushEffects();
  assert.ok(ui.find(tree, 'agy-gui-studio-panel'));
  assert.doesNotMatch(ui.collectText(tree), FORBIDDEN_DOT_RE);

  // Lazy URI load triggered for file-based wallpapers without inline dataUri
  assert.ok(loadedUris.includes('cyberpunk-neon-city'));
  assert.ok(loadedUris.includes('custom:my-photo.png'));

  // Conflict banner actions
  assert.ok(ui.find(tree, 'agy-gui-conflict-banner'));
  ui.find(tree, 'agy-gui-conflict-yield').props.onClick();
  assert.equal(ui.currentOpts.guiYieldOnConflict, true);
  await ui.find(tree, 'agy-gui-conflict-clear').props.onClick();
  assert.equal(clearedCalls.length, 1);

  const tick = () => new Promise(resolve => setTimeout(resolve, 0));

  // All 8 presets render & apply
  for (const presetId of ['liquid-dark', 'liquid-light', 'gemini-starlight', 'cyberpunk-night', 'organic-biophilic', 'obsidian-aurora', 'nordic-frost', 'clean-native']) {
    assert.ok(ui.find(tree, `agy-gui-preset-${presetId}`), `Missing preset card ${presetId}`);
  }
  ui.find(tree, 'agy-gui-preset-cyberpunk-night').props.onClick();
  await tick();
  assert.deepEqual(appliedPresets, ['cyberpunk-night']);
  tree = ui.renderStudio();

  // Core controls update settings
  ui.find(tree, 'agy-gui-theme-mode-dark').props.onClick();
  assert.equal(ui.currentOpts.guiThemeMode, 'dark');
  ui.find(tree, 'agy-gui-glass-style-frosted').props.onClick();
  assert.equal(ui.currentOpts.guiGlassStyle, 'frosted');
  ui.find(tree, 'agy-gui-glass-strength').props.onChange({ target: { value: '64' } });
  assert.equal(ui.currentOpts.guiGlassStrength, 64);
  ui.find(tree, 'agy-gui-skin-obsidian-aurora').props.onClick();
  assert.equal(ui.currentOpts.guiSkin, 'obsidian-aurora');
  ui.find(tree, 'agy-gui-corner-radius-rounded').props.onClick();
  assert.equal(ui.currentOpts.guiCornerRadius, 'rounded');

  // Wallpaper optics sliders & controls
  assert.ok(ui.find(tree, 'agy-wp-optics'));
  ui.find(tree, 'agy-wp-opacity-slider').props.onChange({ target: { value: '80' } });
  ui.find(tree, 'agy-wp-blur-slider').props.onChange({ target: { value: '8' } });
  ui.find(tree, 'agy-wp-scrim-slider').props.onChange({ target: { value: '42' } });
  ui.find(tree, 'agy-wp-brightness-slider').props.onChange({ target: { value: '110' } });
  ui.find(tree, 'agy-wp-saturation-slider').props.onChange({ target: { value: '124' } });
  ui.find(tree, 'agy-wp-fit-contain').props.onClick();
  ui.find(tree, 'agy-wp-pos-top').props.onClick();
  assert.equal(ui.currentOpts.wallpaperOpacity, 80);
  assert.equal(ui.currentOpts.wallpaperBlur, 8);
  assert.equal(ui.currentOpts.wallpaperScrim, 42);
  assert.equal(ui.currentOpts.wallpaperBrightness, 110);
  assert.equal(ui.currentOpts.wallpaperSaturation, 124);
  assert.equal(ui.currentOpts.wallpaperFit, 'contain');
  assert.equal(ui.currentOpts.wallpaperPosition, 'top');

  // GUI polish toggles
  for (const key of ['guiReadingSurface', 'guiMarkdownPolish', 'guiScrollbarPolish', 'guiMacSeamlessFrame', 'guiAmbientGlow']) {
    const sw = ui.find(tree, `agy-setting-${key}`);
    assert.ok(sw, `Missing polish switch ${key}`);
    sw.props.onCheckedChange(false);
    assert.equal(ui.currentOpts[key], false);
  }

  // Two-step confirm delete for custom wallpaper
  assert.equal(ui.find(tree, 'agy-wp-delete-confirm-custom:my-photo.png'), null);
  ui.find(tree, 'agy-wp-delete-custom:my-photo.png').props.onClick();
  tree = ui.renderStudio();
  assert.ok(ui.find(tree, 'agy-wp-delete-confirm-custom:my-photo.png'));
  ui.find(tree, 'agy-wp-delete-confirm-custom:my-photo.png').props.onClick();
  await tick();
  assert.deepEqual(deletedIds, ['custom:my-photo.png']);

  // Clipboard paste image upload
  tree = ui.renderStudio();
  const fakePng = {
    name: 'pasted.png',
    type: 'image/png',
    size: 8,
    arrayBuffer: async () => new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]).buffer
  };
  ui.find(tree, 'agy-gui-studio-panel').props.onPaste({
    preventDefault() {},
    clipboardData: { items: [{ kind: 'file', type: 'image/png', getAsFile: () => fakePng }] }
  });
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(uploaded.length, 1);
  assert.equal(uploaded[0].filename, 'pasted.png');

  // Local path import
  tree = ui.renderStudio();
  ui.find(tree, 'agy-wp-path-input').props.onChange({ target: { value: '~/Pictures/demo.jpg' } });
  tree = ui.renderStudio();
  ui.find(tree, 'agy-wp-path-btn').props.onClick();
  await tick();
  assert.deepEqual(importedPaths, ['~/Pictures/demo.jpg']);

  // Optics hide when wallpaperId === 'none'
  ui.currentOpts.wallpaperId = 'none';
  tree = ui.renderStudio();
  assert.equal(ui.find(tree, 'agy-wp-optics'), null);

  // SSH remote disables local path import cleanly
  const sshUi = createStudioHarness(
    { guiBeautifyEnabled: true },
    { isRemoteSsh: () => true, importWallpaperPath: async () => ({}) }
  );
  const sshTree = sshUi.renderStudio();
  assert.equal(sshUi.find(sshTree, 'agy-wp-path-input').props.disabled, true);
  assert.equal(sshUi.find(sshTree, 'agy-wp-path-btn').props.disabled, true);
});

test('QuickPopover renders compact Quick Appearance strip with 1-click controls and Studio jump', async () => {
  const openedTabs = [];
  const ui = createStudioHarness(
    { enabled: true, titlebarQuickPanel: true, guiBeautifyEnabled: false, guiPreset: 'liquid-dark', guiThemeMode: 'auto', guiGlassStyle: 'liquid' },
    { openManagementTab: tab => openedTabs.push(tab) }
  );

  // Open QuickPopover via trigger button click
  let tree = ui.renderQuickPopover();
  ui.find(tree, 'agy-titlebar-quick-trigger').props.onClick();
  tree = ui.renderQuickPopover();

  const strip = ui.find(tree, 'agy-quick-appearance-strip');
  assert.ok(strip, 'Missing Quick Appearance strip in QuickPopover');
  assert.doesNotMatch(ui.collectText(strip), FORBIDDEN_DOT_RE);

  // 1-click master toggle
  ui.find(tree, 'agy-quick-gui-toggle').props.onClick();
  assert.equal(ui.currentOpts.guiBeautifyEnabled, true);

  // Quick theme mode & glass style
  ui.find(tree, 'agy-quick-theme-dark').props.onClick();
  assert.equal(ui.currentOpts.guiThemeMode, 'dark');
  ui.find(tree, 'agy-quick-glass-frosted').props.onClick();
  assert.equal(ui.currentOpts.guiGlassStyle, 'frosted');

  // Cycle preset falls back cleanly to env.change when env.applyGuiPreset is omitted
  ui.currentOpts.guiPreset = 'liquid-dark';
  tree = ui.renderQuickPopover();
  ui.find(tree, 'agy-quick-preset-cycle').props.onClick();
  assert.equal(ui.currentOpts.guiPreset, 'liquid-light');
  assert.equal(ui.currentOpts.guiBeautifyEnabled, true);

  // Jump directly to Wallpaper Studio in Settings
  ui.find(tree, 'agy-quick-open-studio').props.onClick();
  assert.deepEqual(openedTabs, ['settings']);
  assert.equal(ui.storageMap.get('agy_powertools_settings_cat'), 'general');
});
