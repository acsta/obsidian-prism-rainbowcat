import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const cdp = require(path.join(ROOT, 'cdp.js'));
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

test('1. Independent Cosmic theme schema supports 3 styles (nova/violet/cobalt), excludes sakura, and pairs cosmic mascot', () => {
  const { PRISM_SETTINGS_SCHEMA, validateImportedConfigJson } = settingsPanel;
  assert.ok(PRISM_SETTINGS_SCHEMA.palette.allowed.includes('cosmic'));
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.cosmicStyle.allowed, ['nova', 'violet', 'cobalt']);
  assert.equal(PRISM_SETTINGS_SCHEMA.cosmicStyle.default, 'nova');
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.cosmicPixelSize.allowed, ['4', '6', '8']);
  assert.equal(PRISM_SETTINGS_SCHEMA.cosmicPixelSize.default, '4');
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.cosmicBgMode.allowed, ['horizon', 'scrim']);
  assert.equal(PRISM_SETTINGS_SCHEMA.cosmicBgMode.default, 'horizon');
  assert.deepEqual(PRISM_SETTINGS_SCHEMA.mascotSize.allowed, ['sm', 'md', 'lg']);
  assert.equal(PRISM_SETTINGS_SCHEMA.mascotSize.default, 'md');
  assert.ok(PRISM_SETTINGS_SCHEMA.mascot.allowed.includes('cosmic'));

  assert.equal(validateImportedConfigJson({ cosmicStyle: 'nova' }).settings.cosmicStyle, 'nova');
  assert.equal(validateImportedConfigJson({ cosmicStyle: 'violet' }).settings.cosmicStyle, 'violet');
  assert.equal(validateImportedConfigJson({ cosmicStyle: 'cobalt' }).settings.cosmicStyle, 'cobalt');
  assert.equal(validateImportedConfigJson({ cosmicStyle: 'sakura' }).ok, false);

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

test('3. ripple-core renders all 3 cosmic Bayer pixel-nebula styles + subtle harmonic awaiting-decision shift on 2D fallback', () => {
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-nova'), 9);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-violet'), 10);
  assert.equal(rippleCore.resolveHorizonSpectrumCode('cosmic-cobalt'), 11);

  for (const style of ['cosmic-nova', 'cosmic-violet', 'cosmic-cobalt']) {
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
  assert.deepEqual(catSanctuary.COSMIC_SIG_MAP, { nova: 'novaCat', violet: 'lumiPrism', cobalt: 'astralJelly' });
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

  // Verify Nova Cat walk cycle frames differ from idle and maintain uniform 16x20 dimensions
  const catIdle = catSanctuary.cosmicCatGrid('normal', 0, 1.0, 'idle', 1, false);
  const catWalk0 = catSanctuary.cosmicCatGrid('normal', -1, 1.0, 'walk', 0, false);
  const catWalk2 = catSanctuary.cosmicCatGrid('normal', -1, 1.0, 'walk', 2, false);
  const catStretch = catSanctuary.cosmicCatGrid('normal', 0, 1.0, 'stretch', 1, false);
  assert.equal(catIdle.length, 16);
  assert.notEqual(catWalk0[13], catIdle[13], 'Nova Cat walk beat 0 must animate stepping paws');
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

  // Verify Nova Cat flip direction fix in source (dir > 0 flips right because COSMIC_CAT_BASE faces left)
  const csSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'cat-sanctuary', 'cat-sanctuary-client.js'), 'utf8');
  assert.ok(csSrc.includes("const flipFlag = p.id === 'novaCat' ? (p.dir > 0 && !isLifted ? 1 : 0) : 0;"), 'Nova Cat must flip horizontally when dir > 0');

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
  assert.equal(mountedCss.textContent.includes('sakura'), false);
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
