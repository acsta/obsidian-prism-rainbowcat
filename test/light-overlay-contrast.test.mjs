import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cdp = require('../cdp.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('light-theme overlays avoid specificity inversion and dark fallback leaks across palettes', () => {
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  const lightBlockIdx = css.indexOf('html[data-ag-cs-style][data-ag-cs-theme="light"]');
  assert.ok(lightBlockIdx > 0, 'style.css must contain light-theme override block');

  const baseSection = css.slice(0, lightBlockIdx);
  const lightSection = css.slice(lightBlockIdx);

  // 1. Inner conversation-navigator-group-card is a 0-padding layout child inside .agy-overlay.surface-glass;
  //    it must NOT receive the dark menu surface rule (which creates a black-on-black box in light mode and double border in dark mode).
  const darkMenuSurfaceLine = baseSection
    .split(/\r?\n/)
    .find((l) => l.includes('var(--ag-cs-menu-bg,rgba(14,16,22,.94))'));
  assert.ok(darkMenuSurfaceLine, 'dark menu surface rule should remain intact for dark themes');
  assert.equal(
    darkMenuSurfaceLine.includes('[data-testid="conversation-navigator-group-card"]'),
    false,
    'inner [data-testid="conversation-navigator-group-card"] must not inherit dark menu surface background'
  );

  // 2. Light override must match the full negated .agy-overlay selector so its specificity (0,6,1) beats
  //    the dark rule (0,5,1) for select dropdowns, model selector, context menus, and popovers in Alabaster & Obsidian light modes.
  const lightMenuOverrideLine = lightSection
    .split(/\r?\n/)
    .find((l) => l.includes('var(--ag-cs-menu-bg-l,rgba(252,253,255,.95))'));
  assert.ok(lightMenuOverrideLine, 'light-theme overlay override rule must exist');
  assert.ok(
    lightMenuOverrideLine.includes('.agy-overlay[data-hover-card-popup],.agy-overlay:not([data-hover-card-popup]):not([data-testid="model-selector-panel"])'),
    'light override must scope hover-card overlay and preserve negated .agy-overlay selector so model-selector-panel stays exempt'
  );
  assert.equal(
    lightMenuOverrideLine.includes(':is(.agy-overlay,'),
    false,
    'light override must NOT include bare .agy-overlay that swallows model-selector-panel exemption'
  );

  // 2b. palette="host" light block must define light fallbacks for --ag-cs-panel-bg (#FFFFFF) and --ag-cs-popover-bg (#FCFDFF)
  const hostLightVarsLine = baseSection
    .split(/\r?\n/)
    .find((l) => l.includes('&[data-ag-cs-palette="host"]{color-scheme:dark;'));
  assert.ok(hostLightVarsLine, 'palette="host" light variable override line must exist');
  assert.ok(
    hostLightVarsLine.includes('--ag-cs-panel-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#FFFFFF)) 96%,transparent);'),
    'palette="host" light block must declare light --ag-cs-panel-bg fallback (#FFFFFF)'
  );
  assert.ok(
    hostLightVarsLine.includes('--ag-cs-popover-bg:color-mix(in srgb,var(--vscode-editorWidget-background,var(--card,#FCFDFF)) 94%,transparent);'),
    'palette="host" light block must declare light --ag-cs-popover-bg fallback (#FCFDFF)'
  );

  // 2c. #193 [P0-1]: nav outline popover ::before bridge must only span 24..32px (left:-6px; width:8px) without occluding 4..24px trigger
  const outlineBridgeLine = baseSection
    .split(/\r?\n/)
    .find((l) => l.includes('.ag-cs-nav-outline-popover::before{'));
  assert.ok(outlineBridgeLine, 'style.css must define .ag-cs-nav-outline-popover::before bridge');
  assert.ok(
    outlineBridgeLine.includes('left:-6px;top:0;bottom:0;width:8px'),
    'outline popover ::before bridge must be left:-6px;width:8px to avoid occluding trigger click zone'
  );

  // 3. .agy-toast & .toast-root must be included in the light override so they beat dark rule (0,3,1) in non-host light modes.
  assert.ok(lightMenuOverrideLine.includes('.agy-toast'), 'light override must cover .agy-toast');
  assert.ok(lightMenuOverrideLine.includes('.toast-root'), 'light override must cover .toast-root');

  // 4. Host palette light mode must override dark-fallback permissions-menu and side-question-panel even without body.theme-light.
  const hostLightLine = lightSection
    .split(/\r?\n/)
    .find((l) => l.includes('&[data-ag-cs-palette="host"]') && l.includes('[data-testid="permissions-menu"]'));
  assert.ok(hostLightLine, 'host palette light override must cover permissions-menu');
  assert.ok(hostLightLine.includes('[data-testid="side-question-panel"]'), 'host palette light override must cover side-question-panel');
  assert.ok(hostLightLine.includes('var(--ag-cs-popover-bg'), 'host palette light override must use theme-aware --ag-cs-popover-bg');

  // 5. Nested floating submenus (.agy-overlay[role="menu"] inside a parent .agy-overlay, e.g. Orchestrator submenu)
  //    must NOT be stripped transparent by the inner bare-[role="menu"] reset rule (fixes transparent submenu in host palette).
  const nestedMenuResetLine = baseSection
    .split(/\r?\n/)
    .find((l) => l.includes('& .agy-overlay [role="menu"]') && l.includes('background:transparent'));
  assert.ok(nestedMenuResetLine, 'inner [role="menu"] reset rule should remain intact');
  assert.ok(
    nestedMenuResetLine.includes(':not(.agy-overlay)'),
    'inner [role="menu"] reset rule must exclude :not(.agy-overlay) so nested floating submenus keep their surface'
  );

  // 6. Clean zero-dust Rainbow dichroic prism wash & opaque --sidebar sticky headers (no white blocks, no scroll bleed-through)
  assert.equal(baseSection.includes('--ag-grain-svg'), false, 'rainbow scope must not overlay dusty SVG fractalNoise grain');
  assert.ok(baseSection.includes('height:240px;pointer-events:none;z-index:2;background:radial-gradient(115% 180px at 14% 0%,'), 'sidebar top rainbow mist must fade smoothly without a hard edge');
  assert.ok(baseSection.includes('& .bg-sidebar{background-color:#0C0F18 !important;}'), 'sidebar sticky headers must use explicit opaque obsidian color to prevent scroll overlap and white blocks');
  assert.ok(baseSection.includes('[data-testid="section-header"] :is([data-testid="pinned-section-header"],[data-testid="coordinator-section-header"]){border-top:0 !important;'), 'nested pinned/coordinator section headers must not draw duplicate stacked top borders');
  assert.equal(baseSection.includes('[data-testid="pinned-section-header"]{background:transparent !important;}'), false, 'pinned-section-header must not be forced transparent (causes sticky scroll overlap)');
  assert.ok(baseSection.includes(':is([class*="overflow-y"] .bg-sidebar,[data-testid="section-header"]):not(button):not([data-testid="project-header"]):not([data-testid="conversation-row-sidebar"]):not(.agy-sidebar-row):not([data-selected="true"]){background-color:var(--ag-sb-surf,var(--sidebar)) !important;}'), 'base sidebar scrollable .bg-sidebar/section-header must use host-proof --ag-sb-surf without overriding project-header or forcing z-index:10');
  assert.ok(baseSection.includes(':is([data-testid="pinned-section-header"],[data-testid="coordinator-section-header"]){background-color:var(--ag-sb-surf,var(--sidebar)) !important;z-index:2;}'), 'pinned/coordinator section headers must paint opaque --ag-sb-surf above scrolled rows');
  assert.equal(baseSection.includes('z-index:10;}'), false, 'base sidebar CSS must not force z-index:10 on sticky/bg-sidebar (occludes project row action buttons)');
  assert.ok(lightSection.includes('& .bg-sidebar{background-color:#F2F4FA !important;}'), 'light rainbow sticky headers must use explicit opaque #F2F4FA matching porcelain mica sidebar');
  const silkChampBlock = css.slice(css.indexOf('html[data-ag-cs-style]:is([data-ag-cs-palette="silk"],[data-ag-cs-palette="champagne"])'));
  assert.ok(silkChampBlock.includes(':is([class*="overflow-y"] .bg-sidebar,[data-testid="section-header"]):not(button):not([data-testid="project-header"]):not([data-testid="conversation-row-sidebar"]):not(.agy-sidebar-row):not([data-selected="true"]){background-color:var(--ag-sb-surf) !important;}'), 'silk/champagne sidebar sticky section headers must use explicit --ag-sb-surf without occluding project buttons');
  assert.equal(silkChampBlock.includes('z-index:10;'), false, 'silk/champagne sidebar must not force z-index:10 on sticky/bg-sidebar');

  // 6b. Rainbow palette must inherit full light/dark tonal & border tokens (including lightPreset=alabaster) so chat tables never render black thead or invisible dividers
  assert.ok(baseSection.includes('&:is([data-ag-cs-palette="obsidian"],[data-ag-cs-palette="rainbow"]){'), 'palette="rainbow" must inherit obsidian dark/light base tokens');
  assert.ok(baseSection.includes('&:is([data-ag-cs-palette="obsidian"],[data-ag-cs-palette="warm"],[data-ag-cs-palette="rainbow"]),'), 'palette="rainbow" must inherit derived border/surface tokens');
  assert.ok(baseSection.includes('&:is(:not([data-ag-cs-light-preset="alabaster"]),[data-ag-cs-palette="rainbow"])[data-ag-cs-theme="light"]'), 'palette="rainbow" light mode must apply light tonal tokens even when lightPreset=alabaster');
  assert.ok(baseSection.includes('& :is(th+th,td+td){border-left:1px solid '), 'markdown tables must render subtle column dividers');
  assert.ok(baseSection.includes('& thead th{background-color:var(--ag-cs-tonal-3) !important;') && baseSection.includes('color:var(--foreground) !important;'), 'markdown table header must enforce readable foreground color');
  assert.ok(baseSection.includes('& tbody tr+tr td{border-top:1px solid ') && baseSection.includes('!important;'), 'markdown table row dividers must enforce visible borders');

  // 6c. Silk, Champagne, and Host light palettes must declare scrollbar (--_s8/--_s9), focus ring (--_fr/--_fh), tooltip (--_tg/--_tc), and light border fallbacks
  assert.ok(hostLightVarsLine.includes('--ag-cs-border-1:color-mix(in srgb,var(--foreground,#0F172A) 11%,transparent);'), 'host light block must override dark #fff fallback on --ag-cs-border-1');
  const silkBlock = css.slice(css.indexOf('html[data-ag-cs-style][data-ag-cs-palette="silk"]'), css.indexOf('html[data-ag-cs-style][data-ag-cs-palette="champagne"]'));
  const champagneBlock = css.slice(css.indexOf('html[data-ag-cs-style][data-ag-cs-palette="champagne"]'));
  for (const [name, blk] of [['silk', silkBlock], ['champagne', champagneBlock]]) {
    for (const tok of ['--_s8:', '--_s9:', '--_fr:', '--_fh:', '--_tg:', '--_tc:', '--_aw:']) {
      assert.ok(blk.includes(tok), `${name} palette must declare ${tok} to avoid invisible scrollbars, focus rings, or tooltips`);
    }
  }

  // 7. CSS hygiene & Channel 1 budget check
  assert.equal(/:has\(/.test(css), false, 'style.css must have 0 :has() selectors');
  assert.equal(/[^\x00-\x7F]/.test(css), false, 'style.css must remain pure ASCII');
  const expr = cdp.buildInjectExpression({});
  assert.ok(Buffer.byteLength(expr, 'utf8') < 704000, `Channel 1 payload must stay < 704,000 B (got ${Buffer.byteLength(expr, 'utf8')})`);
});
