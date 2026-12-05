(() => {
  const S = 'nova|violet|cobalt|emerald|crimson|eclipse|dawn|honey|verdant|sakura|glacier|wisteria'.split('|');
  const DARK_STYLES = S.slice(0, 6);
  const LIGHT_STYLES = S.slice(6);
  const STYLES = S;
  const SHADER_ORDER = [...S.slice(0, 3), ...S.slice(6, 9), ...S.slice(3, 6), ...S.slice(9)];
  const LIGHT_SET = new Set(LIGHT_STYLES);
  const STYLE_SET = new Set(STYLES);
  const cm = 'iiCfwaaCfiCi';
  const cmMap = { i: 'iris', C: 'cobalt', f: 'follow', w: 'warm', a: 'amber' };
  const CRYSTAL_MODE = Object.fromEntries(S.map((k, i) => [k, cmMap[cm[i]]]));
  const sp = 'nlaanlnlanal';
  const spMap = { n: 'novaCat', l: 'lumiPrism', a: 'astralJelly' };
  const SIG_MAP = Object.fromEntries(S.map((k, i) => [k, spMap[sp[i]]]));
  const RIM_DARK = [
    ['nova', '#FFF8FF', '#F472B6', '#A855F7', '125,211,252'],
    ['violet', '#F5F3FF', '#C4B5FD', '#7C3AED', '129,140,248'],
    ['cobalt', '#F0F9FF', '#BAE6FD', '#38BDF8', '37,99,235'],
    ['emerald', '#E8FBF3', '#5EEAD4', '#34D399', '16,185,129'],
    ['crimson', '#FFF1F2', '#FDBA74', '#FB7185', '225,29,72'],
    ['eclipse', '#FFFDF4', '#F0BE62', '#C68A34', '220,228,242'],
  ];
  const RIM_LIGHT = [
    ['dawn', '#F59E0B', '#EA580C'],
    ['honey', '#FACC15', '#D49408'],
    ['verdant', '#10B981', '#0F8A56'],
    ['sakura', '#DB2777', '#BE185D'],
    ['glacier', '#0284C7', '#0369A1'],
    ['wisteria', '#7C3AED', '#6D28D9'],
  ];
  const isStyle = (v) => STYLE_SET.has(String(v || ''));
  const normStyle = (v) => {
    const s = String(v || '');
    return STYLE_SET.has(s) ? s : 'nova';
  };
  const isLight = (v) => LIGHT_SET.has(String(v || ''));
  const isDark = (v) => !LIGHT_SET.has(String(v || ''));
  const toSpectrum = (v) => 'cosmic-' + normStyle(v);
  const resolveCrystalMode = (v) => CRYSTAL_MODE[normStyle(v)] || 'iris';

  const reg = Object.freeze({
    DARK_STYLES,
    LIGHT_STYLES,
    STYLES,
    SHADER_ORDER,
    STYLE_PIPE: S.join('|'),
    LIGHT_SET,
    STYLE_SET,
    CRYSTAL_MODE,
    RIM_DARK,
    RIM_LIGHT,
    SIG_MAP,
    isStyle,
    normStyle,
    isLight,
    isDark,
    toSpectrum,
    resolveCrystalMode,
  });

  if (typeof globalThis !== 'undefined') globalThis.__agCosmicReg = reg;
  if (typeof module === 'object' && module.exports) module.exports = reg;
})();
