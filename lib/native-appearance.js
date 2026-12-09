(() => {
  const STYLE_ID = 'agy-pt-gui-style';
  const LAYER_ID = 'agy-pt-wallpaper-layer';
  const CUSTOM_CSS_STYLE_ID = 'agy-powertools-custom-css';
  const EXTERNAL_SELECTORS = [
    '#agy-beautify-wallpaper-style',
    '#agy-beautify-wallpaper-layer',
    '#agy-beautify-theme-style'
  ];
  const EXTERNAL_THEME_ATTR = 'data-agy-beautify-theme';
  const PT_DATA_ATTRS = [
    'data-agy-pt-gui',
    'data-agy-pt-glass',
    'data-agy-pt-skin',
    'data-agy-pt-radius',
    'data-agy-pt-wallpaper',
    'data-agy-pt-theme'
  ];

  const DARK_TO_LIGHT_PAIR = {
    'deep-ocean-glass': 'liquid-prism-light',
    'gemini-aurora': 'sakura-mist-light',
    'midnight-grid': 'nordic-frost-dawn',
    'cyberpunk-neon-city': 'liquid-prism-light',
    'aurora-obsidian': 'nordic-frost-dawn'
  };

  const LIGHT_TO_DARK_PAIR = {
    'liquid-prism-light': 'deep-ocean-glass',
    'sakura-mist-light': 'gemini-aurora',
    'organic-biophilic-grove': 'aurora-obsidian',
    'nordic-frost-dawn': 'deep-ocean-glass'
  };

  const PRESETS = Object.freeze([
    Object.freeze({
      id: 'liquid-dark',
      icon: '💎',
      zhName: '深空液态玻璃',
      enName: 'Liquid Glass Dark',
      zhDesc: '深海渐变背景搭配高透液态折射面板与护眼阅读衬底',
      enDesc: 'Deep ocean backdrop with luminous liquid glass chrome and reading surface',
      tone: 'dark',
      patch: Object.freeze({
        guiThemeMode: 'dark',
        guiSkin: 'default',
        guiFontPack: 'auto',
        guiGlassStyle: 'liquid',
        guiGlassStrength: 84,
        guiCornerRadius: 'default',
        guiReadingSurface: true,
        wallpaperId: 'deep-ocean-glass',
        wallpaperOpacity: 95,
        wallpaperBlur: 0,
        wallpaperScrim: 36,
        wallpaperPosition: 'center',
        wallpaperBrightness: 96,
        wallpaperSaturation: 112
      })
    }),
    Object.freeze({
      id: 'liquid-light',
      icon: '🫧',
      zhName: '晨曦液态玻璃',
      enName: 'Liquid Glass Light',
      zhDesc: '清透浅色棱镜壁纸与纯净高亮折射玻璃质感',
      enDesc: 'Airy prism light wallpaper with bright crystal liquid glass chrome',
      tone: 'light',
      patch: Object.freeze({
        guiThemeMode: 'light',
        guiSkin: 'default',
        guiFontPack: 'auto',
        guiGlassStyle: 'liquid',
        guiGlassStrength: 84,
        guiCornerRadius: 'default',
        guiReadingSurface: true,
        wallpaperId: 'liquid-prism-light',
        wallpaperOpacity: 96,
        wallpaperBlur: 0,
        wallpaperScrim: 22,
        wallpaperPosition: 'center',
        wallpaperBrightness: 102,
        wallpaperSaturation: 112
      })
    }),
    Object.freeze({
      id: 'gemini-starlight',
      icon: '✨',
      zhName: '星辉极光',
      enName: 'Gemini Starlight',
      zhDesc: '蓝紫极光星空背景与柔和通透的液态玻璃层次',
      enDesc: 'Indigo aurora starfield paired with balanced liquid glass depth',
      tone: 'dark',
      patch: Object.freeze({
        guiThemeMode: 'dark',
        guiSkin: 'default',
        guiFontPack: 'auto',
        guiGlassStyle: 'liquid',
        guiGlassStrength: 82,
        guiCornerRadius: 'default',
        guiReadingSurface: true,
        wallpaperId: 'gemini-aurora',
        wallpaperOpacity: 96,
        wallpaperBlur: 0,
        wallpaperScrim: 38,
        wallpaperPosition: 'center',
        wallpaperBrightness: 98,
        wallpaperSaturation: 112
      })
    }),
    Object.freeze({
      id: 'cyberpunk-night',
      icon: '🌆',
      zhName: '赛博霓虹夜',
      enName: 'Cyberpunk Night',
      zhDesc: '青品霓虹都市夜景与锐利荧光描边赛博皮肤',
      enDesc: 'Neon cyan and fuchsia night skyline with sharp cyberpunk trim',
      tone: 'dark',
      patch: Object.freeze({
        guiThemeMode: 'dark',
        guiSkin: 'cyberpunk',
        guiFontPack: 'auto',
        guiGlassStyle: 'liquid',
        guiGlassStrength: 76,
        guiCornerRadius: 'sharp',
        guiReadingSurface: true,
        wallpaperId: 'cyberpunk-neon-city',
        wallpaperOpacity: 96,
        wallpaperBlur: 0,
        wallpaperScrim: 34,
        wallpaperPosition: 'center',
        wallpaperBrightness: 96,
        wallpaperSaturation: 116
      })
    }),
    Object.freeze({
      id: 'organic-biophilic',
      icon: '🌿',
      zhName: '森屿自然',
      enName: 'Organic Biophilic',
      zhDesc: '暖米纸韵林间光影与柔和磨砂护眼卡片',
      enDesc: 'Warm sunlit grove palette with calm frosted organic paper cards',
      tone: 'light',
      patch: Object.freeze({
        guiThemeMode: 'light',
        guiSkin: 'organic-biophilic',
        guiFontPack: 'auto',
        guiGlassStyle: 'frosted',
        guiGlassStrength: 72,
        guiCornerRadius: 'rounded',
        guiReadingSurface: true,
        wallpaperId: 'organic-biophilic-grove',
        wallpaperOpacity: 98,
        wallpaperBlur: 0,
        wallpaperScrim: 14,
        wallpaperPosition: 'center',
        wallpaperBrightness: 100,
        wallpaperSaturation: 104
      })
    }),
    Object.freeze({
      id: 'obsidian-aurora',
      icon: '🌌',
      zhName: '黑曜极光',
      enName: 'Obsidian Aurora',
      zhDesc: '深邃黑曜石底色融入翡翠极光与高折射液态玻璃',
      enDesc: 'Deep obsidian night accented with emerald aurora liquid glass',
      tone: 'dark',
      patch: Object.freeze({
        guiThemeMode: 'dark',
        guiSkin: 'obsidian-aurora',
        guiFontPack: 'auto',
        guiGlassStyle: 'liquid',
        guiGlassStrength: 86,
        guiCornerRadius: 'default',
        guiReadingSurface: true,
        wallpaperId: 'aurora-obsidian',
        wallpaperOpacity: 96,
        wallpaperBlur: 0,
        wallpaperScrim: 34,
        wallpaperPosition: 'center',
        wallpaperBrightness: 98,
        wallpaperSaturation: 118
      })
    }),
    Object.freeze({
      id: 'nordic-frost',
      icon: '❄️',
      zhName: '北境冰川',
      enName: 'Nordic Frost',
      zhDesc: '北欧冰川晨雾色调与静谧雾面磨砂工作台',
      enDesc: 'Crisp glacial dawn mist with serene Scandinavian frosted chrome',
      tone: 'light',
      patch: Object.freeze({
        guiThemeMode: 'light',
        guiSkin: 'nordic-frost',
        guiFontPack: 'auto',
        guiGlassStyle: 'frosted',
        guiGlassStrength: 78,
        guiCornerRadius: 'default',
        guiReadingSurface: true,
        wallpaperId: 'nordic-frost-dawn',
        wallpaperOpacity: 97,
        wallpaperBlur: 0,
        wallpaperScrim: 18,
        wallpaperPosition: 'center',
        wallpaperBrightness: 101,
        wallpaperSaturation: 106
      })
    }),
    Object.freeze({
      id: 'clean-native',
      icon: '🪟',
      zhName: '纯净原生',
      enName: 'Clean Native',
      zhDesc: '无壁纸实体质感，保留清晰排版与界面细节精修',
      enDesc: 'Wallpaper-free solid native chrome with crisp detail polish',
      tone: 'both',
      patch: Object.freeze({
        guiThemeMode: 'auto',
        guiSkin: 'default',
        guiFontPack: 'native',
        guiGlassStyle: 'solid',
        guiCornerRadius: 'default',
        guiReadingSurface: false,
        wallpaperId: 'none'
      })
    })
  ]);

  const FONT_PACKS = Object.freeze([
    Object.freeze({
      id: 'auto',
      icon: '🪄',
      zhName: '跟随主题',
      enName: 'Auto Match',
      zhDesc: '根据当前氛围皮肤自动匹配最协调的字体组合',
      enDesc: 'Automatically pairs typography with the active atmosphere skin',
      uiStack: '',
      displayStack: '',
      codeStack: ''
    }),
    Object.freeze({
      id: 'native',
      icon: 'Aa',
      zhName: '原生默认',
      enName: 'Native Default',
      zhDesc: '保持宿主系统原生字体不做覆盖',
      enDesc: 'Keep the native host system typography untouched',
      uiStack: '',
      displayStack: '',
      codeStack: ''
    }),
    Object.freeze({
      id: 'cyberpunk',
      icon: '⚡',
      zhName: '赛博机甲',
      enName: 'Cyberpunk Tech',
      zhDesc: '几何科技感无衬线搭配霓虹终端等宽字体',
      enDesc: 'Geometric sci-fi sans paired with crisp terminal monospace',
      uiStack: '"Chakra Petch", "Space Grotesk", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei UI", system-ui, sans-serif',
      displayStack: '"Orbitron", "Chakra Petch", "Space Grotesk", "PingFang SC", sans-serif',
      codeStack: '"Share Tech Mono", "JetBrains Mono", "Fira Code", "Sarasa Mono SC", ui-monospace, SFMono-Regular, Menlo, monospace'
    }),
    Object.freeze({
      id: 'organic-biophilic',
      icon: '🍃',
      zhName: '森屿人文',
      enName: 'Biophilic Humanist',
      zhDesc: '温润人文无衬线正文与优雅衬线标题排版',
      enDesc: 'Warm humanist sans body paired with organic serif headings',
      uiStack: '"Nunito", "Plus Jakarta Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif',
      displayStack: '"Cormorant Garamond", "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif',
      codeStack: '"JetBrains Mono", "Maple Mono NF CN", "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
    }),
    Object.freeze({
      id: 'wenkai',
      icon: '✒️',
      zhName: '霞鹜文楷',
      enName: 'LXGW WenKai',
      zhDesc: '舒朗温雅的中文楷书质感长文阅读体验',
      enDesc: 'Refined calligraphic CJK reading typography with gentle rhythm',
      uiStack: '"LXGW WenKai", "LXGW WenKai Screen", "Kaiti SC", "STKaiti", "KaiTi", "PingFang SC", serif',
      displayStack: '"LXGW WenKai", "Kaiti SC", "STKaiti", "Songti SC", Georgia, serif',
      codeStack: '"LXGW WenKai Mono", "JetBrains Mono", "Sarasa Mono SC", ui-monospace, SFMono-Regular, Menlo, monospace'
    }),
    Object.freeze({
      id: 'editorial',
      icon: '📖',
      zhName: '书卷衬线',
      enName: 'Editorial Serif',
      zhDesc: '经典刊物与长文精读衬线排版体系',
      enDesc: 'Classic editorial serif typography crafted for long-form reading',
      uiStack: '"Source Serif 4", "Newsreader", "Songti SC", "Noto Serif SC", "STSong", Georgia, serif',
      displayStack: '"Playfair Display", "Source Serif 4", "Songti SC", "Noto Serif SC", Georgia, serif',
      codeStack: '"IBM Plex Mono", "JetBrains Mono", "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
    }),
    Object.freeze({
      id: 'mono',
      icon: '⌨️',
      zhName: '极客等宽',
      enName: 'Geek Monospace',
      zhDesc: '全局对齐的高清晰度开发者等宽字体',
      enDesc: 'Full-interface developer monospace for crisp tabular alignment',
      uiStack: '"JetBrains Mono", "Maple Mono NF CN", "Sarasa Mono SC", "Fira Code", "SF Mono", ui-monospace, Menlo, monospace',
      displayStack: '"JetBrains Mono", "Fira Code", "Sarasa Mono SC", ui-monospace, Menlo, monospace',
      codeStack: '"JetBrains Mono", "Maple Mono NF CN", "Fira Code", "Sarasa Mono SC", ui-monospace, Menlo, monospace'
    })
  ]);

  const FONT_PACK_MAP = new Map(FONT_PACKS.map(pack => [pack.id, pack]));

  let catalog = [];
  const catalogById = new Map();
  const uriCache = new Map();
  const failedUris = new Set();
  const requestedUris = new Set();

  let styleEl = null;
  let layerEl = null;
  let slotEls = [null, null];
  let baseBgEl = null;
  let scrimEl = null;
  let glowEl = null;
  let textureEl = null;
  let activeSlot = 0;
  let displayedUri = '';
  let requestedWallpaperId = '';
  let lastExplicitWallpaperId = '';
  let slideshowOverrideId = '';

  let savedHostTheme = null;
  let mediaQueryList = null;
  let mediaChangeHandler = null;
  let slideshowTimer = null;
  let slideshowIntervalMs = 0;

  let lastOptions = null;
  let lastCallbacks = {};
  let activeState = false;

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, num));
  }

  function sanitizeWallpaperUri(raw) {
    if (typeof raw !== 'string') return '';
    let value = raw.trim();
    if (!value) return '';
    const isSvgNonBase64 = /^data:image\/svg\+xml(?:;[^,]*)?,/i.test(value) && !/^data:image\/svg\+xml[^,]*;base64,/i.test(value);
    if (isSvgNonBase64) {
      value = value
        .replace(/[\r\n\u0000-\u001f"\\]/g, '')
        .replace(/ /g, '%20')
        .replace(/\)/g, '%29');
    } else {
      value = value
        .replace(/[\r\n\u0000-\u001f"\)\\]/g, '')
        .replace(/ /g, '%20');
    }
    if (!value) return '';
    const allowed =
      /^data:image\/[a-z0-9.+-]+(?:;[^,]*)?,/i.test(value) ||
      /^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d{1,5})?(?:\/|$)/i.test(value) ||
      /^blob:[^\s]+$/i.test(value);
    return allowed ? value : '';
  }

  function detectConflict() {
    if (typeof document === 'undefined') {
      return { active: false, source: '', nodes: 0 };
    }
    let nodes = 0;
    for (const sel of EXTERNAL_SELECTORS) {
      if (typeof document.querySelectorAll === 'function') {
        nodes += document.querySelectorAll(sel).length;
      }
    }
    if (document.documentElement?.hasAttribute?.(EXTERNAL_THEME_ATTR)) {
      nodes += 1;
    }
    return {
      active: nodes > 0,
      source: nodes > 0 ? 'agy-beautify' : '',
      nodes
    };
  }

  function clearExternalResidue() {
    if (typeof document === 'undefined') return { removed: 0 };
    let removed = 0;
    for (const sel of EXTERNAL_SELECTORS) {
      if (typeof document.querySelectorAll === 'function') {
        for (const el of [...document.querySelectorAll(sel)]) {
          el.remove();
          removed += 1;
        }
      }
    }
    if (document.documentElement?.hasAttribute?.(EXTERNAL_THEME_ATTR)) {
      document.documentElement.removeAttribute(EXTERNAL_THEME_ATTR);
      removed += 1;
    }
    return { removed };
  }

  function captureHostThemeIfNeeded() {
    if (savedHostTheme !== null || typeof document === 'undefined') return;
    const docEl = document.documentElement;
    const body = document.body;
    if (!docEl) return;
    savedHostTheme = {
      htmlHasClass: docEl.hasAttribute('class'),
      htmlDark: docEl.classList.contains('dark'),
      htmlLight: docEl.classList.contains('light'),
      bodyHasClass: Boolean(body && body.hasAttribute('class')),
      bodyDark: Boolean(body && body.classList.contains('dark')),
      bodyLight: Boolean(body && body.classList.contains('light')),
      htmlDataTheme: docEl.getAttribute('data-agy-theme'),
      bodyDataTheme: body ? body.getAttribute('data-agy-theme') : null
    };
  }

  function restoreHostTheme() {
    if (savedHostTheme === null || typeof document === 'undefined') return;
    const docEl = document.documentElement;
    const body = document.body;
    if (docEl) {
      docEl.classList.toggle('dark', savedHostTheme.htmlDark);
      docEl.classList.toggle('light', savedHostTheme.htmlLight);
      if (!savedHostTheme.htmlHasClass && !docEl.className) docEl.removeAttribute('class');
      if (savedHostTheme.htmlDataTheme === null) docEl.removeAttribute('data-agy-theme');
      else docEl.setAttribute('data-agy-theme', savedHostTheme.htmlDataTheme);
    }
    if (body) {
      body.classList.toggle('dark', savedHostTheme.bodyDark);
      body.classList.toggle('light', savedHostTheme.bodyLight);
      if (!savedHostTheme.bodyHasClass && !body.className) body.removeAttribute('class');
      if (savedHostTheme.bodyDataTheme === null) body.removeAttribute('data-agy-theme');
      else body.setAttribute('data-agy-theme', savedHostTheme.bodyDataTheme);
    }
    savedHostTheme = null;
  }

  function detectHostDark() {
    if (typeof document === 'undefined') return false;
    const docEl = document.documentElement;
    const body = document.body;
    if (docEl?.classList?.contains('dark') || body?.classList?.contains('dark')) return true;
    if (docEl?.classList?.contains('light') || body?.classList?.contains('light')) return false;
    const attr = String(body?.getAttribute?.('data-agy-theme') || docEl?.getAttribute?.('data-agy-theme') || '').toLowerCase();
    if (attr.includes('dark')) return true;
    if (attr.includes('light')) return false;
    if (typeof globalThis.matchMedia === 'function') {
      try {
        return Boolean(globalThis.matchMedia('(prefers-color-scheme: dark)')?.matches);
      } catch {}
    }
    return false;
  }

  function detachMediaListener() {
    if (mediaQueryList && mediaChangeHandler) {
      try {
        if (typeof mediaQueryList.removeEventListener === 'function') {
          mediaQueryList.removeEventListener('change', mediaChangeHandler);
        } else if (typeof mediaQueryList.removeListener === 'function') {
          mediaQueryList.removeListener(mediaChangeHandler);
        }
      } catch {}
    }
    mediaQueryList = null;
    mediaChangeHandler = null;
  }

  function attachMediaListener() {
    if (mediaQueryList || typeof globalThis.matchMedia !== 'function') return;
    let mql = null;
    try {
      mql = globalThis.matchMedia('(prefers-color-scheme: dark)');
    } catch {
      mql = null;
    }
    if (!mql) return;
    const handler = () => {
      if (activeState && lastOptions) {
        sync(lastOptions, lastCallbacks);
      }
    };
    mediaQueryList = mql;
    mediaChangeHandler = handler;
    try {
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', handler);
      } else if (typeof mql.addListener === 'function') {
        mql.addListener(handler);
      }
    } catch {}
  }

  function stopSlideshow() {
    if (slideshowTimer !== null) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    slideshowIntervalMs = 0;
  }

  function removeWallpaperLayer() {
    if (layerEl) {
      layerEl.remove();
      layerEl = null;
    } else if (typeof document !== 'undefined') {
      document.getElementById?.(LAYER_ID)?.remove?.();
    }
    slotEls = [null, null];
    baseBgEl = null;
    scrimEl = null;
    glowEl = null;
    textureEl = null;
    activeSlot = 0;
    displayedUri = '';
  }

  function removeStyleTag() {
    if (styleEl) {
      styleEl.remove();
      styleEl = null;
    } else if (typeof document !== 'undefined') {
      document.getElementById?.(STYLE_ID)?.remove?.();
    }
  }

  function cleanupDom() {
    activeState = false;
    removeWallpaperLayer();
    removeStyleTag();
    stopSlideshow();
    detachMediaListener();
    restoreHostTheme();
    slideshowOverrideId = '';
    if (typeof document !== 'undefined' && document.documentElement) {
      for (const attr of PT_DATA_ATTRS) {
        document.documentElement.removeAttribute(attr);
      }
    }
  }

  function resolveEffectiveTheme(themeMode) {
    const mode = themeMode === 'dark' || themeMode === 'light' ? themeMode : 'auto';
    if (mode === 'auto') {
      restoreHostTheme();
      attachMediaListener();
      return { mode, dark: detectHostDark() };
    }
    detachMediaListener();
    captureHostThemeIfNeeded();
    const dark = mode === 'dark';
    if (typeof document !== 'undefined') {
      const docEl = document.documentElement;
      const body = document.body;
      if (docEl) {
        docEl.classList.toggle('dark', dark);
        docEl.classList.toggle('light', !dark);
        docEl.setAttribute('data-agy-theme', dark ? 'dark' : 'light');
      }
      if (body) {
        body.classList.toggle('dark', dark);
        body.classList.toggle('light', !dark);
        body.setAttribute('data-agy-theme', dark ? 'dark' : 'light');
      }
    }
    return { mode, dark };
  }

  function resolveEffectiveWallpaperId(options, themeMode, dark) {
    const rawId = typeof options.wallpaperId === 'string' && options.wallpaperId ? options.wallpaperId : 'none';
    if (rawId !== lastExplicitWallpaperId) {
      lastExplicitWallpaperId = rawId;
      slideshowOverrideId = '';
    }
    let effectiveId = slideshowOverrideId || rawId;
    if (!effectiveId || effectiveId === 'none') return 'none';

    const autoPair = options.wallpaperAutoPairTone !== false;
    const isCustom = effectiveId.startsWith('custom:');

    if (isCustom) {
      if (failedUris.has(effectiveId)) {
        return dark ? 'deep-ocean-glass' : 'liquid-prism-light';
      }
      return effectiveId;
    }

    if (autoPair && themeMode === 'auto') {
      if (dark && Object.prototype.hasOwnProperty.call(LIGHT_TO_DARK_PAIR, effectiveId)) {
        return LIGHT_TO_DARK_PAIR[effectiveId];
      }
      if (!dark && Object.prototype.hasOwnProperty.call(DARK_TO_LIGHT_PAIR, effectiveId)) {
        return DARK_TO_LIGHT_PAIR[effectiveId];
      }
      const entry = catalogById.get(effectiveId);
      if (entry) {
        if (dark && entry.tone === 'light') return 'deep-ocean-glass';
        if (!dark && entry.tone === 'dark') return 'liquid-prism-light';
      }
    }
    return effectiveId;
  }

  function resolveFontPack(options, skin) {
    if (typeof options.customFont === 'string' && options.customFont.trim()) {
      return null;
    }
    const requested = typeof options.guiFontPack === 'string' ? options.guiFontPack : 'auto';
    let packId = requested;
    if (packId === 'auto') {
      if (skin === 'cyberpunk') packId = 'cyberpunk';
      else if (skin === 'organic-biophilic') packId = 'organic-biophilic';
      else packId = 'native';
    }
    if (packId === 'native' || packId === 'auto') return null;
    const pack = FONT_PACK_MAP.get(packId);
    if (!pack || !pack.uiStack) return null;
    return pack;
  }

  function ensureWallpaperLayer() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (!layerEl || !layerEl.isConnected) {
      const existing = document.getElementById?.(LAYER_ID);
      if (existing) existing.remove();
      layerEl = document.createElement('div');
      layerEl.id = LAYER_ID;
      layerEl.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;';

      baseBgEl = document.createElement('div');
      baseBgEl.className = 'agy-pt-wp-base';
      baseBgEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;';

      const slot0 = document.createElement('div');
      slot0.className = 'agy-pt-wp-img';
      slot0.dataset.slot = '0';
      slot0.dataset.active = '0';
      slot0.style.cssText = 'position:absolute;inset:0;opacity:0;background-repeat:no-repeat;pointer-events:none;';

      const slot1 = document.createElement('div');
      slot1.className = 'agy-pt-wp-img';
      slot1.dataset.slot = '1';
      slot1.dataset.active = '0';
      slot1.style.cssText = 'position:absolute;inset:0;opacity:0;background-repeat:no-repeat;pointer-events:none;';

      scrimEl = document.createElement('div');
      scrimEl.className = 'agy-pt-wp-scrim';
      scrimEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;transition:background 260ms ease;';

      glowEl = null;

      textureEl = document.createElement('div');
      textureEl.className = 'agy-pt-wp-texture';
      textureEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;';

      slotEls = [slot0, slot1];
      activeSlot = 0;
      displayedUri = '';
      layerEl.append(baseBgEl, slot0, slot1, scrimEl, textureEl);
    }
    if (document.body.firstChild !== layerEl) {
      document.body.insertBefore(layerEl, document.body.firstChild);
    }
    return layerEl;
  }

  function renderWallpaperLayer(options, dark, skin, safeUri) {
    if (!safeUri) {
      removeWallpaperLayer();
      return false;
    }
    const layer = ensureWallpaperLayer();
    if (!layer) return false;

    const opacity = clampNumber(options.wallpaperOpacity, 10, 100, 95) / 100;
    const blur = Math.round(clampNumber(options.wallpaperBlur, 0, 32, 0));
    const scrim = clampNumber(options.wallpaperScrim, 0, 90, 36) / 100;
    const brightness = (clampNumber(options.wallpaperBrightness, 50, 140, 96) / 100).toFixed(2);
    const saturation = (clampNumber(options.wallpaperSaturation, 50, 160, 112) / 100).toFixed(2);
    const fit = options.wallpaperFit === 'contain' ? 'contain' : 'cover';
    const posMap = { center: 'center center', top: 'center top', bottom: 'center bottom' };
    const pos = posMap[options.wallpaperPosition] || 'center center';
    const overscan = blur > 0 ? `-${blur}px` : '0px';
    const fps = Number(options.animationFps) || 0;
    const fadeMs = fps > 0 && fps <= 24 ? 180 : 420;
    const ambientGlow = options.guiAmbientGlow !== false;

    const skinDark = skin === 'cyberpunk' || skin === 'obsidian-aurora'
      ? true
      : (skin === 'organic-biophilic' || skin === 'nordic-frost' ? false : dark);

    const baseColor = skin === 'cyberpunk'
      ? '#05050b'
      : skin === 'organic-biophilic'
        ? '#f5f1e8'
        : skin === 'obsidian-aurora'
          ? '#060911'
          : skin === 'nordic-frost'
            ? '#edf3f8'
            : (skinDark ? '#090d16' : '#f4f7fc');

    const scrimBg = skin === 'cyberpunk'
      ? `linear-gradient(180deg, rgba(5,4,14,${(scrim * 0.92).toFixed(3)}) 0%, rgba(11,5,24,${scrim.toFixed(3)}) 55%, rgba(4,9,18,${Math.min(0.95, scrim + 0.1).toFixed(3)}) 100%)`
      : skin === 'organic-biophilic'
        ? `linear-gradient(180deg, rgba(245,241,232,${(scrim * 0.85).toFixed(3)}) 0%, rgba(242,237,225,${scrim.toFixed(3)}) 55%, rgba(235,228,214,${Math.min(0.9, scrim + 0.08).toFixed(3)}) 100%)`
        : skin === 'obsidian-aurora'
          ? `linear-gradient(180deg, rgba(6,11,19,${(scrim * 0.92).toFixed(3)}) 0%, rgba(7,16,22,${scrim.toFixed(3)}) 55%, rgba(5,9,18,${Math.min(0.95, scrim + 0.1).toFixed(3)}) 100%)`
          : skin === 'nordic-frost'
            ? `linear-gradient(180deg, rgba(239,245,251,${(scrim * 0.86).toFixed(3)}) 0%, rgba(234,242,250,${scrim.toFixed(3)}) 55%, rgba(226,236,247,${Math.min(0.92, scrim + 0.08).toFixed(3)}) 100%)`
            : skinDark
              ? `linear-gradient(180deg, rgba(7,11,22,${(scrim * 0.94).toFixed(3)}) 0%, rgba(9,13,26,${scrim.toFixed(3)}) 55%, rgba(6,10,20,${Math.min(0.95, scrim + 0.1).toFixed(3)}) 100%)`
              : `linear-gradient(180deg, rgba(248,250,255,${(scrim * 0.88).toFixed(3)}) 0%, rgba(245,248,255,${scrim.toFixed(3)}) 55%, rgba(242,246,255,${Math.min(0.93, scrim + 0.08).toFixed(3)}) 100%)`;

    const glowBg = skin === 'cyberpunk'
      ? 'radial-gradient(68% 42% at 50% 0%, rgba(0,245,255,0.16) 0%, rgba(232,121,249,0.08) 46%, transparent 78%)'
      : skin === 'organic-biophilic'
        ? 'radial-gradient(70% 44% at 50% 0%, rgba(143,188,143,0.22) 0%, rgba(214,199,165,0.10) 48%, transparent 80%)'
        : skin === 'obsidian-aurora'
          ? 'radial-gradient(72% 46% at 50% 0%, rgba(52,211,153,0.18) 0%, rgba(167,139,250,0.11) 46%, transparent 80%)'
          : skin === 'nordic-frost'
            ? 'radial-gradient(70% 42% at 50% 0%, rgba(56,189,248,0.18) 0%, rgba(224,242,254,0.16) 46%, transparent 78%)'
            : skinDark
              ? 'radial-gradient(68% 42% at 50% 0%, rgba(96,165,250,0.16) 0%, rgba(129,140,248,0.08) 46%, transparent 78%)'
              : 'radial-gradient(68% 42% at 50% 0%, rgba(255,255,255,0.42) 0%, rgba(147,197,253,0.14) 48%, transparent 80%)';

    const filterStr = `blur(${blur}px) brightness(${brightness}) saturate(${saturation})`;
    const transitionStr = `opacity ${fadeMs}ms ease, filter 250ms ease, background-position 250ms ease`;

    baseBgEl.style.background = baseColor;
    scrimEl.style.background = scrimBg;

    if (ambientGlow) {
      if (!glowEl || !glowEl.isConnected) {
        glowEl = document.createElement('div');
        glowEl.className = 'agy-pt-wp-glow';
        glowEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;transition:opacity 260ms ease;';
        layer.insertBefore(glowEl, textureEl);
      }
      glowEl.style.background = glowBg;
      glowEl.style.opacity = '1';
    } else if (glowEl) {
      glowEl.remove();
      glowEl = null;
    }

    if (skin === 'cyberpunk') {
      textureEl.style.display = 'block';
      textureEl.style.background = 'repeating-linear-gradient(0deg,rgba(0,245,255,0.032) 0px,rgba(0,245,255,0.032) 1px,transparent 1px,transparent 3px)';
    } else {
      textureEl.style.display = 'none';
      textureEl.style.background = 'none';
    }

    const applySlotVisuals = (el, uri, isVisible) => {
      el.style.position = 'absolute';
      el.style.inset = overscan;
      el.style.backgroundImage = `url("${uri}")`;
      el.style.backgroundSize = fit;
      el.style.backgroundPosition = pos;
      el.style.backgroundRepeat = 'no-repeat';
      el.style.filter = filterStr;
      el.style.transition = transitionStr;
      el.style.opacity = isVisible ? String(opacity) : '0';
      el.dataset.active = isVisible ? '1' : '0';
    };

    if (safeUri !== displayedUri) {
      const prevSlot = activeSlot;
      const nextSlot = displayedUri ? (activeSlot === 0 ? 1 : 0) : 0;
      applySlotVisuals(slotEls[nextSlot], safeUri, true);
      if (displayedUri && slotEls[prevSlot]) {
        slotEls[prevSlot].style.transition = transitionStr;
        slotEls[prevSlot].style.opacity = '0';
        slotEls[prevSlot].dataset.active = '0';
      } else if (slotEls[1 - nextSlot]) {
        slotEls[1 - nextSlot].style.opacity = '0';
        slotEls[1 - nextSlot].dataset.active = '0';
      }
      activeSlot = nextSlot;
      displayedUri = safeUri;
    } else {
      applySlotVisuals(slotEls[activeSlot], safeUri, true);
      const other = slotEls[1 - activeSlot];
      if (other) {
        other.style.opacity = '0';
        other.dataset.active = '0';
      }
    }

    return true;
  }

  function buildStylesheet(options, ctx) {
    const {
      themeMode,
      dark,
      skin,
      glassStyle,
      radiusMode,
      hasWallpaper,
      fontPack
    } = ctx;

    const strength = clampNumber(options.guiGlassStrength, 20, 100, 82) / 100;
    const blurPx = glassStyle === 'liquid'
      ? Math.round(10 + strength * 18)
      : glassStyle === 'frosted'
        ? Math.round(6 + strength * 12)
        : 0;
    const satPct = glassStyle === 'liquid'
      ? Math.round(135 + strength * 70)
      : glassStyle === 'frosted'
        ? Math.round(110 + strength * 22)
        : 100;

    const readingOn = options.guiReadingSurface !== false;
    const markdownOn = options.guiMarkdownPolish !== false;
    const scrollbarOn = options.guiScrollbarPolish !== false;
    const seamlessOn = options.guiMacSeamlessFrame !== false;
    const userBubbleTintOn = Boolean(options.userBubbleTint);

    const effectiveDark = skin === 'cyberpunk' || skin === 'obsidian-aurora'
      ? true
      : (skin === 'organic-biophilic' || skin === 'nordic-frost' ? false : dark);

    const radii = radiusMode === 'sharp'
      ? { sm: '4px', md: '6px', lg: '8px', composer: '8px' }
      : radiusMode === 'rounded'
        ? { sm: '14px', md: '20px', lg: '24px', composer: '26px' }
        : { sm: '10px', md: '14px', lg: '18px', composer: '20px' };

    const alphaScale = (base, delta) => Math.max(0.32, Math.min(0.96, base + (0.8 - strength) * delta)).toFixed(3);
    const parts = [];

    parts.push(`
      :root, html {
        --agy-pt-radius-sm: ${radii.sm};
        --agy-pt-radius-md: ${radii.md};
        --agy-pt-radius-lg: ${radii.lg};
        --agy-pt-radius-composer: ${radii.composer};
        --agy-pt-glass-blur: ${blurPx}px;
        --agy-pt-glass-sat: ${satPct}%;
        --agy-pt-glass-strength: ${Math.round(strength * 100)}%;
      }
    `);

    // 1. Light / Dark theme token palette
    if (themeMode === 'dark') {
      parts.push(`
        :root, html, body {
          color-scheme: dark !important;
          --background: #0c101b !important;
          --foreground: #f1f5f9 !important;
          --primary: #60a5fa !important;
          --primary-foreground: #090d16 !important;
          --link: #93c5fd !important;
          --error: #f87171 !important;
          --warning: #fbbf24 !important;
          --success: #4ade80 !important;
          --secondary: rgba(255, 255, 255, 0.085) !important;
          --secondary-foreground: #cbd5e1 !important;
          --muted: rgba(255, 255, 255, 0.05) !important;
          --muted-foreground: #a8b7cc !important;
          --placeholder: #94a3b8 !important;
          --sidebar: #0e1320 !important;
          --sidebar-secondary: rgba(255, 255, 255, 0.095) !important;
          --sidebar-muted: rgba(255, 255, 255, 0.055) !important;
          --content: ${hasWallpaper ? 'transparent' : '#0c101b'} !important;
          --card: rgba(18, 24, 38, 0.88) !important;
          --card-border: rgba(255, 255, 255, 0.13) !important;
          --card-edge: rgba(255, 255, 255, 0.12) !important;
          --border: rgba(255, 255, 255, 0.10) !important;
          --shell: ${hasWallpaper ? 'transparent' : '#090d17'} !important;
          --shell-canvas: ${hasWallpaper ? 'transparent' : '#090d17'} !important;
          --scrim: rgba(2, 6, 18, 0.56) !important;
          --glass: rgba(18, 24, 38, 0.82) !important;
          --glass-border: rgba(255, 255, 255, 0.14) !important;
          --glass-highlight: rgba(255, 255, 255, 0.22) !important;
          --onyx-frame: rgba(255, 255, 255, 0.09) !important;
          --onyx-well: rgba(255, 255, 255, 0.07) !important;
          --onyx-raised: rgba(24, 31, 48, 0.90) !important;
          --onyx-selected: rgba(96, 165, 250, 0.20) !important;
          --onyx-key: rgba(30, 38, 58, 0.92) !important;
          --home-glow: rgba(96, 165, 250, 0.12) !important;
          --editor-selection-background: rgba(96, 165, 250, 0.30) !important;
          --editor-comment-selection-background: rgba(96, 165, 250, 0.20) !important;
          --editor-diff-inserted-line-background: rgba(34, 197, 94, 0.15) !important;
          --editor-diff-removed-line-background: rgba(248, 113, 113, 0.18) !important;
          --editor-diff-inserted-text-background: rgba(34, 197, 94, 0.28) !important;
          --editor-diff-removed-text-background: rgba(248, 113, 113, 0.30) !important;
          --chart-1: #60a5fa !important;
          --chart-2: #fbbf24 !important;
          --chart-3: #34d399 !important;
          --chart-4: #c084fc !important;
          --chart-5: #fb7185 !important;
          --chart-6: #38bdf8 !important;
          --code-foreground: #e2e8f0 !important;
          --syntax-comment: #7f8ea3 !important;
          --syntax-punctuation: #94a3b8 !important;
          --syntax-property: #f472b6 !important;
          --syntax-string: #86efac !important;
          --syntax-keyword: #7dd3fc !important;
          --syntax-function: #c4b5fd !important;
          --syntax-variable: #fcd34d !important;
          --syntax-default-fg: #e2e8f0 !important;
        }
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
          background: rgba(96, 165, 250, 0.18) !important;
        }
      `);
    } else if (themeMode === 'light') {
      parts.push(`
        :root, html, body {
          color-scheme: light !important;
          --background: #ffffff !important;
          --foreground: #0f172a !important;
          --primary: #2563eb !important;
          --primary-foreground: #ffffff !important;
          --link: #1d4ed8 !important;
          --error: #dc2626 !important;
          --warning: #b45309 !important;
          --success: #15803d !important;
          --secondary: rgba(15, 23, 42, 0.065) !important;
          --secondary-foreground: #334155 !important;
          --muted: rgba(15, 23, 42, 0.048) !important;
          --muted-foreground: #475569 !important;
          --placeholder: #64748b !important;
          --sidebar: #f8fafc !important;
          --sidebar-secondary: rgba(15, 23, 42, 0.08) !important;
          --sidebar-muted: rgba(15, 23, 42, 0.05) !important;
          --content: ${hasWallpaper ? 'transparent' : '#ffffff'} !important;
          --card: ${hasWallpaper ? 'rgba(255, 255, 255, 0.84)' : '#ffffff'} !important;
          --card-border: rgba(15, 23, 42, 0.11) !important;
          --card-edge: rgba(15, 23, 42, 0.12) !important;
          --border: rgba(15, 23, 42, 0.10) !important;
          --shell: ${hasWallpaper ? 'transparent' : '#f8fafc'} !important;
          --shell-canvas: ${hasWallpaper ? 'transparent' : '#f8fafc'} !important;
          --scrim: rgba(15, 23, 42, 0.24) !important;
          --glass: rgba(255, 255, 255, 0.84) !important;
          --glass-border: rgba(15, 23, 42, 0.10) !important;
          --glass-highlight: rgba(255, 255, 255, 0.96) !important;
          --onyx-frame: rgba(241, 245, 249, 0.88) !important;
          --onyx-well: rgba(15, 23, 42, 0.06) !important;
          --onyx-raised: rgba(255, 255, 255, 0.94) !important;
          --onyx-selected: rgba(37, 99, 235, 0.13) !important;
          --onyx-key: rgba(255, 255, 255, 0.96) !important;
          --home-glow: rgba(37, 99, 235, 0.08) !important;
          --editor-selection-background: rgba(47, 117, 195, 0.30) !important;
          --editor-comment-selection-background: rgba(47, 117, 195, 0.20) !important;
          --editor-diff-inserted-line-background: rgba(34, 197, 94, 0.16) !important;
          --editor-diff-removed-line-background: rgba(239, 68, 68, 0.16) !important;
          --editor-diff-inserted-text-background: rgba(34, 197, 94, 0.28) !important;
          --editor-diff-removed-text-background: rgba(239, 68, 68, 0.28) !important;
          --chart-1: #1d4ed8 !important;
          --chart-2: #b45309 !important;
          --chart-3: #15803d !important;
          --chart-4: #7e22ce !important;
          --chart-5: #be123c !important;
          --chart-6: #0369a1 !important;
          --code-foreground: #0f172a !important;
          --syntax-comment: #64748b !important;
          --syntax-punctuation: #475569 !important;
          --syntax-property: #be185d !important;
          --syntax-string: #15803d !important;
          --syntax-keyword: #0369a1 !important;
          --syntax-function: #6d28d9 !important;
          --syntax-variable: #b45309 !important;
          --syntax-default-fg: #0f172a !important;
        }
        [role="dialog"],
        [role="menu"],
        .agy-fastpick,
        .quick-input-widget,
        body[data-agy-theme] .surface-opaque,
        body[data-agy-theme] .surface-glass {
          color: #0f172a !important;
        }
        [role="dialog"]:not(.agy-office-preview-host),
        [role="menu"],
        .agy-fastpick.surface-glass,
        .quick-input-widget.surface-glass {
          background-color: rgba(255, 255, 255, 0.94) !important;
          border-color: rgba(15, 23, 42, 0.12) !important;
        }
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
          background: rgba(37, 99, 235, 0.13) !important;
          color: #0f172a !important;
        }
      `);
    } else if (hasWallpaper) {
      parts.push(`
        :root, html, body {
          --shell-canvas: transparent !important;
          --shell: transparent !important;
        }
      `);
    }

    // 2. Edge-to-Edge Seamless Frame & Powertools Management Page Glass Adaptation
    if (hasWallpaper) {
      const auxGlassBg = glassStyle === 'solid'
        ? (effectiveDark ? '#111827' : '#ffffff')
        : glassStyle === 'frosted'
          ? (effectiveDark ? `rgba(15, 21, 35, ${alphaScale(0.84, 0.1)})` : `rgba(255, 255, 255, ${alphaScale(0.84, 0.1)})`)
          : (effectiveDark
            ? `linear-gradient(165deg, rgba(14,20,35,${alphaScale(0.72, 0.16)}), rgba(10,15,28,${alphaScale(0.62, 0.16)}))`
            : `linear-gradient(165deg, rgba(255,255,255,${alphaScale(0.74, 0.16)}), rgba(246,249,255,${alphaScale(0.62, 0.16)}))`);

      const mgmtPageBg = glassStyle === 'solid'
        ? (effectiveDark ? '#0e1422' : '#f8fafc')
        : glassStyle === 'frosted'
          ? (effectiveDark ? `rgba(13, 19, 32, ${alphaScale(0.82, 0.1)})` : `rgba(250, 252, 255, ${alphaScale(0.82, 0.1)})`)
          : (effectiveDark
            ? `linear-gradient(165deg, rgba(13,18,32,${alphaScale(0.70, 0.16)}), rgba(9,14,26,${alphaScale(0.62, 0.16)}))`
            : `linear-gradient(165deg, rgba(255,255,255,${alphaScale(0.72, 0.16)}), rgba(245,248,255,${alphaScale(0.62, 0.16)}))`);

      const mgmtCardBg = glassStyle === 'solid'
        ? (effectiveDark ? '#161e31' : '#ffffff')
        : glassStyle === 'frosted'
          ? (effectiveDark ? 'rgba(20, 27, 43, 0.84)' : 'rgba(255, 255, 255, 0.86)')
          : (effectiveDark ? 'rgba(22, 30, 48, 0.70)' : 'rgba(255, 255, 255, 0.76)');

      parts.push(`
        html, body { background-color: transparent !important; }
        #root { position: relative !important; z-index: 1 !important; }
        [data-agy-management-page] {
          background: ${mgmtPageBg} !important;
          ${glassStyle !== 'solid' ? `backdrop-filter: blur(${Math.max(10, blurPx - 4)}px) saturate(${satPct}%) !important;` : 'backdrop-filter: none !important;'}
        }
        [data-agy-management-page] .pt-header-wrap,
        [data-agy-management-page] .pt-filter-bar {
          background: transparent !important;
        }
        [data-agy-management-page] .pt-card {
          background: ${mgmtCardBg} !important;
          border-color: ${effectiveDark ? 'rgba(255,255,255,0.13)' : 'rgba(15,23,42,0.10)'} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          ${glassStyle !== 'solid' ? `backdrop-filter: blur(${Math.max(8, blurPx - 6)}px) saturate(${satPct}%) !important;` : 'backdrop-filter: none !important;'}
        }
      `);

      if (seamlessOn) {
        parts.push(`
          #root,
          .agy-shell,
          body[data-agy-theme] .agy-shell,
          .agy-inset-shell,
          body[data-agy-theme] .agy-inset-shell,
          .agy-sheet,
          .agy-sheet[data-sheet-inset],
          .agy-sheet[data-sheet-inset] [data-main-content-body],
          [data-main-content-body],
          [data-testid="conversation-view"],
          [data-testid="conversation-list-sidebar"],
          [data-testid="conversation-list-sidebar"] .bg-sidebar,
          .browser-hole-opaque > .flex-1.min-h-0.flex.flex-col {
            background: transparent !important;
            background-color: transparent !important;
          }
          .agy-sheet[data-sheet-inset] [data-main-content-body]::after {
            box-shadow: inset 0 0 0 0.5px ${effectiveDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)'} !important;
          }
          .absolute.bottom-0.z-10.pointer-events-none.left-4,
          .absolute.bottom-0.z-10.pointer-events-none {
            background: transparent !important;
            background-image: none !important;
          }
          .agy-inset-shell [data-side-panel-body] {
            background: ${auxGlassBg} !important;
            ${glassStyle !== 'solid' ? `backdrop-filter: blur(${Math.max(10, blurPx - 4)}px) saturate(${satPct}%) !important;` : 'backdrop-filter: none !important;'}
            border-color: ${effectiveDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'} !important;
          }
          .agy-inset-shell [data-side-panel-strip] {
            background: transparent !important;
            border-bottom-color: ${effectiveDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)'} !important;
          }
        `);
      }
    }

    // 3. Surface Materials (liquid / frosted / solid)
    if (glassStyle === 'liquid') {
      const aTop = alphaScale(effectiveDark ? 0.72 : 0.70, 0.18);
      const aBot = alphaScale(effectiveDark ? 0.56 : 0.52, 0.18);
      const aCard = alphaScale(effectiveDark ? 0.68 : 0.74, 0.18);
      const aCardBot = alphaScale(effectiveDark ? 0.54 : 0.58, 0.18);
      const aRead = alphaScale(effectiveDark ? 0.62 : 0.68, 0.16);

      const titleBg = effectiveDark
        ? `linear-gradient(180deg, rgba(14,19,34,${aTop}), rgba(12,17,30,${aBot}))`
        : `linear-gradient(180deg, rgba(255,255,255,${aTop}), rgba(246,249,255,${aBot}))`;
      const sidebarBg = effectiveDark
        ? `linear-gradient(180deg, rgba(16,22,38,${aCard}) 0%, rgba(11,16,30,${aBot}) 100%)`
        : `linear-gradient(180deg, rgba(255,255,255,${aCard}) 0%, rgba(246,249,255,${aBot}) 100%)`;
      const composerBg = effectiveDark
        ? `linear-gradient(145deg, rgba(28,35,58,${aTop}) 0%, rgba(16,22,38,${aBot}) 54%, rgba(24,31,52,${aCard}) 100%)`
        : `linear-gradient(145deg, rgba(255,255,255,${aCard}) 0%, rgba(246,249,255,${aBot}) 54%, rgba(240,245,255,${aCardBot}) 100%)`;
      const bubbleBg = effectiveDark
        ? `linear-gradient(135deg, rgba(40,52,86,${aTop}) 0%, rgba(26,34,58,${aCardBot}) 100%)`
        : `linear-gradient(135deg, rgba(255,255,255,${alphaScale(0.82, 0.12)}) 0%, rgba(242,247,255,${aCardBot}) 100%)`;
      const cardBg = effectiveDark
        ? `linear-gradient(145deg, rgba(22,29,48,${aCard}) 0%, rgba(14,19,34,${aCardBot}) 100%)`
        : `linear-gradient(145deg, rgba(255,255,255,${aCard}) 0%, rgba(246,249,255,${aCardBot}) 100%)`;
      const readingBg = effectiveDark
        ? `linear-gradient(160deg, rgba(14,19,33,${aRead}) 0%, rgba(11,15,27,${aBot}) 100%)`
        : `linear-gradient(160deg, rgba(255,255,255,${aRead}) 0%, rgba(248,250,255,${aCardBot}) 100%)`;
      const rim = effectiveDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.82)';
      const innerTop = effectiveDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.95)';
      const innerBot = effectiveDark ? 'rgba(129,140,248,0.18)' : 'rgba(99,102,241,0.13)';
      const shadow = effectiveDark
        ? '0 16px 42px rgba(0,0,0,0.44), 0 2px 10px rgba(0,0,0,0.24)'
        : '0 14px 36px rgba(15,23,42,0.12), 0 2px 8px rgba(15,23,42,0.05)';
      const softShadow = effectiveDark
        ? '0 10px 26px rgba(0,0,0,0.34)'
        : '0 8px 24px rgba(15,23,42,0.08)';

      parts.push(`
        .shrink-0.flex.bg-sidebar {
          position: relative !important;
          z-index: 90 !important;
          background: ${titleBg} !important;
          backdrop-filter: blur(${Math.max(10, blurPx - 4)}px) saturate(${satPct}%) !important;
          border-bottom: 1px solid ${effectiveDark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.62)'} !important;
          box-shadow: inset 0 -1px 0 ${effectiveDark ? 'rgba(0,0,0,0.25)' : 'rgba(15,23,42,0.04)'} !important;
        }
        [data-testid="title-menu-bar"] {
          background: transparent !important;
          backdrop-filter: none !important;
          border: 0 !important;
          box-shadow: none !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: ${sidebarBg} !important;
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
          border-right: 1px solid ${effectiveDark ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.70)'} !important;
          box-shadow: inset -1px 0 0 ${effectiveDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.85)'} !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-background,
        [data-testid="sidebar-split"] > div:first-child .bg-card {
          background: ${effectiveDark ? 'rgba(255,255,255,0.085)' : 'rgba(255,255,255,0.68)'} !important;
          border: 1px solid ${effectiveDark ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.84)'} !important;
          box-shadow: ${effectiveDark ? 'inset 0 1px 0 rgba(255,255,255,0.14)' : '0 2px 8px rgba(15,23,42,0.05), inset 0 1px 0 rgba(255,255,255,0.92)'} !important;
          backdrop-filter: blur(${Math.max(10, Math.round(blurPx * 0.6))}px) saturate(${satPct}%) !important;
        }
        [data-testid="conversation-row-sidebar"][data-active="true"],
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-onyx-selected {
          background: ${effectiveDark ? 'rgba(99,102,241,0.22)' : 'rgba(255,255,255,0.72)'} !important;
          box-shadow: inset 0 1px 0 ${effectiveDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.90)'} !important;
        }
        [data-testid="agent-input-box"] {
          background: transparent !important;
          backdrop-filter: none !important;
        }
        .surface-composer {
          background: transparent !important;
          padding: 0 !important;
          border-radius: var(--agy-pt-radius-composer) !important;
        }
        .surface-composer-card {
          background: ${composerBg} !important;
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) brightness(${effectiveDark ? 1.04 : 1.05}) !important;
          border: 1px solid ${rim} !important;
          border-radius: var(--agy-pt-radius-composer) !important;
          box-shadow: ${shadow}, inset 0 1.5px 1px ${innerTop}, inset 0 -1px 2px ${innerBot} !important;
          transition: box-shadow 200ms ease, border-color 200ms ease !important;
        }
        .surface-composer-card:focus-within {
          border-color: ${effectiveDark ? 'rgba(129,140,248,0.52)' : 'rgba(99,102,241,0.45)'} !important;
          box-shadow: ${shadow}, 0 0 0 1px ${effectiveDark ? 'rgba(129,140,248,0.25)' : 'rgba(99,102,241,0.18)'}, inset 0 1.5px 1px ${innerTop} !important;
        }
        ${userBubbleTintOn ? `
        [data-testid="user-message-bubble"],
        .agy-user-bubble {
          backdrop-filter: blur(${Math.max(10, blurPx - 4)}px) saturate(${satPct}%) !important;
          border-radius: var(--agy-pt-radius-lg) !important;
          box-shadow: ${softShadow} !important;
        }
        ` : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: ${bubbleBg} !important;
          backdrop-filter: blur(${Math.max(10, blurPx - 4)}px) saturate(${satPct}%) !important;
          border: 1px solid ${rim} !important;
          border-radius: var(--agy-pt-radius-lg) !important;
          box-shadow: ${softShadow}, inset 0 1px 0 ${innerTop}, inset 0 -1px 1px ${innerBot} !important;
        }
        `}
        .artifact-card,
        [data-testid="step-plan"],
        [data-testid="changed-files-card"] > div,
        [data-testid="changed-files-card-header"] {
          background: ${cardBg} !important;
          backdrop-filter: blur(${Math.max(10, blurPx - 6)}px) saturate(${satPct}%) !important;
          border-color: ${rim} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          box-shadow: ${softShadow}, inset 0 1px 0 ${innerTop} !important;
        }
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: ${readingBg} !important;
          backdrop-filter: blur(${Math.max(8, blurPx - 8)}px) saturate(145%) !important;
          border: 1px solid ${effectiveDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.68)'} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          padding: 12px 16px !important;
          box-shadow: ${effectiveDark ? '0 8px 24px rgba(0,0,0,0.22)' : '0 6px 20px rgba(15,23,42,0.06)'}, inset 0 1px 0 ${effectiveDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.85)'} !important;
        }
        ` : ''}
      `);
    } else if (glassStyle === 'frosted') {
      const fBgAlpha = alphaScale(0.84, 0.1);
      const fSideAlpha = alphaScale(0.88, 0.08);
      const fBg = effectiveDark ? `rgba(18, 24, 39, ${fBgAlpha})` : `rgba(255, 255, 255, ${fBgAlpha})`;
      const fSide = effectiveDark ? `rgba(14, 19, 32, ${fSideAlpha})` : `rgba(248, 250, 252, ${fSideAlpha})`;
      const fBorder = effectiveDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.11)';

      parts.push(`
        .shrink-0.flex.bg-sidebar {
          position: relative !important;
          z-index: 90 !important;
          background: ${fSide} !important;
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
          border-color: ${fBorder} !important;
          box-shadow: none !important;
        }
        [data-testid="title-menu-bar"] {
          background: transparent !important;
          backdrop-filter: none !important;
          border: 0 !important;
          box-shadow: none !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: ${fSide} !important;
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
          border-color: ${fBorder} !important;
          box-shadow: none !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-background,
        [data-testid="sidebar-split"] > div:first-child .bg-card {
          background: ${effectiveDark ? 'rgba(30, 38, 56, 0.84)' : 'rgba(255, 255, 255, 0.86)'} !important;
          border: 1px solid ${fBorder} !important;
          box-shadow: none !important;
          backdrop-filter: blur(${Math.max(6, blurPx - 2)}px) !important;
        }
        [data-testid="agent-input-box"] { background: transparent !important; backdrop-filter: none !important; }
        .surface-composer { background: transparent !important; padding: 0 !important; border-radius: var(--agy-pt-radius-composer) !important; }
        .surface-composer-card,
        .artifact-card,
        [data-testid="step-plan"],
        [data-testid="changed-files-card"] > div,
        [data-testid="changed-files-card-header"] {
          background: ${fBg} !important;
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
          border: 1px solid ${fBorder} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          box-shadow: 0 4px 14px rgba(0, 0, 0, ${effectiveDark ? '0.26' : '0.06'}) !important;
        }
        .surface-composer-card {
          border-radius: var(--agy-pt-radius-composer) !important;
        }
        ${userBubbleTintOn ? `
        [data-testid="user-message-bubble"],
        .agy-user-bubble {
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
          border-radius: var(--agy-pt-radius-lg) !important;
        }
        ` : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: ${fBg} !important;
          backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
          border: 1px solid ${fBorder} !important;
          border-radius: var(--agy-pt-radius-lg) !important;
          box-shadow: 0 4px 14px rgba(0, 0, 0, ${effectiveDark ? '0.26' : '0.06'}) !important;
        }
        `}
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: ${effectiveDark ? 'rgba(16, 22, 36, 0.82)' : 'rgba(255, 255, 255, 0.84)'} !important;
          backdrop-filter: blur(${blurPx}px) !important;
          border: 1px solid ${fBorder} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          padding: 12px 15px !important;
          box-shadow: none !important;
        }
        ` : ''}
      `);
    } else {
      const sSide = effectiveDark ? '#0f1422' : '#f8fafc';
      const sCard = effectiveDark ? '#161e31' : '#ffffff';
      const sBubble = effectiveDark ? '#1e2942' : '#f1f5f9';
      const sBorder = effectiveDark ? 'rgba(148, 163, 184, 0.20)' : 'rgba(15, 23, 42, 0.12)';

      parts.push(`
        .shrink-0.flex.bg-sidebar {
          position: relative !important;
          z-index: 90 !important;
          background: ${sSide} !important;
          backdrop-filter: none !important;
          border-color: ${sBorder} !important;
          box-shadow: none !important;
        }
        [data-testid="title-menu-bar"] {
          background: transparent !important;
          backdrop-filter: none !important;
          border: 0 !important;
          box-shadow: none !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: ${sSide} !important;
          backdrop-filter: none !important;
          border-color: ${sBorder} !important;
          box-shadow: none !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-background,
        [data-testid="sidebar-split"] > div:first-child .bg-card {
          background: ${sCard} !important;
          border: 1px solid ${sBorder} !important;
          backdrop-filter: none !important;
          box-shadow: none !important;
        }
        [data-testid="agent-input-box"] { background: transparent !important; backdrop-filter: none !important; }
        .surface-composer { background: transparent !important; padding: 0 !important; border-radius: var(--agy-pt-radius-composer) !important; }
        .surface-composer-card,
        .artifact-card,
        [data-testid="step-plan"],
        [data-testid="changed-files-card"] > div,
        [data-testid="changed-files-card-header"] {
          background: ${sCard} !important;
          backdrop-filter: none !important;
          border: 1px solid ${sBorder} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, ${effectiveDark ? '0.28' : '0.05'}) !important;
        }
        .surface-composer-card {
          border-radius: var(--agy-pt-radius-composer) !important;
        }
        ${userBubbleTintOn ? `
        [data-testid="user-message-bubble"],
        .agy-user-bubble {
          backdrop-filter: none !important;
          border-radius: var(--agy-pt-radius-lg) !important;
        }
        ` : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: ${sBubble} !important;
          backdrop-filter: none !important;
          border: 1px solid ${sBorder} !important;
          border-radius: var(--agy-pt-radius-lg) !important;
          box-shadow: none !important;
        }
        `}
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: ${sCard} !important;
          backdrop-filter: none !important;
          border: 1px solid ${sBorder} !important;
          border-radius: var(--agy-pt-radius-md) !important;
          padding: 12px 16px !important;
          box-shadow: none !important;
        }
        ` : ''}
      `);
    }

    // 4. Markdown & Wide Table Polish
    if (markdownOn) {
      parts.push(`
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          max-width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          overflow-x: clip !important;
        }
        .md-table-bleed [data-testid="planner-response-text"] .md-table-host,
        .md-table-bleed [data-testid="planner-response-text"] .md-table-host[data-width-mode],
        .md-table-bleed [data-testid="agent-response"] .md-table-host[data-width-mode],
        [data-testid="planner-response-text"] .md-table-host,
        [data-testid="agent-response"] .md-table-host {
          width: 100% !important;
          min-width: 0 !important;
          max-width: 100% !important;
          margin-inline: 0 !important;
          margin-inline-start: 0 !important;
          transform: none !important;
        }
        [data-testid="planner-response-text"] .md-table-scroll,
        [data-testid="agent-response"] .md-table-scroll {
          width: 100% !important;
          max-width: 100% !important;
          overflow-x: auto !important;
          box-sizing: border-box !important;
        }
        [data-testid="planner-response-text"] .agy-md-table {
          background: ${effectiveDark ? 'rgba(15, 23, 42, 0.52)' : 'rgba(255, 255, 255, 0.88)'} !important;
          border-color: ${effectiveDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.13)'} !important;
        }
        [data-testid="planner-response-text"] table.md-table-el thead th {
          background: ${effectiveDark ? 'rgba(30, 41, 59, 0.72)' : 'rgba(241, 245, 249, 0.92)'} !important;
          color: ${effectiveDark ? '#f1f5f9' : '#0f172a'} !important;
        }
        [data-testid="planner-response-text"] :is(pre, img, svg, .katex-display, .md-math-display, blockquote) {
          max-width: 100% !important;
          box-sizing: border-box !important;
        }
        [data-testid="planner-response-text"] pre {
          background: ${effectiveDark ? 'rgba(9,13,24,0.78)' : 'rgba(248,250,255,0.86)'} !important;
          border: 1px solid ${effectiveDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'} !important;
          border-radius: var(--agy-pt-radius-sm) !important;
          overflow-x: auto !important;
        }
        [data-testid="tool-group-collapsible"],
        [data-testid="worked-for-collapsible"] {
          color: ${effectiveDark ? '#67e8f9' : '#0369a1'} !important;
          font-weight: 500 !important;
        }
        [data-testid="tool-group-collapsible"]:hover,
        [data-testid="worked-for-collapsible"]:hover {
          background: ${effectiveDark ? 'rgba(56, 189, 248, 0.13)' : 'rgba(2, 132, 199, 0.10)'} !important;
        }
        [data-testid="title-menu-bar"] .border-menu-border {
          background: ${effectiveDark ? 'rgba(18, 24, 38, 0.94)' : 'rgba(255, 255, 255, 0.96)'} !important;
          backdrop-filter: ${glassStyle === 'solid' ? 'none' : 'blur(18px) saturate(160%)'} !important;
          border-color: ${effectiveDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)'} !important;
          box-shadow: ${effectiveDark ? '0 14px 36px rgba(0, 0, 0, 0.50)' : '0 10px 28px rgba(15, 23, 42, 0.14)'} !important;
        }
      `);
    }

    // 5. Atmosphere Skins (cyberpunk / organic-biophilic / obsidian-aurora / nordic-frost)
    if (skin === 'cyberpunk') {
      parts.push(`
        :root, html, body {
          color-scheme: dark !important;
          --background: #06070d !important;
          --foreground: #eef6ff !important;
          --primary: #00f5ff !important;
          --primary-foreground: #05060c !important;
          --link: #38f9ff !important;
          --error: #ff3366 !important;
          --warning: #facc15 !important;
          --success: #4ade80 !important;
          --secondary: rgba(0, 245, 255, 0.09) !important;
          --secondary-foreground: #e0d4ff !important;
          --muted: rgba(217, 70, 239, 0.08) !important;
          --muted-foreground: #95add0 !important;
          --placeholder: #7a8fb4 !important;
          --sidebar: #080915 !important;
          --sidebar-secondary: rgba(0, 245, 255, 0.14) !important;
          --sidebar-muted: rgba(217, 70, 239, 0.08) !important;
          --content: ${hasWallpaper ? 'transparent' : '#06070d'} !important;
          --card: rgba(10, 12, 24, 0.88) !important;
          --card-border: rgba(0, 245, 255, 0.28) !important;
          --card-edge: rgba(232, 121, 249, 0.24) !important;
          --border: rgba(0, 245, 255, 0.22) !important;
          --shell: ${hasWallpaper ? 'transparent' : '#05060c'} !important;
          --shell-canvas: ${hasWallpaper ? 'transparent' : '#05060c'} !important;
          --glass: rgba(9, 11, 23, 0.84) !important;
          --glass-border: rgba(0, 245, 255, 0.30) !important;
          --glass-highlight: rgba(232, 121, 249, 0.35) !important;
          --onyx-selected: rgba(217, 70, 239, 0.24) !important;
          --home-glow: rgba(217, 70, 239, 0.18) !important;
          --code-foreground: #dffef5 !important;
          --syntax-comment: #6e86a8 !important;
          --syntax-property: #f472b6 !important;
          --syntax-string: #4ade80 !important;
          --syntax-keyword: #00f5ff !important;
          --syntax-function: #e879f9 !important;
          --syntax-variable: #facc15 !important;
        }
        .shrink-0.flex.bg-sidebar {
          background: linear-gradient(180deg, rgba(8, 8, 18, 0.86), rgba(6, 9, 20, 0.78)) !important;
          border-bottom: 1px solid rgba(0, 245, 255, 0.34) !important;
          box-shadow: 0 1px 18px rgba(0, 245, 255, 0.12), inset 0 -1px 0 rgba(217, 70, 239, 0.24) !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: linear-gradient(180deg, rgba(9, 10, 22, 0.82) 0%, rgba(6, 8, 18, 0.76) 100%) !important;
          border-right: 1px solid rgba(0, 245, 255, 0.26) !important;
          box-shadow: inset -1px 0 0 rgba(232, 121, 249, 0.14) !important;
        }
        [data-testid="conversation-row-sidebar"][data-active="true"],
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-onyx-selected,
        [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
          background: linear-gradient(90deg, rgba(217, 70, 239, 0.28), rgba(0, 245, 255, 0.16)) !important;
          border-left: 2.5px solid #e879f9 !important;
          box-shadow: inset 0 0 0 1px rgba(0, 245, 255, 0.24) !important;
        }
        .surface-composer-card {
          background: linear-gradient(145deg, rgba(12, 13, 28, 0.86) 0%, rgba(7, 10, 22, 0.80) 100%) !important;
          border: 1px solid rgba(0, 245, 255, 0.44) !important;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.56), 0 0 18px rgba(0, 245, 255, 0.14), inset 0 1.5px 0 rgba(232, 121, 249, 0.42) !important;
        }
        .surface-composer-card:focus-within {
          border-color: rgba(232, 121, 249, 0.78) !important;
          box-shadow: 0 14px 40px rgba(0, 0, 0, 0.62), 0 0 22px rgba(217, 70, 239, 0.28), 0 0 10px rgba(0, 245, 255, 0.24) !important;
        }
        ${userBubbleTintOn ? '' : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: linear-gradient(135deg, rgba(66, 14, 82, 0.76) 0%, rgba(16, 20, 44, 0.84) 100%) !important;
          border: 1px solid rgba(232, 121, 249, 0.48) !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42), 0 0 14px rgba(217, 70, 239, 0.16), inset 0 1px 0 rgba(244, 114, 182, 0.34) !important;
        }
        `}
        .artifact-card,
        [data-testid="step-plan"],
        [data-testid="changed-files-card"] > div,
        [data-testid="changed-files-card-header"] {
          background: linear-gradient(155deg, rgba(12, 16, 30, 0.84), rgba(7, 10, 22, 0.78)) !important;
          border: 1px solid rgba(0, 245, 255, 0.32) !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.40), inset 0 1px 0 rgba(0, 245, 255, 0.22) !important;
        }
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: linear-gradient(160deg, rgba(10, 12, 24, 0.78) 0%, rgba(7, 9, 20, 0.72) 100%) !important;
          border: 1px solid rgba(0, 245, 255, 0.24) !important;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(0, 245, 255, 0.18) !important;
        }
        ` : ''}
        ${markdownOn ? `
        [data-testid="planner-response-text"] pre {
          background: rgba(5, 9, 16, 0.92) !important;
          border: 1px solid rgba(34, 197, 94, 0.38) !important;
        }
        [data-testid="planner-response-text"] table.md-table-el thead th {
          background: rgba(20, 14, 42, 0.90) !important;
          color: #67e8f9 !important;
        }
        [data-testid="tool-group-collapsible"],
        [data-testid="worked-for-collapsible"] {
          color: #00f5ff !important;
          text-shadow: 0 0 8px rgba(0, 245, 255, 0.28) !important;
        }
        ` : ''}
      `);
    } else if (skin === 'organic-biophilic') {
      parts.push(`
        :root, html, body {
          color-scheme: light !important;
          --background: #f5f1e8 !important;
          --foreground: #2c3623 !important;
          --primary: #5d6b4d !important;
          --primary-foreground: #faf8f2 !important;
          --link: #3e5a2e !important;
          --error: #b54534 !important;
          --warning: #a66c1f !important;
          --success: #3e6b3a !important;
          --secondary: rgba(93, 107, 77, 0.10) !important;
          --secondary-foreground: #465339 !important;
          --muted: rgba(200, 184, 158, 0.24) !important;
          --muted-foreground: #5d6b4d !important;
          --placeholder: #8a9a7b !important;
          --sidebar: #efe8da !important;
          --sidebar-secondary: rgba(93, 107, 77, 0.14) !important;
          --sidebar-muted: rgba(200, 184, 158, 0.24) !important;
          --content: ${hasWallpaper ? 'transparent' : '#f5f1e8'} !important;
          --card: rgba(252, 249, 242, 0.90) !important;
          --card-border: #d8ceba !important;
          --card-edge: #e0d8c8 !important;
          --border: #ded5c3 !important;
          --shell: ${hasWallpaper ? 'transparent' : '#f5f1e8'} !important;
          --shell-canvas: ${hasWallpaper ? 'transparent' : '#f5f1e8'} !important;
          --glass: rgba(252, 249, 242, 0.86) !important;
          --glass-border: rgba(93, 107, 77, 0.16) !important;
          --glass-highlight: rgba(255, 255, 255, 0.92) !important;
          --onyx-selected: rgba(212, 228, 193, 0.85) !important;
          --home-glow: rgba(143, 188, 143, 0.18) !important;
          --code-foreground: #2c3623 !important;
          --syntax-comment: #7c8a6d !important;
          --syntax-punctuation: #5d6b4d !important;
          --syntax-property: #9a4f2d !important;
          --syntax-string: #2f6c3b !important;
          --syntax-keyword: #3e5a2e !important;
          --syntax-function: #5d4b7a !important;
          --syntax-variable: #9c6621 !important;
        }
        .shrink-0.flex.bg-sidebar {
          background: rgba(245, 241, 232, 0.84) !important;
          border-bottom: 1px solid #dfd6c4 !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: linear-gradient(180deg, rgba(243, 238, 227, 0.84) 0%, rgba(237, 230, 216, 0.78) 100%) !important;
          border-right: 1px solid #ddd3bf !important;
        }
        [data-testid="conversation-row-sidebar"][data-active="true"],
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-onyx-selected,
        [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
          background: rgba(212, 228, 193, 0.86) !important;
          color: #2c3623 !important;
          box-shadow: inset 0 0 0 1px rgba(93, 107, 77, 0.24) !important;
        }
        .surface-composer-card {
          background: rgba(253, 251, 246, 0.90) !important;
          border: 1.5px solid rgba(143, 188, 143, 0.50) !important;
          box-shadow: 0 12px 32px rgba(62, 74, 50, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.90) !important;
        }
        .surface-composer-card:focus-within {
          border-color: #5d6b4d !important;
          box-shadow: 0 12px 34px rgba(62, 74, 50, 0.14), 0 0 0 2px rgba(143, 188, 143, 0.34) !important;
        }
        ${userBubbleTintOn ? '' : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: linear-gradient(135deg, rgba(212, 228, 193, 0.80) 0%, rgba(232, 224, 208, 0.76) 100%) !important;
          border: 1px solid rgba(93, 107, 77, 0.26) !important;
          color: #2c3623 !important;
          box-shadow: 0 6px 18px rgba(62, 74, 50, 0.08) !important;
        }
        `}
        .artifact-card,
        [data-testid="step-plan"],
        [data-testid="changed-files-card"] > div,
        [data-testid="changed-files-card-header"] {
          background: rgba(252, 249, 242, 0.88) !important;
          border: 1px solid #d8ceba !important;
          box-shadow: 0 6px 18px rgba(62, 74, 50, 0.07) !important;
        }
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: rgba(253, 251, 246, 0.86) !important;
          border: 1px solid rgba(200, 184, 158, 0.56) !important;
          box-shadow: 0 8px 22px rgba(62, 74, 50, 0.07) !important;
        }
        ` : ''}
        ${markdownOn ? `
        [data-testid="planner-response-text"] pre {
          background: #efe9dc !important;
          border: 1px solid #d7cbb7 !important;
        }
        [data-testid="planner-response-text"] table.md-table-el thead th {
          background: #ebe3d2 !important;
          color: #3e4a32 !important;
        }
        [data-testid="tool-group-collapsible"],
        [data-testid="worked-for-collapsible"] {
          color: #466036 !important;
        }
        ` : ''}
      `);
    } else if (skin === 'obsidian-aurora') {
      parts.push(`
        :root, html, body {
          color-scheme: dark !important;
          --background: #070a12 !important;
          --foreground: #ecfdf5 !important;
          --primary: #34d399 !important;
          --primary-foreground: #05120e !important;
          --link: #6ee7b7 !important;
          --error: #fb7185 !important;
          --warning: #fbbf24 !important;
          --success: #34d399 !important;
          --secondary: rgba(52, 211, 153, 0.10) !important;
          --secondary-foreground: #d1fae5 !important;
          --muted: rgba(167, 139, 250, 0.08) !important;
          --muted-foreground: #9cb3c9 !important;
          --placeholder: #7a93ad !important;
          --sidebar: #080d16 !important;
          --sidebar-secondary: rgba(52, 211, 153, 0.15) !important;
          --sidebar-muted: rgba(167, 139, 250, 0.08) !important;
          --content: ${hasWallpaper ? 'transparent' : '#070a12'} !important;
          --card: rgba(11, 17, 29, 0.86) !important;
          --card-border: rgba(52, 211, 153, 0.24) !important;
          --card-edge: rgba(167, 139, 250, 0.22) !important;
          --border: rgba(52, 211, 153, 0.18) !important;
          --shell: ${hasWallpaper ? 'transparent' : '#060911'} !important;
          --shell-canvas: ${hasWallpaper ? 'transparent' : '#060911'} !important;
          --glass: rgba(11, 18, 30, 0.80) !important;
          --glass-border: rgba(52, 211, 153, 0.24) !important;
          --glass-highlight: rgba(167, 139, 250, 0.28) !important;
          --onyx-selected: rgba(52, 211, 153, 0.20) !important;
          --home-glow: rgba(52, 211, 153, 0.16) !important;
          --code-foreground: #e6fff7 !important;
          --syntax-comment: #6e879c !important;
          --syntax-property: #c084fc !important;
          --syntax-string: #6ee7b7 !important;
          --syntax-keyword: #38bdf8 !important;
          --syntax-function: #a78bfa !important;
          --syntax-variable: #fde68a !important;
        }
        .shrink-0.flex.bg-sidebar {
          background: linear-gradient(180deg, rgba(8, 14, 24, 0.82), rgba(7, 11, 21, 0.72)) !important;
          border-bottom: 1px solid rgba(52, 211, 153, 0.22) !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: linear-gradient(180deg, rgba(9, 15, 26, 0.78) 0%, rgba(7, 11, 22, 0.70) 100%) !important;
          border-right: 1px solid rgba(52, 211, 153, 0.20) !important;
        }
        [data-testid="conversation-row-sidebar"][data-active="true"],
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-onyx-selected,
        [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
          background: linear-gradient(90deg, rgba(52, 211, 153, 0.22), rgba(167, 139, 250, 0.14)) !important;
          box-shadow: inset 0 0 0 1px rgba(52, 211, 153, 0.26) !important;
        }
        .surface-composer-card {
          background: linear-gradient(145deg, rgba(13, 22, 36, 0.80) 0%, rgba(10, 15, 28, 0.72) 100%) !important;
          border: 1px solid rgba(52, 211, 153, 0.34) !important;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.50), 0 0 18px rgba(52, 211, 153, 0.10), inset 0 1.5px 0 rgba(167, 139, 250, 0.30) !important;
        }
        .surface-composer-card:focus-within {
          border-color: rgba(52, 211, 153, 0.68) !important;
          box-shadow: 0 16px 42px rgba(0, 0, 0, 0.54), 0 0 22px rgba(52, 211, 153, 0.22), 0 0 12px rgba(167, 139, 250, 0.18) !important;
        }
        ${userBubbleTintOn ? '' : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: linear-gradient(135deg, rgba(16, 62, 56, 0.74) 0%, rgba(28, 25, 62, 0.74) 100%) !important;
          border: 1px solid rgba(52, 211, 153, 0.34) !important;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(110, 231, 183, 0.26) !important;
        }
        `}
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: linear-gradient(160deg, rgba(10, 16, 28, 0.74) 0%, rgba(8, 12, 24, 0.66) 100%) !important;
          border: 1px solid rgba(52, 211, 153, 0.18) !important;
        }
        ` : ''}
        ${markdownOn ? `
        [data-testid="tool-group-collapsible"],
        [data-testid="worked-for-collapsible"] {
          color: #6ee7b7 !important;
        }
        ` : ''}
      `);
    } else if (skin === 'nordic-frost') {
      parts.push(`
        :root, html, body {
          color-scheme: light !important;
          --background: #f0f5fa !important;
          --foreground: #142235 !important;
          --primary: #0284c7 !important;
          --primary-foreground: #f8fbff !important;
          --link: #0369a1 !important;
          --error: #dc2626 !important;
          --warning: #b45309 !important;
          --success: #0f766e !important;
          --secondary: rgba(20, 34, 53, 0.065) !important;
          --secondary-foreground: #273c56 !important;
          --muted: rgba(148, 179, 209, 0.18) !important;
          --muted-foreground: #4c6480 !important;
          --placeholder: #728aa6 !important;
          --sidebar: #e8f0f8 !important;
          --sidebar-secondary: rgba(2, 132, 199, 0.12) !important;
          --sidebar-muted: rgba(148, 179, 209, 0.18) !important;
          --content: ${hasWallpaper ? 'transparent' : '#f0f5fa'} !important;
          --card: rgba(248, 252, 255, 0.88) !important;
          --card-border: rgba(14, 116, 144, 0.16) !important;
          --card-edge: rgba(186, 230, 253, 0.70) !important;
          --border: rgba(51, 84, 118, 0.14) !important;
          --shell: ${hasWallpaper ? 'transparent' : '#eef4fa'} !important;
          --shell-canvas: ${hasWallpaper ? 'transparent' : '#eef4fa'} !important;
          --glass: rgba(246, 251, 255, 0.86) !important;
          --glass-border: rgba(56, 189, 248, 0.22) !important;
          --glass-highlight: rgba(255, 255, 255, 0.96) !important;
          --onyx-selected: rgba(186, 230, 253, 0.72) !important;
          --home-glow: rgba(56, 189, 248, 0.15) !important;
          --code-foreground: #142235 !important;
          --syntax-comment: #647c96 !important;
          --syntax-punctuation: #46607a !important;
          --syntax-property: #0e7490 !important;
          --syntax-string: #0f766e !important;
          --syntax-keyword: #0369a1 !important;
          --syntax-function: #4338ca !important;
          --syntax-variable: #b45309 !important;
        }
        .shrink-0.flex.bg-sidebar {
          background: rgba(240, 246, 252, 0.84) !important;
          border-bottom: 1px solid rgba(148, 179, 209, 0.34) !important;
        }
        [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
          background: linear-gradient(180deg, rgba(238, 245, 252, 0.84) 0%, rgba(230, 240, 250, 0.78) 100%) !important;
          border-right: 1px solid rgba(148, 179, 209, 0.32) !important;
        }
        [data-testid="conversation-row-sidebar"][data-active="true"],
        [data-testid="conversation-row-sidebar"][aria-current="page"],
        [data-testid="conversation-row-sidebar"].bg-onyx-selected,
        [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
          background: rgba(186, 230, 253, 0.62) !important;
          color: #0c2238 !important;
          box-shadow: inset 0 0 0 1px rgba(2, 132, 199, 0.22) !important;
        }
        .surface-composer-card {
          background: rgba(248, 252, 255, 0.88) !important;
          border: 1px solid rgba(56, 189, 248, 0.34) !important;
          box-shadow: 0 10px 28px rgba(15, 42, 74, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.96) !important;
        }
        .surface-composer-card:focus-within {
          border-color: #0284c7 !important;
          box-shadow: 0 12px 32px rgba(15, 42, 74, 0.11), 0 0 0 2px rgba(56, 189, 248, 0.26) !important;
        }
        ${userBubbleTintOn ? '' : `
        html:not([data-agy-user-bubble]) [data-testid="user-message-bubble"],
        html:not([data-agy-user-bubble]) .agy-user-bubble {
          background: linear-gradient(135deg, rgba(224, 242, 254, 0.86) 0%, rgba(240, 249, 255, 0.82) 100%) !important;
          border: 1px solid rgba(2, 132, 199, 0.22) !important;
          color: #142235 !important;
          box-shadow: 0 6px 16px rgba(15, 42, 74, 0.07) !important;
        }
        `}
        ${readingOn ? `
        [data-testid="planner-response-text"],
        [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
          background: rgba(249, 252, 255, 0.85) !important;
          border: 1px solid rgba(148, 179, 209, 0.34) !important;
        }
        ` : ''}
        ${markdownOn ? `
        [data-testid="tool-group-collapsible"],
        [data-testid="worked-for-collapsible"] {
          color: #0369a1 !important;
        }
        ` : ''}
      `);
    }

    // 6. Explicit Corner Radius Enforcement (ensures guiCornerRadius always takes precedence cleanly)
    parts.push(`
      .surface-composer,
      .surface-composer-card {
        border-radius: var(--agy-pt-radius-composer) !important;
      }
      [data-testid="user-message-bubble"],
      .agy-user-bubble {
        border-radius: var(--agy-pt-radius-lg) !important;
      }
      .artifact-card,
      [data-testid="step-plan"],
      [data-testid="changed-files-card"] > div,
      [data-testid="changed-files-card-header"],
      [data-agy-management-page] .pt-card,
      [role="menu"],
      [role="dialog"]:not(.agy-office-preview-host) {
        border-radius: var(--agy-pt-radius-md) !important;
      }
      ${readingOn ? `
      [data-testid="planner-response-text"],
      [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
        border-radius: var(--agy-pt-radius-md) !important;
      }
      ` : ''}
    `);

    // 7. Typography Font Pack (applied ONLY when options.customFont is empty)
    if (fontPack) {
      parts.push(`
        html:not([data-agy-custom-font]),
        html:not([data-agy-custom-font]) body {
          --font-sans: ${fontPack.uiStack} !important;
          --default-font-family: ${fontPack.uiStack} !important;
          --sdk-font-family: ${fontPack.uiStack} !important;
          --font-mono: ${fontPack.codeStack} !important;
          --default-mono-font-family: ${fontPack.codeStack} !important;
          --sdk-font-family-mono: ${fontPack.codeStack} !important;
          font-family: ${fontPack.uiStack} !important;
        }
        html:not([data-agy-custom-font]) :is(body, button, input, textarea, select, [contenteditable="true"], [data-testid="conversation-view"], [data-testid="planner-response-text"], [data-testid="user-message-bubble"], .agy-user-bubble, [data-testid="sidebar-split"], [data-testid="title-menu-bar"], [data-agy-management-page]):not(.xterm, .xterm *, .google-symbols, .google-symbols *, .codicon, .codicon *, [class*="material-symbols"], [class*="material-symbols"] *, .katex, .katex *) {
          font-family: ${fontPack.uiStack} !important;
        }
        html:not([data-agy-custom-font]) :is([data-testid="planner-response-text"] h1, [data-testid="planner-response-text"] h2, [data-testid="planner-response-text"] h3, .home-greeting-title, [data-testid="planner-response-text"] table.md-table-el thead th) {
          font-family: ${fontPack.displayStack} !important;
        }
        html:not([data-agy-custom-font]) :is(code, pre, pre code, kbd, samp, .font-mono, [data-testid="planner-response-text"] code, [data-testid="planner-response-text"] pre):not(.xterm, .xterm *, .google-symbols, .google-symbols *, .codicon, .codicon *, [class*="material-symbols"], [class*="material-symbols"] *) {
          font-family: ${fontPack.codeStack} !important;
        }
        .katex, .katex * { font-family: KaTeX_Main, "Times New Roman", serif; }
        .codicon { font-family: codicon !important; }
        .material-symbols-outlined { font-family: "Material Symbols Outlined" !important; }
      `);
    }

    // 8. Scrollbar Polish
    if (scrollbarOn) {
      const thumbColor = effectiveDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(15, 23, 42, 0.20)';
      const thumbHover = effectiveDark ? 'rgba(148, 163, 184, 0.46)' : 'rgba(15, 23, 42, 0.36)';
      parts.push(`
        * {
          scrollbar-width: thin;
          scrollbar-color: ${thumbColor} transparent;
        }
        ::-webkit-scrollbar {
          width: 7px;
          height: 7px;
        }
        ::-webkit-scrollbar-track,
        ::-webkit-scrollbar-corner {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: ${thumbColor};
          border-radius: 999px;
          border: 1.5px solid transparent;
          background-clip: content-box;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: ${thumbHover};
          border: 1px solid transparent;
          background-clip: content-box;
        }
      `);
    }

    // 9. Reduced Motion Safeguard
    parts.push(`
      @media (prefers-reduced-motion: reduce) {
        #${LAYER_ID} .agy-pt-wp-img,
        #${LAYER_ID} .agy-pt-wp-scrim,
        #${LAYER_ID} .agy-pt-wp-glow,
        .surface-composer-card {
          transition: none !important;
        }
      }
    `);

    return parts.join('\n');
  }

  function mountStyleTag(css) {
    if (typeof document === 'undefined' || !document.head) return;
    if (!styleEl || !styleEl.isConnected) {
      const existing = document.getElementById?.(STYLE_ID);
      styleEl = existing || document.createElement('style');
      styleEl.id = STYLE_ID;
    }
    if (styleEl.textContent !== css) {
      styleEl.textContent = css;
    }
    const customCssEl = document.getElementById?.(CUSTOM_CSS_STYLE_ID);
    if (customCssEl && customCssEl.parentNode === document.head) {
      const needsMove = styleEl.parentNode !== document.head ||
        (typeof styleEl.compareDocumentPosition === 'function'
          ? (styleEl.compareDocumentPosition(customCssEl) & 4) === 0
          : styleEl.nextSibling !== customCssEl);
      if (needsMove) {
        document.head.insertBefore(styleEl, customCssEl);
      }
    } else if (styleEl.parentNode !== document.head) {
      document.head.appendChild(styleEl);
    }
  }

  function syncSlideshow(options, currentWallpaperId) {
    const eligible = catalog.filter(item => item && item.id && item.id !== 'none');
    const shouldRun = Boolean(options.wallpaperSlideshow) && eligible.length >= 2;
    if (!shouldRun) {
      stopSlideshow();
      return;
    }
    const intervalMin = clampNumber(options.wallpaperSlideshowIntervalMin, 1, 1440, 30);
    const intervalMs = Math.round(intervalMin * 60 * 1000);
    if (slideshowTimer !== null && slideshowIntervalMs === intervalMs) {
      return;
    }
    stopSlideshow();
    slideshowIntervalMs = intervalMs;
    slideshowTimer = setInterval(() => {
      if (!activeState || !lastOptions) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      const items = catalog.filter(item => item && item.id && item.id !== 'none');
      if (items.length < 2) return;
      const activeId = slideshowOverrideId || requestedWallpaperId || currentWallpaperId;
      const curIdx = items.findIndex(item => item.id === activeId);
      const nextItem = items[(curIdx + 1) % items.length];
      if (!nextItem || !nextItem.id) return;
      if (typeof lastCallbacks.onSlideshowAdvance === 'function') {
        lastCallbacks.onSlideshowAdvance(nextItem.id);
      } else {
        slideshowOverrideId = nextItem.id;
        sync(lastOptions, lastCallbacks);
      }
    }, intervalMs);
  }

  function sync(options, callbacks = {}) {
    lastOptions = options && typeof options === 'object' ? { ...options } : null;
    lastCallbacks = callbacks && typeof callbacks === 'object' ? { ...callbacks } : {};

    if (!lastOptions || lastOptions.enabled === false || lastOptions.guiBeautifyEnabled !== true) {
      cleanupDom();
      return { active: false, yielded: false };
    }

    const conflict = detectConflict();
    if (lastOptions.guiYieldOnConflict === true && conflict.active) {
      cleanupDom();
      return { active: false, yielded: true, conflict };
    }

    activeState = true;

    const { mode: themeMode, dark } = resolveEffectiveTheme(lastOptions.guiThemeMode);
    const skin = ['default', 'cyberpunk', 'organic-biophilic', 'obsidian-aurora', 'nordic-frost'].includes(lastOptions.guiSkin)
      ? lastOptions.guiSkin
      : 'default';
    const glassStyle = ['liquid', 'frosted', 'solid'].includes(lastOptions.guiGlassStyle)
      ? lastOptions.guiGlassStyle
      : 'liquid';
    const radiusMode = ['sharp', 'default', 'rounded'].includes(lastOptions.guiCornerRadius)
      ? lastOptions.guiCornerRadius
      : 'default';
    const fontPack = resolveFontPack(lastOptions, skin);

    const effectiveWallpaperId = resolveEffectiveWallpaperId(lastOptions, themeMode, dark);
    requestedWallpaperId = effectiveWallpaperId;

    let safeUri = '';
    if (effectiveWallpaperId !== 'none') {
      safeUri = uriCache.get(effectiveWallpaperId) || '';
      if (!safeUri) {
        const entry = catalogById.get(effectiveWallpaperId);
        if (entry && entry.dataUri) {
          const sanitized = sanitizeWallpaperUri(entry.dataUri);
          if (sanitized) {
            uriCache.set(effectiveWallpaperId, sanitized);
            safeUri = sanitized;
          }
        }
      }
      if (!safeUri && typeof lastCallbacks.requestWallpaperUri === 'function' && !requestedUris.has(effectiveWallpaperId)) {
        requestedUris.add(effectiveWallpaperId);
        try {
          lastCallbacks.requestWallpaperUri(effectiveWallpaperId);
        } catch {}
      }
    }

    const hasWallpaper = renderWallpaperLayer(lastOptions, dark, skin, safeUri);
    const css = buildStylesheet(lastOptions, {
      themeMode,
      dark,
      skin,
      glassStyle,
      radiusMode,
      hasWallpaper,
      fontPack
    });
    mountStyleTag(css);

    if (typeof document !== 'undefined' && document.documentElement) {
      const docEl = document.documentElement;
      docEl.setAttribute('data-agy-pt-gui', '1');
      docEl.setAttribute('data-agy-pt-glass', glassStyle);
      docEl.setAttribute('data-agy-pt-skin', skin);
      docEl.setAttribute('data-agy-pt-radius', radiusMode);
      docEl.setAttribute('data-agy-pt-wallpaper', hasWallpaper ? '1' : '0');
      docEl.setAttribute('data-agy-pt-theme', dark ? 'dark' : 'light');
    }

    syncSlideshow(lastOptions, effectiveWallpaperId);

    return {
      active: true,
      yielded: false,
      theme: dark ? 'dark' : 'light',
      skin,
      glassStyle,
      radiusMode,
      wallpaperId: effectiveWallpaperId,
      hasWallpaper
    };
  }

  function setCatalog(wallpapers) {
    catalog = Array.isArray(wallpapers) ? wallpapers.filter(item => item && typeof item === 'object' && typeof item.id === 'string') : [];
    catalogById.clear();
    for (const item of catalog) {
      catalogById.set(item.id, item);
      if (typeof item.dataUri === 'string' && item.dataUri) {
        const safe = sanitizeWallpaperUri(item.dataUri);
        if (safe) {
          uriCache.set(item.id, safe);
          failedUris.delete(item.id);
        }
      }
    }
    if (activeState && lastOptions) {
      sync(lastOptions, lastCallbacks);
    }
  }

  function setWallpaperUri(id, uri) {
    if (typeof id !== 'string' || !id) return false;
    requestedUris.delete(id);
    const safe = sanitizeWallpaperUri(uri);
    if (safe) {
      uriCache.set(id, safe);
      failedUris.delete(id);
    } else {
      uriCache.delete(id);
      failedUris.add(id);
    }
    if (activeState && lastOptions && (id === requestedWallpaperId || id === lastOptions.wallpaperId || id === slideshowOverrideId)) {
      sync(lastOptions, lastCallbacks);
    }
    return Boolean(safe);
  }

  function dispose() {
    cleanupDom();
    catalog = [];
    catalogById.clear();
    uriCache.clear();
    failedUris.clear();
    requestedUris.clear();
    lastOptions = null;
    lastCallbacks = {};
    requestedWallpaperId = '';
    lastExplicitWallpaperId = '';
    slideshowOverrideId = '';
  }

  globalThis.__agyAppearance = {
    presets: PRESETS,
    fontPacks: FONT_PACKS,
    setCatalog,
    setWallpaperUri,
    detectConflict,
    clearExternalResidue,
    sync,
    dispose
  };
})();
