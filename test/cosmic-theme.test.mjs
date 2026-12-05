import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const cdp = require(path.join(ROOT, 'cdp.js'));
const cosmicReg = require(path.join(ROOT, 'cosmic-registry.js'));
const settingsPanel = require(path.join(ROOT, 'settings-panel.js'));
const i18nLocales = require(path.join(ROOT, 'i18n-locales.js'));
const rippleCore = require(path.join(ROOT, 'ripple-core.js'));
const catSanctuary = require(path.join(ROOT, 'vendor', 'cat-sanctuary', 'cat-sanctuary-client.js'));

function makeMockCanvas(w = 320, h = 180) {
  const ctx2d = {
    imageSmoothingEnabled: true,
    fillStyle: '',
    globalAlpha: 1,
    setTransform() {},
    clearRect() {},
    fillRect() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
    beginPath() {},
    arc() {},
    fill() {},
    createImageData(iw, ih) {
      return { width: iw, height: ih, data: new Uint8ClampedArray(iw * ih * 4) };
    },
    putImageData(img) {
      this._lastImg = img;
    },
  };
  const listeners = new Map();
  const attrs = new Map();
  const el = {
    tagName: 'CANVAS',
    className: '',
    width: w,
    height: h,
    clientWidth: w,
    clientHeight: h,
    style: {},
    parentNode: null,
    getContext: (kind) => (kind === '2d' ? ctx2d : null),
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    hasAttribute(k) { return attrs.has(k); },
    removeAttribute(k) { attrs.delete(k); },
    addEventListener(t, fn) {
      if (!listeners.has(t)) listeners.set(t, []);
      listeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      const l = listeners.get(t);
      if (!l) return;
      const i = l.indexOf(fn);
      if (i >= 0) l.splice(i, 1);
    },
    getBoundingClientRect() { return { left: 0, top: 0, width: w, height: h }; },
    remove() { this._removed = true; },
    _ctx2d: ctx2d,
  };
  return el;
}

test('1. Independent Cosmic theme schema supports 12 dark/light styles, excludes invalid keys, and pairs cosmic mascot', () => {
  const { PRISM_SETTINGS_SCHEMA, validateImportedConfigJson } = settingsPanel;
  assert.ok(PRISM_SETTINGS_SCHEMA.palette.allowed.includes('cosmic'));
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.cosmicStyle.allowed, ['nova', 'violet', 'cobalt', 'emerald', 'crimson', 'eclipse', 'dawn', 'honey', 'verdant', 'sakura', 'glacier', 'wisteria']);
  assert.equal(PRISM_SETTINGS_SCHEMA.cosmicStyle.default, 'nova');
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.cosmicPixelSize.allowed, ['4', '6', '8']);
  assert.equal(PRISM_SETTINGS_SCHEMA.cosmicPixelSize.default, '4');
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.cosmicBgMode.allowed, ['horizon', 'scrim']);
  assert.equal(PRISM_SETTINGS_SCHEMA.cosmicBgMode.default, 'horizon');
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.mascotSize.allowed, ['sm', 'md', 'lg']);
  assert.equal(PRISM_SETTINGS_SCHEMA.mascotSize.default, 'md');
  assert.ok(PRISM_SETTINGS_SCHEMA.mascot.allowed.includes('cosmic'));

  for (const st of ['nova', 'violet', 'cobalt', 'emerald', 'crimson', 'eclipse', 'dawn', 'honey', 'verdant', 'sakura', 'glacier', 'wisteria']) {
    assert.equal(validateImportedConfigJson({ cosmicStyle: st }).settings.cosmicStyle, st);
  }
  assert.equal(validateImportedConfigJson({ cosmicStyle: 'unknown-style' }).ok, false);

  assert.equal(cdp.shouldEnableCatSanctuary({ mascot: 'cosmic' }), true);
  assert.equal(cdp.shouldEnableCatSanctuary({ palette: 'cosmic', mascot: 'off' }), true);
  assert.equal(cdp.shouldEnableCatSanctuary({ mascot: 'cat' }), true);
  assert.equal(cdp.shouldEnableCatSanctuary({ mascot: 'crab' }), false);

  const exampleCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.example.json'), 'utf8'));
  assert.equal(exampleCfg.cosmicStyle, 'nova');
  assert.equal(exampleCfg.cosmicPixelSize, '4');
  assert.equal(exampleCfg.cosmicBgMode, 'horizon');

  const langs = ['zh-CN', 'zh-TW', 'yue', 'en', 'ja'];
  const keys = [
    'optCosmic', 'setCosmicStyleTitle', 'setCosmicStyleDesc',
    'optCosmicNova', 'optCosmicViolet', 'optCosmicCobalt',
    'optCosmicEmerald', 'optCosmicCrimson', 'optCosmicEclipse',
    'optCosmicDawn', 'optCosmicHoney', 'optCosmicVerdant',
    'optCosmicSakura', 'optCosmicGlacier', 'optCosmicWisteria',
    'setCosmicPixelSizeTitle', 'setCosmicPixelSizeDesc',
    'setCosmicBgModeTitle', 'setCosmicBgModeDesc',
    'optCosmicBgHorizon', 'optCosmicBgScrim',
    'setMascotSizeTitle', 'setMascotSizeDesc',
    'optMascotSizeSm', 'optMascotSizeMd', 'optMascotSizeLg',
  ];
  for (const l of langs) {
    const ui = i18nLocales.getUiStrings(l);
    for (const k of keys) assert.ok(typeof ui[k] === 'string' && ui[k].length > 0, `Missing ${k} in ${l}`);
  }
});

test('2. Channel 1 compiled bundle stays below 690 KiB / 704,000 B and Channel 8 compiles cosmic mascot cleanly', () => {
  const ch1 = cdp.buildInjectExpression({});
  const ch1Bytes = Buffer.byteLength(ch1, 'utf8');
  assert.ok(ch1Bytes < 704000, `Channel 1 exceeded 704,000 B ceiling: ${ch1Bytes}`);
  assert.ok(ch1Bytes < 690 * 1024, `Channel 1 exceeded 690 KiB CI budget: ${ch1Bytes}`);

  const ch8 = cdp.buildCatSanctuaryExpression({ mascot: 'cosmic', palette: 'cosmic', cosmicStyle: 'violet' });
  assert.ok(ch8.length > 10000, 'Channel 8 must emit compiled runtime when mascot=cosmic');
  assert.ok(ch8.includes('createCosmicSanctuary'));
});

test('3. ripple-core renders all 12 dark/light cosmic Bayer pixel-nebula styles + subtle harmonic awaiting-decision shift on 2D fallback', () => {
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-nova'), 9);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-violet'), 10);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-cobalt'), 11);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-dawn'), 12);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-honey'), 13);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-verdant'), 14);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-emerald'), 15);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-crimson'), 16);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-eclipse'), 17);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-sakura'), 18);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-glacier'), 19);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-wisteria'), 20);

  for (const style of ['cosmic-nova', 'cosmic-violet', 'cosmic-cobalt', 'cosmic-emerald', 'cosmic-crimson', 'cosmic-eclipse', 'cosmic-dawn', 'cosmic-honey', 'cosmic-verdant', 'cosmic-sakura', 'cosmic-glacier', 'cosmic-wisteria']) {
    const cv = makeMockCanvas(200, 120);
    const glow = rippleCore.mountBrandHorizonGlow(cv, { width: 200, height: 120, dpr: 1, force2D: true, spectrum: style });
    assert.equal(glow.mode, '2d');
    // Home full-bleed diagonal Bayer pixel-nebula
    glow.draw(1200, true, 0.9, { reach: 0.96, spectrum: style, cosmicPixelSize: 4 });
    assert.ok(cv._ctx2d._lastImg, `${style} home diagonal draw should populate ImageData`);
    const nonZeroHome = cv._ctx2d._lastImg.data.some((v, idx) => idx % 4 === 3 && v > 0);
    assert.equal(nonZeroHome, true, `${style} home diagonal nebula must paint visible pixels`);

    // Conversation horizon + subtle harmonic awaiting-decision shift
    glow.draw(2400, true, 0.4, { reach: 0.22, spectrum: style, semantic: 'awaiting-decision', cosmicPixelSize: 4 });
    const nonZeroDec = cv._ctx2d._lastImg.data.some((v, idx) => idx % 4 === 3 && v > 0);
    assert.equal(nonZeroDec, true, `${style} decision horizon must paint visible pixels`);
    glow.dispose();
  }
});

test('4. Channel 8 Cosmic Sanctuary mounts 4 companions + 4 distinct sci-fi toys, supports sm/md/lg mascotSize scaling, fixes Nova Cat directional flip & walk cycle, and reclaims VRAM', () => {
  assert.deepEqual(catSanctuary.COSMIC_ORDER, ['voidClawd', 'novaCat', 'lumiPrism', 'astralJelly']);
  assert.deepEqual(catSanctuary.COSMIC_SIG_MAP, {
    nova: 'novaCat', violet: 'lumiPrism', cobalt: 'astralJelly',
    emerald: 'astralJelly', crimson: 'novaCat', eclipse: 'lumiPrism',
    dawn: 'novaCat', honey: 'lumiPrism', verdant: 'astralJelly',
    sakura: 'novaCat', glacier: 'astralJelly', wisteria: 'lumiPrism',
  });
  assert.deepEqual(catSanctuary.COSMIC_PROPS.map((p) => p.id), ['portal', 'ufo', 'turntable', 'telescope']);
  // Verify every Cosmic toy is completely distinct from Classic Cat Sanctuary props
  const classicIds = new Set(catSanctuary.SHELF_PROPS.map((p) => p.id));
  for (const p of catSanctuary.COSMIC_PROPS) {
    assert.equal(classicIds.has(p.id), false, `Cosmic toy ${p.id} must not duplicate classic prop id`);
    const rw = p.rows[0].length;
    for (const row of p.rows) assert.equal(row.length, rw, `Cosmic toy ${p.id} rows must be uniform width`);
  }
  assert.ok(catSanctuary.COSMIC_SIZE_SPECS.sm.cpx < catSanctuary.COSMIC_SIZE_SPECS.md.cpx);
  assert.ok(catSanctuary.COSMIC_SIZE_SPECS.md.cpx < catSanctuary.COSMIC_SIZE_SPECS.lg.cpx);

  // Verify Nova Cat walk cycle frames differ from idle, sync row 12 white socks, keep solid closed belly, and maintain uniform 16x20 dimensions
  const catIdle = catSanctuary.cosmicCatGrid('normal', 0, 1.0, 'idle', 1, false);
  const catWalk0 = catSanctuary.cosmicCatGrid('normal', -1, 1.0, 'walk', 0, false);
  const catWalk2 = catSanctuary.cosmicCatGrid('normal', -1, 1.0, 'walk', 2, false);
  const catStretch = catSanctuary.cosmicCatGrid('normal', 0, 1.0, 'stretch', 1, false);
  assert.equal(catIdle.length, 16);
  for (const grid of [catIdle, catWalk0, catWalk2, catStretch]) {
    for (const row of grid) assert.equal(row.length, 20, 'Every Nova Cat row must remain exactly 20 cols wide');
  }
  assert.notEqual(catWalk0[12], catIdle[12], 'Nova Cat walk beat 0 must shift row 12 white socks with paws');
  assert.notEqual(catWalk0[13], catIdle[13], 'Nova Cat walk beat 0 must animate stepping paws');
  assert.equal(catWalk0[13].slice(1, 16).includes('.'), false, 'Nova Cat walk beat 0 belly outline must stay solid with zero hole');
  assert.notEqual(catWalk2[12], catWalk0[12], 'Nova Cat walk beat 2 must alternate row 12 white socks');
  assert.notEqual(catWalk2[13], catWalk0[13], 'Nova Cat walk beat 2 must alternate paw stride');
  assert.notEqual(catStretch[0], catIdle[0], 'Nova Cat stretch pose must raise tail');

  // Verify Prism Clawd scuttle & cheer frames maintain uniform 13x16 dimensions
  const clawdIdle = catSanctuary.cosmicClawdGrid('normal', 0, 1.0, 'idle', false, 0);
  const clawdWalk0 = catSanctuary.cosmicClawdGrid('normal', 1, 1.0, 'walk', false, 0);
  const clawdCheer = catSanctuary.cosmicClawdGrid('happy', 0, 0.0, 'cheer', false, 0);
  assert.equal(clawdIdle.length, 13);
  assert.notEqual(clawdWalk0[10], clawdIdle[10], 'Prism Clawd walk must animate crab legs');
  assert.notEqual(clawdCheer[5], clawdIdle[5], 'Prism Clawd cheer must raise pincers');

  const children = [];
  const docElAttrs = new Map([['data-ag-cs-mascot', 'cosmic'], ['data-ag-cosmic-style', 'nova']]);
  const doc = {
    hidden: false,
    documentElement: {
      getAttribute: (k) => docElAttrs.get(k) || null,
    },
    createElement(tag) {
      if (tag === 'canvas') {
        const cv = makeMockCanvas(48, 54);
        cv._listeners = new Map();
        cv.addEventListener = (t, fn) => {
          if (!cv._listeners.has(t)) cv._listeners.set(t, []);
          cv._listeners.get(t).push(fn);
        };
        return cv;
      }
      const attrs = new Map();
      const div = {
        tagName: 'DIV',
        className: '',
        style: {},
        children: [],
        setAttribute(k, v) { attrs.set(k, String(v)); },
        getAttribute(k) { return attrs.get(k) || null; },
        appendChild(ch) { this.children.push(ch); ch.parentNode = this; return ch; },
        getBoundingClientRect() { return { left: 0, top: 0, width: 640, height: 60 }; },
        remove() { this._removed = true; },
      };
      return div;
    },
  };
  const hostEl = {
    ownerDocument: doc,
    clientWidth: 640,
    parentElement: { addEventListener() {}, removeEventListener() {} },
    appendChild(el) { children.push(el); return el; },
  };
  const win = { devicePixelRatio: 1, addEventListener() {}, removeEventListener() {} };

  let curCfg = { mascotMode: 'cosmic', cosmicStyle: 'nova', catCount: '1', catProps: 'on', catQuietMode: 'auto' };
  const inst = catSanctuary.createCatSanctuary({
    hostEl,
    doc,
    win,
    readStageWidth: () => 640,
    readDpr: () => 1,
    getConfig: () => curCfg,
  });
  assert.ok(inst, 'createCatSanctuary should dispatch to Cosmic Sanctuary when mascotMode=cosmic');
  const wrap = children[0];
  assert.equal(wrap.getAttribute('data-cosmic-sanctuary'), '1');

  inst.start();
  const petCanvases = wrap.children.filter((c) => c.getAttribute('data-cosmic-pet'));
  const propCanvases = wrap.children.filter((c) => c.getAttribute('data-cosmic-prop') && !c.getAttribute('data-cosmic-prop').endsWith('-front'));
  assert.equal(petCanvases.length, 4);
  assert.equal(propCanvases.length, 4);
  const visIds = () => petCanvases.filter((c) => c.style.display !== 'none').map((c) => c.getAttribute('data-cosmic-pet'));
  const visProps = () => propCanvases.filter((c) => c.style.display !== 'none').map((c) => c.getAttribute('data-cosmic-prop'));

  assert.deepEqual(visIds(), ['novaCat']);
  assert.deepEqual(visProps(), ['portal', 'ufo', 'turntable', 'telescope']);
  assert.equal(petCanvases[0].style.width, `${catSanctuary.COSMIC_SIZE_SPECS.md.cw}px`);
  inst.updateConfig({ mascotSize: 'sm' });
  assert.equal(petCanvases[0].style.width, `${catSanctuary.COSMIC_SIZE_SPECS.sm.cw}px`);
  inst.updateConfig({ mascotSize: 'lg' });
  assert.equal(petCanvases[0].style.width, `${catSanctuary.COSMIC_SIZE_SPECS.lg.cw}px`);
  inst.updateConfig({ mascotSize: 'md' });
  assert.equal(petCanvases[0].style.width, `${catSanctuary.COSMIC_SIZE_SPECS.md.cw}px`);

  inst.updateConfig({ cosmicStyle: 'violet' });
  assert.deepEqual(visIds(), ['lumiPrism']);
  inst.updateConfig({ cosmicStyle: 'cobalt' });
  assert.deepEqual(visIds(), ['astralJelly']);
  inst.updateConfig({ cosmicStyle: 'dawn' });
  assert.deepEqual(visIds(), ['novaCat']);
  inst.updateConfig({ cosmicStyle: 'honey' });
  assert.deepEqual(visIds(), ['lumiPrism']);
  inst.updateConfig({ cosmicStyle: 'verdant' });
  assert.deepEqual(visIds(), ['astralJelly']);
  inst.updateConfig({ cosmicStyle: 'emerald' });
  assert.deepEqual(visIds(), ['astralJelly']);
  inst.updateConfig({ cosmicStyle: 'crimson' });
  assert.deepEqual(visIds(), ['novaCat']);
  inst.updateConfig({ cosmicStyle: 'eclipse' });
  assert.deepEqual(visIds(), ['lumiPrism']);
  inst.updateConfig({ cosmicStyle: 'sakura' });
  assert.deepEqual(visIds(), ['novaCat']);
  inst.updateConfig({ cosmicStyle: 'glacier' });
  assert.deepEqual(visIds(), ['astralJelly']);
  inst.updateConfig({ cosmicStyle: 'wisteria' });
  assert.deepEqual(visIds(), ['lumiPrism']);
  inst.updateConfig({ catCount: '2', cosmicStyle: 'nova' });
  assert.deepEqual(visIds(), ['voidClawd', 'novaCat']);
  inst.updateConfig({ catCount: '4' });
  assert.deepEqual(visIds(), ['voidClawd', 'novaCat', 'lumiPrism', 'astralJelly']);
  inst.updateConfig({ catProps: 'off' });
  assert.deepEqual(visProps(), []);
  inst.updateConfig({ catProps: 'on' });
  assert.deepEqual(visProps(), ['portal', 'ufo', 'turntable', 'telescope']);

  // Click telescope, turntable, ufo, and portal props -> verify all 4 interactive mechanics fire cleanly!
  for (const pid of ['telescope', 'turntable', 'ufo', 'portal']) {
    const prCv = propCanvases.find((c) => c.getAttribute('data-cosmic-prop') === pid);
    const handler = prCv._listeners.get('pointerdown')?.[0];
    assert.ok(typeof handler === 'function', `${pid} prop must bind pointerdown handler`);
    handler({ stopPropagation() {}, preventDefault() {} });
    inst.step(performance.now() + 60);
  }

  // Verify Nova Cat flip direction fix, removal of horizontal bar under paws, foot-locked walkDist gait, leapfrog crowding, and Cosmic liftoff ring palette
  const csSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'cat-sanctuary', 'cat-sanctuary-client.js'), 'utf8');
  assert.ok(csSrc.includes("const flipFlag = p.id === 'novaCat' ? (p.dir > 0 && !isLifted ? 1 : 0) : 0;"), 'Nova Cat must flip horizontally when dir > 0');
  assert.equal(csSrc.includes('c2.fillRect(-5 * px, -2 * px, 10 * px, px)'), false, 'Must not draw horizontal bar under Nova Cat paws');
  assert.ok(csSrc.includes('p.walkDist += Math.abs(p.x - prevX);'), 'Cosmic pets must drive walk cycle from foot-locked ground displacement');
  assert.ok(csSrc.includes('a.leapCooldown = now + 1150;'), 'Cosmic crowding must leapfrog hop instead of passive sideways sliding');
  assert.ok(csSrc.includes('a.leapCooldown = now + 1200;'), 'Classic cat crowding must leapfrog hop instead of passive sideways sliding');
  assert.ok(catSanctuary.COSMIC_THEME_CSS.includes('.ag-cs-liftoff-ring'), 'COSMIC_THEME_CSS must override send-message liftoff ring to Cosmic palette');
  const styleSrc = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  assert.ok(styleSrc.includes('color-mix(in srgb,var(--ag-prism-cobalt,#4285F4)'), 'style.css liftoff ring must derive colors from theme accent variables');

  inst.onSemanticEvent('awaitingDecision', { on: true });
  inst.onSemanticEvent('streaming', { on: true });
  inst.step(performance.now() + 120);
  assert.equal(win.__agPrismCatRimState.active, true);
  assert.equal(win.__agPrismCatRimState.cats.length, 4);

  inst.dispose();
  assert.equal(wrap._removed, true);
  assert.equal(win.__agPrismCatRimState.active, false);
  for (const cv of [...petCanvases, ...propCanvases]) {
    assert.equal(cv.width, 0);
    assert.equal(cv.height, 0);
  }

  // Lazy Cosmic CSS mount & removal verification
  let mountedCss = null;
  const cssDoc = {
    documentElement: { getAttribute: (k) => (k === 'data-ag-cs-palette' ? cssPal : null) },
    head: { appendChild(el) { mountedCss = el; } },
    getElementById: (id) => (mountedCss && mountedCss.id === id ? mountedCss : null),
    createElement: () => ({ id: '', textContent: '', setAttribute() {}, remove() { mountedCss = null; } }),
  };
  let cssPal = 'cosmic';
  catSanctuary.syncCosmicThemeStyle(cssDoc);
  assert.ok(mountedCss && mountedCss.id === 'ag-prism-cosmic-css');
  assert.ok(mountedCss.textContent.includes('data-ag-cosmic-style="violet"'));
  assert.ok(mountedCss.textContent.includes('data-ag-cosmic-style="cobalt"'));
  assert.ok(mountedCss.textContent.includes('data-ag-cosmic-style="dawn"'));
  assert.ok(mountedCss.textContent.includes('data-ag-cosmic-style="honey"'));
  assert.ok(mountedCss.textContent.includes('data-ag-cosmic-style="verdant"'));
  for (const st of ['emerald', 'crimson', 'eclipse', 'sakura', 'glacier', 'wisteria']) {
    assert.ok(mountedCss.textContent.includes(`data-ag-cosmic-style="${st}"`), `COSMIC_THEME_CSS must define ${st}`);
  }
  assert.ok(mountedCss.textContent.includes('--ag-cos-r-card:12px'));
  assert.ok(mountedCss.textContent.includes('--ag-cos-r-card:22px'));
  assert.ok(mountedCss.textContent.includes('--ag-cos-r-card:18px'));
  assert.ok(mountedCss.textContent.includes('--ag-cos-r-card:14px'));
  assert.ok(mountedCss.textContent.includes('--ag-cos-r-card:16px'));
  assert.ok(mountedCss.textContent.includes('grid-template-columns:repeat(3,minmax(0,1fr))'));
  assert.equal(mountedCss.textContent.includes('unknown-style'), false);
  assert.ok(mountedCss.textContent.includes('--_fr:color-mix(in srgb,var(--primary) 42%,transparent)!important;'), 'Cosmic base must define focus ring token --_fr');
  assert.ok(mountedCss.textContent.includes('--ag-cs-tonal-3:#0E1C38!important;'), 'Cosmic cobalt must override tonal-3 so tables/headers stay cobalt blue instead of purple');
  assert.ok(mountedCss.textContent.includes('--ag-cs-tonal-3:#13112D!important;'), 'Cosmic violet must declare dedicated indigo-violet tonal-3');
  assert.ok(mountedCss.textContent.includes('--ag-cs-tonal-3:#F2E4CC!important;'), 'Cosmic dawn light must use distinct warm table header tint');
  assert.ok(mountedCss.textContent.includes('--ag-cs-tonal-3:#FAF0C8!important;'), 'Cosmic honey light must use distinct honey table header tint');
  assert.ok(mountedCss.textContent.includes('--ag-cs-tonal-3:#E5F2E4!important;'), 'Cosmic verdant light must use distinct sage table header tint');
  cssPal = 'obsidian';
  catSanctuary.syncCosmicThemeStyle(cssDoc);
  assert.equal(mountedCss, null);
});

test('5. Regressions: unclipped model pill flex-shrink, fractional 1.25x DPI seam-free Bayer grid, and seamless full-pane Chat click ripple', () => {
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  assert.ok(css.includes('div.no-focus-agent-input{display:inline-flex !important;align-items:center !important;flex:0 1 auto !important;'), 'Model selector wrapper must allow flex-shrink to avoid clipping right border/chevron');
  assert.ok(css.includes('&>svg{flex-shrink:0 !important;}'), 'Model selector chevron SVG must never shrink');

  // 1.25x fractional DPI physical-pixel grid uniformity check (2D fallback mirrors WebGL2 psD/mW)
  const cv = makeMockCanvas(200, 200);
  const glow = rippleCore.mountBrandHorizonGlow(cv, { width: 200, height: 200, dpr: 1.25, force2D: true, spectrum: 'cosmic-nova' });
  glow.resize(200, 200, 1.25);
  assert.equal(cv.width, 250);
  assert.equal(cv.height, 250);
  glow.draw(1000, true, 0.9, { reach: 0.96, spectrum: 'cosmic-nova', cosmicPixelSize: 4, clickX: 0.5, clickY: 0.5, clickAge: 0.25 });
  const img = cv._ctx2d._lastImg;
  // Every 5th row (blockC = round(4 * 1.25) = 5, dotSpanC = 4) must be an exact 1px dark mortar row with ZERO jump
  for (let y = 0; y < 250; y += 5) {
    let mortarNonZero = 0;
    for (let x = 0; x < 250; x++) if (img.data[((y + 4) * 250 + x) * 4 + 3] > 0) mortarNonZero++;
    assert.equal(mortarNonZero, 0, `Row ${y + 4} must be uniform 1px mortar at 1.25x DPI`);
  }

  // Chat horizon mode on full-pane canvas: upper area (y=0.72) stays calm (0 alpha) at rest, then lights up smoothly on click!
  const cvChat = makeMockCanvas(240, 240);
  const glowChat = rippleCore.mountBrandHorizonGlow(cvChat, { width: 240, height: 240, dpr: 1, force2D: true, spectrum: 'cosmic-nova' });
  glowChat.draw(1200, true, 0.35, { reach: 0.22, spectrum: 'cosmic-nova', cosmicPixelSize: 4, clickAge: -1 });
  const idleImg = cvChat._ctx2d._lastImg;
  let upperIdleLit = 0;
  for (let py = 0; py < 120; py++) {
    for (let px = 0; px < 240; px++) if (idleImg.data[(py * 240 + px) * 4 + 3] > 0) upperIdleLit++;
  }
  assert.equal(upperIdleLit, 0, 'Upper half of Chat horizon canvas must stay 100% dark/eye-care at rest');

  // Click in upper Chat area (clickX=0.5, clickY=0.75 -> py ≈ 60): ripple illuminates right at cursor with zero disconnection!
  glowChat.draw(1350, true, 0.35, { reach: 0.22, spectrum: 'cosmic-nova', cosmicPixelSize: 4, clickX: 0.5, clickY: 0.75, clickAge: 0.16 });
  const clickImg = cvChat._ctx2d._lastImg;
  let upperClickLit = 0;
  for (let py = 20; py < 110; py++) {
    for (let px = 60; px < 180; px++) if (clickImg.data[(py * 240 + px) * 4 + 3] > 0) upperClickLit++;
  }
  assert.ok(upperClickLit > 50, `Upper Chat click must render concentric Bayer ripple at cursor (got ${upperClickLit} lit pixels)`);
  glow.dispose();
  glowChat.dispose();
});

test('6. Perf guards: zero bubble backdrop-filter, zero idle focus orbit paint, shader upper-screen early-out, and zero-thrash cosmic mascot rim/rect cache', () => {
  const cosCss = catSanctuary.COSMIC_THEME_CSS;
  const bubbleRule = cosCss.split('\n').find((l) => l.includes('[data-testid="user-message-bubble"]')) || '';
  assert.ok(bubbleRule.length > 0, 'User message bubble Cosmic rule must exist');
  assert.equal(bubbleRule.includes('backdrop-filter'), false, 'User message bubbles must not trigger per-message GPU backdrop-filter passes');
  const focusRule = cosCss.split('\n').find((l) => l.includes('.surface-composer-card:focus-within::after')) || '';
  assert.ok(focusRule.length > 0, 'Composer focus-within rim rule must exist');
  assert.equal(focusRule.includes('ag-silk-orbit'), false, 'Idle composer :focus-within must not run continuous non-composited conic-gradient paint animation');

  const rcSrc = fs.readFileSync(path.join(ROOT, 'ripple-core.js'), 'utf8');
  assert.ok(rcSrc.includes('if(yH>1.08&&!hasClk){outColor=vec4(0.);return;}'), 'Chat horizon WebGL2 shader must early-out upper 64% before FBM when not clicking');

  // Verify createCosmicSanctuary caches wrap.getBoundingClientRect() on pointermove & memoizes __agPrismNotifyCatRim
  let rectCalls = 0;
  let rimNotifyCalls = 0;
  const docElAttrs = new Map([['data-ag-cs-mascot', 'cosmic'], ['data-ag-cosmic-style', 'nova']]);
  const winListeners = new Map();
  const doc = {
    hidden: false,
    documentElement: { getAttribute: (k) => docElAttrs.get(k) || null },
    createElement(tag) {
      if (tag === 'canvas') return makeMockCanvas(48, 54);
      const attrs = new Map();
      return {
        tagName: 'DIV', className: '', style: {}, children: [],
        setAttribute(k, v) { attrs.set(k, String(v)); },
        getAttribute(k) { return attrs.get(k) || null; },
        appendChild(ch) { this.children.push(ch); ch.parentNode = this; return ch; },
        getBoundingClientRect() { rectCalls++; return { left: 0, top: 0, width: 640, height: 60 }; },
        remove() {},
      };
    },
  };
  const hostEl = {
    ownerDocument: doc, clientWidth: 640,
    parentElement: { addEventListener() {}, removeEventListener() {} },
    appendChild() {},
  };
  const win = {
    devicePixelRatio: 1,
    __agPrismNotifyCatRim() { rimNotifyCalls++; },
    addEventListener(t, fn) { winListeners.set(t, fn); },
    removeEventListener() {},
  };
  const inst = catSanctuary.createCatSanctuary({
    hostEl, doc, win, readStageWidth: () => 640, readDpr: () => 1,
    getConfig: () => ({ mascotMode: 'cosmic', cosmicStyle: 'nova', catCount: '4', catProps: 'on', catQuietMode: 'auto' }),
  });
  inst.start();
  const afterStartNotifies = rimNotifyCalls;
  const t0 = performance.now();
  // 10 consecutive stationary steps must NOT spam __agPrismNotifyCatRim
  for (let i = 1; i <= 10; i++) inst.step(t0 + i * 20);
  assert.equal(rimNotifyCalls, afterStartNotifies, 'Stationary cosmic mascots must not wake prism-rim-canvas repeatedly');
  // 30 rapid pointermove events must hit cached wrapRect (<= 2 getBoundingClientRect calls)
  const onMove = winListeners.get('pointermove');
  for (let i = 0; i < 30; i++) onMove({ clientX: 100 + i * 5, clientY: 20 });
  assert.ok(rectCalls <= 2, `Expected cached wrap.getBoundingClientRect() (<= 2 calls), got ${rectCalls}`);
  inst.dispose();
});

test('7. Classic Cat Sanctuary (猫窝) upgrades: FX overlay, fish treats, catnip party, laser, hover-rub, 4x tease, drag-stacking, typing pulse & zero-thrash perf', () => {
  assert.ok(Array.isArray(catSanctuary.FISH_TREAT_SPRITE) && catSanctuary.FISH_TREAT_SPRITE.length === 5);
  const fw = catSanctuary.FISH_TREAT_SPRITE[0].length;
  for (const row of catSanctuary.FISH_TREAT_SPRITE) assert.equal(row.length, fw, 'FISH_TREAT_SPRITE rows must have uniform width');

  let rectCalls = 0;
  let rimNotifyCalls = 0;
  const winListeners = new Map();
  const parentListeners = new Map();
  const docElAttrs = new Map([['data-ag-cs-mascot', 'cat'], ['data-ag-cs-theme', 'light']]);
  const children = [];
  const doc = {
    hidden: false,
    documentElement: { getAttribute: (k) => docElAttrs.get(k) || null },
    body: { classList: { contains: () => false } },
    createElement(tag) {
      if (tag === 'canvas') {
        const cv = makeMockCanvas(48, 54);
        cv._listeners = new Map();
        cv.addEventListener = (t, fn) => {
          if (!cv._listeners.has(t)) cv._listeners.set(t, []);
          cv._listeners.get(t).push(fn);
        };
        cv.removeEventListener = (t, fn) => {
          const arr = cv._listeners.get(t);
          if (arr) { const i = arr.indexOf(fn); if (i >= 0) arr.splice(i, 1); }
        };
        return cv;
      }
      const attrs = new Map();
      return {
        tagName: 'DIV', className: '', style: {}, children: [],
        setAttribute(k, v) { attrs.set(k, String(v)); },
        getAttribute(k) { return attrs.get(k) || null; },
        appendChild(ch) { this.children.push(ch); ch.parentNode = this; return ch; },
        getBoundingClientRect() { rectCalls++; return { left: 0, top: 0, width: 640, height: 60 }; },
        remove() { this._removed = true; },
      };
    },
  };
  const hostEl = {
    ownerDocument: doc,
    clientWidth: 640,
    parentElement: {
      addEventListener(t, fn) { parentListeners.set(t, fn); },
      removeEventListener(t) { parentListeners.delete(t); },
    },
    appendChild(el) { children.push(el); return el; },
  };
  const win = {
    devicePixelRatio: 1,
    __agPrismNotifyCatRim() { rimNotifyCalls++; },
    addEventListener(t, fn) {
      if (!winListeners.has(t)) winListeners.set(t, []);
      winListeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      const arr = winListeners.get(t);
      if (arr) { const i = arr.indexOf(fn); if (i >= 0) arr.splice(i, 1); }
    },
  };

  let curCfg = { mascotMode: 'cat', catCount: '4', mascotSize: 'md', catProps: 'on', catQuietMode: 'auto' };
  const inst = catSanctuary.createCatSanctuary({
    hostEl, doc, win, readStageWidth: () => 640, readDpr: () => 1,
    getConfig: () => curCfg,
  });
  assert.ok(inst, 'createCatSanctuary should mount Classic Cat Sanctuary for mascotMode=cat');
  const wrap = children[0];
  assert.equal(wrap.getAttribute('data-cosmic-sanctuary'), null);

  const fxOverlay = wrap.children.find((c) => c.getAttribute('data-sanctuary-fx') === 'overlay');
  assert.ok(fxOverlay, 'Classic Cat Sanctuary must mount shared FX overlay canvas');
  const catCanvases = wrap.children.filter((c) => c.getAttribute('data-cat-id'));
  const propCanvases = wrap.children.filter((c) => c.getAttribute('data-shelf-prop') && !c.getAttribute('data-shelf-prop').endsWith('-front'));
  assert.deepEqual(catCanvases.map((c) => c.getAttribute('data-cat-id')), ['pusheen', 'ginger', 'calico', 'ragdoll']);
  assert.deepEqual(propCanvases.map((c) => c.getAttribute('data-shelf-prop')), ['bowl', 'plant', 'cushion', 'post']);

  inst.start();
  const afterStartRim = rimNotifyCalls;
  const t0 = performance.now();
  // Perf guard 1: 8 consecutive stationary steps must not spam __agPrismNotifyCatRim
  for (let i = 1; i <= 8; i++) inst.step(t0 + i * 20);
  assert.equal(rimNotifyCalls, afterStartRim, 'Stationary classic cats must not spam __agPrismNotifyCatRim');

  // Perf guard 2: 30 rapid pointermove events hit cached wrapRect (<= 2 calls)
  const onWinMove = winListeners.get('pointermove')?.[0];
  assert.equal(typeof onWinMove, 'function');
  for (let i = 0; i < 30; i++) onWinMove({ clientX: 120 + i * 4, clientY: 20 });
  assert.ok(rectCalls <= 2, `Expected cached wrap.getBoundingClientRect() (<= 2 calls), got ${rectCalls}`);

  // mascotSize scaling updates cat canvas widths
  const mdW = parseInt(catCanvases[0].style.width, 10);
  inst.updateConfig({ mascotSize: 'sm' });
  const smW = parseInt(catCanvases[0].style.width, 10);
  inst.updateConfig({ mascotSize: 'lg' });
  const lgW = parseInt(catCanvases[0].style.width, 10);
  assert.ok(smW < mdW && mdW < lgW, `Classic mascotSize must scale cleanly (sm=${smW}, md=${mdW}, lg=${lgW})`);
  inst.updateConfig({ mascotSize: 'md' });

  // Interactive toys: bowl (treat + 2nd click shower), plant (party), cushion (lounge), post (yarn + 2nd click butterfly)
  let tCur = t0 + 300;
  for (const pid of ['bowl', 'bowl', 'plant', 'cushion', 'post', 'post']) {
    const prCv = propCanvases.find((c) => c.getAttribute('data-shelf-prop') === pid);
    const handler = prCv._listeners.get('pointerdown')?.[0];
    assert.equal(typeof handler, 'function', `${pid} prop must bind pointerdown`);
    handler({ stopPropagation() {}, preventDefault() {} });
    tCur += 50;
    inst.step(tCur);
  }
  assert.ok(fxOverlay.width > 0 && fxOverlay.height > 0, 'Active toys/party/treats must paint onto shared FX overlay');

  // Cat interactions: hover-rub petting, dblclick fish treat, right-click laser, typing keydown pulse
  const pusheenCv = catCanvases[0];
  const onHover = pusheenCv._listeners.get('pointermove')?.[0];
  const onDbl = pusheenCv._listeners.get('dblclick')?.[0];
  const onCtx = pusheenCv._listeners.get('contextmenu')?.[0];
  assert.equal(typeof onHover, 'function');
  assert.equal(typeof onDbl, 'function');
  assert.equal(typeof onCtx, 'function');
  for (let i = 0; i < 6; i++) onHover({ clientX: 100 + (i % 2 === 0 ? 0 : 20), offsetY: 26 });
  onDbl({ offsetY: 26, stopPropagation() {} });
  onCtx({ preventDefault() {}, stopPropagation() {} });
  parentListeners.get('keydown')?.({});
  inst.step(tCur + 60);

  // Full VRAM reclaim & listener cleanup on dispose
  inst.dispose();
  assert.equal(wrap._removed, true);
  assert.equal(fxOverlay.width, 0);
  assert.equal(fxOverlay.height, 0);
  assert.equal(parentListeners.has('keydown'), false, 'dispose must unbind composer keydown listener');
  for (const cv of [...catCanvases, ...propCanvases]) {
    assert.equal(cv.width, 0);
    assert.equal(cv.height, 0);
  }
});

test('8. Cosmic 6-style optimization sweep: light-mode FX/shadow/menu/Diff/glyph/swatch polish, 2D cloud & Komorebi parity, and Vial honey/verdant spectra', () => {
  // 1) ripple-core 2D fallback parity: dawn vs honey (circular dot) vs verdant (Komorebi) produce distinct renders
  const renderStyleHome = (style) => {
    const cv = makeMockCanvas(160, 120);
    const glow = rippleCore.mountBrandHorizonGlow(cv, { width: 160, height: 120, dpr: 1, force2D: true, spectrum: style });
    glow.draw(1500, false, 0.9, { reach: 0.96, spectrum: style, cosmicPixelSize: 4 });
    const data = new Uint8ClampedArray(cv._ctx2d._lastImg.data);
    glow.dispose();
    return data;
  };
  const pxDawn = renderStyleHome('cosmic-dawn');
  const pxHoney = renderStyleHome('cosmic-honey');
  const pxVerdant = renderStyleHome('cosmic-verdant');
  const diffCount = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++;
    return n;
  };
  assert.ok(diffCount(pxDawn, pxHoney) > 200, '2D fallback cosmic-dawn and cosmic-honey must render distinct fields');
  assert.ok(diffCount(pxDawn, pxVerdant) > 200, '2D fallback cosmic-dawn and cosmic-verdant must render distinct fields');
  assert.ok(diffCount(pxHoney, pxVerdant) > 200, '2D fallback cosmic-honey and cosmic-verdant must render distinct fields');
  const pxEmerald = renderStyleHome('cosmic-emerald');
  const pxCrimson = renderStyleHome('cosmic-crimson');
  const pxEclipse = renderStyleHome('cosmic-eclipse');
  const pxSakura = renderStyleHome('cosmic-sakura');
  const pxGlacier = renderStyleHome('cosmic-glacier');
  const pxWisteria = renderStyleHome('cosmic-wisteria');
  assert.ok(diffCount(pxEmerald, pxCrimson) > 200, '2D fallback cosmic-emerald and cosmic-crimson must render distinct fields');
  assert.ok(diffCount(pxCrimson, pxEclipse) > 200, '2D fallback cosmic-crimson and cosmic-eclipse must render distinct fields');
  assert.ok(diffCount(pxSakura, pxGlacier) > 200, '2D fallback cosmic-sakura and cosmic-glacier must render distinct fields');
  assert.ok(diffCount(pxGlacier, pxWisteria) > 200, '2D fallback cosmic-glacier and cosmic-wisteria must render distinct fields');

  // 1b) Scrim-mode (reach=0.90, strength=0.38) 2D parity: all 6 new styles produce distinct, lively perimeter coverage
  const renderStyleScrim = (style) => {
    const cv = makeMockCanvas(160, 120);
    const glow = rippleCore.mountBrandHorizonGlow(cv, { width: 160, height: 120, dpr: 1, force2D: true, spectrum: style });
    glow.draw(1500, !/^(dawn|honey|verdant|sakura|glacier|wisteria)$/.test(style), 0.38, { reach: 0.90, spectrum: style, cosmicPixelSize: 4 });
    const data = new Uint8ClampedArray(cv._ctx2d._lastImg.data);
    glow.dispose();
    return data;
  };
  const perimLit = (data) => {
    let n = 0;
    for (let py = 0; py < 120; py++) {
      for (let px = 0; px < 160; px++) {
        if ((px < 40 || px >= 120 || py < 30 || py >= 90) && data[(py * 160 + px) * 4 + 3] > 0) n++;
      }
    }
    return n;
  };
  const scEmerald = renderStyleScrim('cosmic-emerald');
  const scCrimson = renderStyleScrim('cosmic-crimson');
  const scEclipse = renderStyleScrim('cosmic-eclipse');
  const scSakura = renderStyleScrim('cosmic-sakura');
  const scGlacier = renderStyleScrim('cosmic-glacier');
  const scWisteria = renderStyleScrim('cosmic-wisteria');
  for (const [nm, buf] of [['emerald', scEmerald], ['crimson', scCrimson], ['eclipse', scEclipse], ['sakura', scSakura], ['glacier', scGlacier], ['wisteria', scWisteria]]) {
    assert.ok(perimLit(buf) > 400, `Scrim-mode ${nm} must render lively perimeter pixels (got ${perimLit(buf)})`);
  }
  assert.ok(diffCount(scEmerald, scCrimson) > 200, 'Scrim-mode emerald and crimson must render distinct fields');
  assert.ok(diffCount(scSakura, scGlacier) > 200, 'Scrim-mode sakura and glacier must render distinct fields');
  assert.ok(diffCount(scGlacier, scWisteria) > 200, 'Scrim-mode glacier and wisteria must render distinct fields');
  // Verify honey circular-dot pixel carving leaves corners of 3x3 blocks (bC=4, dS=3) transparent while center is lit
  let honeyCarvedBlocks = 0;
  for (let py = 0; py < 120; py += 4) {
    for (let px = 0; px < 160; px += 4) {
      const centerA = pxHoney[((py + 1) * 160 + (px + 1)) * 4 + 3];
      const tlA = pxHoney[(py * 160 + px) * 4 + 3];
      if (centerA > 0 && tlA === 0) honeyCarvedBlocks++;
    }
  }
  assert.ok(honeyCarvedBlocks > 40, `Honey 2D fallback must carve circular dot corners (got ${honeyCarvedBlocks})`);

  // 2) ripple-core WebGL2 shader semanticColor light-cosmic branches
  const rcSrc = fs.readFileSync(path.join(ROOT, 'ripple-core.js'), 'utf8');
  assert.ok(rcSrc.includes('uSpectrum < 13.5 ? mix(vec3(.85,.46,.08)'), 'semanticColor must handle dawn/honey light cosmic');
  assert.ok(rcSrc.includes('mix(vec3(.06,.54,.34), vec3(.65,.84,.22), w)'), 'semanticColor must handle verdant light cosmic');

  // 3) vial-core honey (12.0) & verdant (11.0) spectra + 2D fallback Cosmic ramps
  const vcSrc = fs.readFileSync(path.join(ROOT, 'vial-core.js'), 'utf8');
  assert.ok(vcSrc.includes('if (u_accent > 11.5)'), 'vial-core WebGL2 shader must define dedicated honey spectrum (12.0)');
  assert.ok(vcSrc.includes('if (u_accent > 10.5)'), 'vial-core WebGL2 shader must define dedicated verdant spectrum (11.0)');
  assert.ok(vcSrc.includes("honey: [[0, '#B47B04']") && vcSrc.includes("verdant: [[0, '#065F46']"), 'vial-core 2D fallback must define Cosmic liquid ramps');
  for (const st of ['emerald', 'crimson', 'eclipse', 'sakura', 'glacier', 'wisteria']) {
    assert.ok(vcSrc.includes(`${st}: '`), `vial-core must define ${st} spectrum in COS_VIAL_HEX`);
  }
  assert.ok(vcSrc.includes('if (u_accent > 12.5)') && vcSrc.includes('uniform vec3 u_cos[4]'), 'vial-core WebGL2 shader must define u_cos[4] & sakura/glacier/wisteria light spectra');

  // 4) COSMIC_THEME_CSS P0/P1/P3 checks + CSS hygiene
  const cosCss = catSanctuary.COSMIC_THEME_CSS;
  assert.equal(/[^\x00-\x7F]/.test(cosCss), false, 'COSMIC_THEME_CSS must remain pure ASCII');
  assert.equal(cosCss.includes(':has('), false, 'COSMIC_THEME_CSS must have zero :has() selectors');
  assert.equal(/:is\([^)]*::after/.test(cosCss), false, 'COSMIC_THEME_CSS must never nest ::after inside :is()');
  assert.ok(cosCss.includes('[data-ag-wave-decision="1"] .surface-composer-card{border-color:color-mix(in srgb,var(--ag-cos-dec-a) 62%,transparent)!important;box-shadow:inset 0 1px 0 var(--ag-cs-specular),var(--_cx),0 0 28px -8px'), 'Light Cosmic awaiting-decision composer must use soft theme shadow');
  assert.ok(cosCss.includes('[data-ag-cs-caustic="1"]::after{background:linear-gradient(90deg,transparent 26%'), 'Light Cosmic caustic sweep must override white highlight');
  assert.ok(cosCss.includes('[data-ag-cs-fiber-camp]::after{background:conic-gradient(from var(--_fa),transparent 190deg'), 'Light Cosmic fiber-camp must override white highlight');
  assert.ok(cosCss.includes('background-color:color-mix(in srgb,var(--primary) 11%,transparent)!important'), 'Cosmic menus must override cool-blue hover tint');
  assert.ok(cosCss.includes('background-color:color-mix(in srgb,var(--primary) 17%,transparent)!important'), 'Cosmic menus must override cool-blue selected tint');
  assert.ok(cosCss.includes('.ag-cs-glyph-core') && cosCss.includes('.ag-cs-glyph-sat.is-a') && cosCss.includes('.ag-cs-glyph-sat.is-b'), 'Cosmic CSS must style all model glyph parts');
  assert.ok(cosCss.includes('--_ab:#0F766E!important'), 'Verdant light theme must use high-contrast teal Diff accent');
  assert.ok(cosCss.includes('--_s8:') && cosCss.includes('--bg-selection:'), 'Cosmic CSS must theme scrollbars and text selection');
  assert.ok(cosCss.includes('[data-ag-cosmic-bg="scrim"] .surface-composer-card') && cosCss.includes('radial-gradient(68% 58% at 50% 34%'), 'Cosmic CSS must include multi-layer scrim veil and floating scrim relief rules');
  assert.ok(cosCss.includes('.ag-cs-conv-aura-host[data-ag-cosmic-scrim="1"] .ag-cs-conv-glow{-webkit-mask-image:'), 'Sakura/glacier/wisteria scrim mode must carve an optical reading lane via canvas mask');
  assert.ok(cosCss.includes('.ag-cs-conv-aura-host:not([data-ag-cosmic-scrim="1"]) .ag-cs-conv-glow{-webkit-mask-image:'), 'Sakura/glacier/wisteria horizon mode must feather upper wave crest behind prose');
  assert.ok(cosCss.includes('radial-gradient(60% 62% at 50% 42%'), 'Sakura/glacier/wisteria scrim veil must cushion the central reading lane while preserving vivid perimeter effects');
  for (const st of ['violet', 'cobalt', 'emerald', 'crimson', 'eclipse', 'dawn', 'honey', 'verdant', 'sakura', 'glacier', 'wisteria']) {
    assert.ok(cosCss.includes(`[data-ag-cosmic-style="${st}"] .ag-pal-sw[data-pal="cosmic"]`), `Cosmic palette swatch must sync dynamically for ${st}`);
  }

  // 5) Channel 8 light-mode mascot FX contrast & light-friendly scrim i18n label
  const csSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'cat-sanctuary', 'cat-sanctuary-client.js'), 'utf8');
  assert.ok(csSrc.includes('const isCosmicLightStyle = (v) =>'), 'Cosmic Sanctuary must detect light styles for FX contrast');
  assert.ok(csSrc.includes('G.__agCosmicCssMo?.disconnect?.()'), 'Channel 8 hot-reload must disconnect stale cosmic MutationObserver');
  assert.ok(csSrc.includes("fxCtx.fillStyle = isLightCos ? ppal.d : 'rgba(245,208,169,0.32)'"), 'Stardust treats must draw crisp dark outline in light mode');
  assert.equal(i18nLocales.getUiStrings('zh-CN').optCosmicBgScrim, '轻星云柔幕');
  assert.equal(i18nLocales.getUiStrings('en').optCosmicBgScrim, 'Nebula Veil');
});

test('9. Pulse Shadow DOM popups (#quota-card/#context-card/#cache-card/#speed-card/#usage-dashboard) & host popups (.ces-set/overlays/model-selector) match all 6 Cosmic styles without dark-Nova leaks', () => {
  // 1) inline-fallback.js must NOT force !important on its dark-Nova cosmic fallback
  const ifSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'pulse-dashboard', 'inline-fallback.js'), 'utf8');
  const cosLine = ifSrc.slice(ifSrc.indexOf(':host-context(html[data-ag-cs-palette="cosmic"])'));
  assert.equal(cosLine.includes('--_qa:linear-gradient(135deg,rgba(32,20,58,.96),rgba(17,12,38,.96))!'), false, 'inline-fallback.js cosmic fallback must not use !important to crush Channel 8 light styles');

  // 2) buildCosmicPulseShadowCss covers all 12 styles with high specificity, strict cosmic-only scoping, and zero dark-Nova leak on light styles
  for (const st of ['nova', 'violet', 'cobalt', 'emerald', 'crimson', 'eclipse', 'dawn', 'honey', 'verdant', 'sakura', 'glacier', 'wisteria']) {
    const css = catSanctuary.buildCosmicPulseShadowCss(st, false);
    const scope = ':host-context(html[data-ag-cs-style][data-ag-cs-style][data-ag-cs-palette="cosmic"])';
    assert.ok(css.includes(scope), `${st} Pulse CSS must strictly scope & out-specify inline-fallback`);
    // Every top-level selector group must start with the cosmic :host-context scope (zero bare :host / .card / .context-ring::after leak!)
    const blocks = css.split('}').map((b) => b.trim()).filter(Boolean);
    for (const blk of blocks) {
      const selPart = blk.slice(0, blk.indexOf('{'));
      for (const s of selPart.split(',')) {
        assert.ok(s.trim().startsWith(scope), `${st} selector must stay strictly scoped to cosmic: ${s.trim()}`);
      }
    }
    for (const sel of ['.q-row.q-active', '.q-head-model', '.q-bar>i', '.q-tag', '.ctx-mcard', '.ctx-model-dl dd', '.act-btn', '.context-ring::after']) {
      assert.ok(css.includes(sel), `${st} Pulse CSS must explicitly style ${sel}`);
    }
    if (st === 'dawn' || st === 'honey' || st === 'verdant' || st === 'sakura' || st === 'glacier' || st === 'wisteria') {
      assert.ok(css.includes('color-scheme:light!important'), `${st} Pulse CSS must declare light color-scheme`);
      assert.equal(css.includes('rgba(32,20,58'), false, `${st} light Pulse CSS must never leak dark Nova active pool surface`);
      if (st !== 'sakura') assert.equal(css.includes('#F472B6'), false, `${st} light Pulse CSS must never leak Nova pink bar`);
      assert.equal(css.includes('#ECE6FA'), false, `${st} light Pulse CSS must never leak pale lavender dark foreground`);
    }
  }
  assert.ok(catSanctuary.buildCosmicPulseShadowCss('emerald', false).includes('#34D399'), 'Emerald Pulse CSS must use emerald accent');
  assert.ok(catSanctuary.buildCosmicPulseShadowCss('crimson', false).includes('#FB7185'), 'Crimson Pulse CSS must use crimson accent');
  assert.ok(catSanctuary.buildCosmicPulseShadowCss('eclipse', false).includes('#F0BE62'), 'Eclipse Pulse CSS must use eclipse accent');
  assert.ok(catSanctuary.buildCosmicPulseShadowCss('sakura', false).includes('#BE185D'), 'Sakura Pulse CSS must use sakura accent');
  assert.ok(catSanctuary.buildCosmicPulseShadowCss('glacier', false).includes('#0369A1'), 'Glacier Pulse CSS must use glacier accent');
  assert.ok(catSanctuary.buildCosmicPulseShadowCss('wisteria', false).includes('#6D28D9'), 'Wisteria Pulse CSS must use wisteria accent');
  const honeyCss = catSanctuary.buildCosmicPulseShadowCss('honey', false);
  assert.ok(honeyCss.includes('border-radius:18px!important') && honeyCss.includes('border-radius:999px!important'), 'Honey Pulse popups must carry bubbly 18px card + pill action button');
  assert.ok(honeyCss.includes('.q-tag{background:linear-gradient(110deg,#FDE047,#F59E0B)!important;color:#231C0C!important;}'), 'Honey active quota tag must use dark cocoa ink for contrast');
  const verdantCss = catSanctuary.buildCosmicPulseShadowCss('verdant', false);
  assert.ok(verdantCss.includes('rgba(225,247,234,.98)') && verdantCss.includes('linear-gradient(90deg,#22C55E,#10B981 54%,#0D9488)'), 'Verdant Pulse popup must use mint active card & emerald progress bar');

  // 3) syncCosmicPulseShadowStyle mounts into both main Pulse shadowRoot & nested #usage-dashboard shadowRoot, keeps last-child order, and cleans up on non-cosmic
  const makeMockSr = () => {
    const kids = [];
    const sr = {
      children: kids,
      get lastElementChild() { return kids[kids.length - 1] || null; },
      appendChild(el) {
        const i = kids.indexOf(el);
        if (i >= 0) kids.splice(i, 1);
        kids.push(el);
        return el;
      },
      getElementById(id) { return kids.find((c) => c.id === id) || null; },
      querySelector(sel) {
        if (sel.startsWith('#')) return this.getElementById(sel.slice(1));
        return null;
      },
    };
    return sr;
  };
  const mainSr = makeMockSr();
  const nestedSr = makeMockSr();
  const usageHost = { id: 'usage-dashboard', shadowRoot: nestedSr };
  mainSr.appendChild(usageHost);
  const pulseHost = { id: 'ag-prism-pulse-bar', shadowRoot: mainSr };
  const mockDoc = {
    documentElement: { getAttribute: (k) => (k === 'data-ag-cosmic-style' ? 'verdant' : k === 'data-ag-cs-palette' ? 'cosmic' : null) },
    querySelectorAll: () => [pulseHost],
    createElement: () => ({ id: '', textContent: '', setAttribute() {}, remove() { this._removed = true; } }),
  };
  catSanctuary.syncCosmicPulseShadowStyle(mockDoc, true);
  const mainStyle = mainSr.getElementById(catSanctuary.COSMIC_PULSE_STYLE_ID);
  const nestedStyle = nestedSr.getElementById(catSanctuary.COSMIC_PULSE_STYLE_ID);
  assert.ok(mainStyle && mainStyle.textContent.includes('#14281D'), 'Main Pulse ShadowRoot must receive Verdant CSS');
  assert.ok(nestedStyle && nestedStyle.textContent.includes('#14281D'), 'Nested #usage-dashboard ShadowRoot must also receive Verdant CSS');
  // Simulate another stylesheet appended later -> re-sync moves cosmic style back to lastElementChild
  mainSr.appendChild({ id: 'late-style' });
  catSanctuary.syncCosmicPulseShadowStyle(mockDoc, true);
  assert.equal(mainSr.lastElementChild, mainStyle, 'Cosmic Pulse style must stay last child to win equal-specificity cascades');
  catSanctuary.syncCosmicPulseShadowStyle(mockDoc, false);
  assert.equal(mainStyle._removed, true);
  assert.equal(nestedStyle._removed, true);

  // 4) Host popups in COSMIC_THEME_CSS beat style.css light overrides & style .ces-set + effort bar
  const cosCss = catSanctuary.COSMIC_THEME_CSS;
  assert.equal(/[^\x00-\x7F]/.test(cosCss), false, 'COSMIC_THEME_CSS must remain pure ASCII');
  assert.ok(cosCss.includes('--ag-cs-menu-bg-l:rgba(250,254,249,.97)!important'), 'Verdant must define --ag-cs-menu-bg-l');
  assert.ok(cosCss.includes('.ces-set{background:var(--ag-cs-popover-bg)!important'), 'COSMIC_THEME_CSS must fully theme .ces-set effort popover');
  assert.ok(cosCss.includes('[data-testid="model-selector-panel"] [data-testid="orchestrator-effort-bar"]'), 'COSMIC_THEME_CSS must override light-mode blue effort bar inside model selector');
  assert.ok(cosCss.includes('.ag-cs-nav-outline-popover,.ag-cs-ctx-menu,.ag-cs-diff-ctx-menu,.ag-cs-ctx-toast'), 'COSMIC_THEME_CSS must theme custom outline/context-menu/toast popups');
});

test('10. cosmic-registry single source of truth & cdp.minifyJs safe declarator/destructuring/empty-catch compaction', () => {
  assert.equal(cdp.RUNTIME_PARTS[0], 'cosmic-registry.js', 'cosmic-registry.js must load first in RUNTIME_PARTS');
  assert.ok(cdp.SYNC_ROOT_FILES.includes('cosmic-registry.js'), 'cosmic-registry.js must sync in SYNC_ROOT_FILES');
  assert.equal(cosmicReg.STYLES.length, 12);
  assert.equal(cosmicReg.DARK_STYLES.length, 6);
  assert.equal(cosmicReg.LIGHT_STYLES.length, 6);
  assert.equal(cosmicReg.SHADER_ORDER.length, 12);
  assert.deepEqual(cdp.VALIDATORS.cosmicStyle, [...cosmicReg.STYLES]);
  assert.deepEqual(settingsPanel.PRISM_SETTINGS_SCHEMA.cosmicStyle.allowed, [...cosmicReg.STYLES]);
  assert.deepEqual(catSanctuary.COSMIC_SIG_MAP, cosmicReg.SIG_MAP);
  assert.equal(cosmicReg.normStyle('wisteria'), 'wisteria');
  assert.equal(cosmicReg.normStyle('bogus'), 'nova');
  assert.equal(cosmicReg.isLight('sakura'), true);
  assert.equal(cosmicReg.isDark('emerald'), true);
  assert.equal(cosmicReg.toSpectrum('glacier'), 'cosmic-glacier');
  assert.equal(cosmicReg.resolveCrystalMode('eclipse'), 'amber');

  // Verify minifyJs mangles multi-declarators after null/false/true, array & object destructuring, and strips empty catch(err){}
  const sample = `(() => {
    let firstFlag = null, trailingTimer = 0, [leftVal, rightVal] = [10, 32];
    const { renamedKey: mappedVal } = { renamedKey: 7 };
    try { throw new Error('ignore'); } catch (unusedErr) {}
    return firstFlag === null ? leftVal + rightVal + mappedVal + trailingTimer : -1;
  })()`;
  const min = cdp.minifyJs(sample);
  assert.equal(min.includes('trailingTimer'), false, 'Comma declarator after null must be mangled');
  assert.equal(min.includes('leftVal'), false, 'Array destructuring binding must be mangled');
  assert.equal(min.includes('mappedVal'), false, 'Renamed object destructuring binding must be mangled');
  assert.equal(min.includes('unusedErr'), false, 'Empty catch parameter must be stripped');
  assert.ok(min.includes('catch{}'), 'Empty catch block must compact to catch{}');
  assert.equal(vm.runInNewContext(min, {}), 49, 'Minified JS must preserve exact runtime result');
});

test('11. Perf: WebGL2 2-pass Cell-Grid FBO reduces fragment work 64x, caches uCosPal, cleans FBO on release/dispose, and Channel 8 isolates GPU layers', () => {
  const prevForce = globalThis.__agRippleForce2D;
  delete globalThis.__agRippleForce2D;
  try {
    const fboObj = { id: 'fbo-1' };
    let texSeq = 0;
    const ops = [];
    let palUploads = 0;
    let delFboCalls = 0;
    let delTexCalls = 0;
    let curStretch = null;
    let curViewport = null;
    let curFbo = null;
    const gl = {
      VERTEX_SHADER: 35633,
      FRAGMENT_SHADER: 35632,
      COMPILE_STATUS: 35713,
      LINK_STATUS: 35714,
      TRIANGLES: 4,
      TEXTURE_2D: 3553,
      TEXTURE0: 33984,
      TEXTURE_MIN_FILTER: 10241,
      TEXTURE_MAG_FILTER: 10240,
      TEXTURE_WRAP_S: 10242,
      TEXTURE_WRAP_T: 10243,
      NEAREST: 9728,
      CLAMP_TO_EDGE: 33071,
      RGBA: 6408,
      UNSIGNED_BYTE: 5121,
      FRAMEBUFFER: 36160,
      COLOR_ATTACHMENT0: 36064,
      COLOR_BUFFER_BIT: 16384,
      createShader: () => ({}),
      shaderSource() {},
      compileShader() {},
      getShaderParameter: () => true,
      createProgram: () => ({}),
      attachShader() {},
      linkProgram() {},
      getProgramParameter: () => true,
      deleteShader() {},
      deleteProgram() {},
      getUniformLocation: (_p, name) => ({ name }),
      useProgram() {},
      viewport(x, y, w, h) { curViewport = [x, y, w, h]; },
      clearColor() {},
      clear() {},
      uniform2f() {},
      uniform1i() {},
      uniform1f(loc, v) { if (loc?.name === 'uStretch') curStretch = v; },
      uniform3fv(loc) { if (loc?.name === 'uCosPal') palUploads++; },
      createFramebuffer: () => fboObj,
      bindFramebuffer(_t, fb) { curFbo = fb; },
      deleteFramebuffer(fb) { if (fb) delFboCalls++; },
      createTexture: () => ({ id: ++texSeq }),
      bindTexture() {},
      activeTexture() {},
      texParameteri() {},
      texImage2D() {},
      framebufferTexture2D() {},
      deleteTexture(tx) { if (tx) delTexCalls++; },
      drawArrays() { ops.push({ fbo: curFbo, viewport: curViewport, stretch: curStretch }); },
    };
    const canvas = {
      width: 0,
      height: 0,
      getContext: (t) => (t === 'webgl2' ? gl : null),
      addEventListener() {},
      removeEventListener() {},
    };
    const glow = rippleCore.mountBrandHorizonGlow(canvas);
    assert.equal(glow.mode, 'webgl2');
    glow.resize(960, 540, 2); // 1920x1080 physical, dpr=2, cosmicPixelSize=4 -> pd=8 -> cw=240, ch=135
    assert.equal(canvas.width, 1920);
    assert.equal(canvas.height, 1080);

    glow.draw(1000, false, 0.9, { reach: 0.96, spectrum: 'cosmic-sakura', cosmicPixelSize: 4 });
    assert.equal(ops.length, 2, 'Cosmic WebGL2 draw with FBO must execute 2 passes (cell pass + screen composite)');
    assert.equal(ops[0].fbo, fboObj, 'Pass 1 must bind offscreen cell-grid FBO');
    assert.deepEqual(ops[0].viewport, [0, 0, 240, 135], 'Pass 1 must evaluate heavy nebula shader only at 1/(8*8) = 64x fewer pixels');
    assert.equal(ops[0].stretch, 2, 'Pass 1 must signal shader via uStretch=2');
    assert.equal(ops[1].fbo, null, 'Pass 2 must target default framebuffer');
    assert.deepEqual(ops[1].viewport, [0, 0, 1920, 1080], 'Pass 2 must composite onto full physical viewport');
    assert.equal(ops[1].stretch, -1, 'Pass 2 must sample uCellTex via uStretch=-1');
    assert.equal(palUploads, 1, 'First draw uploads uCosPal once');

    glow.draw(1033, false, 0.9, { reach: 0.96, spectrum: 'cosmic-sakura', cosmicPixelSize: 4 });
    assert.equal(palUploads, 1, 'Subsequent draw with unchanged Cosmic style must skip redundant uCosPal uniform3fv upload');

    glow.releaseBackingStore();
    assert.equal(delFboCalls, 1, 'releaseBackingStore must delete offscreen FBO');
    assert.equal(delTexCalls, 2, 'releaseBackingStore must delete cell & dummy textures');

    glow.draw(1066, false, 0.9, { reach: 0.96, spectrum: 'cosmic-glacier', cosmicPixelSize: 4 });
    assert.equal(palUploads, 2, 'Switching Cosmic style uploads new uCosPal');
    glow.dispose();
    assert.equal(delFboCalls, 2, 'dispose must clean up recreated offscreen FBO');
    assert.equal(delTexCalls, 4, 'dispose must clean up recreated textures');
  } finally {
    if (prevForce !== undefined) globalThis.__agRippleForce2D = prevForce;
  }

  const cosCss = catSanctuary.COSMIC_THEME_CSS;
  assert.ok(cosCss.includes('contain:strict!important;transform:translateZ(0)!important;'), 'Channel 8 must isolate and promote WebGL2 cosmic canvas hosts');
  const csSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'cat-sanctuary', 'cat-sanctuary-client.js'), 'utf8');
  assert.ok(csSrc.includes('COSMIC_PULSE_CSS_CACHE'), 'Channel 8 must memoize Cosmic Pulse Shadow DOM CSS');
});

test('12. Layout & UX guard: wide Markdown tables are unclipped and click FX skips text/buttons/dialogs', () => {
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  assert.equal(
    css.includes('div.flex.items-start:not(:last-child){content-visibility:auto'),
    false,
    'style.css must not apply content-visibility:auto / contain:paint to turn wrappers so wide Markdown tables are not clipped on left/right'
  );

  const fn = catSanctuary.isClickFxBlockedTarget;
  assert.equal(typeof fn, 'function', 'cat-sanctuary-client must export isClickFxBlockedTarget');
  assert.equal(fn(null), false);
  assert.equal(fn(undefined), false);
  assert.equal(fn({ nodeType: 3, nodeValue: 'hello' }), true, 'Text node must block click FX');

  const mkEl = (matched) => ({
    nodeType: 1,
    childNodes: [],
    closest: (sel) => (matched.some((tok) => sel.includes(tok)) ? {} : null),
  });
  assert.equal(fn(mkEl(['button'])), true, 'Buttons must block click FX');
  assert.equal(fn(mkEl(['[role="dialog"]'])), true, 'Dialogs must block click FX');
  assert.equal(fn(mkEl(['.surface-composer-card'])), true, 'Composer card must block click FX');
  assert.equal(fn(mkEl(['[data-testid="planner-response-text"]'])), true, 'Prose container must block click FX');
  assert.equal(fn(mkEl(['td'])), true, 'Markdown table cells must block click FX');
  assert.equal(fn({ nodeType: 1, childNodes: [{ nodeType: 3, nodeValue: 'inline label' }], closest: () => null }), true, 'Direct non-whitespace text child must block click FX');
  assert.equal(fn({ nodeType: 1, childNodes: [{ nodeType: 3, nodeValue: '   ' }], closest: () => null }), false, 'Empty background container must allow click FX');

  const uiSrc = fs.readFileSync(path.join(ROOT, 'ui-runtime.js'), 'utf8');
  const homeSrc = fs.readFileSync(path.join(ROOT, 'home-ripple-host.js'), 'utf8');
  assert.ok(uiSrc.includes('__agSkipClk'), 'ui-runtime click ripple must check __agSkipClk');
  assert.ok(homeSrc.includes('__agSkipClk'), 'home-ripple-host onPress must check __agSkipClk');
});

test('13. Rainbow & Fluid aesthetic overhaul: Rainbow pixel mode removed, Silk/Champagne/Rainbow Pulse & Vial mutually independent with zero Cosmic leakage', () => {
  // 1) Rainbow pixel settings completely removed
  assert.equal(settingsPanel.PRISM_SETTINGS_SCHEMA.rainbowStyle, undefined);
  assert.equal(settingsPanel.PRISM_SETTINGS_SCHEMA.rainbowPixelSize, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(cdp.DEFAULT_CONFIG, 'rainbowStyle'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(cdp.DEFAULT_CONFIG, 'rainbowPixelSize'), false);

  // 2) style.css carries upgraded Silk (pearlescent organza), Champagne (obsidian liquid gold + platinum secondary), and Rainbow (zero grain)
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  assert.equal(css.includes('--ag-grain-svg'), false, 'Dirty SVG grain overlay must be removed from Rainbow');
  assert.ok(css.includes('--background:#F8F7FC !important') && css.includes('--sidebar:#F0EFF7 !important'), 'Silk must use pearlescent ivory canvas & mist sidebar');
  assert.ok(css.includes('--background:#080706 !important') && css.includes('--sidebar:#110F0D !important') && css.includes('--secondary-foreground:#CFCBC4 !important'), 'Champagne must use velvet obsidian canvas, brushed obsidian sidebar & platinum secondary text');
  assert.ok(css.includes('--background:#080A11 !important') && css.includes('--background:#FAFBFD !important'), 'Rainbow must use obsidian dark & porcelain light surfaces');
  assert.ok(css.includes('html[data-ag-cs-style][data-ag-cs-palette="silk"]') && css.includes('.ces-set{background:rgba(255,255,255,.97)'), 'Silk must style its own light .ces-set popover');
  assert.ok(css.includes('html[data-ag-cs-style][data-ag-cs-palette="champagne"]') && css.includes('.ces-set{background:rgba(16,13,10,.97)'), 'Champagne must style its own obsidian .ces-set popover');
  assert.ok(css.includes('html[data-ag-cs-style][data-ag-cs-palette="champagne"] :is(.light,.light-theme,.theme-light,[data-theme="light"],[data-agy-theme="light"])'), 'Champagne must seal CSS variables against hostile Light host wrappers');
  assert.ok(css.includes('html[data-ag-cs-style][data-ag-cs-palette="silk"] :is(.dark,.dark-theme,.theme-dark,[data-theme="dark"],[data-agy-theme="dark"])'), 'Silk must seal CSS variables against hostile Dark host wrappers');
  assert.ok(css.includes('[data-testid="conversation-row-sidebar"][data-selected="true"]:not([data-ag-cs-row-running="1"])::after,& .agy-sidebar-row[data-selected="true"]:not([data-ag-cs-row-running="1"])::after{display:none !important;content:none !important;}'), 'Silk & Champagne floating capsules must suppress the 2.5px left accent bar');

  // 3) inline-fallback.js defines independent Pulse Shadow DOM themes for Silk, Champagne, and Dark/Light Rainbow with explicit context-ring holes & #context-card specificity
  const ifSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'pulse-dashboard', 'inline-fallback.js'), 'utf8');
  assert.ok(ifSrc.includes(':host-context(html[data-ag-cs-palette="silk"]) .context-ring::after{$7#F8F7FC!}'), 'Silk Pulse must paint pearlescent context-ring hole');
  assert.ok(ifSrc.includes(':host-context(html[data-ag-cs-palette="champagne"]) .context-ring::after{$7#080706!}'), 'Champagne Pulse must paint obsidian context-ring hole');
  assert.ok(ifSrc.includes(':host-context(html[data-ag-cs-palette="champagne"]) #context-card[data-ag-pulse-vial-mode] .pv-seg[data-layer-slice="0"]'), 'Champagne #context-card token bar must beat fallback ID specificity');
  assert.ok(ifSrc.includes(':host-context(html[data-ag-cs-palette="silk"]) #context-card[data-ag-pulse-vial-mode] .pv-seg[data-layer-slice="0"]'), 'Silk #context-card token bar must beat fallback ID specificity');
  assert.ok(ifSrc.includes(':host-context(html[data-ag-cs-accent="rainbow"]) .context-ring::after{$7#080A11!}'), 'Dark Rainbow Pulse must paint obsidian context-ring hole');
  assert.ok(ifSrc.includes(':host-context(html[data-ag-cs-theme="light"][data-ag-cs-accent="rainbow"]) .context-ring::after{$7#FAFBFD!}'), 'Light Rainbow Pulse must paint porcelain context-ring hole');

  // 4) vial-core.js gives Champagne, Silk & Rainbow dedicated 512K Liquid Vial spectra (fixing cobalt-blue Molten Gold & Rainbow bugs)
  const vialSrc = fs.readFileSync(path.join(ROOT, 'vial-core.js'), 'utf8');
  assert.ok(vialSrc.includes("if (pal === 'champagne' || pal === 'silk') return pal;"), 'vial-core must detect silk & champagne palettes');
  assert.ok(vialSrc.includes("rawTone === 'rainbow'") && vialSrc.includes("rawPal === 'rainbow'"), 'vial-core must preserve rainbow accentTone so Rainbow 512K Vial uses u_accent=4.0 instead of Cobalt');
  assert.ok(vialSrc.includes('if (u_accent > 12.5)') && vialSrc.includes("champagne: [[0, '#5C2406']") && vialSrc.includes("silk: [[0, '#14B8A6']"), 'vial-core WebGL2 & 2D fallback must render molten gold & organza silk liquids');

  // 5) cdp.js fast-refresh & ui-runtime.js actively purge #ag-prism-cosmic-pulse-css on non-cosmic palettes
  const cdpRefresh = cdp.buildConfigRefreshExpression({ ...cdp.DEFAULT_CONFIG, palette: 'silk' });
  assert.ok(cdpRefresh.includes('#ag-prism-cosmic-pulse-css'), 'Fast config refresh must purge Cosmic Pulse shadow styles when leaving cosmic');
  const uiSrc = fs.readFileSync(path.join(ROOT, 'ui-runtime.js'), 'utf8');
  assert.ok(uiSrc.includes('#ag-prism-cosmic-pulse-css'), 'ui-runtime must purge Cosmic Pulse shadow styles when switching away from cosmic');
});

test('14. Sidebar sticky header opacity & click FX target exclusion (buttons, agent output, user input box)', () => {
  // 1) Cosmic CSS defines host-proof --ag-sb-surf & --_rb, prevents sticky bleed-through, keeps project action buttons unobstructed, and removes double selected accent bar
  const cosCss = catSanctuary.COSMIC_THEME_CSS;
  for (const hex of ['#080612', '#070613', '#050B18', '#EDE0C7', '#FAF1C9', '#E5EFE3']) {
    assert.ok(cosCss.includes(`--ag-sb-surf:${hex}!important;`), `COSMIC_THEME_CSS must pin explicit --ag-sb-surf:${hex} immune to host --sidebar overrides`);
  }
  assert.ok(
    cosCss.includes('[data-testid="sidebar-split"]>div:first-child [role="navigation"]{position:relative!important;isolation:isolate!important;background-color:transparent!important;background-image:none!important;--sidebar:var(--ag-sb-surf)!important;--color-sidebar:var(--ag-sb-surf)!important;}'),
    'COSMIC_THEME_CSS must re-pin --sidebar to --ag-sb-surf on navigation and float ambient wash on ::after'
  );
  assert.ok(
    cosCss.includes('[data-testid="sidebar-split"]>div:first-child :is([class*="overflow-y"] .bg-sidebar,[data-testid="section-header"]):not(button):not([data-testid="project-header"]):not([data-testid="conversation-row-sidebar"]):not(.agy-sidebar-row):not([data-selected="true"]){background-color:var(--ag-sb-surf)!important;}'),
    'COSMIC_THEME_CSS must paint opaque --ag-sb-surf on scrollable .bg-sidebar/section-header while excluding project-header buttons'
  );
  assert.ok(
    cosCss.includes('[data-testid="sidebar-split"]>div:first-child :is([data-testid="pinned-section-header"],[data-testid="coordinator-section-header"]){background-color:var(--ag-sb-surf)!important;z-index:2;}'),
    'COSMIC_THEME_CSS must keep pinned/coordinator headers opaque at z-index:2 above scrolling rows'
  );
  assert.equal(cosCss.includes('z-index:10;'), false, 'COSMIC_THEME_CSS must never force z-index:10 on sticky/bg-sidebar (buries project row +/more action buttons)');
  assert.equal(cosCss.includes('inset 2.5px 0 0 var(--primary)'), false, 'COSMIC_THEME_CSS must not draw duplicate inset left accent bar colliding with style.css ::after pill');
  assert.equal(/[^\x00-\x7F]/.test(cosCss), false, 'COSMIC_THEME_CSS must remain pure ASCII');
  assert.equal(cosCss.includes(':has('), false, 'COSMIC_THEME_CSS must have zero :has() selectors');

  // 2) Target exclusion helpers in both cat-sanctuary-client.js and home-ripple-host.js
  const homeRippleHost = require(path.join(ROOT, 'home-ripple-host.js'));
  const checkers = [
    ['cosmic', catSanctuary.shouldSkipCosmicClickFx],
    ['homeRipple', homeRippleHost.shouldSkipClickFx],
  ];

  const makeMockTarget = ({ matchTokens = [], prevTestId = '', contentEditable = false, cursor = 'default' } = {}) => {
    const tokens = new Set(matchTokens);
    const matchesSimple = (sel) =>
      String(sel)
        .split(',')
        .map((s) => s.trim())
        .some((part) => tokens.has(part));
    const el = {
      nodeType: 1,
      isContentEditable: contentEditable,
      previousElementSibling: prevTestId ? { getAttribute: (k) => (k === 'data-testid' ? prevTestId : null) } : null,
      parentElement: null,
      matches: matchesSimple,
      closest: (sel) => (matchesSimple(sel) ? el : null),
      _cursor: cursor,
    };
    return el;
  };

  const origGetComputedStyle = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (el) => ({ cursor: el?._cursor || 'default' });
  try {
    for (const [label, fn] of checkers) {
      assert.equal(typeof fn, 'function', `${label} must export click-FX skip helper`);
      // Clickable buttons & controls -> skipped
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['button'] }) }), true, `${label}: <button> skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[role="button"]'] }) }), true, `${label}: role=button skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['.cursor-pointer'] }) }), true, `${label}: .cursor-pointer skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-testid="conversation-row-sidebar"]'] }) }), true, `${label}: sidebar row skipped`);
      assert.equal(fn({ target: makeMockTarget({ cursor: 'pointer' }) }), true, `${label}: computed cursor:pointer skipped`);
      // Shadow DOM button via composedPath -> skipped
      const shadowHost = makeMockTarget({});
      const shadowChip = makeMockTarget({ matchTokens: ['.chip'] });
      assert.equal(
        fn({ target: shadowHost, composedPath: () => [shadowChip, { nodeType: 11 }, shadowHost] }),
        true,
        `${label}: Shadow DOM clickable .chip skipped`
      );
      // Agent text output -> skipped
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-testid="agent-response"]'] }) }), true, `${label}: agent-response skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-testid="planner-response-text"]'] }) }), true, `${label}: planner-response-text skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-markdown-root]'] }) }), true, `${label}: data-markdown-root skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-testid="artifact-view"]'] }) }), true, `${label}: artifact-view skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['.ag-prism-thought-overlay'] }) }), true, `${label}: thought overlay skipped`);
      assert.equal(fn({ target: makeMockTarget({ prevTestId: 'thinking-collapsible-trigger' }) }), true, `${label}: expanded thought sibling skipped`);
      // User input box -> skipped
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-testid="agent-input-box"]'] }) }), true, `${label}: agent-input-box skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['.surface-composer-card'] }) }), true, `${label}: surface-composer-card skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['[data-lexical-editor="true"]'] }) }), true, `${label}: lexical editor skipped`);
      assert.equal(fn({ target: makeMockTarget({ matchTokens: ['textarea'] }) }), true, `${label}: textarea skipped`);
      assert.equal(fn({ target: makeMockTarget({ contentEditable: true }) }), true, `${label}: isContentEditable skipped`);
      // Blank canvas / empty area -> allowed!
      assert.equal(fn({ target: makeMockTarget({}) }), false, `${label}: blank background allowed`);
      assert.equal(fn({ button: 0, clientX: 200, clientY: 200 }), false, `${label}: targetless synthetic event allowed`);
    }

    // 3) syncCosmicClickFx end-to-end: spawns burst on empty background, suppresses on button/agent-output/composer
    const listeners = new Map();
    const appended = [];
    const origWin = globalThis.window;
    const fakeWin = {
      addEventListener: (t, cb) => listeners.set(t, cb),
      removeEventListener: (t) => listeners.delete(t),
      getComputedStyle: (el) => ({ cursor: el?._cursor || 'default' }),
      matchMedia: () => ({ matches: false }),
    };
    const fakeDoc = {
      documentElement: {
        getAttribute: (k) => (k === 'data-ag-cs-palette' ? 'cosmic' : k === 'data-ag-cosmic-style' ? 'dawn' : k === 'data-ag-cs-motion' ? 'ultra' : k === 'data-ag-cs-ambient' ? '1' : null),
      },
      body: { appendChild: (el) => { appended.push(el); return el; } },
      createElement: () => ({ className: '', style: { cssText: '' }, setAttribute() {}, appendChild() {}, remove() {} }),
    };
    globalThis.window = fakeWin;
    try {
      catSanctuary.syncCosmicClickFx(fakeDoc, true);
      const onDown = listeners.get('pointerdown');
      assert.equal(typeof onDown, 'function', 'syncCosmicClickFx must bind pointerdown');
      onDown({ button: 0, clientX: 120, clientY: 160, target: makeMockTarget({ matchTokens: ['button'] }) });
      onDown({ button: 0, clientX: 120, clientY: 160, target: makeMockTarget({ matchTokens: ['[data-testid="agent-response"]'] }) });
      onDown({ button: 0, clientX: 120, clientY: 160, target: makeMockTarget({ matchTokens: ['[data-testid="agent-input-box"]'] }) });
      assert.equal(appended.length, 0, 'excluded targets must spawn 0 cosmic click bursts');
      onDown({ button: 0, clientX: 120, clientY: 160, target: makeMockTarget({}) });
      assert.equal(appended.length, 1, 'empty canvas click must spawn 1 cosmic click burst');
      catSanctuary.syncCosmicClickFx(fakeDoc, false);
    } finally {
      globalThis.window = origWin;
    }

    // 4) ui-runtime triggerOpticalWaveClick delegates to homeRippleMod.shouldSkipClickFx
    const uiSrc = fs.readFileSync(path.join(ROOT, 'ui-runtime.js'), 'utf8');
    assert.ok(uiSrc.includes('homeRippleMod?.shouldSkipClickFx?.(ev)'), 'ui-runtime triggerOpticalWaveClick must apply click-FX target exclusions');
  } finally {
    globalThis.getComputedStyle = origGetComputedStyle;
  }
});
