# Obsidian Prism — Appearance & Theme Guide (`AGENTS.md`)

Concise map for modifying Obsidian Prism visual themes without wasting context or hitting Channel 1 byte limits.

## 1. Channel Architecture & Byte Budget
- **Channel 1 (`cdp.js` `RUNTIME_PARTS` + `style.css`)**: Zero external deps, zero `eval`. **Hard CI ceiling: `<= 704,000 B` (`< 690 KiB = 706,560 B`)**.
  - Core theme files in Channel 1: `cosmic-registry.js`, `ripple-core.js`, `conv-aura.js`, `vial-core.js`, `prism-rim-canvas.js`, `model-glyph-crystal.js`, `settings-panel.js`, `i18n-locales.js`, `ui-runtime.js`, `dual-mascot-rig.js`.
- **Channel 8 (`vendor/cat-sanctuary/cat-sanctuary-client.js`)**: **0 B impact on Channel 1**. Default target for pure CSS/scrim veils, canvas/sidebar/card surfaces, `--ag-silk-caustic`, `.surface-composer-card`, message bubbles, Pulse Shadow DOM popups (`buildCosmicPulseShadowCss`), Cosmic mascots, and swatch tiles.
- **Channel 9 (`vendor/effort-slider/upstream-client.js`)**: Effort slider `TONE_PAL` & accent tone resolver (**0 B impact on Channel 1**).

## 2. Single Source of Truth (`cosmic-registry.js`)
`cosmic-registry.js` exposes `globalThis.__agCosmicReg` (browser, loaded first in `RUNTIME_PARTS`) and `module.exports` (Node):
- `STYLES` / `DARK_STYLES` / `LIGHT_STYLES` (display order), `SHADER_ORDER` (`ripple-core.js` spectrum codes `9..20`), `CRYSTAL_MODE`, `RIM_DARK`, `RIM_LIGHT`, `SIG_MAP`, plus `normStyle`, `isLight`, `isDark`, `toSpectrum`, `resolveCrystalMode`.
- Consumer lists/validators/rim/crystal/sanctuary signature mappings automatically inherit from `cosmic-registry.js`:
  - `cdp.js`, `workbench/server.cjs`, `settings-panel.js`, `ui-runtime.js`, `dual-mascot-rig.js`, `home-ripple-host.js`, `prism-rim-canvas.js`, `model-glyph-crystal.js`, `ripple-core.js`, `vendor/cat-sanctuary/cat-sanctuary-client.js`, `vendor/effort-slider/upstream-client.js`.

**Minimal edit scope by task type:**
1. **Pure UI/scrim/surface/Shadow DOM CSS polish**: Edit ONLY `vendor/cat-sanctuary/cat-sanctuary-client.js` (zero Channel 1 budget impact).
2. **Nebula shader / 2D fallback / scrim aura opacity**: Edit `ripple-core.js` and/or `conv-aura.js` (+ CSS veil in `cat-sanctuary-client.js`). Keep Channel 1 additions byte-neutral when tight.
3. **New `cosmicStyle` variant**: Add to `cosmic-registry.js`, `i18n-locales.js`, `ripple-core.js`, `vial-core.js`, `vendor/cat-sanctuary/cat-sanctuary-client.js`, `vendor/effort-slider/upstream-client.js`, and `test/cosmic-theme.test.mjs`.

## 3. Non-Negotiable Test Contracts
Do NOT break these literal/behavioral assertions checked by `check:theme`:
- `test/cosmic-theme.test.mjs`:
  - `COSMIC_THEME_CSS` must be pure ASCII, zero `:has(`, zero `::after` nested inside `:is(`.
  - Preserve `--ag-cos-r-card:12px`, `22px`, `18px`, `14px`, `16px`.
  - User message bubbles must have **zero `backdrop-filter`**; idle `.surface-composer-card:focus-within::after` must have **zero `ag-silk-orbit`**.
  - Keep `const isCosmicLightStyle = (v) =>` in `cat-sanctuary-client.js`.
  - Keep `if(yH>1.08&&!hasClk){outColor=vec4(0.);return;}`, `uSpectrum < 13.5 ? mix(vec3(.85,.46,.08)`, and `mix(vec3(.06,.54,.34), vec3(.65,.84,.22), w)` in `ripple-core.js`.
  - Keep `if (u_accent > 11.5)`, `if (u_accent > 10.5)`, `if (u_accent > 12.5)`, `uniform vec3 u_cos[4]`, and literal `honey:` / `verdant:` 2D ramps in `vial-core.js`.
- `test/ripple-core.test.mjs`:
  - Preserve GLSL tokens in `HORIZON_FRAGMENT_SHADER`: `vec3 prismLoop(`, `vec3 daylightInkLoop(`, `DAY_COBALT`, `DAY_IRIS`, `DAY_CORAL`, `DAY_AMBER`, `ICE_MIST`, `WARM_DARK_B`, `DAY_TERRACOTTA`, `MONO_DARK_HI`, `float ign(`, `fwidth(dist)`, `uniform float uSpectrum;`, `uniform float uSemantic;`.
- `test/security-fe-slim.test.mjs`:
  - `ui-runtime.js` is also tested standalone inside `vm.runInNewContext` without `require` or `__agCosmicReg` — always guard optional `require` and null `COS_REG`.
- **No click FX on text / buttons / dialogs**:
  - Click effects (`ag-cos-click-fx`, `triggerClickRipple`, Home `onPress`) must ONLY fire on empty background areas — never on text/prose/tables/code, buttons/links/controls, or dialogs/composer/popovers/panels (`G.__agSkipClk` / `isClickFxBlockedTarget`).
- **No `content-visibility:auto` / `contain:paint` on conversation turn wrappers**:
  - Never apply paint containment to `div.flex.items-start` rows in `style.css`, as it clips Antigravity's full-bleed wide Markdown tables (`.bleed-contain` / `.md-table-host`) on both left and right edges.

## 4. Verification, Live Install & Token-Saving Habits
- **Fast verify (Channel 1 byte budget + 10 core theme suites)**:
  - `npm.cmd run check:theme`
- **Live sync & inject into running Antigravity**:
  - `npm.cmd run install:plugin` (do NOT commit/push unless explicitly asked).
- **Save context**: Use targeted searches and small line-range reads instead of reading multi-thousand-line files (`cdp.js`, `dual-mascot-rig.js`, `cat-sanctuary-client.js`, `style.css`) in full. Prototype major visual/palette explorations in a standalone HTML preview before editing plugin files.
