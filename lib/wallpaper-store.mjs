import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  unlinkSync
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { atomicWriteFile } from './atomic-fs.mjs';

const DEFAULT_PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;
const WINDOWS_RESERVED_DEVICE_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
const WALLPAPER_ID_MAX_LENGTH = 120;
const WALLPAPER_FILENAME_MAX_LENGTH = 64;
const WALLPAPER_CACHE_MAX_ENTRIES = 16;

export const WALLPAPER_MAX_BYTES = 20 * 1024 * 1024;

export const BUILTIN_WALLPAPER_IDS = Object.freeze([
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

const BUILTIN_WALLPAPER_ID_SET = new Set(BUILTIN_WALLPAPER_IDS);

export const GUI_SKINS = Object.freeze([
  'default',
  'cyberpunk',
  'organic-biophilic',
  'obsidian-aurora',
  'nordic-frost'
]);

export const GUI_GLASS_STYLES = Object.freeze(['liquid', 'frosted', 'solid']);
export const GUI_THEME_MODES = Object.freeze(['auto', 'light', 'dark']);
export const GUI_CORNER_RADII = Object.freeze(['sharp', 'default', 'rounded']);
export const WALLPAPER_FITS = Object.freeze(['cover', 'contain']);
export const WALLPAPER_POSITIONS = Object.freeze(['center', 'top', 'bottom']);
export const WALLPAPER_SLIDESHOW_INTERVALS = Object.freeze([5, 15, 30, 60, 180]);

export const GUI_PRESETS = Object.freeze([
  Object.freeze({
    id: 'liquid-dark',
    icon: '🌌',
    zhName: '深海液态 暗夜',
    enName: 'Deep Ocean Liquid',
    zhDesc: '深海流光搭配暗夜液态玻璃，沉静通透',
    enDesc: 'Deep ocean glow with dark liquid glass surfaces',
    tone: 'dark',
    patch: Object.freeze({
      guiThemeMode: 'dark',
      guiSkin: 'default',
      guiGlassStyle: 'liquid',
      guiGlassStrength: 84,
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
    icon: '💧',
    zhName: '液态琉璃 浅色',
    enName: 'Liquid Prism Light',
    zhDesc: '清透浅色液态棱镜与明亮玻璃光泽',
    enDesc: 'Bright prism gradient with crisp light liquid glass',
    tone: 'light',
    patch: Object.freeze({
      guiThemeMode: 'light',
      guiSkin: 'default',
      guiGlassStyle: 'liquid',
      guiGlassStrength: 84,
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
    icon: '✦',
    zhName: 'Gemini 星云 深空',
    enName: 'Gemini Starlight',
    zhDesc: '蓝紫星云极光，柔和深空沉浸氛围',
    enDesc: 'Blue and violet nebula aurora for deep-space focus',
    tone: 'dark',
    patch: Object.freeze({
      guiThemeMode: 'dark',
      guiSkin: 'default',
      guiGlassStyle: 'liquid',
      guiGlassStrength: 82,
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
    icon: '⚡',
    zhName: '赛博霓虹 夜城',
    enName: 'Cyberpunk Night',
    zhDesc: '霓虹品红与电光青描边，极客终端质感',
    enDesc: 'Neon fuchsia and electric cyan accents with night skyline',
    tone: 'dark',
    patch: Object.freeze({
      guiThemeMode: 'dark',
      guiSkin: 'cyberpunk',
      guiGlassStyle: 'liquid',
      guiGlassStrength: 76,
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
    zhName: '森屿自然 浅色',
    enName: 'Organic Biophilic',
    zhDesc: '暖米亚麻与鼠尾草绿，宁静护眼呼吸感',
    enDesc: 'Warm linen and sage green frosted glass for calm reading',
    tone: 'light',
    patch: Object.freeze({
      guiThemeMode: 'light',
      guiSkin: 'organic-biophilic',
      guiGlassStyle: 'frosted',
      guiGlassStrength: 72,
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
    icon: '✨',
    zhName: '黑曜极光 暗夜',
    enName: 'Obsidian Aurora',
    zhDesc: '深邃黑曜基底与靛青翡翠极光，高对比液态层次',
    enDesc: 'Deep obsidian canvas with indigo, cyan, and emerald aurora mesh',
    tone: 'dark',
    patch: Object.freeze({
      guiThemeMode: 'dark',
      guiSkin: 'obsidian-aurora',
      guiGlassStyle: 'liquid',
      guiGlassStrength: 86,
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
    zhName: '北境冰川 浅色',
    enName: 'Nordic Frost',
    zhDesc: '北欧冰川晨光与清冷微磨砂，通透克制',
    enDesc: 'Cool Scandinavian glacier daylight with delicate frosted glass',
    tone: 'light',
    patch: Object.freeze({
      guiThemeMode: 'light',
      guiSkin: 'nordic-frost',
      guiGlassStyle: 'frosted',
      guiGlassStrength: 78,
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
    icon: '📄',
    zhName: '纯净原生',
    enName: 'Clean Native',
    zhDesc: '关闭壁纸与玻璃效果，保留原生简洁界面',
    enDesc: 'Disable wallpaper and glass translucency for crisp native surfaces',
    tone: 'both',
    patch: Object.freeze({
      guiThemeMode: 'auto',
      guiSkin: 'default',
      guiGlassStyle: 'solid',
      guiReadingSurface: false,
      wallpaperId: 'none'
    })
  })
]);

export const GUI_PRESET_IDS = Object.freeze([...GUI_PRESETS.map(p => p.id), 'custom']);

export const GUI_FONT_PACKS = Object.freeze([
  Object.freeze({
    id: 'auto',
    icon: '✨',
    zhName: '跟随主题',
    enName: 'Follow Theme',
    zhDesc: '自动匹配当前氛围皮肤专属字体组合',
    enDesc: 'Automatically pairs typography with the active atmosphere skin',
    uiStack: '',
    displayStack: '',
    codeStack: ''
  }),
  Object.freeze({
    id: 'native',
    icon: '🔤',
    zhName: '原生默认',
    enName: 'Native Default',
    zhDesc: '保留 Antigravity 原生 Google Sans Flex 与 Google Sans Code',
    enDesc: 'Keep Antigravity native Google Sans Flex and Google Sans Code',
    uiStack: '"Google Sans Flex", "Google Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
    displayStack: '"Google Sans", "Google Sans Flex", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
    codeStack: '"Google Sans Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
  }),
  Object.freeze({
    id: 'cyberpunk',
    icon: '⚡',
    zhName: '赛博机甲',
    enName: 'Cyberpunk Mecha',
    zhDesc: 'Orbitron 几何标题搭配 Chakra Petch 科技正文与 Share Tech Mono 代码',
    enDesc: 'Orbitron geometric headings with Chakra Petch body and Share Tech Mono code',
    uiStack: '"Chakra Petch", "Rajdhani", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    displayStack: '"Orbitron", "Chakra Petch", "Noto Sans SC", "PingFang SC", sans-serif',
    codeStack: '"Share Tech Mono", "JetBrains Mono", "Fira Code", ui-monospace, monospace'
  }),
  Object.freeze({
    id: 'organic-biophilic',
    icon: '🌿',
    zhName: '森屿人文',
    enName: 'Organic Humanist',
    zhDesc: 'Cormorant Garamond 衬线标题搭配 Nunito 与霞鹜文楷温润正文',
    enDesc: 'Cormorant Garamond serif headings with Nunito and LXGW WenKai body text',
    uiStack: '"Nunito", "LXGW WenKai GB Screen", "LXGW WenKai", "PingFang SC", "Hiragino Sans GB", sans-serif',
    displayStack: '"Cormorant Garamond", "Noto Serif SC", "Songti SC", Georgia, serif',
    codeStack: '"JetBrains Mono", "Maple Mono", ui-monospace, SFMono-Regular, monospace'
  }),
  Object.freeze({
    id: 'wenkai',
    icon: '✒️',
    zhName: '霞鹜文楷',
    enName: 'LXGW WenKai',
    zhDesc: 'Nunito 与 LXGW WenKai GB Screen 温润清朗屏幕楷体',
    enDesc: 'Nunito and LXGW WenKai GB Screen for calm, clear CJK reading',
    uiStack: '"Nunito", "LXGW WenKai GB Screen", "LXGW WenKai", "Kaiti SC", "PingFang SC", sans-serif',
    displayStack: '"LXGW WenKai GB Screen", "LXGW WenKai", "Kaiti SC", serif',
    codeStack: '"Maple Mono NF CN", "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  }),
  Object.freeze({
    id: 'editorial',
    icon: '📖',
    zhName: '书卷衬线',
    enName: 'Editorial Serif',
    zhDesc: 'Cormorant Garamond 与思源宋体纸感长文排版',
    enDesc: 'Cormorant Garamond and Noto Serif SC editorial book typography',
    uiStack: '"Newsreader", "Source Serif 4", "Noto Serif SC", "Songti SC", Georgia, serif',
    displayStack: '"Cormorant Garamond", "Playfair Display", "Noto Serif SC", "Songti SC", serif',
    codeStack: '"IBM Plex Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  }),
  Object.freeze({
    id: 'mono',
    icon: '💻',
    zhName: '极客等宽',
    enName: 'Developer Mono',
    zhDesc: 'JetBrains Mono 全界面等宽代码终端排版风格',
    enDesc: 'JetBrains Mono monospace-first workspace layout for tabular clarity',
    uiStack: '"JetBrains Mono", "Fira Code", "Maple Mono NF CN", ui-monospace, SFMono-Regular, Menlo, monospace',
    displayStack: '"JetBrains Mono", "Fira Code", ui-monospace, monospace',
    codeStack: '"JetBrains Mono", "Fira Code", "Cascadia Code", ui-monospace, monospace'
  })
]);

export const GUI_FONT_PACK_IDS = Object.freeze(GUI_FONT_PACKS.map(f => f.id));

const MIME_BY_EXT = Object.freeze({
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif'
});

const SVG_LIQUID_PRISM_LIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EBF3FF"/>
      <stop offset="48%" stop-color="#F4EEFF"/>
      <stop offset="100%" stop-color="#E4F7FB"/>
    </linearGradient>
    <radialGradient id="b1" cx="18%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.62"/>
      <stop offset="60%" stop-color="#818CF8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#EBF3FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b2" cx="82%" cy="28%" r="46%">
      <stop offset="0%" stop-color="#C084FC" stop-opacity="0.52"/>
      <stop offset="55%" stop-color="#F472B6" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#F4EEFF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b3" cx="54%" cy="82%" r="52%">
      <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.52"/>
      <stop offset="58%" stop-color="#38BDF8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#E4F7FB" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.68"/>
      <stop offset="50%" stop-color="#BAE6FD" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#DDD6FE" stop-opacity="0.48"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#base)"/>
  <rect width="1920" height="1080" fill="url(#b1)"/>
  <rect width="1920" height="1080" fill="url(#b2)"/>
  <rect width="1920" height="1080" fill="url(#b3)"/>
  <path d="M-120,760 C280,520 560,920 1020,620 C1420,360 1660,520 2040,260 L2040,560 C1660,820 1400,640 990,890 C540,1160 260,780 -120,980 Z" fill="url(#ribbon)"/>
  <circle cx="1440" cy="760" r="240" fill="#FFFFFF" fill-opacity="0.22"/>
  <circle cx="420" cy="280" r="190" fill="#FFFFFF" fill-opacity="0.26"/>
</svg>`;

const SVG_SAKURA_MIST_LIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF5F7"/>
      <stop offset="50%" stop-color="#FEF3E8"/>
      <stop offset="100%" stop-color="#EEF6FF"/>
    </linearGradient>
    <radialGradient id="s1" cx="24%" cy="32%" r="52%">
      <stop offset="0%" stop-color="#FDA4AF" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="#FFF5F7" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="s2" cx="76%" cy="24%" r="48%">
      <stop offset="0%" stop-color="#FDBA74" stop-opacity="0.44"/>
      <stop offset="100%" stop-color="#FEF3E8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="s3" cx="68%" cy="80%" r="54%">
      <stop offset="0%" stop-color="#93C5FD" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#EEF6FF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#sky)"/>
  <rect width="1920" height="1080" fill="url(#s1)"/>
  <rect width="1920" height="1080" fill="url(#s2)"/>
  <rect width="1920" height="1080" fill="url(#s3)"/>
  <ellipse cx="960" cy="640" rx="760" ry="180" fill="#FFFFFF" fill-opacity="0.34"/>
</svg>`;

const SVG_DEEP_OCEAN_GLASS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#030712"/>
      <stop offset="48%" stop-color="#0A192F"/>
      <stop offset="100%" stop-color="#0C142B"/>
    </linearGradient>
    <radialGradient id="w1" cx="22%" cy="28%" r="52%">
      <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.52"/>
      <stop offset="55%" stop-color="#2563EB" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="w2" cx="78%" cy="68%" r="54%">
      <stop offset="0%" stop-color="#14B8A6" stop-opacity="0.44"/>
      <stop offset="55%" stop-color="#6366F1" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.16"/>
      <stop offset="50%" stop-color="#A78BFA" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0.18"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#sea)"/>
  <rect width="1920" height="1080" fill="url(#w1)"/>
  <rect width="1920" height="1080" fill="url(#w2)"/>
  <path d="M-80,680 Q460,440 960,640 T2000,560 L2000,820 Q1460,960 960,790 T-80,860 Z" fill="url(#wave)"/>
  <path d="M-80,340 Q520,160 1060,360 T2000,260 L2000,420 Q1480,540 1020,450 T-80,460 Z" fill="#FFFFFF" fill-opacity="0.04"/>
</svg>`;

const SVG_GEMINI_AURORA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060B1E"/>
      <stop offset="45%" stop-color="#0F173A"/>
      <stop offset="100%" stop-color="#1E103C"/>
    </linearGradient>
    <radialGradient id="g1" cx="25%" cy="30%" r="55%">
      <stop offset="0%" stop-color="#3B82F6" stop-opacity="0.58"/>
      <stop offset="55%" stop-color="#6366F1" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#060B1E" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="78%" cy="68%" r="52%">
      <stop offset="0%" stop-color="#A855F7" stop-opacity="0.54"/>
      <stop offset="50%" stop-color="#06B6D4" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#060B1E" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g3" cx="62%" cy="22%" r="36%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#060B1E" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#sky)"/>
  <rect width="1920" height="1080" fill="url(#g1)"/>
  <rect width="1920" height="1080" fill="url(#g2)"/>
  <rect width="1920" height="1080" fill="url(#g3)"/>
  <g fill="#E0F2FE" opacity="0.72">
    <circle cx="240" cy="180" r="2.2"/><circle cx="480" cy="120" r="1.5"/><circle cx="710" cy="290" r="2"/>
    <circle cx="960" cy="140" r="2.5"/><circle cx="1220" cy="210" r="1.8"/><circle cx="1490" cy="150" r="2.3"/>
    <circle cx="1690" cy="340" r="1.7"/><circle cx="320" cy="640" r="1.6"/><circle cx="620" cy="820" r="2.1"/>
    <circle cx="1090" cy="760" r="1.7"/><circle cx="1420" cy="880" r="2.4"/><circle cx="1760" cy="710" r="1.9"/>
  </g>
  <path d="M960 440C972 505 1015 548 1080 560C1015 572 972 615 960 680C948 615 905 572 840 560C905 548 948 505 960 440Z" fill="#BAE6FD" opacity="0.24"/>
</svg>`;

const SVG_MIDNIGHT_GRID = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#38BDF8" stroke-opacity="0.12" stroke-width="1"/>
    </pattern>
    <radialGradient id="glow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#2563EB" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#090D16" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#bg)"/>
  <rect width="1920" height="1080" fill="url(#grid)"/>
  <rect width="1920" height="1080" fill="url(#glow)"/>
</svg>`;

const SVG_CYBERPUNK_NEON_CITY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="cpSky" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#04040A"/>
      <stop offset="48%" stop-color="#0D061D"/>
      <stop offset="82%" stop-color="#081224"/>
      <stop offset="100%" stop-color="#05060C"/>
    </linearGradient>
    <radialGradient id="cpMag" cx="22%" cy="24%" r="52%">
      <stop offset="0%" stop-color="#E879F9" stop-opacity="0.34"/>
      <stop offset="46%" stop-color="#C026D3" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#04040A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cpCyan" cx="80%" cy="34%" r="50%">
      <stop offset="0%" stop-color="#00F5FF" stop-opacity="0.30"/>
      <stop offset="50%" stop-color="#0891B2" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#04040A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cpGold" cx="52%" cy="74%" r="42%">
      <stop offset="0%" stop-color="#FACC15" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#04040A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cpHorizon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#FF00FF" stop-opacity="0.08"/>
      <stop offset="35%" stop-color="#D946EF" stop-opacity="0.48"/>
      <stop offset="68%" stop-color="#00F5FF" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0.18"/>
    </linearGradient>
    <pattern id="cpGrid" width="80" height="44" patternUnits="userSpaceOnUse">
      <path d="M 80 0 L 0 0 0 44" fill="none" stroke="#00F5FF" stroke-opacity="0.13" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1920" height="1080" fill="url(#cpSky)"/>
  <rect width="1920" height="1080" fill="url(#cpMag)"/>
  <rect width="1920" height="1080" fill="url(#cpCyan)"/>
  <rect width="1920" height="1080" fill="url(#cpGold)"/>
  <rect x="0" y="710" width="1920" height="370" fill="url(#cpGrid)" opacity="0.85"/>
  <g stroke="#D946EF" stroke-opacity="0.18" stroke-width="1.2">
    <line x1="960" y1="710" x2="80" y2="1080"/>
    <line x1="960" y1="710" x2="420" y2="1080"/>
    <line x1="960" y1="710" x2="720" y2="1080"/>
    <line x1="960" y1="710" x2="1200" y2="1080"/>
    <line x1="960" y1="710" x2="1500" y2="1080"/>
    <line x1="960" y1="710" x2="1840" y2="1080"/>
  </g>
  <g fill="#070914" opacity="0.88">
    <rect x="60" y="540" width="110" height="175"/>
    <rect x="195" y="470" width="90" height="245"/>
    <rect x="310" y="575" width="130" height="140"/>
    <rect x="470" y="420" width="105" height="295"/>
    <rect x="615" y="515" width="85" height="200"/>
    <rect x="1220" y="490" width="110" height="225"/>
    <rect x="1360" y="395" width="118" height="320"/>
    <rect x="1505" y="520" width="92" height="195"/>
    <rect x="1635" y="455" width="115" height="260"/>
    <rect x="1775" y="555" width="95" height="160"/>
  </g>
  <g opacity="0.58">
    <rect x="195" y="470" width="90" height="3" fill="#00F5FF"/>
    <rect x="470" y="420" width="105" height="3" fill="#E879F9"/>
    <rect x="520" y="445" width="24" height="4" fill="#FACC15"/>
    <rect x="1360" y="395" width="118" height="3" fill="#00F5FF"/>
    <rect x="1395" y="425" width="46" height="4" fill="#E879F9"/>
    <rect x="1635" y="455" width="115" height="3" fill="#FACC15"/>
    <rect x="220" y="510" width="18" height="3" fill="#22C55E"/>
    <rect x="1245" y="530" width="30" height="3" fill="#00F5FF"/>
  </g>
  <rect x="0" y="709" width="1920" height="2.5" fill="url(#cpHorizon)"/>
</svg>`;

const SVG_ORGANIC_BIOPHILIC_GROVE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="bioBase" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7F4EC"/>
      <stop offset="52%" stop-color="#F5F1E8"/>
      <stop offset="100%" stop-color="#ECE5D5"/>
    </linearGradient>
    <radialGradient id="bioLeaf" cx="18%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#D4E4C1" stop-opacity="0.72"/>
      <stop offset="62%" stop-color="#8FBC8F" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#F5F1E8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bioMoss" cx="84%" cy="24%" r="46%">
      <stop offset="0%" stop-color="#8FBC8F" stop-opacity="0.34"/>
      <stop offset="58%" stop-color="#D4E4C1" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#F5F1E8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bioSand" cx="62%" cy="84%" r="54%">
      <stop offset="0%" stop-color="#C8B89E" stop-opacity="0.42"/>
      <stop offset="60%" stop-color="#E8E0D0" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#F5F1E8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#bioBase)"/>
  <rect width="1920" height="1080" fill="url(#bioLeaf)"/>
  <rect width="1920" height="1080" fill="url(#bioMoss)"/>
  <rect width="1920" height="1080" fill="url(#bioSand)"/>
  <path d="M-120,760 C280,580 580,820 1040,660 C1420,530 1680,620 2040,490 L2040,1140 L-120,1140 Z" fill="#E8E0D0" fill-opacity="0.58"/>
  <path d="M-120,860 C340,720 720,930 1180,790 C1520,690 1760,760 2040,670 L2040,1140 L-120,1140 Z" fill="#D4E4C1" fill-opacity="0.46"/>
  <path d="M1610,130 C1740,110 1835,195 1820,310 C1695,335 1600,255 1610,130 Z" fill="#8FBC8F" fill-opacity="0.20"/>
  <path d="M1620,140 C1705,205 1760,255 1812,302" stroke="#5D6B4D" stroke-opacity="0.18" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M110,720 C220,690 315,765 295,880 C180,905 95,830 110,720 Z" fill="#5D6B4D" fill-opacity="0.11"/>
  <circle cx="380" cy="210" r="145" fill="#FFFFFF" fill-opacity="0.28"/>
</svg>`;

const SVG_AURORA_OBSIDIAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="obsBase" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#05070D"/>
      <stop offset="50%" stop-color="#090F1E"/>
      <stop offset="100%" stop-color="#061218"/>
    </linearGradient>
    <radialGradient id="obsIndigo" cx="20%" cy="24%" r="54%">
      <stop offset="0%" stop-color="#6366F1" stop-opacity="0.54"/>
      <stop offset="52%" stop-color="#4338CA" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#05070D" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="obsCyan" cx="56%" cy="38%" r="48%">
      <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.46"/>
      <stop offset="56%" stop-color="#0284C7" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#05070D" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="obsEmerald" cx="82%" cy="66%" r="52%">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.48"/>
      <stop offset="54%" stop-color="#059669" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#061218" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="obsRibbonA" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#818CF8" stop-opacity="0.06"/>
      <stop offset="38%" stop-color="#22D3EE" stop-opacity="0.30"/>
      <stop offset="72%" stop-color="#34D399" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#10B981" stop-opacity="0.05"/>
    </linearGradient>
    <linearGradient id="obsRibbonB" x1="0" y1="0.2" x2="1" y2="0.8">
      <stop offset="0%" stop-color="#6366F1" stop-opacity="0.24"/>
      <stop offset="52%" stop-color="#38BDF8" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#34D399" stop-opacity="0.12"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#obsBase)"/>
  <rect width="1920" height="1080" fill="url(#obsIndigo)"/>
  <rect width="1920" height="1080" fill="url(#obsCyan)"/>
  <rect width="1920" height="1080" fill="url(#obsEmerald)"/>
  <path d="M-120,420 C240,180 620,540 1040,300 C1420,85 1700,260 2040,120 L2040,380 C1660,540 1380,350 990,560 C580,780 260,440 -120,620 Z" fill="url(#obsRibbonA)"/>
  <path d="M-100,760 C340,560 720,860 1160,640 C1520,460 1760,610 2040,480 L2040,740 C1720,880 1440,720 1080,890 C680,1080 300,820 -100,960 Z" fill="url(#obsRibbonB)"/>
  <g fill="#E0F2FE" opacity="0.45">
    <circle cx="290" cy="170" r="1.8"/><circle cx="740" cy="210" r="1.4"/><circle cx="1180" cy="145" r="2.0"/>
    <circle cx="1580" cy="260" r="1.6"/><circle cx="460" cy="790" r="1.5"/><circle cx="1360" cy="830" r="1.9"/>
  </g>
</svg>`;

const SVG_NORDIC_FROST_DAWN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="nfSky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EEF5FB"/>
      <stop offset="48%" stop-color="#E5F0F9"/>
      <stop offset="100%" stop-color="#F2F7FB"/>
    </linearGradient>
    <radialGradient id="nfGlacier" cx="22%" cy="24%" r="54%">
      <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.46"/>
      <stop offset="56%" stop-color="#BAE6FD" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#EEF5FB" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nfMist" cx="78%" cy="26%" r="48%">
      <stop offset="0%" stop-color="#C7D2FE" stop-opacity="0.42"/>
      <stop offset="58%" stop-color="#E2E8F0" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#F2F7FB" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nfIce" cx="56%" cy="82%" r="52%">
      <stop offset="0%" stop-color="#99F6E4" stop-opacity="0.34"/>
      <stop offset="60%" stop-color="#CBD5E1" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#F2F7FB" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nfRibbonA" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
      <stop offset="48%" stop-color="#E0F2FE" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="#E2E8F0" stop-opacity="0.32"/>
    </linearGradient>
    <linearGradient id="nfRibbonB" x1="0" y1="0.4" x2="1" y2="0.9">
      <stop offset="0%" stop-color="#DBEAFE" stop-opacity="0.42"/>
      <stop offset="52%" stop-color="#FFFFFF" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#CCFBF1" stop-opacity="0.36"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#nfSky)"/>
  <rect width="1920" height="1080" fill="url(#nfGlacier)"/>
  <rect width="1920" height="1080" fill="url(#nfMist)"/>
  <rect width="1920" height="1080" fill="url(#nfIce)"/>
  <path d="M-120,660 C260,480 620,760 1060,540 C1440,350 1720,480 2040,310 L2040,560 C1700,720 1400,580 1020,760 C600,960 260,720 -120,860 Z" fill="url(#nfRibbonA)"/>
  <path d="M-120,840 C320,710 740,910 1200,760 C1560,640 1780,710 2040,620 L2040,1140 L-120,1140 Z" fill="url(#nfRibbonB)"/>
  <circle cx="420" cy="240" r="180" fill="#FFFFFF" fill-opacity="0.34"/>
  <circle cx="1520" cy="720" r="220" fill="#FFFFFF" fill-opacity="0.26"/>
</svg>`;

const BUILTIN_SVG_DEFS = Object.freeze([
  Object.freeze({
    id: 'deep-ocean-glass',
    zhName: '深海流光 深色',
    enName: 'Deep Ocean Glass',
    tone: 'dark',
    svg: SVG_DEEP_OCEAN_GLASS
  }),
  Object.freeze({
    id: 'liquid-prism-light',
    zhName: '液态棱镜 浅色',
    enName: 'Liquid Prism Light',
    tone: 'light',
    svg: SVG_LIQUID_PRISM_LIGHT
  }),
  Object.freeze({
    id: 'sakura-mist-light',
    zhName: '晨曦云霞 浅色',
    enName: 'Sakura Mist Light',
    tone: 'light',
    svg: SVG_SAKURA_MIST_LIGHT
  }),
  Object.freeze({
    id: 'gemini-aurora',
    zhName: 'Gemini 星云 深色',
    enName: 'Gemini Aurora',
    tone: 'dark',
    svg: SVG_GEMINI_AURORA
  }),
  Object.freeze({
    id: 'midnight-grid',
    zhName: '午夜极客 深色',
    enName: 'Midnight Grid',
    tone: 'dark',
    svg: SVG_MIDNIGHT_GRID
  }),
  Object.freeze({
    id: 'cyberpunk-neon-city',
    zhName: '赛博夜城 深色',
    enName: 'Cyberpunk Neon City',
    tone: 'dark',
    svg: SVG_CYBERPUNK_NEON_CITY,
    assetFilename: 'cyberpunk-neon-city.jpg',
    assetMime: 'image/jpeg'
  }),
  Object.freeze({
    id: 'organic-biophilic-grove',
    zhName: '森屿暖林 浅色',
    enName: 'Organic Biophilic Grove',
    tone: 'light',
    svg: SVG_ORGANIC_BIOPHILIC_GROVE
  }),
  Object.freeze({
    id: 'aurora-obsidian',
    zhName: '黑曜极光 深色',
    enName: 'Aurora Obsidian',
    tone: 'dark',
    svg: SVG_AURORA_OBSIDIAN
  }),
  Object.freeze({
    id: 'nordic-frost-dawn',
    zhName: '北境冰川 浅色',
    enName: 'Nordic Frost Dawn',
    tone: 'light',
    svg: SVG_NORDIC_FROST_DAWN
  })
]);

const BUILTIN_SVG_CACHE = new Map(
  BUILTIN_SVG_DEFS.map(def => {
    const bytes = Buffer.from(def.svg, 'utf8');
    return [
      def.id,
      Object.freeze({
        ...def,
        bytes,
        sizeBytes: bytes.length,
        mime: 'image/svg+xml',
        dataUri: toDataUri(bytes, 'image/svg+xml')
      })
    ];
  })
);

const _fileAssetCache = new Map();

function toDataUri(buf, mime) {
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function isReservedWindowsName(filename) {
  const stem = filename.replace(/\.[^.]*$/, '');
  const firstPart = filename.split('.')[0];
  return WINDOWS_RESERVED_DEVICE_RE.test(stem) || WINDOWS_RESERVED_DEVICE_RE.test(firstPart);
}

function isSafeWallpaperFilename(filename) {
  if (typeof filename !== 'string' || !filename) return false;
  if (`custom:${filename}`.length > WALLPAPER_ID_MAX_LENGTH) return false;
  if (CONTROL_CHARS_RE.test(filename)) return false;
  if (filename !== filename.trim()) return false;
  if (filename.includes('/') || filename.includes('\\') || filename.includes('..')) return false;
  if (filename === '.' || filename === '..' || filename.startsWith('.') || filename.endsWith('.')) return false;
  const ext = extname(filename).toLowerCase();
  if (!Object.hasOwn(MIME_BY_EXT, ext)) return false;
  const stem = filename.slice(0, -ext.length);
  if (!stem) return false;
  if (isReservedWindowsName(filename)) return false;
  return true;
}

export function isValidWallpaperId(value) {
  if (typeof value !== 'string' || !value || value.length > WALLPAPER_ID_MAX_LENGTH) return false;
  if (BUILTIN_WALLPAPER_ID_SET.has(value)) return true;
  if (!value.startsWith('custom:')) return false;
  return isSafeWallpaperFilename(value.slice('custom:'.length));
}

export function wallpapersDir(dataDir) {
  return join(dataDir, 'wallpapers');
}

function inspectWallpapersDir(dataDir) {
  const dirPath = wallpapersDir(dataDir);
  const st = lstatSync(dirPath, { throwIfNoEntry: false });
  if (!st) return { status: 'missing', path: dirPath };
  if (st.isSymbolicLink()) return { status: 'symlink', path: dirPath };
  if (!st.isDirectory()) return { status: 'not-dir', path: dirPath };
  return { status: 'ok', path: dirPath, stat: st };
}

function ensureSafeWallpapersDir(dataDir) {
  const before = inspectWallpapersDir(dataDir);
  if (before.status === 'symlink') {
    throw new Error('Wallpapers directory must not be a symbolic link');
  }
  if (before.status === 'not-dir') {
    throw new Error('Wallpapers path must be a directory');
  }
  if (before.status === 'missing') {
    mkdirSync(before.path, { recursive: true });
    const after = inspectWallpapersDir(dataDir);
    if (after.status === 'symlink') {
      throw new Error('Wallpapers directory must not be a symbolic link');
    }
    if (after.status !== 'ok') {
      throw new Error('Wallpapers path must be a directory');
    }
  }
  return before.path;
}

function readBinaryFileSafe(filePath, maxBytes = WALLPAPER_MAX_BYTES) {
  let fd;
  try {
    const before = lstatSync(filePath, { throwIfNoEntry: false });
    if (!before) return { status: 'missing' };
    if (before.isSymbolicLink()) return { status: 'invalid', reason: 'symlink' };
    if (!before.isFile()) return { status: 'invalid', reason: 'not-file' };
    if (before.size === 0 || before.size > maxBytes) {
      return { status: 'invalid', reason: before.size === 0 ? 'empty' : 'oversized' };
    }
    fd = openSync(filePath, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
    const st = fstatSync(fd);
    if (!st.isFile() || st.size === 0 || st.size > maxBytes) {
      return { status: 'invalid', reason: st.size > maxBytes ? 'oversized' : (st.size === 0 ? 'empty' : 'not-file') };
    }
    const after = lstatSync(filePath, { throwIfNoEntry: false });
    if (
      !after ||
      after.isSymbolicLink() ||
      !after.isFile() ||
      [before, after].some(entry => entry.dev !== st.dev || entry.ino !== st.ino)
    ) {
      return { status: 'invalid', reason: 'changed' };
    }
    const allocSize = Math.min(st.size + 1, maxBytes + 1);
    const buffer = Buffer.allocUnsafe(allocSize);
    let total = 0;
    while (total < buffer.length) {
      const count = readSync(fd, buffer, total, buffer.length - total, null);
      if (count === 0) break;
      total += count;
    }
    if (total === 0 || total > maxBytes || total > st.size) {
      return { status: 'invalid', reason: total === 0 ? 'empty' : 'oversized' };
    }
    return {
      status: 'ok',
      bytes: buffer.subarray(0, total),
      mtimeMs: st.mtimeMs,
      size: total
    };
  } catch (err) {
    if (err?.code === 'ENOENT') return { status: 'missing' };
    return { status: 'invalid', reason: err?.code || 'error' };
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

function readCachedWallpaperFile(filePath, mime) {
  const st = lstatSync(filePath, { throwIfNoEntry: false });
  if (!st || st.isSymbolicLink() || !st.isFile() || st.size === 0 || st.size > WALLPAPER_MAX_BYTES) {
    _fileAssetCache.delete(filePath);
    return null;
  }
  const cached = _fileAssetCache.get(filePath);
  if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size && cached.mime === mime) {
    return cached;
  }
  const read = readBinaryFileSafe(filePath, WALLPAPER_MAX_BYTES);
  if (read.status !== 'ok') {
    _fileAssetCache.delete(filePath);
    return null;
  }
  const entry = {
    mtimeMs: read.mtimeMs,
    size: read.size,
    mime,
    bytes: read.bytes,
    dataUri: toDataUri(read.bytes, mime)
  };
  if (_fileAssetCache.size >= WALLPAPER_CACHE_MAX_ENTRIES) {
    const oldestKey = _fileAssetCache.keys().next().value;
    if (oldestKey !== undefined) _fileAssetCache.delete(oldestKey);
  }
  _fileAssetCache.set(filePath, entry);
  return entry;
}

function isValidAvifBuffer(buf) {
  if (buf.length < 12) return false;
  if (buf.toString('ascii', 4, 8) !== 'ftyp') return false;
  const majorBrand = buf.toString('ascii', 8, 12);
  if (majorBrand === 'avif' || majorBrand === 'avis') return true;
  const boxSize = buf.readUInt32BE(0);
  const limit = Math.min(buf.length, boxSize >= 16 ? boxSize : 64, 128);
  for (let offset = 16; offset + 4 <= limit; offset += 4) {
    const brand = buf.toString('ascii', offset, offset + 4);
    if (brand === 'avif' || brand === 'avis') return true;
  }
  return false;
}

function validateSvgBuffer(buf) {
  if (buf.includes(0)) {
    throw new Error('SVG wallpaper contains invalid binary bytes');
  }
  const text = buf.toString('utf8');
  if (!/<svg(?:\s|>|\/)/i.test(text)) {
    throw new Error('SVG wallpaper must contain a valid <svg> root element');
  }
  if (/<script\b/i.test(text) || /<\/script\b/i.test(text)) {
    throw new Error('SVG wallpaper must not contain <script> elements');
  }
  if (/(?:^|[\s/])on[a-z]+\s*=/i.test(text)) {
    throw new Error('SVG wallpaper must not contain inline event handlers');
  }
  if (/javascript\s*:/i.test(text)) {
    throw new Error('SVG wallpaper must not contain javascript: URLs');
  }
  if (/<foreignObject\b/i.test(text)) {
    throw new Error('SVG wallpaper must not contain <foreignObject> elements');
  }
}

function validateWallpaperBuffer(buf, ext) {
  if (!Buffer.isBuffer(buf) || buf.length === 0) {
    throw new Error('Wallpaper image data is empty');
  }
  if (buf.length > WALLPAPER_MAX_BYTES) {
    throw new Error('Wallpaper image exceeds 20 MB limit');
  }
  switch (ext) {
    case '.jpg':
    case '.jpeg':
      if (buf.length < 3 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) {
        throw new Error('Wallpaper file content does not match JPEG magic bytes');
      }
      return;
    case '.png':
      if (
        buf.length < 8 ||
        buf[0] !== 0x89 ||
        buf[1] !== 0x50 ||
        buf[2] !== 0x4e ||
        buf[3] !== 0x47 ||
        buf[4] !== 0x0d ||
        buf[5] !== 0x0a ||
        buf[6] !== 0x1a ||
        buf[7] !== 0x0a
      ) {
        throw new Error('Wallpaper file content does not match PNG magic bytes');
      }
      return;
    case '.webp':
      if (buf.length < 12 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
        throw new Error('Wallpaper file content does not match WebP magic bytes');
      }
      return;
    case '.gif': {
      const sig = buf.length >= 6 ? buf.toString('ascii', 0, 6) : '';
      if (sig !== 'GIF87a' && sig !== 'GIF89a') {
        throw new Error('Wallpaper file content does not match GIF magic bytes');
      }
      return;
    }
    case '.avif':
      if (!isValidAvifBuffer(buf)) {
        throw new Error('Wallpaper file content does not match AVIF magic bytes');
      }
      return;
    case '.svg':
      validateSvgBuffer(buf);
      return;
    default:
      throw new Error('Unsupported wallpaper image extension');
  }
}

function sanitizeIncomingFilename(rawFilename) {
  if (typeof rawFilename !== 'string') {
    throw new Error('Wallpaper filename must be a string');
  }
  const trimmed = rawFilename.trim();
  if (!trimmed) {
    throw new Error('Wallpaper filename cannot be empty');
  }
  if (CONTROL_CHARS_RE.test(trimmed)) {
    throw new Error('Wallpaper filename contains invalid control characters');
  }
  if (trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    throw new Error('Wallpaper filename must not contain path separators or traversal segments');
  }
  const ext = extname(trimmed).toLowerCase();
  if (!Object.hasOwn(MIME_BY_EXT, ext)) {
    throw new Error('Unsupported wallpaper format (allowed: jpg, jpeg, png, webp, gif, svg, avif)');
  }
  const rawStem = trimmed.slice(0, -ext.length);
  if (!rawStem || isReservedWindowsName(trimmed)) {
    throw new Error('Invalid or reserved wallpaper filename');
  }
  const maxStemLen = Math.max(1, WALLPAPER_FILENAME_MAX_LENGTH - ext.length);
  const cleanStem = rawStem
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5._-]+/g, '_')
    .replace(/\.{2,}/g, '_')
    .replace(/^[._]+|[._]+$/g, '')
    .slice(0, maxStemLen);
  if (!cleanStem || isReservedWindowsName(`${cleanStem}${ext}`)) {
    throw new Error('Invalid or reserved wallpaper filename');
  }
  const safeFilename = `${cleanStem}${ext}`;
  if (!isSafeWallpaperFilename(safeFilename)) {
    throw new Error('Invalid wallpaper filename');
  }
  return { safeFilename, ext };
}

function resolveBuiltinAssetPath(pluginRoot, filename) {
  const root = typeof pluginRoot === 'string' && pluginRoot ? pluginRoot : DEFAULT_PLUGIN_ROOT;
  const candidate = join(root, 'assets', 'wallpapers', filename);
  const st = lstatSync(candidate, { throwIfNoEntry: false });
  if (!st || st.isSymbolicLink() || !st.isFile() || st.size === 0 || st.size > WALLPAPER_MAX_BYTES) {
    return null;
  }
  return { path: candidate, sizeBytes: st.size };
}

export function listWallpapers(dataDir, { pluginRoot } = {}) {
  const list = [
    {
      id: 'none',
      name: '纯净无壁纸',
      zhName: '纯净无壁纸',
      enName: 'No Wallpaper',
      tone: 'both',
      builtin: true,
      kind: 'none',
      mime: '',
      sizeBytes: 0
    }
  ];

  for (const def of BUILTIN_SVG_DEFS) {
    const cachedSvg = BUILTIN_SVG_CACHE.get(def.id);
    if (def.assetFilename) {
      const asset = resolveBuiltinAssetPath(pluginRoot, def.assetFilename);
      if (asset) {
        list.push({
          id: def.id,
          name: def.zhName,
          zhName: def.zhName,
          enName: def.enName,
          tone: def.tone,
          builtin: true,
          kind: 'file',
          mime: def.assetMime,
          sizeBytes: asset.sizeBytes
        });
        continue;
      }
    }
    list.push({
      id: def.id,
      name: def.zhName,
      zhName: def.zhName,
      enName: def.enName,
      tone: def.tone,
      builtin: true,
      kind: 'svg',
      mime: cachedSvg.mime,
      sizeBytes: cachedSvg.sizeBytes,
      dataUri: cachedSvg.dataUri
    });
  }

  if (typeof dataDir === 'string' && dataDir) {
    const dirState = inspectWallpapersDir(dataDir);
    if (dirState.status === 'ok') {
      let files = [];
      try {
        files = readdirSync(dirState.path).sort();
      } catch {
        files = [];
      }
      for (const file of files) {
        if (!isSafeWallpaperFilename(file)) continue;
        const filePath = join(dirState.path, file);
        if (dirname(resolve(filePath)) !== resolve(dirState.path)) continue;
        const st = lstatSync(filePath, { throwIfNoEntry: false });
        if (!st || st.isSymbolicLink() || !st.isFile() || st.size === 0 || st.size > WALLPAPER_MAX_BYTES) {
          continue;
        }
        const ext = extname(file).toLowerCase();
        const mime = MIME_BY_EXT[ext];
        const stem = file.slice(0, -ext.length);
        list.push({
          id: `custom:${file}`,
          name: stem,
          zhName: stem,
          enName: stem,
          tone: 'custom',
          builtin: false,
          kind: 'file',
          mime,
          sizeBytes: st.size
        });
      }
    }
  }

  return list;
}

export function resolveWallpaperAsset(dataDir, wallpaperId, { pluginRoot } = {}) {
  if (!isValidWallpaperId(wallpaperId) || wallpaperId === 'none') return null;

  if (BUILTIN_SVG_CACHE.has(wallpaperId)) {
    const def = BUILTIN_SVG_CACHE.get(wallpaperId);
    if (def.assetFilename) {
      const asset = resolveBuiltinAssetPath(pluginRoot, def.assetFilename);
      if (asset) {
        const cached = readCachedWallpaperFile(asset.path, def.assetMime);
        if (cached) {
          return {
            id: wallpaperId,
            kind: 'file',
            mime: cached.mime,
            bytes: cached.bytes,
            dataUri: cached.dataUri
          };
        }
      }
    }
    return {
      id: wallpaperId,
      kind: 'svg',
      mime: def.mime,
      bytes: def.bytes,
      dataUri: def.dataUri
    };
  }

  if (!wallpaperId.startsWith('custom:') || typeof dataDir !== 'string' || !dataDir) return null;
  const dirState = inspectWallpapersDir(dataDir);
  if (dirState.status !== 'ok') return null;
  const filename = wallpaperId.slice('custom:'.length);
  if (!isSafeWallpaperFilename(filename)) return null;
  const filePath = join(dirState.path, filename);
  if (dirname(resolve(filePath)) !== resolve(dirState.path)) return null;
  const ext = extname(filename).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  const cached = readCachedWallpaperFile(filePath, mime);
  if (!cached) return null;
  return {
    id: wallpaperId,
    kind: 'file',
    mime: cached.mime,
    bytes: cached.bytes,
    dataUri: cached.dataUri
  };
}

export function saveCustomWallpaper(dataDir, { filename, dataBase64 } = {}, { pluginRoot } = {}) {
  if (typeof dataDir !== 'string' || !dataDir) {
    throw new Error('Data directory is required');
  }
  const { safeFilename, ext } = sanitizeIncomingFilename(filename);
  if (typeof dataBase64 !== 'string' || !dataBase64.trim()) {
    throw new Error('Wallpaper base64 payload is required');
  }
  const stripped = dataBase64.trim().replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
  if (!stripped) {
    throw new Error('Wallpaper image data is empty');
  }
  const maxBase64Chars = Math.ceil((WALLPAPER_MAX_BYTES / 3) * 4) + 16;
  if (stripped.length > maxBase64Chars) {
    throw new Error('Wallpaper image exceeds 20 MB limit');
  }
  const buf = Buffer.from(stripped, 'base64');
  validateWallpaperBuffer(buf, ext);

  const dirPath = ensureSafeWallpapersDir(dataDir);
  const targetPath = join(dirPath, safeFilename);
  if (dirname(resolve(targetPath)) !== resolve(dirPath)) {
    throw new Error('Invalid wallpaper destination path');
  }
  const existing = lstatSync(targetPath, { throwIfNoEntry: false });
  if (existing?.isSymbolicLink()) {
    throw new Error('Wallpaper target path must not be a symbolic link');
  }
  if (existing && !existing.isFile()) {
    throw new Error('Wallpaper target path must be a regular file');
  }

  atomicWriteFile(targetPath, buf);
  _fileAssetCache.delete(targetPath);

  const wallpaperId = `custom:${safeFilename}`;
  const wallpapers = listWallpapers(dataDir, { pluginRoot });
  const item = wallpapers.find(entry => entry.id === wallpaperId) || null;
  return { wallpaperId, item, wallpapers };
}

function normalizeLocalWallpaperPath(localPath, home = homedir()) {
  if (typeof localPath !== 'string') {
    throw new Error('Local wallpaper path must be a string');
  }
  let cleaned = localPath.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  if (!cleaned || CONTROL_CHARS_RE.test(cleaned)) {
    throw new Error('Wallpaper path is empty or invalid');
  }
  if (/^file:\//i.test(cleaned)) {
    let rest = cleaned
      .replace(/[?#].*$/, '')
      .replace(/^file:\/\/(?:localhost)?/i, '')
      .replace(/^file:/i, '');
    try {
      rest = decodeURIComponent(rest);
    } catch {}
    if (/^\/[A-Za-z]:/.test(rest)) rest = rest.slice(1);
    cleaned = rest;
  }
  if (cleaned === '~' || cleaned.startsWith('~/') || cleaned.startsWith('~\\')) {
    cleaned = join(home, cleaned.slice(2));
  }
  if (cleaned && !lstatSync(cleaned, { throwIfNoEntry: false }) && /\\[\s()[\]']/.test(cleaned)) {
    const unescaped = cleaned.replace(/\\([\s()[\]'])/g, '$1');
    if (lstatSync(unescaped, { throwIfNoEntry: false })) {
      cleaned = unescaped;
    }
  }
  if (!cleaned || CONTROL_CHARS_RE.test(cleaned)) {
    throw new Error('Wallpaper path is empty or invalid');
  }
  return cleaned;
}

export function importCustomWallpaperFromPath(dataDir, localPath, { home = homedir(), pluginRoot } = {}) {
  const cleaned = normalizeLocalWallpaperPath(localPath, home);
  const st = lstatSync(cleaned, { throwIfNoEntry: false });
  if (!st) {
    throw new Error('Wallpaper file not found');
  }
  if (st.isSymbolicLink()) {
    throw new Error('Symbolic links are not allowed for wallpaper import');
  }
  if (!st.isFile()) {
    throw new Error('Wallpaper import path must be a regular file');
  }
  if (st.size === 0 || st.size > WALLPAPER_MAX_BYTES) {
    throw new Error('Wallpaper file is empty or exceeds 20 MB limit');
  }
  const ext = extname(cleaned).toLowerCase();
  if (!Object.hasOwn(MIME_BY_EXT, ext)) {
    throw new Error('Unsupported wallpaper format (allowed: jpg, jpeg, png, webp, gif, svg, avif)');
  }
  const read = readBinaryFileSafe(cleaned, WALLPAPER_MAX_BYTES);
  if (read.status !== 'ok') {
    throw new Error(`Failed to read wallpaper file safely (${read.reason || read.status})`);
  }
  validateWallpaperBuffer(read.bytes, ext);
  return saveCustomWallpaper(
    dataDir,
    {
      filename: basename(cleaned),
      dataBase64: read.bytes.toString('base64')
    },
    { pluginRoot }
  );
}

export function deleteCustomWallpaper(dataDir, wallpaperId, { pluginRoot } = {}) {
  if (!isValidWallpaperId(wallpaperId) || !wallpaperId.startsWith('custom:') || typeof dataDir !== 'string' || !dataDir) {
    return { deleted: false, wallpapers: listWallpapers(dataDir, { pluginRoot }) };
  }
  const dirState = inspectWallpapersDir(dataDir);
  if (dirState.status !== 'ok') {
    return { deleted: false, wallpapers: listWallpapers(dataDir, { pluginRoot }) };
  }
  const filename = wallpaperId.slice('custom:'.length);
  const targetPath = join(dirState.path, filename);
  if (dirname(resolve(targetPath)) !== resolve(dirState.path)) {
    return { deleted: false, wallpapers: listWallpapers(dataDir, { pluginRoot }) };
  }
  const st = lstatSync(targetPath, { throwIfNoEntry: false });
  if (!st || st.isSymbolicLink() || !st.isFile()) {
    return { deleted: false, wallpapers: listWallpapers(dataDir, { pluginRoot }) };
  }
  unlinkSync(targetPath);
  _fileAssetCache.delete(targetPath);
  return { deleted: true, wallpapers: listWallpapers(dataDir, { pluginRoot }) };
}

export function getGuiPresetPatch(presetId) {
  const found = GUI_PRESETS.find(preset => preset.id === presetId);
  return found ? { ...found.patch, guiPreset: found.id } : null;
}
