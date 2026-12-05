(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agCsRippleCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const M = Math, fin = Number.isFinite;
  const RIPPLE = {
    fontSize: 10,
    cellWidth: 7,
    cellHeight: 15,
    changeRate: 2,
    digitRatio: 0.3,
    cloudScale: 100,
    cloudCoverage: 1,
    cloudSoftness: 0.1,
    cloudDrift: 8,
    idleAlphaLight: 0.030,
    idleAlphaDark: 0.13,
    speedNear: 1100,
    speedFar: 80,
    speedFalloff: 240,
    damping: 1,
    borderCells: 6,
    turbulence: 0.45,
    turbulenceScale: 180,
    sourceFrequency: 6,
    sourceRadius: 36,
    sourceAmplitude: 1.4,
    waveGain: 3.5,
    glowDecay: 1.2,
    glowAlpha: 0.3,
    waveAlpha: 0.85,
    patchScale: 60,
    patchFloor: 0.3,
    edgeFeather: 0.05,
    breathPeriod: 10.5,
    breathDepth: 0.24,
    breathScale: 280,
    calmAlpha: 0.45,
    calmFeather: 36,
    lightAlphaScale: 0.72,
    lightInkCool: [74, 90, 118],
    lightWaveCool: [37, 99, 235],
    lightCoolMix: 0.68,
    waveAlphaCap: 0.7,
    injectSoftness: 0.8,
    injectLoadDecay: 0.9,
    heightKnee: 0.9,
    heightCap: 1.6,

    auraTint: 0.48,
    auraLift: 0.78,
    prismTint: 0.68,
    prismCap: 0.74,
    prismBands: 3,
    prismSlopeScale: 60,
    prismThreshold: 0.20,
    nebulaTint: 0.58,
    nebulaLift: 1.08,
    nebulaFrameMs: 40,
    nebulaPeriods: [8.4, 10.8, 12.8],
  };
  const WAVE_STEP = 1 / 600;
  const MAX_ADVANCE = 0.05;
  const REST_HEIGHT = 0.003;
  const DIGITS = '0123456789';
  const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const GLYPHS = DIGITS + LETTERS;
  const COVERAGE_TO_THRESHOLD = 0.39;
  const INVISIBLE_ALPHA = 0.01;
  const TAU = Math.PI * 2;
  const SPECTRUM = [
    [66, 133, 244],
    [155, 114, 203],
    [234, 67, 53],
    [251, 188, 4],
  ];
  // 白昼高饱和宝石四色（Royal Cobalt #2563EB / Iris #7C3AED / Coral #EA4335 / Amber #D97706）
  const SPECTRUM_LIGHT = [
    [37, 99, 235],
    [124, 58, 237],
    [234, 67, 53],
    [217, 119, 6],
  ];
  const PRISM_LEVELS = 7;
  const HUE_LEVELS = 32;
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = M.imul(h ^ (h >>> 13), 1274126177) | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const x0 = M.floor(x);
    const y0 = M.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = hash(x0, y0) + (hash(x0 + 1, y0) - hash(x0, y0)) * sx;
    const bottom = hash(x0, y0 + 1) + (hash(x0 + 1, y0 + 1) - hash(x0, y0 + 1)) * sx;
    return top + (bottom - top) * sy;
  }
  function fractalNoise(x, y) {
    return (valueNoise(x, y) * 4 + valueNoise(x * 2.1 + 7, y * 2.1 + 3) * 2 + valueNoise(x * 4.3 + 13, y * 4.3 + 11)) / 7;
  }
  function glyphIndex(column, row, tick) {
    const digit = hash(column * 7 + tick * 13, row * 11 + tick * 3) < RIPPLE.digitRatio;
    const pick = hash(column * 131 + tick, row * 197 + tick * 7);
    return digit ? M.floor(pick * DIGITS.length) : DIGITS.length + M.floor(pick * LETTERS.length);
  }
  function smooth(value) {
    const clamped = M.max(0, M.min(1, value));
    return clamped * clamped * (3 - 2 * clamped);
  }
  function cloudClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.cloudScale, y / RIPPLE.cloudScale);
    const threshold = 0.5 + (RIPPLE.cloudCoverage - 0.5) * COVERAGE_TO_THRESHOLD;
    const cloud = smooth((noise - threshold + RIPPLE.cloudSoftness) / (2 * RIPPLE.cloudSoftness));
    return 0.22 + 0.78 * cloud;
  }
  function patchClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.patchScale + 31, y / RIPPLE.patchScale + 17);
    return RIPPLE.patchFloor + (1 - RIPPLE.patchFloor) * smooth((noise - 0.35) / 0.3);
  }
  const dec4 = (h) => [0, 6, 12, 18].map((i) => { const n = parseInt(h.slice(i, i + 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; });
  const GLYPH_SPECTRA_DARK = Object.fromEntries(Object.entries({
    1: '944a34d97757ee9b7af6bd60', 2: '1b49b23186ff5cc6fc8ce0ff', 3: '5b21b68b5cf6a58af8ddd6fe',
    4: '92400ed97706f2b84bfde68a', 5: '64748b94a3b8cbd5e1f1f5f9', 6: 'fb7185fbbf2434d39938bdf8',
    9: 'a855f7f472b67dd3fcf4deff', 10: '4c1d957c3aed818cf8ddd6fe', 11: '1d4ed82563eb38bdf8bae6fd',
  }).map(([k, v]) => [k, dec4(v)]));
  GLYPH_SPECTRA_DARK[0] = SPECTRUM;
  const GLYPH_SPECTRA_LIGHT = Object.fromEntries(Object.entries({
    1: '9a3412c25934d97757d97706', 2: '1d4ed82563eb0284c738bdf8', 3: '4c1d956d28d97c3aed9333ea',
    4: '78350fb45309d97706ea580c', 5: '1e293b33415547556964748b', 6: 'f46698fa986844cec2926ef8',
  }).map(([k, v]) => [k, dec4(v)]));
  GLYPH_SPECTRA_LIGHT[0] = SPECTRUM_LIGHT;
  function spectrumRgb(t, out, dark = true, spectrumCode = 0) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    const stops = bank[spectrumCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
    let f = (t - M.floor(t)) * 4;
    const i = M.min(3, M.floor(f));
    f -= i;
    const a = stops[i];
    const b = stops[(i + 1) & 3];
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    out[2] = a[2] + (b[2] - a[2]) * f;
    return out;
  }
  const HORIZON_SPECTRUM = [
    [15, 23, 58],
    [49, 134, 255],
    [92, 198, 252],
    [187, 226, 255],
  ];
  const NEBULA_PHASES = [0.35, 2.45, 4.55];
  const NEBULA_ANGLES = [2.85, 0.52, 4.62];
  const NEBULA_HUES = [0.04, 0.54, 0.80];
  function computeNebulaLobes(seconds, width, height, still, out) {
    const t = still ? 2.4 : seconds;
    const w = M.max(1, width);
    const h = M.max(1, height);
    const diag = M.sqrt(w * w + h * h);
    const periods = RIPPLE.nebulaPeriods || [8.4, 10.8, 12.8];
    for (let i = 0; i < 3; i++) {
      const period = M.max(1, Number(periods[i]) || 10);
      const rawSin = 0.5 + 0.5 * M.sin((TAU * t) / period + NEBULA_PHASES[i]);
      const env = rawSin * rawSin * (3 - 2 * rawSin);
      const strength = still ? 0.28 : 0.04 + 0.96 * M.pow(env, 1.3);
      const dir = i === 1 ? -1 : 1;
      const ang = NEBULA_ANGLES[i] + 0.52 * M.sin(t * (0.13 + i * 0.023) + i * 1.7) + dir * t * (0.045 + i * 0.006);
      const ringR = 0.34 + 0.045 * M.cos(t * (0.11 + i * 0.019) + i * 1.1);
      const lobe = out[i];
      lobe.x = (0.5 + ringR * 1.06 * M.cos(ang)) * w;
      lobe.y = (0.5 + ringR * 0.92 * M.sin(ang)) * h;
      lobe.radius = diag * (0.29 + 0.06 * strength);
      lobe.strength = strength;
      const hue = NEBULA_HUES[i] + 0.14 * M.sin(t * 0.09 + i * 2.1);
      lobe.hue = hue - M.floor(hue);
    }
    return out;
  }
  function createWaveField(columns, rows, random = M.random) {
    const cells = columns * rows;
    const height = new Float32Array(cells);
    const velocity = new Float32Array(cells);
    const speedSquared = new Float32Array(cells);
    const speedFactor = new Float32Array(cells);
    const damping = new Float32Array(cells);
    const seed = random() * 1000;
    const { cellWidth, cellHeight } = RIPPLE;
    const widthSquared = cellWidth * cellWidth;
    const heightSquared = cellHeight * cellHeight;
    const invW2 = 1 / widthSquared;
    const invH2 = 1 / heightSquared;
    const loadDecay = M.exp(-WAVE_STEP / RIPPLE.injectLoadDecay);
    const wakeLoadDecay = M.exp(-WAVE_STEP / 0.2);
    const knee = RIPPLE.heightKnee;
    const span = M.max(0.01, RIPPLE.heightCap - RIPPLE.heightKnee);
    const sources = [];
    let moving = false;
    let behind = 0;
    let load = 0;
    let wakeLoad = 0;
    let baseSpeedPrimed = false;
    let actC0 = columns;
    let actC1 = -1;
    let actR0 = rows;
    let actR1 = -1;
    if (columns >= 32 && rows >= 16) {
      const gCols = M.ceil(columns / 2) + 1;
      const gRows = M.ceil(rows / 2) + 1;
      const coarse = new Float32Array(gCols * gRows);
      for (let gr = 0; gr < gRows; gr++) {
        const r = M.min(rows - 1, gr * 2);
        const ny = (r * cellHeight) / RIPPLE.turbulenceScale + seed;
        for (let gc = 0; gc < gCols; gc++) {
          const c = M.min(columns - 1, gc * 2);
          coarse[gr * gCols + gc] = fractalNoise((c * cellWidth) / RIPPLE.turbulenceScale + seed, ny);
        }
      }
      for (let row = 0; row < rows; row++) {
        const gr = row >> 1;
        const ty = (row & 1) * 0.5;
        const rowOff0 = gr * gCols;
        const rowOff1 = M.min(gRows - 1, gr + 1) * gCols;
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const gc = column >> 1;
          const gc1 = M.min(gCols - 1, gc + 1);
          const tx = (column & 1) * 0.5;
          const n0 = coarse[rowOff0 + gc] + (coarse[rowOff0 + gc1] - coarse[rowOff0 + gc]) * tx;
          const n1 = coarse[rowOff1 + gc] + (coarse[rowOff1 + gc1] - coarse[rowOff1 + gc]) * tx;
          const noise = n0 + (n1 - n0) * ty;
          speedFactor[cell] = M.min(1.4, M.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
          const edge = M.min(column, row, columns - 1 - column, rows - 1 - row);
          const border = M.max(0, 1 - edge / RIPPLE.borderCells) ** 2;
          damping[cell] = RIPPLE.damping + border * 12;
        }
      }
    } else {
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const noise = fractalNoise((column * cellWidth) / RIPPLE.turbulenceScale + seed, (row * cellHeight) / RIPPLE.turbulenceScale + seed);
          speedFactor[cell] = M.min(1.4, M.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
          const edge = M.min(column, row, columns - 1 - column, rows - 1 - row);
          const border = M.max(0, 1 - edge / RIPPLE.borderCells) ** 2;
          damping[cell] = RIPPLE.damping + border * 12;
        }
      }
    }
    function primeFarBaseline() {
      if (baseSpeedPrimed) return;
      const far = RIPPLE.speedFar;
      for (let i = 0; i < cells; i++) {
        const s = far * speedFactor[i];
        const sq = s * s;
        if (sq > speedSquared[i]) speedSquared[i] = sq;
      }
      baseSpeedPrimed = true;
    }
    function raiseSpeeds(column, row) {
      primeFarBaseline();
      const nearMinusFar = RIPPLE.speedNear - RIPPLE.speedFar;
      const maxReachPx = RIPPLE.speedFalloff * 4.6;
      const maxReachSq = maxReachPx * maxReachPx;
      const reachCols = M.ceil(maxReachPx / cellWidth);
      const reachRows = M.ceil(maxReachPx / cellHeight);
      const r0 = M.max(0, row - reachRows);
      const r1 = M.min(rows - 1, row + reachRows);
      const c0 = M.max(0, column - reachCols);
      const c1 = M.min(columns - 1, column + reachCols);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight;
        const dy2 = dy * dy;
        const rowBase = r * columns;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth;
          const d2 = dx * dx + dy2;
          if (d2 > maxReachSq) continue;
          const cell = rowBase + c;
          const speed = (RIPPLE.speedFar + nearMinusFar * M.exp(-M.sqrt(d2) / RIPPLE.speedFalloff)) * speedFactor[cell];
          const squared = speed * speed;
          if (squared > speedSquared[cell]) speedSquared[cell] = squared;
        }
      }
    }
    function raiseWakeSpeeds(column, row, speedNorm) {
      primeFarBaseline();
      const wakeBoost = (RIPPLE.speedNear - RIPPLE.speedFar) * (0.14 + 0.14 * speedNorm);
      const reachPx = RIPPLE.speedFalloff * 0.65;
      const reachCols = M.ceil(reachPx / cellWidth);
      const reachRows = M.ceil(reachPx / cellHeight);
      const r0 = M.max(0, row - reachRows);
      const r1 = M.min(rows - 1, row + reachRows);
      const c0 = M.max(0, column - reachCols);
      const c1 = M.min(columns - 1, column + reachCols);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight;
        const dy2 = dy * dy;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth;
          const dist = M.sqrt(dx * dx + dy2);
          if (dist > reachPx) continue;
          const cell = r * columns + c;
          const speed = (RIPPLE.speedFar + wakeBoost * M.exp(-dist / (RIPPLE.speedFalloff * 0.55))) * speedFactor[cell];
          const squared = speed * speed;
          if (squared > speedSquared[cell]) speedSquared[cell] = squared;
        }
      }
    }
    function injectGain() {
      const k = RIPPLE.injectSoftness;
      const n = 1 + load;
      return M.tanh(k * n) / (M.tanh(k) * n);
    }
    function skimmerGain() {
      const k = 0.85;
      const n = 1 + wakeLoad;
      return M.tanh(k * n) / (M.tanh(k) * n);
    }
    function drive() {
      let keep = 0;
      for (let s = 0; s < sources.length; s++) {
        const source = sources[s];
        if (source.delay > 0) {
          source.delay -= WAVE_STEP;
          sources[keep++] = source;
          continue;
        }
        const freq = source.frequency || RIPPLE.sourceFrequency;
        const envelope = M.sin((M.PI * source.time) / source.duration);
        const rate = M.cos(TAU * freq * source.time) * TAU * RIPPLE.sourceFrequency;
        const radius = RIPPLE.sourceRadius * source.radiusScale;
        const inv2r2 = 1 / (2 * radius * radius);
        const gain = RIPPLE.sourceAmplitude * source.amplitudeScale * envelope * rate * WAVE_STEP;
        const reachColumns = M.ceil((radius * 3) / cellWidth);
        const reachRows = M.ceil((radius * 3) / cellHeight);
        const r0 = M.max(0, source.row - reachRows);
        const r1 = M.min(rows - 1, source.row + reachRows);
        const c0 = M.max(0, source.column - reachColumns);
        const c1 = M.min(columns - 1, source.column + reachColumns);
        if (r0 < actR0) actR0 = r0;
        if (r1 > actR1) actR1 = r1;
        if (c0 < actC0) actC0 = c0;
        if (c1 > actC1) actC1 = c1;
        for (let r = r0; r <= r1; r++) {
          const dy = (r - source.row) * cellHeight;
          const dy2 = dy * dy;
          const rowBase = r * columns;
          for (let c = c0; c <= c1; c++) {
            const dx = (c - source.column) * cellWidth;
            const i = rowBase + c;
            let v = height[i] + gain * M.exp(-(dx * dx + dy2) * inv2r2);
            const av = v < 0 ? -v : v;
            if (av > knee) v = (v < 0 ? -1 : 1) * (knee + span * M.tanh((av - knee) / span));
            height[i] = v;
          }
        }
        source.time += WAVE_STEP;
        if (source.time < source.duration) sources[keep++] = source;
      }
      sources.length = keep;
    }
    function step() {
      let peak = 0;
      if (actC0 <= actC1 && actR0 <= actR1) {
        const rStart = M.max(0, actR0 - 1);
        const rEnd = M.min(rows - 1, actR1 + 1);
        const cStart = M.max(0, actC0 - 1);
        const cEnd = M.min(columns - 1, actC1 + 1);
        const decayMul = 1 - 0.35 * WAVE_STEP;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          const hasAbove = r > 0;
          const hasBelow = r < rows - 1;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const here = height[cell];
            const left = c > 0 ? height[cell - 1] : here;
            const right = c < columns - 1 ? height[cell + 1] : here;
            const above = hasAbove ? height[cell - columns] : here;
            const below = hasBelow ? height[cell + columns] : here;
            const laplacian = (left + right - 2 * here) * invW2 + (above + below - 2 * here) * invH2;
            velocity[cell] += (speedSquared[cell] * laplacian - damping[cell] * velocity[cell]) * WAVE_STEP;
          }
        }
        let nC0 = columns;
        let nC1 = -1;
        let nR0 = rows;
        let nR1 = -1;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const vel = velocity[cell];
            let h = (height[cell] + vel * WAVE_STEP) * decayMul;
            const a = h < 0 ? -h : h;
            const av = vel < 0 ? -vel : vel;
            if (a > peak) peak = a;
            if (a > 1e-5 || av > 5e-5) {
              height[cell] = h;
              if (c < nC0) nC0 = c;
              if (c > nC1) nC1 = c;
              if (r < nR0) nR0 = r;
              if (r > nR1) nR1 = r;
            } else if (h !== 0 || vel !== 0) {
              height[cell] = 0;
              velocity[cell] = 0;
            }
          }
        }
        actC0 = nC0;
        actC1 = nC1;
        actR0 = nR0;
        actR1 = nR1;
      }
      drive();
      if (peak === 0 && actC0 <= actC1) {
        for (let r = actR0; r <= actR1; r++) {
          const rowBase = r * columns;
          for (let c = actC0; c <= actC1; c++) {
            const a = M.abs(height[rowBase + c]);
            if (a > peak) peak = a;
          }
        }
      }
      load *= loadDecay;
      wakeLoad *= wakeLoadDecay;
      moving = sources.length > 0 || peak > REST_HEIGHT;
      if (!moving) {
        if (actC0 <= actC1 && actR0 <= actR1) {
          for (let r = actR0; r <= actR1; r++) {
            const s = r * columns + actC0;
            const e = r * columns + actC1 + 1;
            height.fill(0, s, e);
            velocity.fill(0, s, e);
          }
        } else {
          height.fill(0);
          velocity.fill(0);
        }
        speedSquared.fill(0);
        load = 0;
        wakeLoad = 0;
        baseSpeedPrimed = false;
        actC0 = columns;
        actC1 = -1;
        actR0 = rows;
        actR1 = -1;
      }
    }
    return {
      height,
      active: () => moving,
      disturb(column, row, opts) {
        if (columns <= 0 || rows <= 0) return;
        if (!fin(column) || !fin(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const hasOpts = opts && typeof opts === 'object';
        if (hasOpts && opts.wake) {
          raiseWakeSpeeds(c, r, fin(opts.speedNorm) ? M.max(0, M.min(1, opts.speedNorm)) : 0.5);
        } else {
          raiseSpeeds(c, r);
        }
        const duration = hasOpts && fin(opts.duration) && opts.duration > 0
          ? opts.duration
          : (2 + M.floor(random() * 2)) / RIPPLE.sourceFrequency;
        const radiusScale = hasOpts && fin(opts.radiusScale) && opts.radiusScale > 0
          ? opts.radiusScale
          : 0.78 + random() * 0.92;
        const baseAmp = hasOpts && fin(opts.amplitudeScale)
          ? M.max(0, opts.amplitudeScale)
          : 0.78 + random() * 0.72;
        const frequency = hasOpts && fin(opts.frequency) && opts.frequency > 0
          ? opts.frequency
          : RIPPLE.sourceFrequency;
        const loadWeight = hasOpts && fin(opts.loadWeight)
          ? M.max(0, opts.loadWeight)
          : 1;
        const delay = hasOpts && fin(opts.delay) && opts.delay > 0
          ? opts.delay
          : 0;
        sources.push({
          column: c,
          row: r,
          time: 0,
          delay,
          duration,
          radiusScale,
          amplitudeScale: baseAmp * injectGain(),
          frequency,
          skimmer: false,
        });
        load += loadWeight;
        moving = true;
      },
      skimmer(column, row, speedNorm = 0.5) {
        if (columns <= 0 || rows <= 0) return;
        if (!fin(column) || !fin(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const s = fin(Number(speedNorm)) ? M.max(0, M.min(1, Number(speedNorm))) : 0.5;
        raiseWakeSpeeds(c, r, s);
        const amp = (0.048 + 0.088 * s) * skimmerGain();
        const last = sources.length > 0 ? sources[sources.length - 1] : null;
        if (last && last.skimmer && M.abs(last.column - c) <= 2 && M.abs(last.row - r) <= 2 && last.time < 0.036) {
          last.column = c;
          last.row = r;
          last.amplitudeScale = M.min(0.145, M.max(last.amplitudeScale, amp));
          moving = true;
          return;
        }
        if (sources.length >= 24) {
          const dropIdx = sources.findIndex((src) => src.skimmer);
          if (dropIdx >= 0) sources.splice(dropIdx, 1);
        }
        const duration = 0.105;
        sources.push({
          column: c,
          row: r,
          time: 0,
          duration,
          radiusScale: 0.52,
          amplitudeScale: amp,
          frequency: 1.5 / duration,
          skimmer: true,
        });
        wakeLoad = Math.min(2.4, wakeLoad + 0.28);
        moving = true;
      },
      advance(seconds) {
        behind += Math.min(seconds, MAX_ADVANCE);
        while (behind >= WAVE_STEP) {
          step();
          behind -= WAVE_STEP;
        }
      },
    };
  }
  function parseCssColorToRgb(cssColor) {
    const s = String(cssColor || '').trim();
    if (!s) return null;
    if (s[0] === '#') {
      const hex = s.slice(1);
      if (hex.length === 3) {
        return [parseInt(hex[0] + hex[0], 16), parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16)];
      }
      if (hex.length >= 6) {
        return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
      }
    }
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (m) return [Math.round(Number(m[1])), Math.round(Number(m[2])), Math.round(Number(m[3]))];
    return null;
  }
  const VERTEX_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D cells;
uniform sampler2D atlas;
uniform vec2 size;
uniform vec2 grid;
uniform vec2 cellPixels;
uniform vec2 atlasCell;
uniform float glyphCount;
uniform vec3 ink;
uniform vec3 wave;
uniform vec4 aura;
uniform vec4 optics;
uniform float auraLift;
uniform float auraPhase;
uniform float lightMode;
uniform vec4 neb0;
uniform vec4 neb1;
uniform vec4 neb2;
uniform vec4 nebOpt;
uniform float nebulaLift;
uniform float spectrumMode;
out vec4 color;
const vec3 C0=vec3(66.,133.,244.)/255.,I1=vec3(155.,114.,203.)/255.,C2=vec3(234.,67.,53.)/255.,A0=vec3(251.,188.,4.)/255.,L0=vec3(37.,99.,235.)/255.,L1=vec3(124.,58.,237.)/255.,L3=vec3(217.,119.,6.)/255.;
vec3 spectrum(float t,float lt,float md){
float f=fract(t)*4.;
vec3 c0=C0,c1=I1,c2=C2,c3=A0,l0=L0,l1=L1,l2=C2,l3=L3;
if(md>7.5){c0=l0=vec3(.549,.353,.169);c1=l1=vec3(.706,.506,.271);c2=l2=vec3(.847,.675,.447);c3=l3=vec3(.957,.871,.753);}
else if(md>6.5){c0=l0=vec3(.22,.741,.973);c1=l1=vec3(.192,.361,.922);c2=l2=vec3(.545,.361,.965);c3=vec3(.729,.902,.992);l3=vec3(.388,.4,.945);}
else if(md>5.5){c0=vec3(.984,.443,.522);c1=vec3(.984,.749,.141);c2=vec3(.204,.827,.6);c3=vec3(.22,.741,.973);l0=vec3(.957,.4,.596);l1=vec3(.98,.596,.408);l2=vec3(.267,.808,.761);l3=vec3(.573,.431,.973);}
else if(md>4.5){c0=vec3(.392,.455,.545);c1=vec3(.58,.639,.722);c2=vec3(.796,.835,.882);c3=vec3(.945,.961,.976);l0=vec3(.118,.161,.231);l1=vec3(.2,.255,.333);l2=vec3(.278,.333,.412);l3=vec3(.392,.455,.545);}
else if(md>3.5){c0=vec3(.573,.251,.055);c1=vec3(.851,.467,.024);c2=vec3(.949,.722,.294);c3=vec3(.992,.902,.541);l0=vec3(.471,.208,.059);l1=vec3(.706,.325,.035);l2=vec3(.851,.467,.024);l3=vec3(.918,.345,.047);}
else if(md>2.5){c0=vec3(.357,.129,.714);c1=vec3(.545,.361,.965);c2=vec3(.647,.541,.973);c3=vec3(.867,.839,.996);l0=vec3(.298,.114,.584);l1=vec3(.427,.157,.851);l2=vec3(.486,.227,.929);l3=vec3(.576,.2,.918);}
else if(md>1.5){c0=vec3(.106,.286,.698);c1=vec3(.192,.525,1.);c2=vec3(.361,.776,.988);c3=vec3(.549,.878,1.);l0=vec3(.114,.306,.847);l1=vec3(.145,.388,.922);l2=vec3(.008,.518,.78);l3=vec3(.22,.741,.973);}
else if(md>.5){c0=vec3(.58,.29,.204);c1=vec3(.851,.467,.341);c2=vec3(.933,.608,.478);c3=vec3(.965,.741,.376);l0=vec3(.604,.204,.071);l1=vec3(.761,.349,.204);l2=vec3(.851,.467,.341);l3=vec3(.851,.467,.024);}
vec3 d,l;
if(f<1.){d=mix(c0,c1,f);l=mix(l0,l1,f);}
else if(f<2.){d=mix(c1,c2,f-1.);l=mix(l1,l2,f-1.);}
else if(f<3.){d=mix(c2,c3,f-2.);l=mix(l2,l3,f-2.);}
else{d=mix(c3,c0,f-3.);l=mix(l3,l0,f-3.);}
return mix(d,l,lt);
}
void main(){
vec2 ps=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),cl=min(floor(ps/cellPixels),grid-1.);
vec4 dt=texelFetch(cells,ivec2(cl),0);
if(dt.g<=0.){color=vec4(0.);return;}
vec2 lc=ps-cl*cellPixels;
float gl=floor(dt.r*255.+.5),cv=texture(atlas,vec2(gl*atlasCell.x+lc.x*atlasCell.x/cellPixels.x,lc.y*atlasCell.y/cellPixels.y)/vec2(glyphCount*atlasCell.x,atlasCell.y)).a;
if(cv<=.001){color=vec4(0.);return;}
vec3 rgb=mix(ink,wave,dt.b);
float al=dt.g,pk=floor(dt.a*255.+.5),lv=floor(pk/32.),pA=lv/7.,hu=(pk-lv*32.)/32.,wA=0.;
vec3 aR=C0;
if(aura.w>.001){vec2 rl=ps-aura.xy;float ar=max(1.,aura.z);if(abs(rl.x)<ar&&abs(rl.y)<ar){float d2=dot(rl,rl);if(d2<ar*ar){float rN=sqrt(d2)/ar,u=1.-rN,s=u*u*(3.-2.*u);wA=s*(.35+.65*s);aR=spectrum(atan(rl.y,rl.x+1e-5)*.15915494+.5-rN*.45+auraPhase,lightMode,spectrumMode);}}}
float wN=0.;vec3 nA=vec3(0.);
for(int i=0;i<3;i++){vec4 nb=i==0?neb0:(i==1?neb1:neb2);float nh=i==0?nebOpt.x:(i==1?nebOpt.y:nebOpt.z);if(nb.w>.001){vec2 nr=ps-nb.xy;float rd=max(1.,nb.z);if(abs(nr.x)<rd&&abs(nr.y)<rd){float n2=dot(nr,nr);if(n2<rd*rd){float rn=sqrt(n2)/rd,u=1.-rn,s=u*u*(3.-2.*u),wi=s*(.3+.7*s)*nb.w;wN+=wi;nA+=spectrum(nh+atan(nr.y,nr.x+1e-5)*.15915494*.22-rn*.26,lightMode,spectrumMode)*wi;}}}}
vec3 nR=wN>1e-4?nA/wN:C0;
float wNC=min(1.,wN),nT=wNC*nebOpt.w,aT=wA*optics.x*aura.w,pT=pA*optics.y*optics.w*(.88+.12*wA),tt=aT+pT+nT;
if(lightMode>.5)al=min(.88,al*(1.+(auraLift+.72)*wA*aura.w+pT*.62+nebulaLift*.66*wNC));
else if(wA>0.||wNC>0.)al=min(1.,al*(1.+auraLift*wA*aura.w+nebulaLift*wNC));
if(tt>1e-4){float mx=mix(min(optics.z,tt),min(.96,min(optics.z,tt)*1.36),lightMode);rgb=mix(rgb,(aR*aT+spectrum(hu,lightMode,spectrumMode)*pT+nR*nT)/tt,mx);}
float a=al*cv;color=vec4(rgb*a,a);
}`;
  function readAura(palette) {
    const cfg = palette.aura && palette.aura.active ? palette.aura : null;
    return {
      x: cfg ? Number(cfg.x || 0) : 0,
      y: cfg ? Number(cfg.y || 0) : 0,
      radius: cfg ? Math.max(1, Number(cfg.radius || 230)) : 230,
      strength: cfg ? Math.max(0, Math.min(1, Number(cfg.strength ?? 1))) : 0,
    };
  }
  function createWebGL2Renderer(canvas, columns, rows) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return null;
    const atlasCanvas = canvas.ownerDocument.createElement('canvas');
    const atlasContext = atlasCanvas.getContext('2d');
    if (!atlasContext) return null;
    const data = new Uint8Array(columns * rows * 4);
    let program, cellTexture, atlasTexture, uniforms, atlasKey = '';
    function compile(type, source) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader compile error');
      return sh;
    }
    function createTex(unit, filter) {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    }
    function build() {
      program = gl.createProgram();
      const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (typeof gl.deleteShader === 'function') {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'program link error');
      gl.useProgram(program);
      uniforms = {};
      for (const name of ['cells', 'atlas', 'size', 'grid', 'cellPixels', 'atlasCell', 'glyphCount', 'ink', 'wave', 'aura', 'optics', 'auraLift', 'auraPhase', 'lightMode', 'neb0', 'neb1', 'neb2', 'nebOpt', 'nebulaLift', 'spectrumMode']) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }
      cellTexture = createTex(0, gl.NEAREST);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, columns, rows);
      atlasTexture = createTex(1, gl.LINEAR);
      gl.uniform1i(uniforms.cells, 0);
      gl.uniform1i(uniforms.atlas, 1);
      atlasKey = '';
    }
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey) return;
      const width = Math.ceil(RIPPLE.cellWidth * dpr);
      const height = Math.ceil(RIPPLE.cellHeight * dpr);
      atlasCanvas.width = width * GLYPHS.length;
      atlasCanvas.height = height;
      atlasContext.setTransform(width / RIPPLE.cellWidth, 0, 0, height / RIPPLE.cellHeight, 0, 0);
      atlasContext.clearRect(0, 0, RIPPLE.cellWidth * GLYPHS.length, RIPPLE.cellHeight);
      atlasContext.font = `${RIPPLE.fontSize}px ${font}`;
      atlasContext.textBaseline = 'middle';
      atlasContext.textAlign = 'center';
      atlasContext.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) {
        atlasContext.fillText(GLYPHS[i], i * RIPPLE.cellWidth + RIPPLE.cellWidth / 2, RIPPLE.cellHeight / 2);
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.uniform2f(uniforms.atlasCell, width, height);
      gl.uniform1f(uniforms.glyphCount, GLYPHS.length);
      atlasKey = key;
    }
    build();
    return {
      mode: 'webgl2',
      data,
      build,
      draw(palette, dpr, uploadCells = true) {
        buildAtlas(palette.fontFamily, dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.size, canvas.width, canvas.height);
        gl.uniform2f(uniforms.grid, columns, rows);
        gl.uniform2f(uniforms.cellPixels, RIPPLE.cellWidth * dpr, RIPPLE.cellHeight * dpr);
        gl.uniform3f(uniforms.ink, palette.ink[0] / 255, palette.ink[1] / 255, palette.ink[2] / 255);
        gl.uniform3f(uniforms.wave, palette.wave[0] / 255, palette.wave[1] / 255, palette.wave[2] / 255);
        const aura = readAura(palette);
        const amb = Number.isFinite(Number(palette.ambientIntensity)) ? Math.max(0, Math.min(1, Number(palette.ambientIntensity))) : 1;
        const specCode = Number(palette.spectrumCode ?? 0);
        gl.uniform4f(uniforms.aura, aura.x * dpr, aura.y * dpr, aura.radius * dpr, aura.strength * amb);
        gl.uniform4f(uniforms.optics, RIPPLE.auraTint * (specCode === 5 ? 0.55 : 1), RIPPLE.prismTint * (specCode === 5 ? 0.45 : 1), RIPPLE.prismCap, palette.prismStrength);
        gl.uniform1f(uniforms.auraLift, RIPPLE.auraLift * amb);
        gl.uniform1f(uniforms.auraPhase, palette.auraPhase || 0);
        gl.uniform1f(uniforms.lightMode, palette.dark === false ? 1 : 0);
        gl.uniform1f(uniforms.spectrumMode, specCode);
        const neb = palette.nebula;
        const n0 = neb && neb[0];
        const n1 = neb && neb[1];
        const n2 = neb && neb[2];
        gl.uniform4f(uniforms.neb0, n0 ? n0.x * dpr : 0, n0 ? n0.y * dpr : 0, n0 ? n0.radius * dpr : 1, n0 ? n0.strength * amb : 0);
        gl.uniform4f(uniforms.neb1, n1 ? n1.x * dpr : 0, n1 ? n1.y * dpr : 0, n1 ? n1.radius * dpr : 1, n1 ? n1.strength * amb : 0);
        gl.uniform4f(uniforms.neb2, n2 ? n2.x * dpr : 0, n2 ? n2.y * dpr : 0, n2 ? n2.radius * dpr : 1, n2 ? n2.strength * amb : 0);
        gl.uniform4f(uniforms.nebOpt, n0 ? n0.hue : 0, n1 ? n1.hue : 0, n2 ? n2.hue : 0, RIPPLE.nebulaTint * amb * (specCode === 5 ? 0.45 : 1));
        gl.uniform1f(uniforms.nebulaLift, RIPPLE.nebulaLift * amb);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, cellTexture);
        if (uploadCells !== false) {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, columns, rows, gl.RGBA, gl.UNSIGNED_BYTE, data);
        }
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.deleteProgram(program);
        gl.deleteTexture(cellTexture);
        gl.deleteTexture(atlasTexture);
      },
    };
  }
  const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  function create2DRenderer(canvas, columns, rows) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const doc = canvas.ownerDocument;
    const atlas = doc && doc.createElement ? doc.createElement('canvas') : null;
    const atlasCtx = atlas ? atlas.getContext('2d', { willReadFrequently: true }) : null;
    if (!atlasCtx) return null;
    const data = new Uint8Array(columns * rows * 4);
    const auraTintRgb = [0, 0, 0];
    const prismTintRgb = [0, 0, 0];
    const nebSampleRgb = [0, 0, 0];
    const nebLobeScaled = [
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
    ];
    let mask = null;
    let atlasKey = '';
    let gw = 1;
    let gh = 1;
    let image = null;
    let pixels = null;
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey && mask) return;
      const { cellWidth, cellHeight } = RIPPLE;
      gw = Math.max(1, Math.ceil(cellWidth * dpr));
      gh = Math.max(1, Math.ceil(cellHeight * dpr));
      atlas.width = gw * GLYPHS.length;
      atlas.height = gh;
      atlasCtx.setTransform(gw / cellWidth, 0, 0, gh / cellHeight, 0, 0);
      atlasCtx.clearRect(0, 0, cellWidth * GLYPHS.length, cellHeight);
      atlasCtx.font = `${RIPPLE.fontSize}px ${font}`;
      atlasCtx.textBaseline = 'middle';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) {
        atlasCtx.fillText(GLYPHS[i], i * cellWidth + cellWidth / 2, cellHeight / 2);
      }
      const src = atlasCtx.getImageData(0, 0, atlas.width, gh).data;
      const stride = atlas.width;
      mask = new Uint8Array(GLYPHS.length * gw * gh);
      for (let g = 0; g < GLYPHS.length; g++) {
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            mask[(g * gh + y) * gw + x] = src[(y * stride + g * gw + x) * 4 + 3];
          }
        }
      }
      atlasKey = key;
    }
    function ensureImage() {
      if (!image || image.width !== canvas.width || image.height !== canvas.height) {
        image = ctx.createImageData(Math.max(1, canvas.width), Math.max(1, canvas.height));
        pixels = new Uint32Array(image.data.buffer);
      }
    }
    return {
      mode: '2d',
      data,
      build() { atlasKey = ''; },
      draw(palette, dpr) {
        buildAtlas(palette.fontFamily, dpr);
        ensureImage();
        pixels.fill(0);
        const W = image.width;
        const H = image.height;
        const ink = palette.ink;
        const wave = palette.wave;
        const isLight = palette.dark === false;
        const amb = Number.isFinite(Number(palette.ambientIntensity)) ? Math.max(0, Math.min(1, Number(palette.ambientIntensity))) : 1;
        const specCode = Number(palette.spectrumCode ?? 0);
        const aura = readAura(palette);
        const auraStrength = aura.strength * amb;
        const auraOn = auraStrength > 0.001;
        const auraPhase = palette.auraPhase || 0;
        const ax = aura.x * dpr;
        const ay = aura.y * dpr;
        const ar = aura.radius * dpr;
        const ar2 = ar * ar;
        const nebSrc = amb > 0.001 ? palette.nebula : null;
        let nebActiveCount = 0;
        for (let i = 0; i < 3; i++) {
          const srcLobe = nebSrc && nebSrc[i];
          const dstLobe = nebLobeScaled[i];
          if (srcLobe && srcLobe.strength * amb > 0.001) {
            dstLobe.x = srcLobe.x * dpr;
            dstLobe.y = srcLobe.y * dpr;
            dstLobe.r = Math.max(1, srcLobe.radius * dpr);
            dstLobe.r2 = dstLobe.r * dstLobe.r;
            dstLobe.s = srcLobe.strength * amb;
            dstLobe.hue = srcLobe.hue;
            nebActiveCount++;
          } else {
            dstLobe.s = 0;
          }
        }
        const auraTintScale = RIPPLE.auraTint * (specCode === 5 ? 0.55 : 1);
        const nebTintScale = RIPPLE.nebulaTint * amb * (specCode === 5 ? 0.45 : 1);
        const nebLiftScale = RIPPLE.nebulaLift * amb;
        const prismGain = RIPPLE.prismTint * palette.prismStrength * (specCode === 5 ? 0.45 : 1);
        const stepX = RIPPLE.cellWidth * dpr;
        const stepY = RIPPLE.cellHeight * dpr;
        const cellArea = gw * gh;
        for (let r = 0; r < rows; r++) {
          const dy0 = Math.round(r * stepY);
          if (dy0 >= H) break;
          const hRows = Math.min(gh, H - dy0);
          const cyPx = r * stepY + stepY / 2;
          const py = cyPx - ay;
          const py2 = py * py;
          const ndy0 = cyPx - nebLobeScaled[0].y;
          const ndy1 = cyPx - nebLobeScaled[1].y;
          const ndy2 = cyPx - nebLobeScaled[2].y;
          const ndy02 = ndy0 * ndy0;
          const ndy12 = ndy1 * ndy1;
          const ndy22 = ndy2 * ndy2;
          for (let c = 0; c < columns; c++) {
            const at = (r * columns + c) * 4;
            let alpha = data[at + 1] / 255;
            if (alpha <= 0) continue;
            const mixT = data[at + 2] / 255;
            let cr = ink[0] + (wave[0] - ink[0]) * mixT;
            let cg = ink[1] + (wave[1] - ink[1]) * mixT;
            let cb = ink[2] + (wave[2] - ink[2]) * mixT;
            const packed = data[at + 3];
            const cxPx = c * stepX + stepX / 2;
            let wAura = 0;
            let auraT = 0;
            let auraHue = 0;
            if (auraOn) {
              const px = cxPx - ax;
              const d2 = px * px + py2;
              if (d2 < ar2) {
                const rNorm = Math.sqrt(d2) / ar;
                const u = 1 - rNorm;
                const s = u * u * (3 - 2 * u);
                wAura = s * (0.35 + 0.65 * s);
                auraT = wAura * auraTintScale * auraStrength;
                const ang = Math.atan2(py, px + 1e-5) / TAU + 0.5;
                auraHue = ang - rNorm * 0.45 + auraPhase;
              }
            }
            let wNeb = 0;
            let nebR = 0;
            let nebG = 0;
            let nebB = 0;
            if (nebActiveCount > 0) {
              for (let i = 0; i < 3; i++) {
                const lb = nebLobeScaled[i];
                if (lb.s <= 0) continue;
                const ndx = cxPx - lb.x;
                const ndy = i === 0 ? ndy0 : (i === 1 ? ndy1 : ndy2);
                const nd2 = ndx * ndx + (i === 0 ? ndy02 : (i === 1 ? ndy12 : ndy22));
                if (nd2 < lb.r2) {
                  const rn = Math.sqrt(nd2) / lb.r;
                  const u = 1 - rn;
                  const s = u * u * (3 - 2 * u);
                  const wi = s * (0.30 + 0.70 * s) * lb.s;
                  const nang = Math.atan2(ndy, ndx + 1e-5) / TAU;
                  spectrumRgb(lb.hue + nang * 0.22 - rn * 0.26, nebSampleRgb, !isLight, specCode);
                  wNeb += wi;
                  nebR += nebSampleRgb[0] * wi;
                  nebG += nebSampleRgb[1] * wi;
                  nebB += nebSampleRgb[2] * wi;
                }
              }
            }
            const wNebC = wNeb > 1 ? 1 : wNeb;
            const nebT = wNebC * nebTintScale;
            const prismT = packed > 31 ? ((packed >> 5) / PRISM_LEVELS) * prismGain * (0.88 + 0.12 * wAura) : 0;
            if (isLight) {
              alpha = Math.min(0.88, alpha * (1 + (RIPPLE.auraLift + 0.72) * wAura * auraStrength + prismT * 0.62 + nebLiftScale * 0.66 * wNebC));
            } else if (wAura > 0 || wNebC > 0) {
              alpha = Math.min(1, alpha * (1 + RIPPLE.auraLift * wAura * auraStrength + nebLiftScale * wNebC));
            }
            const total = auraT + prismT + nebT;
            if (total > 0.0001) {
              const capped = Math.min(RIPPLE.prismCap, total);
              const mixAmt = isLight ? Math.min(0.96, capped * 1.36) : capped;
              if (auraT > 0) spectrumRgb(auraHue, auraTintRgb, !isLight, specCode);
              if (prismT > 0) spectrumRgb((packed & 31) / HUE_LEVELS, prismTintRgb, !isLight, specCode);
              const nr = wNeb > 0.0001 ? nebR / wNeb : 0;
              const ng = wNeb > 0.0001 ? nebG / wNeb : 0;
              const nb = wNeb > 0.0001 ? nebB / wNeb : 0;
              const tr = (auraTintRgb[0] * auraT + prismTintRgb[0] * prismT + nr * nebT) / total;
              const tg = (auraTintRgb[1] * auraT + prismTintRgb[1] * prismT + ng * nebT) / total;
              const tb = (auraTintRgb[2] * auraT + prismTintRgb[2] * prismT + nb * nebT) / total;
              cr += (tr - cr) * mixAmt;
              cg += (tg - cg) * mixAmt;
              cb += (tb - cb) * mixAmt;
            }
            const a8 = Math.round(alpha * 256);
            const R = Math.round(cr) & 255;
            const G = Math.round(cg) & 255;
            const B = M.round(cb) & 255;
            const rgb = LITTLE_ENDIAN ? (B << 16) | (G << 8) | R : (R << 24) | (G << 16) | (B << 8);
            const dx0 = M.round(c * stepX);
            if (dx0 >= W) continue;
            const wCols = M.min(gw, W - dx0);
            const m0 = (data[at] % GLYPHS.length) * cellArea;
            let o = dy0 * W + dx0;
            for (let y = 0, m = m0; y < hRows; y++, m += gw, o += W) {
              for (let x = 0; x < wCols; x++) {
                const v = mask[m + x];
                if (v === 0) continue;
                const av = (v * a8) >> 8;
                pixels[o + x] = LITTLE_ENDIAN ? ((av << 24) | rgb) >>> 0 : (rgb | av) >>> 0;
              }
            }
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
  }
  function normalizeZones(zones) {
    if (!Array.isArray(zones)) return [];
    const out = [];
    for (const z of zones) {
      if (!z) continue;
      const x = Number(z.x);
      const y = Number(z.y);
      const w = Number(z.w ?? z.width);
      const h = Number(z.h ?? z.height);
      if (![x, y, w, h].every(fin) || w <= 0 || h <= 0) continue;
      out.push({
        x,
        y,
        w,
        h,
        alpha: fin(Number(z.alpha)) ? M.max(0, M.min(1, Number(z.alpha))) : RIPPLE.calmAlpha,
        feather: fin(Number(z.feather)) ? M.max(1, Number(z.feather)) : RIPPLE.calmFeather,
      });
    }
    return out;
  }
  function zonesKey(list) {
    let key = '';
    for (const z of list) key += `${M.round(z.x)},${M.round(z.y)},${M.round(z.w)},${M.round(z.h)},${z.alpha},${z.feather};`;
    return key;
  }
  function clampFinite(val, fallback, min, max) {
    const n = Number(val);
    return fin(n) ? M.max(min, M.min(max, n)) : fallback;
  }
  function isCanvasDocHidden(canvas) {
    const owner = canvas && canvas.ownerDocument;
    if (owner && typeof owner.hidden === 'boolean') return owner.hidden;
    return typeof document !== 'undefined' && Boolean(document && document.hidden === true);
  }
  function createGlyphField(canvas, columns, rows, waves, options) {
    const force2D = typeof globalThis !== 'undefined' && globalThis.__agRippleForce2D === true;
    const renderer = (columns > 0 && rows > 0)
      ? ((force2D ? null : createWebGL2Renderer(canvas, columns, rows)) || create2DRenderer(canvas, columns, rows))
      : null;
    const { cellWidth, cellHeight } = RIPPLE;
    const cells = columns * rows;
    const glow = new Float32Array(cells);
    const patch = new Float32Array(cells);
    const glyphs = new Uint8Array(cells);
    const edge = new Float32Array(cells);
    const mask = new Float32Array(cells);
    const breathSin = new Float32Array(cells);
    const breathCos = new Float32Array(cells);
    const wasLit = new Uint8Array(cells);
    let lastIdleRefreshMs = -Infinity;
    let lastIdleDark = null;
    const cloudColumns = new Map();
    const nebulaState = [
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
    ];
    const effective = { dark: true, ink: [0, 0, 0], wave: [0, 0, 0], fontFamily: 'monospace', aura: null, nebula: nebulaState, prismStrength: 1, auraPhase: 0, ambientIntensity: 1, spectrumCode: 0 };
    let lastNebulaEnabled = true;
    let instanceZones = normalizeZones(options && options.calmZones);
    let appliedKey = null;
    let lastZonesRef = null;
    let lastZonesNormalized = [];
    let lastTick = -1;
    let lastDraw = -Infinity;
    let glowing = false;
    let prismBurst = 0;
    let stale = true;
    const colClouds = new Array(M.max(0, columns));
    const featherCols = M.max(1, columns * RIPPLE.edgeFeather);
    const featherRows = M.max(1, rows * RIPPLE.edgeFeather);
    for (let row = 0; row < rows; row++) {
      const y = row * cellHeight + cellHeight / 2;
      const ey = smooth((M.min(row, rows - 1 - row) + 0.5) / featherRows);
      const rowBase = row * columns;
      for (let column = 0; column < columns; column++) {
        const cell = rowBase + column;
        const x = column * cellWidth + cellWidth / 2;
        patch[cell] = patchClear(x, y);
        const ex = smooth((M.min(column, columns - 1 - column) + 0.5) / featherCols);
        edge[cell] = ex * ey;
        mask[cell] = edge[cell];
        const phase = fractalNoise(x / RIPPLE.breathScale + 53, y / RIPPLE.breathScale + 71) * TAU * 1.7;
        breathSin[cell] = M.sin(phase);
        breathCos[cell] = M.cos(phase);
      }
    }
    function applyZones(list) {
      const key = zonesKey(list);
      if (key === appliedKey) return;
      appliedKey = key;
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const x = column * cellWidth + cellWidth / 2;
          let calm = 1;
          for (let i = 0; i < list.length; i++) {
            const z = list[i];
            const dx = M.max(z.x - x, 0, x - (z.x + z.w));
            const dy = M.max(z.y - y, 0, y - (z.y + z.h));
            const signed = dx > 0 || dy > 0
              ? M.sqrt(dx * dx + dy * dy)
              : -M.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y);
            if (signed >= z.feather) continue;
            const inset = z.feather * 0.35;
            const t = smooth((signed + inset) / (z.feather + inset));
            const f = z.alpha + (1 - z.alpha) * t;
            if (f < calm) calm = f;
          }
          mask[cell] = edge[cell] * calm;
        }
      }
      stale = true;
    }
    function resolveZones(palette) {
      const source = palette && Array.isArray(palette.calmZones) ? palette.calmZones : null;
      if (!source) return instanceZones;
      if (source !== lastZonesRef) {
        lastZonesRef = source;
        lastZonesNormalized = normalizeZones(source);
      }
      return lastZonesNormalized;
    }
    function onContextLost(e) { e.preventDefault(); }
    function onContextRestored() {
      if (renderer) renderer.build();
      stale = true;
    }
    if (canvas && canvas.addEventListener) {
      canvas.addEventListener('webglcontextlost', onContextLost);
      canvas.addEventListener('webglcontextrestored', onContextRestored);
    }
    function tickAt(now, still) {
      return still ? 0 : M.floor((now / 1000) * RIPPLE.changeRate);
    }
    function cloudColumn(absolute) {
      let col = cloudColumns.get(absolute);
      if (!col) {
        col = new Float32Array(rows);
        for (let row = 0; row < rows; row++) {
          col[row] = cloudClear(absolute * cellWidth + cellWidth / 2, row * cellHeight + cellHeight / 2);
        }
        cloudColumns.set(absolute, col);
      }
      return col;
    }
    function prepareEffective(palette, seconds, still) {
      const dark = palette.dark !== false;
      const rawSpec = palette.spectrum ?? palette.accentTone ?? palette.accent;
      const specCode =
        rawSpec !== undefined && rawSpec !== null
          ? resolveHorizonSpectrumCode(rawSpec)
          : detectHostSpectrumCode(canvas, dark);
      const ambient =
        palette.ambientIntensity !== undefined
          ? clampFinite(palette.ambientIntensity, 1, 0, 1)
          : 1;
      const ink = palette.ink || [146, 148, 156];
      const wave = palette.wave || [214, 218, 228];
      const useCoolLightMix = !dark && (specCode === 0 || specCode === 2);
      const mix = useCoolLightMix ? RIPPLE.lightCoolMix : 0;
      for (let i = 0; i < 3; i++) {
        effective.ink[i] = M.round(ink[i] + (RIPPLE.lightInkCool[i] - ink[i]) * mix);
        effective.wave[i] = M.round(wave[i] + (RIPPLE.lightWaveCool[i] - wave[i]) * mix * 0.65);
      }
      effective.dark = dark;
      effective.fontFamily = palette.fontFamily || 'monospace';
      effective.aura = ambient <= 0.001 ? null : (palette.aura || null);
      effective.ambientIntensity = ambient;
      effective.spectrumCode = specCode;
      if (palette.nebula === false || ambient <= 0.001) {
        effective.nebula = null;
        lastNebulaEnabled = false;
      } else {
        effective.nebula = computeNebulaLobes(seconds, columns * cellWidth, rows * cellHeight, Boolean(still), nebulaState);
        lastNebulaEnabled = true;
      }
      const ps = Number(palette.prismStrength ?? (palette.aura && palette.aura.active ? palette.aura.strength : 1));
      effective.prismStrength = (fin(ps) ? M.max(0, M.min(1, ps)) : 1) * ambient;
      const ph = fin(Number(palette.auraPhase)) ? Number(palette.auraPhase) : seconds * 0.12;
      effective.auraPhase = ph - M.floor(ph);
      return effective;
    }
    function isFieldBusy() {
      return Boolean(waves && waves.active()) || glowing || prismBurst > 0;
    }
    return {
      mode: renderer ? renderer.mode : 'none',
      invalidate() { stale = true; },
      setCalmZones(zones) {
        instanceZones = normalizeZones(zones);
        stale = true;
      },
      busy: isFieldBusy,
      isSettled: () => !isFieldBusy(),
      triggerLiftoffBurst(normX = 0.5, normY = 0.62) {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const nx = clampFinite(normX, 0.5, 0, 1);
        const ny = clampFinite(normY, 0.62, 0, 1);
        const col = M.max(0, M.min(columns - 1, M.round(nx * (columns - 1))));
        const row = M.max(0, M.min(rows - 1, M.round(ny * (rows - 1))));
        waves.disturb(col, row, {
          amplitudeScale: 1.55,
          radiusScale: 1.45,
          duration: 0.42,
          frequency: 6.4,
          loadWeight: 0.22,
        });
        waves.disturb(col, M.max(0, row - 1), {
          amplitudeScale: 1.28,
          radiusScale: 2.35,
          duration: 0.56,
          frequency: 4.5,
          delay: 0.035,
          loadWeight: 0.22,
        });
        prismBurst = 1;
        stale = true;
        return true;
      },
      triggerTideSwell() {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const baseRow = M.max(0, rows - 1 - M.min(2, M.floor(rows * 0.06)));
        const anchors = [
          { nx: 0.5, delay: 0, amp: 0.78, rad: 1.32, dur: 0.62, freq: 3.2 },
          { nx: 0.22, delay: 0.07, amp: 0.66, rad: 1.18, dur: 0.6, freq: 3.1 },
          { nx: 0.78, delay: 0.14, amp: 0.66, rad: 1.18, dur: 0.6, freq: 3.1 },
        ];
        for (let i = 0; i < anchors.length; i++) {
          const a = anchors[i];
          const col = M.max(0, M.min(columns - 1, M.round(a.nx * (columns - 1))));
          waves.disturb(col, baseRow, {
            amplitudeScale: a.amp,
            radiusScale: a.rad,
            duration: a.dur,
            frequency: a.freq,
            delay: a.delay,
            loadWeight: 0.16,
          });
        }
        stale = true;
        return true;
      },
      needsDraw(now, still) {
        if (isCanvasDocHidden(canvas)) return false;
        if (stale || isFieldBusy() || tickAt(now, still) !== lastTick) return true;
        if (still || !lastNebulaEnabled) return false;
        return M.abs(now - lastDraw) >= RIPPLE.nebulaFrameMs;
      },
      draw(now, palette, still) {
        if (columns <= 0 || rows <= 0 || isCanvasDocHidden(canvas)) return;
        const rawDt = lastDraw > -Infinity ? M.max(0, (now - lastDraw) / 1000) : 0;
        if (!renderer) {
          // 无渲染上下文时依然准确推进尾迹与爆发增益衰减，防止 busy() 永久卡 true
          if (!waves.active()) {
            glowing = false;
            prismBurst = 0;
          } else if (prismBurst > 0) {
            prismBurst = still ? 0 : prismBurst * M.exp(-M.max(0.016, rawDt) / 0.38);
            if (prismBurst < 0.015) prismBurst = 0;
          }
          lastDraw = now;
          stale = false;
          return;
        }
        applyZones(resolveZones(palette || {}));
        const seconds = still ? 0 : now / 1000;
        const eff = prepareEffective(palette || {}, seconds, still);
        const burst = prismBurst;
        if (burst > 0) {
          eff.prismStrength = M.min(1.35, M.max(eff.prismStrength, 0.96) + 0.34 * burst);
        }
        const tick = tickAt(now, still);
        const waveActive = waves.active();
        const needIdleRefresh =
          stale ||
          tick !== lastTick ||
          eff.dark !== lastIdleDark ||
          renderer.mode !== 'webgl2' ||
          M.abs(now - lastIdleRefreshMs) >= 40;

        if (renderer.mode === 'webgl2' && !needIdleRefresh && !waveActive && !glowing && burst <= 0) {
          renderer.draw(eff, canvas.width / (columns * cellWidth), false);
          lastDraw = now;
          return;
        }

        if (tick !== lastTick) {
          for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
              glyphs[row * columns + column] = glyphIndex(column, row, tick);
            }
          }
        }
        const drift = M.floor((seconds * RIPPLE.cloudDrift) / cellWidth);
        if (needIdleRefresh) {
          for (const abs of cloudColumns.keys()) if (abs < drift) cloudColumns.delete(abs);
          lastIdleRefreshMs = now;
          lastIdleDark = eff.dark;
        }
        const decay = still
          ? 0
          : (rawDt > 0 ? M.exp(-rawDt / RIPPLE.glowDecay) : (waveActive ? 1 : 0.88));
        const idleAlpha = eff.dark ? RIPPLE.idleAlphaDark : RIPPLE.idleAlphaLight;
        const themeScale = eff.dark ? 1 : RIPPLE.lightAlphaScale;
        const omega = (TAU / RIPPLE.breathPeriod) * seconds;
        const bs = M.sin(omega);
        const bc = M.cos(omega);
        const breathHalf = RIPPLE.breathDepth * 0.5;
        const cap = RIPPLE.waveAlphaCap;
        const slopeScale = RIPPLE.prismSlopeScale;
        const prismThreshold = M.min(0.95, M.max(0, RIPPLE.prismThreshold * (1 - 0.38 * burst)));
        const crestScale = 0.78 + 0.34 * burst;
        const bandScale = RIPPLE.prismBands / TAU;
        const invCap = 1 / cap;
        const inv2CellW = 1 / (2 * cellWidth);
        const inv2CellH = 1 / (2 * cellHeight);
        const invPrismSpan = 1 / M.max(1e-4, 1 - prismThreshold);
        const idleThemeScale = idleAlpha * themeScale;
        const height = waves.height;
        const { data } = renderer;
        for (let c = 0; c < columns; c++) {
          colClouds[c] = cloudColumn(c + drift);
        }
        let brightest = 0;
        for (let row = 0; row < rows; row++) {
          const rowBase = row * columns;
          const hasAbove = row > 0;
          const hasBelow = row < rows - 1;
          for (let column = 0; column < columns; column++) {
            const cell = rowBase + column;
            const here = height[cell];
            const prevG = glow[cell];
            if (here === 0 && prevG === 0) {
              if (!needIdleRefresh && wasLit[cell] === 0) continue;
              wasLit[cell] = 0;
              const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
              const alpha = idleThemeScale * colClouds[column][row] * breath * mask[cell];
              const at = cell << 2;
              data[at] = glyphs[cell];
              data[at + 1] = alpha < INVISIBLE_ALPHA ? 0 : (alpha >= 1 ? 255 : (alpha * 255 + 0.5) | 0);
              data[at + 2] = 0;
              data[at + 3] = 0;
              continue;
            }
            const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
            const strength = M.tanh(RIPPLE.waveGain * (here < 0 ? -here : here));
            const decayed = prevG * decay;
            const shown = decayed > strength ? decayed : strength;
            const lit = shown < 0.01 ? 0 : shown;
            glow[cell] = lit;
            wasLit[cell] = lit > 0 ? 1 : 0;
            let alpha = idleAlpha * colClouds[column][row] * breath;
            let packed = 0;
            let waveMix = strength;
            if (lit > 0) {
              if (lit > brightest) brightest = lit;
              const rawRatio = (patch[cell] * (lit * RIPPLE.glowAlpha + strength * RIPPLE.waveAlpha)) * invCap;
              alpha += cap * M.tanh(rawRatio);
              const sBoost = strength * 1.15;
              const lBoost = lit * 0.42;
              const mixRaw = sBoost > lBoost ? sBoost : lBoost;
              waveMix = mixRaw > 1 ? 1 : mixRaw;
              const left = column > 0 ? height[cell - 1] : here;
              const right = column < columns - 1 ? height[cell + 1] : here;
              const above = hasAbove ? height[cell - columns] : here;
              const below = hasBelow ? height[cell + columns] : here;
              const gx = (right - left) * inv2CellW;
              const gy = (below - above) * inv2CellH;
              const slopeG = M.sqrt(gx * gx + gy * gy) * slopeScale;
              const crestG = strength * crestScale;
              const g = slopeG > crestG ? slopeG : crestG;
              if (g > prismThreshold) {
                const amt = smooth((g - prismThreshold) * invPrismSpan);
                const level = M.round(amt * PRISM_LEVELS);
                if (level > 0) {
                  let hue = M.atan2(gy, gx + 1e-6) * bandScale + M.tanh(here * 2.4) * 0.3;
                  hue -= M.floor(hue);
                  packed = (level << 5) | (M.floor(hue * HUE_LEVELS) & 31);
                }
              }
            }
            alpha *= mask[cell] * themeScale;
            const at = cell << 2;
            data[at] = glyphs[cell];
            data[at + 1] = alpha < INVISIBLE_ALPHA ? 0 : (alpha >= 1 ? 255 : (alpha * 255 + 0.5) | 0);
            data[at + 2] = lit > 0 ? ((waveMix * 255 + 0.5) | 0) : 0;
            data[at + 3] = packed;
          }
        }
        renderer.draw(eff, canvas.width / (columns * cellWidth));
        if (burst > 0) {
          prismBurst = still ? 0 : burst * M.exp(-M.max(0.016, rawDt) / 0.38);
          if (prismBurst < 0.015) prismBurst = 0;
        }
        glowing = brightest > 0;
        if (!glowing && !waves.active()) {
          glow.fill(0);
          prismBurst = 0;
        }
        lastTick = tick;
        lastDraw = now;
        stale = false;
      },
      dispose() {
        if (canvas && canvas.removeEventListener) {
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);
        }
        if (renderer) renderer.dispose();
      },
    };
  }
  const DEFAULT_HORIZON_AURA = Object.freeze({
    reach: 0.47,
    prism: 0,
    surge: 0,
    speed: 1,
  });

  const _COS_REG = (typeof globalThis !== 'undefined' && globalThis.__agCosmicReg) || (typeof require === 'function' ? require('./cosmic-registry.js') : null);
  const COSMIC_NAMES = (_COS_REG && _COS_REG.SHADER_ORDER) || ['nova'];
  const HORIZON_SPECTRUM_MODES = Object.freeze(Object.assign({
    default: 0, follow: 0, warm: 1, alabaster: 1, claude: 1,
    cobalt: 2, iris: 3, amber: 4, mono: 5, graphite: 5,
    rainbow: 6, silk: 7, champagne: 8, cosmic: 9,
  }, Object.fromEntries(COSMIC_NAMES.map((n, i) => ['cosmic-' + n, 9 + i]))));

  const HORIZON_SEMANTIC_MODES = Object.freeze({
    none: 0,
    'awaiting-decision': 1,
    decision: 1,
    'error-halted': 2,
    error: 2,
    'long-task-complete': 3,
    'complete-jade': 3,
  });

  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function resolveHorizonSpectrumCode(mode) {
    if (typeof mode === 'number' && fin(mode)) {
      return M.max(0, M.min(20, M.round(mode)));
    }
    const key = String(mode || '').trim().toLowerCase();
    return hasOwn(HORIZON_SPECTRUM_MODES, key) ? HORIZON_SPECTRUM_MODES[key] : 0;
  }

  function resolveHorizonSemanticCode(sem) {
    if (typeof sem === 'number' && fin(sem)) {
      return M.max(0, M.min(3, M.round(sem)));
    }
    const key = String(sem || '').trim().toLowerCase();
    return hasOwn(HORIZON_SEMANTIC_MODES, key) ? HORIZON_SEMANTIC_MODES[key] : 0;
  }

  function resolveHorizonDpr(devicePixelRatio = 1, baseScale = 0.72) {
    const raw = fin(Number(devicePixelRatio)) && Number(devicePixelRatio) > 0 ? Number(devicePixelRatio) : 1;
    const sc = fin(Number(baseScale)) && Number(baseScale) > 0 ? Number(baseScale) : 0.72;
    if (raw <= 1) return M.max(0.5, +(raw * sc).toFixed(3));
    return M.max(0.72, M.min(1.35, +(raw * M.min(0.68, sc * 0.9)).toFixed(3)));
  }

  function detectHostSpectrumCode(canvas, dark = true) {
    try {
      const doc = (canvas && canvas.ownerDocument) || (typeof document !== 'undefined' ? document : null);
      const html = doc && doc.documentElement;
      if (!html || typeof html.getAttribute !== 'function') return 0;
      const pal = String(html.getAttribute('data-ag-cs-palette') || '').trim().toLowerCase();
      if (pal === 'cosmic') {
        const idx = COSMIC_NAMES.indexOf(String(html.getAttribute('data-ag-cosmic-style') || 'nova').trim().toLowerCase());
        return idx >= 0 ? 9 + idx : 9;
      }
      if (pal === 'champagne') return 8;
      if (pal === 'silk') return 7;
      if (pal === 'rainbow') return 6;
      const accent = String(html.getAttribute('data-ag-cs-accent') || '').trim().toLowerCase();
      if (accent && accent !== 'follow' && accent !== 'default' && hasOwn(HORIZON_SPECTRUM_MODES, accent)) {
        return HORIZON_SPECTRUM_MODES[accent];
      }
      if (pal === 'warm' || pal === 'claude') return 1;
      if (!dark && pal === 'obsidian' && String(html.getAttribute('data-ag-cs-light-preset') || '').trim().toLowerCase() === 'alabaster') {
        return 1;
      }
    } catch {}
    return 0;
  }

  function resolveRainbowPixelSize(canvas, spectrumCode, extra) {
    if (spectrumCode !== 6 && spectrumCode < 9) return 0;
    const ga = (k) => { try { return ((canvas?.ownerDocument || (typeof document !== 'undefined' ? document : null))?.documentElement)?.getAttribute?.(k); } catch { return null; } };
    if (spectrumCode === 6 && String(extra?.rainbowStyle ?? ga('data-ag-rainbow-style') ?? 'aurora').trim().toLowerCase() !== 'pixel') return 0;
    const raw = spectrumCode >= 9 ? (extra?.cosmicPixelSize ?? ga('data-ag-cosmic-px')) : (extra?.rainbowPixelSize ?? ga('data-ag-rainbow-px'));
    const n = Number(raw);
    return n === 4 || n === 6 || n === 8 ? n : fin(n) && n >= 2 && n <= 12 ? M.round(n) : (spectrumCode >= 9 ? 4 : 6);
  }

  const HORIZON_PRISM_STOPS = [
    [66, 133, 244],
    [155, 114, 203],
    [234, 67, 53],
    [251, 188, 4],
    [92, 198, 252],
  ];
  // 白昼高透水彩棱镜折射五阶闭合光谱（Royal Cobalt #2563EB / Iris #7C3AED / Coral #EA4335 / Amber #D97706 / Cerulean #0284C7）
  const HORIZON_DAYLIGHT_STOPS = [
    [37, 99, 235],
    [124, 58, 237],
    [234, 67, 53],
    [217, 119, 6],
    [2, 132, 199],
  ];
  function horizonPrismRgb(t, out, dark = true) {
    const stops = dark === false ? HORIZON_DAYLIGHT_STOPS : HORIZON_PRISM_STOPS;
    let f = (t - M.floor(t)) * 5;
    const i = M.min(4, M.floor(f));
    f = smooth(f - i);
    const a = stops[i];
    const b = stops[(i + 1) % 5];
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    out[2] = a[2] + (b[2] - a[2]) * f;
    return out;
  }
  const GLOW_VERT_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;
  const HORIZON_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uDark;
uniform float uReach;
uniform float uIntensity;
uniform float uStretch;
uniform float uPresence;
uniform float uPrism;
uniform float uSurge;
uniform float uSpeed;
uniform float uSpectrum;
uniform float uSemantic;
uniform float uPixelSize;
uniform vec2 uOptA;
uniform vec2 uOptB;
uniform vec3 uCosPal[7];
uniform sampler2D uCellTex;
out vec4 outColor;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float bayer4(vec2 c){vec2 a=mod(floor(c),2.),b=mod(floor(floor(c)*.5),2.);return (4.*(2.*abs(a.x-a.y)+a.y)+(2.*abs(b.x-b.y)+b.y)+.5)/16.;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
float g2(float x){return exp(-x*x);}
float G(float d,float s){return g2(d/s);}
float SS(float a,float b,float x){return smoothstep(a,b,x);}
float halftone(vec2 px,vec2 res,float y,float t,float cell,float msk){float persp=1./(.55+y);vec2 g=vec2((px.x-res.x*.5)*persp,res.y*log(.55+y));g.y+=10.*sin(g.x*.007+t*.42)+3.2*sin(g.x*.019-t*.28)-t*1.5;float dist=length(fract(g/cell)-.5),aa=clamp(fwidth(dist)*1.15,.035,.14),r=.08+.16*msk;return(1.-SS(r-aa,r+aa*.35,dist))*msk;}
const vec3 D0=vec3(.059,.09,.227),Z0=vec3(.192,.525,1.),S0=vec3(.361,.776,.988),H0=vec3(.733,.886,1.),P0=vec3(.259,.522,.957),P1=vec3(.608,.447,.796),P2=vec3(.918,.263,.208),P3=vec3(.984,.737,.016),ICE_MIST=vec3(.839,.933,1.),DAY_COBALT=vec3(.145,.388,.922),DAY_IRIS=vec3(.486,.227,.929),DAY_CORAL=vec3(.918,.263,.208),DAY_AMBER=vec3(.851,.467,.024),D5=vec3(.008,.518,.78),W0=vec3(.58,.29,.204),WARM_DARK_B=vec3(.851,.467,.341),W2=vec3(.933,.682,.365),DAY_TERRACOTTA=vec3(.761,.349,.204),DS=vec3(.635,.247,.141),M0=vec3(.62,.659,.725),MONO_DARK_HI=vec3(.847,.878,.929),M2=vec3(.267,.318,.4),M3=vec3(.416,.475,.569),E0=vec3(.949,.722,.294),E1=vec3(.851,.467,.024),E2=vec3(.851,.345,.365),E3=vec3(.863,.149,.149),E4=vec3(.314,.745,.576),E5=vec3(.02,.588,.412);
vec3 bL(float x){float t=fract(x)*4.,f=SS(0.,1.,fract(t));vec3 n=mix(D0,Z0,.84),c=mix(S0,H0,.35);return t<1.?mix(Z0,n,f):t<2.?mix(n,S0,f):t<3.?mix(S0,c,f):mix(c,Z0,f);}
vec3 prismLoop(float x){float t=fract(x)*5.,f=SS(0.,1.,fract(t));return t<1.?mix(P0,P1,f):t<2.?mix(P1,P2,f):t<3.?mix(P2,P3,f):t<4.?mix(P3,S0,f):mix(S0,P0,f);}
vec3 daylightInkLoop(float x){float t=fract(x)*5.,f=SS(0.,1.,fract(t));return t<1.?mix(DAY_COBALT,DAY_IRIS,f):t<2.?mix(DAY_IRIS,DAY_CORAL,f):t<3.?mix(DAY_CORAL,DAY_AMBER,f):t<4.?mix(DAY_AMBER,D5,f):mix(D5,DAY_COBALT,f);}
vec3 rL(float x,float l){float t=fract(x)*6.,f=SS(0.,1.,fract(t));vec3 r0=l>.5?vec3(.965,.545,.695):vec3(.984,.443,.522),r1=l>.5?vec3(.985,.695,.545):vec3(.984,.749,.141),r2=l>.5?vec3(.3,.81,.78):vec3(.204,.827,.6),r3=l>.5?vec3(.32,.66,.98):vec3(.22,.741,.973),r4=l>.5?vec3(.59,.46,.97):vec3(.659,.333,.969),r5=l>.5?vec3(.89,.53,.9):vec3(.957,.447,.714);return t<1.?mix(r0,r1,f):t<2.?mix(r1,r2,f):t<3.?mix(r2,r3,f):t<4.?mix(r3,r4,f):t<5.?mix(r4,r5,f):mix(r5,r0,f);}
vec3 cosmic6(float s,float x,float dec){float t=clamp(x,0.,1.)*5.,f=SS(0.,1.,fract(t));int i=int(min(4.,floor(t)));vec3 r=i==0?mix(uCosPal[0],uCosPal[1],f):i==1?mix(uCosPal[1],uCosPal[2],f):i==2?mix(uCosPal[2],uCosPal[3],f):i==3?mix(uCosPal[3],uCosPal[4],f):mix(uCosPal[4],uCosPal[5],f);return mix(r,uCosPal[6],dec*SS(.22,.92,x)*.58);}
vec3 sB(float s,float ph){float w=.5+.5*sin(ph*6.2831853);return s>8.5?cosmic6(s,w*.88+.08,0.):s>7.5?mix(vec3(.549,.353,.169),vec3(.847,.675,.447),w):s>6.5?mix(vec3(.192,.361,.922),vec3(.22,.741,.973),w):s>5.5?rL(ph,0.):s>4.5?mix(M0,MONO_DARK_HI,w):s>3.5?mix(vec3(.82,.545,.2),E0,w):s>2.5?mix(vec3(.44,.36,.82),P1,w):s>1.5?bL(ph):s>.5?mix(W0,WARM_DARK_B,.35+.65*w):bL(ph);}
vec3 sP(float s,float ph){float w=.5+.5*sin(ph*6.2831853+1.1);return s>8.5?cosmic6(s,.25+w*.75,0.):s>7.5?mix(vec3(.847,.675,.447),vec3(.957,.871,.753),w):s>6.5?mix(vec3(.545,.361,.965),vec3(.729,.902,.992),w):s>5.5?rL(ph+.16,0.):s>4.5?mix(M0,MONO_DARK_HI,w):s>3.5?mix(E0,W2,w):s>2.5?mix(P1,vec3(.71,.56,.96),w):s>1.5?mix(P0,S0,w):s>.5?mix(WARM_DARK_B,W2,w):prismLoop(ph);}
vec3 sI(float s,float ph,float wp){float w=.5+.5*sin(ph*6.2831853),sw=.5+.5*sin(wp);return s>8.5?cosmic6(s,.2+w*.7,0.):s>7.5?mix(vec3(.706,.506,.271),vec3(.549,.353,.169),w):s>6.5?mix(vec3(.192,.361,.922),mix(vec3(.22,.741,.973),vec3(.545,.361,.965),sw),w):s>5.5?rL(ph,1.):s>4.5?mix(M2,M3,.5*(w+sw)):s>3.5?mix(DAY_AMBER,vec3(.706,.325,.035),w):s>2.5?mix(DAY_IRIS,vec3(.31,.275,.898),w):s>1.5?mix(DAY_COBALT,D5,sw):s>.5?mix(DAY_TERRACOTTA,mix(DAY_AMBER,DS,sw),.45+.45*w):daylightInkLoop(ph);}
vec3 sC(float sem,float dk,float ph){float w=.5+.5*sin(ph*6.2831853);if(sem<1.5){if(uSpectrum>8.5){return uSpectrum < 13.5 ? mix(vec3(.85,.46,.08), vec3(.98,.80,.28), w):uSpectrum<14.5?mix(vec3(.06,.54,.34), vec3(.65,.84,.22), w):mix(uCosPal[3],uCosPal[6],w);}if(uSpectrum>5.5&&uSpectrum<6.5)return dk>.5?mix(vec3(.957,.447,.714),vec3(.506,.549,.973),w):mix(vec3(.925,.282,.6),vec3(.486,.227,.929),w);return dk>.5?mix(E0,vec3(.98,.835,.48),.35*w):mix(E1,vec3(.706,.325,.035),.4*w);}if(sem<2.5)return dk>.5?mix(E2,vec3(.69,.235,.265),.4*w):mix(E3,vec3(.62,.11,.12),.35*w);return dk>.5?mix(E4,S0,.38*w):mix(E5,D5,.42*w);}
vec3 sm(vec3 a,float d,float p,float i,float w){return w>.001?mix(a,sC(i,d,p),w):a;}
void main() {
vec2 res = uRes / max(uDpr, 0.5);
vec2 pxRaw = gl_FragCoord.xy / max(uDpr, 0.5);
float isRb = step(5.5, uSpectrum) * step(uSpectrum, 6.5);
float isOpt = step(6.5, uSpectrum) * step(uSpectrum, 8.5);
float isCos = step(8.5, uSpectrum);
float isPxR = max(isRb, isCos) * step(0.5, uPixelSize);
float ps = max(uPixelSize, 1.0);
vec2 pCell = floor(pxRaw / ps);
float b4 = bayer4(pCell);
vec2 px = mix(pxRaw, (pCell + 0.5) * ps, isPxR);
vec2 uv = mix(gl_FragCoord.xy / max(uRes, vec2(1.0)), px / max(res, vec2(1.0)), isPxR);
if(isCos>.5){float t=uTime,dc=max(uDpr,1.),pd=max(2.,floor(ps*dc+.5)),mw=step(7.5,pd)+1.,ct=(pd-mw)*.5,us=uSpectrum,il=step(11.5,us)*step(us,14.5)+step(17.5,us),ih=step(12.5,us)*step(us,13.5),iv=step(13.5,us)*step(us,14.5),iS=step(17.5,us)*step(us,18.5),hs=0.,ca=uOptB.y,asp=uRes.x/max(uRes.y,1.),na=0.,st=0.;bool p1=uStretch>1.5,p2=uStretch<-.5,hm=uReach>.72,hasClk=ca>=0.&&ca<1.26;vec2 pc=p1?floor(gl_FragCoord.xy):floor(gl_FragCoord.xy/pd),ci=gl_FragCoord.xy-pc*pd,u=((pc+.5)*pd)/max(uRes,vec2(1.));float yH=u.y/(il>.5?.40:.34),hy=0.,tf=0.,sh=hash(pc*1.37+7.1);if(!hm){if(yH>1.08&&!hasClk){outColor=vec4(0.);return;}float rh=max(.76,min(1.,uReach*1.95));hy=clamp(1.-yH/rh,0.,1.);tf=1.-SS(.56,1.06,yH);}vec3 nc=vec3(0.),sc=vec3(0.);if(p2){vec4 cel=texelFetch(uCellTex,ivec2(pc),0);nc=cel.rgb;na=cel.a;}else{float b4c=bayer4(pc),si=floor(us>0.?uSemantic+.001:0.),sw=si>.5?clamp(1.-(uSemantic-si)/.98,0.,1.):0.,dw=(si>.5&&si<1.5)?sw:0.,v=0.,wh=0.,im=mix(.68,1.06,uIntensity);if(hm){float nn=fbm(vec2(u.x*4.5+t*.1,u.y*3.8-t*.07));if(ih>.5){vec2 q1=(u-vec2(.24,.78))*vec2(1.15,1.65),q2=(u-vec2(.76,.24))*vec2(1.05,1.55),q3=(u-vec2(.52,.14))*vec2(1.3,2.1);float b1=exp(-dot(q1,q1)*5.2)*(.58+nn*.56),b2=exp(-dot(q2,q2)*4.4)*(.62+nn*.54),b3=exp(-dot(q3,q3)*6.)*(.48+nn*.44);v=(b1+b2+b3)*mix(.66,1.02,uIntensity);hs=(b1>b2?.14:-.05)+.08*sin(u.x*5.+t*.4);}else if(iv>.5){float s1=abs(u.x*.82+u.y*.58-.76-.06*sin(u.y*4.5+t*.22)),s2=abs(u.x*.74+u.y*.68-1.16-.05*cos(u.x*5.-t*.18)),dp=noise(vec2(u.x*11.-t*.14,u.y*9.5+t*.1));v=(G(s1,.18+nn*.09)*(.46+dp*.64)+G(s2,.16+nn*.08)*(.42+nn*.58)+G(u.y,.28)*(.28+nn*.36))*im;hs=(dp-.45)*.28;}else if(us<12.5){float sp=.15+u.x*.7+.095*sin(u.x*4.2+t*.22),d=abs(u.y-sp),nf=noise(vec2(u.x*9.5-t*.14,u.y*7.2+t*.1));v=max(0.,exp(-pow(d/(.19+nn*.12),1.95))*(.42+nn*.68)+G(abs(d+(nn-.5)*.06),.072)*(.38+nf*.42)-G(abs(d-.046),.038)*.26)*im;}else if(us<15.5){float r=.52+.48*sin(u.x*16.+nn*4.2+t*.32),a=u.y-.22-u.x*.52-.09*sin(u.x*4.6+t*.22);v=max(0.,G(a,.15+nn*.07)*(.46+.64*r)+G(u.y-.68+u.x*.34-.07*cos(u.x*5.4-t*.18),.14+nn*.06)*(.44+nn*.52)+G(u.y,.22)*.34-G(a-.09,.045)*.22)*im;hs=(r-.5)*.3+(u.y-.45)*.14;}else if(us<16.5){float r=length(vec2((u.x-.76)*asp,u.y-.22)),q=length(vec2((u.x-.16)*asp,u.y-.82));v=max(0.,G(r-.44,.095)*(.62+nn*.58)+G(q-.36,.085)*(.54+nn*.52)+exp(-r*r*14.)*.42-G(r-.31,.06)*.24)*im;hs=(.42-min(r,q))*.3+(nn-.5)*.16;}else if(us<17.5){vec2 dv=vec2((u.x-.52)*asp,u.y-.48),fd=vec2((u.x-.76)*asp,u.y-.72);float rd=length(dv),df=exp(-dot(fd,fd)*26.)*.78;v=(G(rd-.4,.085)*(.72+nn*.58)+G(dv.y-dv.x*.28,.095)*exp(-abs(dv.x)*1.15)*(.58+nn*.36)+df)*SS(.17,.3,rd)*im;hs=df*.34+(.42-rd)*.2;}else if(us<18.5){float k=noise(vec2(u.x*14.-t*.42,u.y*11.+t*.28)),fl=pow(max(0.,sin(u.x*18.-t*1.1+nn*3.6)*cos(u.y*14.+t*.85-k*2.4)),2.),w1=.18+u.x*.58+.13*sin(u.x*5.2-t*.62+nn*1.4),w2=.72-u.x*.44+.11*cos(u.x*6.4+t*.54-k*1.2);v=(G(u.y-w1,.15+nn*.08)*(.56+k*.62)+G(u.y-w2,.14+nn*.07)*(.48+nn*.56)+fl*(.34+k*.42)*G(u.y-.48,.38))*im;hs=(k-.42)*.48+.24*sin(u.x*5.5-t*.75+u.y*3.)+fl*.28;}else if(us<19.5){float ry=.5+.5*sin(u.x*16.+u.y*3.2+nn*4.2-t*.92),dm=abs(sin(u.x*10.+u.y*8.+t*.52)*cos(u.x*8.-u.y*10.-t*.44)),swp=G(fract(u.x*.48-u.y*.32-t*.16)-.5,.065);v=(G(u.x*.56+u.y*.82-.82-.08*sin(u.y*5.5-t*.58),.15+nn*.07)*(.52+ry*.68)+G(u.x*.72-u.y*.68-.06-.07*cos(u.x*5.8+t*.52),.14+nn*.06)*(.44+dm*.64)+swp*(.42+dm*.48))*im;hs=(ry-.46)*.46+(dm-.45)*.32+swp*.34;}else{float vn=.5+.5*sin(u.x*22.+sin(u.y*5.5-t*.78)*1.3+nn*2.8),dr=.5+.5*sin(u.y*13.-t*1.65+u.x*9.+nn*2.5),a=.84-.18*sin(u.x*3.14159)+.08*sin(u.x*9.5-t*.55);v=(G(max(0.,a-u.y),.25+nn*.09)*SS(.14,.92,u.y)*(.42+.74*vn*(.55+.45*dr))+G(u.y-.18-.18*sin(u.x*3.8+t*.48),.16+nn*.06)*(.58+dr*.42))*im;hs=(u.y-.46)*.54+(vn-.45)*.32+.16*sin(u.x*4.8-t*.64);}if(uSurge>.001){float rd=length(vec2((u.x-uOptB.x)*asp,u.y-.38));v+=G(rd-uSurge*.62,.075)*sin(clamp(uSurge,0.,1.)*3.14159)*.48;}}else{if(yH<1.08){float wv=ih>.5?(abs(sin(u.x*7.2+t*.35))*.18+cos(u.x*3.6-t*.28)*.09):us>17.5?(sin(u.x*6.2-t*1.05)*.16+cos(u.x*11.+t*.78)*.09):(sin(u.x*5.2+t*.68)*.14+cos(u.x*9.5-t*.45)*.08),nn=fbm(vec2(u.x*5.2+t*.22,yH*2.4-t*.12)),dp=iv>.5?noise(vec2(u.x*12.-t*.22,yH*5.)):.5,en=mix(.96,1.48,clamp(uIntensity,0.,1.)),cr=G(yH-.14-wv*.14,.14)*.24;v=(pow(max(0.,hy+wv*.3),1.32)*(.5+nn*.66+(iv>.5?(dp-.5)*.38:0.))+cr)*en*tf;if(ih>.5)hs=.16*sin(u.x*6.+t*.45);else if(iv>.5)hs=(dp-.48)*.3;else if(us>17.5)hs=.34*sin(u.x*(us<18.5?6.5:us<19.5?9.5:12.)-t*(us<18.5?.95:us<19.5?1.1:.88)+nn*2.6);}if(uSurge>.001&&yH<1.08){float sp=clamp(uSurge,0.,1.),env=sin(sp*3.14159)*(1.-.28*sp);v+=G(abs(u.x-uOptB.x)-sp*.48,.14)*G(yH-sp*.55,.26)*env*.54*tf;}}if(hasClk){float cp=clamp(ca/1.25,0.,1.),rad=hm?.02+.54*(1.-pow(1.-cp,2.35)):.018+.44*(1.-pow(1.-cp,2.28));vec2 dd=vec2((u.x-uOptB.x)*asp,u.y-uOptA.y);float rd=length(dd);if(!hm&&yH>=1.08&&rd>rad+.18&&rd>.16){outColor=vec4(0.);return;}float ce=SS(0.,.045,cp)*pow(1.-cp,1.31),r1=G(rd-rad,.044+.034*cp),r2=G(rd-rad*.61,.03+.022*cp)*.6,wk=SS(rad+.02,rad-.02,rd)*exp(-max(0.,rad-rd)/(.1+.07*cp))*.21,f0=exp(-rd*rd*290.)*(1.-SS(0.,.33,cp))*1.02,crx=(exp(-abs(dd.x)*70.)*exp(-abs(dd.y)*13.)+exp(-abs(dd.y)*70.)*exp(-abs(dd.x)*13.))*(1.-SS(0.,.37,cp))*.74,gy=hm?1.:mix(1.,.74,SS(.22,.56,u.y));wh=(r1*1.08+r2+wk+f0+crx)*ce*gy;v+=wh;}v/=(1.+v*(hm?.26:.24));float vs=step(.048,v)*mix(step(b4c,v*4.1),1.,step(.24,v)),ac=mix(.94,ih>.5?.74:.84,il),ct2=clamp((hm?(pow(v,.94)+.07*sin(u.x*3.4+t*.32)):(pow(v,.82)+.15*(.5+.5*sin(u.x*4.2+t*.36))))+hs+min(.32,wh*.42),0.,.98);na=clamp(v*ac*uPresence,0.,ac)*vs;nc=cosmic6(us,ct2,dw);if(si>1.5)nc=sm(nc,1.-il,u.x*.9+t*.12,si,sw);if(p1){outColor=clamp(vec4(nc,na),0.,1.);return;}}float id=(ih>.5||iS>.5)?(1.-SS(ct-.65*dc,ct+.15*dc,length(ci-ct))):step(ci.x,pd-mw)*step(ci.y,pd-mw);na*=id;if(sh>.9982){float pin=step(max(abs(ci.x-ct),abs(ci.y-ct)),.85*dc);if(hm){float crs=step(us>17.5?.9984:.9994,sh)*(step(abs(ci.y-ct),.65*dc)*step(abs(ci.x-ct),pd*.48)+step(abs(ci.x-ct),.65*dc)*step(abs(ci.y-ct),pd*.48));st=clamp(pin+crs,0.,1.)*(.42+.58*(.5+.5*sin(t*((us>17.5?2.1:1.1)+fract(sh*19.)*1.5)+sh*41.)))*uPresence;}else{st=tf>.001?step(.9988,sh)*pin*SS(.06,.45,hy)*tf*(.45+.55*(.5+.5*sin(t*(1.2+fract(sh*17.)*1.5)+sh*37.)))*uPresence:0.;}sc=us>17.5?mix(uCosPal[3],uCosPal[4],step(.5,fract(sh*23.))):uCosPal[5];st*=mix(1.,us>17.5?.92:.74,il);}float oa=clamp(na+st*(1.-na),0.,1.);outColor=clamp(vec4(nc*na*(1.-st)+sc*st,oa),0.,1.);return;}
if(isOpt>.5){
float H=min(res.y,340.),y01=pxRaw.y/max(H,1.);
if(y01>1.08){outColor=vec4(0.);return;}
float nx=clamp(pxRaw.x/max(res.x,1.),0.,1.),t=uTime*.48,lf=clamp((uSpeed-1.)/1.45,0.,1.),ic=step(7.5,uSpectrum),si=floor(uSemantic+.001),sw=si>.5?clamp(1.-(uSemantic-si)/.98,0.,1.):0.;
float ef=pow(max(1e-4,sin(nx*3.14159265)),.55),es=.45+.55*ef,is=uOptB.y>=0.?SS(0.,.09,uOptB.y)*exp(-uOptB.y*1.85):0.,id=abs(nx-uOptB.x),wf=max(0.,uOptB.y)*.52,ik=(id-wf)*9.5,pk=nx-uOptA.x;
float imp=is>.004?cos((id-wf)*26.)*exp(-ik*ik)*.085*is:0.,pl=uOptA.y>.005?exp(-pk*pk*26.)*.032*uOptA.y:0.;
vec2 gc=vec2(res.x*(.5+.08*sin(t*.55)),-H*.05);
float gd=clamp(length(pxRaw-gc)/max(res.x*.65,H*1.05),0.,1.),ga=gd<.44?mix(.24+.08*lf,.12+.05*lf,gd/.44):mix(.12+.05*lf,0.,(gd-.44)/.56);
vec3 ch=vec3(.847,.675,.447),cb=vec3(.549,.353,.169),cc=vec3(.957,.871,.753),c1=vec3(.22,.741,.973),c2=vec3(.545,.361,.965),c3=vec3(.231,.51,.965),c4=vec3(.388,.4,.945);
vec3 ac=mix(ic>.5?ch:c1,ic>.5?cb:c4,clamp(gd/.55,0.,1.))*ga;float aA=ga;
for(int i=0;i<3;i++){
float fi=float(i),u=nx+.065*sin(nx*4.3+t*.72+fi*1.9)+.032*cos(nx*8.9-t*.53+fi*3.1);
float cr=(.42+fi*.08+lf*.11-(.064+lf*.032)*sin(u*4.71+t*(.85+fi*.14)+fi*2.1)-(.036+lf*.018)*sin(u*8.13-t*(.61+fi*.11)+fi*.9)-(.016+lf*.009)*cos(u*13.7+t*.37+fi*4.2)+pl+imp*(1.-fi*.22))*es;
float dP=(y01-cr)*H,ins=1.-SS(-.8,.9,dP),vf=SS(0.,max(.12,cr),y01),fO=i==0?(ic>.5?.2:.18):i==1?(ic>.5?.17:.16):(ic>.5?.12:.13),fa=ins*(.25+.75*vf)*fO;
vec3 fc=ic>.5?(i==0?mix(vec3(.408,.251,.11),vec3(.659,.439,.212),vf):i==1?mix(cb,ch,vf):mix(vec3(.706,.486,.243),cc,vf)):(i==0?mix(c4,vec3(.49,.827,.988),vf):i==1?mix(c2,c3,vf):mix(c3,vec3(.055,.647,.914),vf));
ac=fc*fa+ac*(1.-fa);aA=fa+aA*(1.-fa);
float lw=i==0?1.35:i==1?1.2:1.,sh=.5+.26*sin(t*(.7+fi*.23)+fi*1.7),se=SS(0.,.22,nx)*(1.-SS(.78,1.,nx)),ka=(nx-sh+.18)*3.6,kb=(nx-sh-.18)*3.6,kl=dP/lw,gA=exp(-ka*ka),gB=exp(-kb*kb);
float sa=exp(-kl*kl)*se*(.28+.72*max(gA,gB))*(i==1?(ic>.5?.78:.88):i==0?.48:.38),gw=gA/max(gA+gB,.001);
vec3 sc=ic>.5?(i==1?mix(ch,vec3(1.,.957,.878),gw):mix(ch,cc,1.-gw)):(i==1?mix(c1,vec3(1.),gw):mix(c1,c2,1.-gw));
ac=sc*sa+ac*(1.-sa);aA=sa+aA*(1.-sa);
}
if(is>.005){
float bd=clamp(length(pxRaw-vec2(uOptB.x*res.x,H*.14))/(30.+uOptB.y*res.x*.42),0.,1.),ba=(bd<.5?mix(1.,.44,bd*2.):mix(.44,0.,(bd-.5)*2.))*.36*is;
vec3 bc=ic>.5?mix(vec3(1.,.949,.839),ch,bd):mix(vec3(.729,.902,.992),c3,bd);
ac=bc*ba+ac*(1.-ba);aA=ba+aA*(1.-ba);
}
if(sw>.001)ac=mix(ac,sC(si,uDark,nx+t*.15)*aA,sw*.72);
float gn=clamp(uPresence,0.,1.)*(1.-SS(.92,1.06,y01));
outColor=clamp(vec4(ac*gn,aA*gn),0.,1.);return;
}
float rch=max(uReach,.01),st=uStretch*(1.+.08*(uSpeed-1.)),su=max(uSurge,0.),yc=uv.y/rch-.25*st;
if(yc>1.6+.22*su){outColor=vec4(0.);return;}
float tf=(1.-SS(1.15+.14*su,1.58+.22*su,yc))*(1.-SS(.86,1.,uv.y)),t=uTime;
vec2 p=(px-res*.5)/max(res.y,1.),q=p+.09*vec2(fbm(p*2.+vec2(t*.16,0.)),fbm(p*2.+vec2(3.1,-t*.13)))-.045;
float y=uv.y/rch-isPxR*.1*sin(uv.x*3.14159265),wA=sin(uv.x*5.2-t*.68),wB=sin(uv.x*8.6+t*.46+1.4),cu=.5+.32*wA+.18*wB;
float jt=(fbm(vec2(px.x/220.+t*.18,t*.11))-.5)*.68+(wA*.65+wB*.35)*.24,h=y+st*(.36*jt+.11*(fbm(vec2(px.x/90.-t*.21,t*.14+3.))-.5));
float lP=min(.22,max(64./max(res.x,1.),.14)),lS=min(.03,18./max(res.x,1.)),lF=isPxR>.5?SS(lS,lP,uv.x):(isRb>.5?SS(.015,.18,uv.x):SS(0.,.14,uv.x)),rF=1.-SS(isPxR>.5?max(.84,1.-52./max(res.x,1.)):.86,1.,uv.x);
float gw=exp(-max(h,0.)*max(h,0.)*4.)*(.76+.42*cu)*lF*rF,bp=px.x/max(res.x,1.)*.9+t*(isPxR>.5?.12:.15)+(isPxR>.5?.18*fbm(q*1.4):.22*fbm(q*1.5));
if(isPxR>.5)bp=floor(fract(bp)*6.+(b4-.5)*.72)/6.;
float si=floor(uSemantic+.001),sw=si>.5?clamp(1.-(uSemantic-si)/.98,0.,1.):0.;
vec3 bs=sm(sB(uSpectrum,bp),1.,bp,si,sw);
float n=fbm(q*3.+t*.16),fl=(1.-exp(-1.8*gw*(.75+.45*n)))/(1.-exp(-1.8*1.2)),pp=isPxR>.5?fract(bp+.08):(uv.x*1.18-t*.18+.28*fbm(q*2.1+vec2(0.,t*.12))+.14*y);
vec3 dpT=vec3(0.);float dpM=0.,dB=0.,sA=0.,sD=0.,cW=0.,cPh=0.,eP=uSpectrum>4.5&&uSpectrum<5.5?uPrism*.28:uPrism;
if(eP>1e-4||abs(uSurge)>1e-4){
vec3 pC=sm(sP(uSpectrum,pp),1.,pp,si,sw);
if(eP>1e-4){float wg=SS(.06,.42,fl)*(1.-.52*SS(.72,.98,fl)),cs=.52+.48*SS(-.24,.26,jt);bs=mix(bs,pC,clamp(eP*1.15*wg*cs,0.,.68));dpT=pC;dpM=clamp(eP*1.25*(.45+.55*cs),0.,.78);}
if(uSurge>1e-4){
float sp=clamp(uSurge,0.,1.),sE=sin(sp*3.14159265)*(1.-.32*sp),xR=(uv.x-.5)*2.,xS=SS(0.,.22,uv.x)*(1.-SS(.78,1.,uv.x)),dy=y-(1.15*(1.-pow(1.-sp,1.45))-.15*xR*xR+.06*jt),arc=(dy>=0.?exp(-dy*dy*24.):exp(-dy*dy*5.2))*sE*xS;
sA=arc;sD=dy-sp*.35;
vec3 sL=sm(isRb>.5?rL(pp+.25,0.):uSpectrum>4.5&&uSpectrum<5.5?MONO_DARK_HI:(uSpectrum>.5&&uSpectrum<1.5?W2:S0),1.,pp+.2,si,sw),sT=sm(sP(uSpectrum,pp+sD*1.3),1.,pp+sD*1.3,si,sw),sC2=mix(sL,sT,.62);
fl=clamp(fl+arc*.52,0.,1.);bs=mix(bs,sC2,clamp(arc*.78,0.,.85));dB+=arc*.58;dpT=mix(dpT,sC2,clamp(arc*.85,0.,1.));dpM=max(dpM,clamp(arc*.82,0.,.85));
}else if(uSurge<-1e-4){
float cp=clamp(-uSurge,0.,1.),cE=sin(cp*3.14159265)*(1.-.28*cp),rx=abs(uv.x-.5),dr=(rx-(.04+.43*(1.-pow(1.-cp,1.35))))/.135,hR=exp(-dr*dr)+.32*(1.-cp)*exp(-rx*rx*18.),dsy=y-(.7*pow(1.-cp,1.35)+.04),ch=hR*exp(-dsy*dsy*13.5)*(1.-SS(1.05,1.35,y))*cE;
cW=ch;cPh=uv.x*1.5+rx*2.-cp*.35;
vec3 cL=sm(isRb>.5?rL(cPh,0.):uSpectrum>4.5&&uSpectrum<5.5?MONO_DARK_HI:(uSpectrum>.5&&uSpectrum<1.5?W2:ICE_MIST),1.,cPh,si,sw),cC=mix(mix(cL,sP(uSpectrum,cPh),.22),cL,sw);
fl=clamp(fl+ch*.46,0.,1.);bs=mix(bs,cC,clamp(ch*.82,0.,.88));dB+=ch*.42;dpT=mix(dpT,cC,clamp(ch*.8,0.,1.));dpM=max(dpM,clamp(ch*.75,0.,.82));
}}
float ht=.75*SS(.65,1.,fl);fl*=tf;dB*=tf;
float dA=halftone(px,res,uv.y,t,7.,clamp(SS(.3,.55,fl)*(1.-SS(.7,.98,fl))*.8*SS(.12,.32,-jt)+dB,0.,1.)),gr=isPxR>.5?0.:hash(px+fract(t*7.)*91.)-.5;
vec3 c,dc;float a,da;
if(uDark>.5){
vec3 fill=bs*(1.+.25*ht)*mix(.72,1.16,uIntensity);c=fill+gr*.05;dc=min(fill*1.6,1.);
if(dpM>1e-4)dc=mix(dc,min(dpT*1.22+.08,1.),dpM);
a=clamp(fl*.56*mix(.68,1.24,clamp(uIntensity,0.,1.))*uPresence,0.,1.);da=clamp(dA*sqrt(a)*.78,0.,1.);
}else{
float wp=uv.x*3.1+t*.48+1.3*n;
vec3 pI=sm(sI(uSpectrum,pp,wp),0.,pp,si,sw),wB=sm(uSpectrum>.5?sI(uSpectrum,bp,wp):mix(DAY_COBALT,D5,.5+.5*sin(wp)),0.,bp,si,sw);
vec3 ink=mix(wB,pI,clamp((.48+.46*eP)*(.58+.42*(.48+.52*SS(-.24,.26,jt))),0.,.94));
if(sA>1e-4)ink=mix(ink,sm(mix(wB,sI(uSpectrum,pp+sD*1.3,wp),.68),0.,pp+sD*1.3,si,sw),clamp(sA*.85,0.,.9));
else if(cW>1e-4)ink=mix(ink,sm(mix(wB,sI(uSpectrum,cPh,wp),.45),0.,cPh,si,sw),clamp(cW*.86,0.,.9));
ink=mix(ink,mix(isRb>.5?rL(pp,1.):uSpectrum>4.5&&uSpectrum<5.5?M2:(uSpectrum>.5&&uSpectrum<1.5?DS:DAY_COBALT*.84+DAY_IRIS*.16),wB*.88,sw),ht*.24);
c=clamp(ink+gr*.022,0.,1.);dc=clamp(mix(wB*.86,pI*.92,clamp(.26+dpM*.68,0.,.9)),0.,1.);
float ep=pow(clamp(uPresence,0.,1.),.68);
a=clamp(fl*.66*mix(1.08,1.4,clamp(uIntensity,0.,1.))*ep,0.,.68);da=clamp(dA*(.44+.36*sqrt(a))*ep,0.,.58);
}
if(isPxR>.5){
if(uDark<=.5)c=clamp(pow(max(c,vec3(.001)),vec3(1.16)),0.,1.);
float q=floor(clamp(a*(uDark>.5?1.25:1.32),0.,1.)*3.+b4)/3.;a=q<.01?0.:q*(uDark>.5?.74:.76);
float sh=hash(pCell*1.37),tw=step(.962,sh)*(.5+.5*sin(t*2.2+sh*31.));
da=tw*SS(.18,.58,fl)*(uDark>.5?.5:.34)*uPresence;dc=uDark>.5?min(c*1.35+.15,1.):clamp(c*.78,0.,1.);
}
float oa=clamp(a+da*(1.-a),0.,1.);vec3 pr=clamp(c,0.,1.)*a*(1.-da)+clamp(dc,0.,1.)*da;
if(oa>.0015&&isPxR<.5){vec2 dp=gl_FragCoord.xy+fract(t*3.)*vec2(37.,19.);float tp=ign(dp)-ign(dp.yx+vec2(11.3,27.1));pr+=(tp/255.)*min(1.,oa*2.5);oa=clamp(oa+tp*(.5/255.),0.,1.);}
outColor=clamp(vec4(pr,oa),0.,1.);
}`;
  const GLOW_FRAG_SHADER = HORIZON_FRAGMENT_SHADER;
  const cosPalRgb = (ci) => {
    let tb = COS_PAL_RGB[ci];
    if (!tb) {
      const hx = COSMIC_PAL_2D[ci];
      tb = COS_PAL_RGB[ci] = new Uint8Array(21);
      for (let i = 0; i < 21; i++) tb[i] = parseInt(hx.slice(i * 2, i * 2 + 2), 16);
    }
    return tb;
  };
  function createBrandHorizonGLRenderer(canvas) {
    const gl = canvas && canvas.getContext
      ? canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false })
      : null;
    if (!gl) return null;
    const T2 = gl.TEXTURE_2D;
    let program = null, lastCosIdx = -1, fbo = null, cTex = null, dTex = null, fW = 0, fH = 0, u = [];
    const cosPalBuf = new Float32Array(21);
    const ti = (w, h) => gl.texImage2D(T2, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const mkTex = (w, h) => {
      const tx = gl.createTexture();
      gl.bindTexture(T2, tx);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(T2, k, v);
      ti(w, h);
      return tx;
    };
    const dropFbo = () => { try { fbo && gl.deleteFramebuffer?.(fbo); cTex && gl.deleteTexture?.(cTex); dTex && gl.deleteTexture?.(dTex); } catch {} fbo = cTex = dTex = null; fW = fH = 0; };
    const ensureFbo = (cw, ch) => {
      if (!u[17] || typeof gl.createFramebuffer !== 'function' || typeof gl.createTexture !== 'function' || typeof gl.texImage2D !== 'function') return false;
      if (!fbo) {
        fbo = gl.createFramebuffer(); cTex = mkTex(cw, ch); dTex = mkTex(1, 1);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T2, cTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else if (cw !== fW || ch !== fH) {
        gl.bindTexture(T2, cTex); ti(cw, ch);
      }
      fW = cw; fH = ch;
      return true;
    };
    const compile = (type, source) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'glow shader compile error';
        gl.deleteShader(sh);
        throw new Error(log);
      }
      return sh;
    };
    function build() {
      dropFbo();
      const vs = compile(gl.VERTEX_SHADER, GLOW_VERT_SHADER), fs = compile(gl.FRAGMENT_SHADER, HORIZON_FRAGMENT_SHADER);
      program = gl.createProgram();
      gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
      gl.deleteShader(vs); gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'glow program link error');
      gl.useProgram(program);
      u = 'uRes|uDpr|uTime|uDark|uReach|uIntensity|uStretch|uPresence|uPrism|uSurge|uSpeed|uSpectrum|uSemantic|uPixelSize|uOptA|uOptB|uCosPal|uCellTex'.split('|').map((n) => gl.getUniformLocation(program, n));
      lastCosIdx = -1;
    }
    try { build(); } catch { if (program) gl.deleteProgram(program); return null; }
    const f1 = (i, v) => u[i] && gl.uniform1f(u[i], v);
    const go = (vw, vh, s) => { gl.viewport(0, 0, vw, vh); f1(6, s); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    return {
      mode: 'webgl2',
      build,
      dropFbo,
      clear() { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0, pixelSize = 0, optVec = null) {
        gl.useProgram(program);
        gl.uniform2f(u[0], w, h);
        const vs = [dpr, timeSec, dark ? 1 : 0, reach, intensity, 0, presence, prism, surge, speed, spectrumCode, semanticCode, pixelSize];
        for (let i = 0; i < 13; i++) if (i !== 5) f1(i + 1, vs[i]);
        if (u[14]) gl.uniform2f(u[14], optVec ? optVec[0] : 0.5, optVec ? optVec[1] : 0);
        if (u[15]) gl.uniform2f(u[15], optVec ? optVec[2] : 0.5, optVec ? optVec[3] : -1);
        if (spectrumCode >= 9) {
          if (u[16] && typeof gl.uniform3fv === 'function') {
            const ci = M.min(11, spectrumCode - 9);
            if (ci !== lastCosIdx) {
              lastCosIdx = ci;
              const tb = cosPalRgb(ci);
              for (let k = 0; k < 21; k++) cosPalBuf[k] = tb[k] / 255;
              gl.uniform3fv(u[16], cosPalBuf);
            }
          }
          const pd = M.max(2, M.floor(M.max(pixelSize, 1) * M.max(dpr, 1) + 0.5));
          const cw = M.max(1, M.ceil(w / pd)), ch = M.max(1, M.ceil(h / pd));
          if (ensureFbo(cw, ch)) {
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T2, dTex); gl.uniform1i(u[17], 0);
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); go(cw, ch, 2);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(T2, cTex); go(w, h, -1);
            return;
          }
        }
        go(w, h, 0.6);
      },
      dispose() { dropFbo(); if (program) gl.deleteProgram(program); program = null; },
    };
  }
  const COSMIC_PAL_2D = [
    '0e071e3812607e26baca42a670baf8f4defff5d0a9',
    '0a081c2214584c24a87c3aed9c92fce8e2ffc4ccff',
    '060e220e28601c56b82c98e874d6fce4f8ff88eef8',
    'f8e0b8fac26cf69234ec5e34da38589a2a16fac75c',
    'fef5c6fee886face40f4b23874aef83b82f6fabf60',
    'daf0dca8e0b25cc68824a67a9ad0440f7656e0d148',
    '0418120a42310f805e14c88c6ef2dceefffafde68a',
    '1c050c5c0e25b01640ef2352fb923cfff1f2fde047',
    '0e0c113b2c1a8c6025df9c38f7d882fffdf493c5fd',
    'ffe4c9ff85b3f43f7af59e0b06b6d48813370284c7',
    'ccfbf12dd4bf38bdf80284c77c3aed4338caf59e0b',
    'fde68afb923ca78bfa7c3aed3b82f63b0764f59e0b',
  ];
  const COS_PAL_RGB = [];
  function sampleHorizonTone2D(spectrumCode, semanticCode, dark, phase, out) {
    const w = 0.5 + 0.5 * M.sin(phase * TAU);
    const set = (r, g, b) => ((out[0] = r), (out[1] = g), (out[2] = b), out);
    if (spectrumCode >= 9 && semanticCode <= 1) {
      const tb = cosPalRgb(M.min(11, M.max(0, spectrumCode - 9)));
      const t = M.max(0, M.min(1, phase)) * 5;
      const idx = M.min(4, M.floor(t)), f = smooth(t - idx), o0 = idx * 3, o1 = o0 + 3;
      const k = semanticCode === 1 ? M.max(0, M.min(1, (phase - 0.2) / 0.7)) * 0.55 : 0;
      for (let j = 0; j < 3; j++) {
        let v = tb[o0 + j] + (tb[o1 + j] - tb[o0 + j]) * f;
        if (k) v += (tb[18 + j] - v) * k;
        out[j] = v;
      }
      return out;
    }
    if (semanticCode >= 1) {
      if (semanticCode === 1) {
        if (spectrumCode === 6) return set(dark ? 244 - 115 * w : 236 - 112 * w, dark ? 114 + 26 * w : 72 - 14 * w, dark ? 182 + 66 * w : 153 + 84 * w);
        return set(dark ? 242 + 8 * w : 217 - 37 * w, dark ? 184 + 28 * w : 119 - 36 * w, dark ? 75 + 47 * w : 6 + 3 * w);
      }
      if (semanticCode === 2) return set(dark ? 217 - 41 * w : 220 - 62 * w, dark ? 88 - 28 * w : 38 - 10 * w, dark ? 93 - 25 * w : 38 - 8 * w);
      return set(dark ? 80 + 12 * w : 5 - 3 * w, dark ? 190 + 8 * w : 150 - 18 * w, dark ? 147 + 105 * w : 105 + 94 * w);
    }
    const T2D = {
      1: 'a8e8569e3a5dc2a65969341e', 2: '315c86c6fffc25026384ebc7', 3: '70b55c8fd1f57c4f3a46ede5',
      4: 'd1f28bb8334bd9b477530609', 5: '9ed8a8e0b9ed446a51796691', 7: '31385cbdebf831385cbdebf8',
      8: '8cd85aac2b72b48c815a452b',
    };
    const row = T2D[spectrumCode];
    if (row) {
      const o = dark ? 0 : 12, g = (i) => parseInt(row.slice(o + i, o + i + 2), 16);
      return set(g(0) + (g(2) - g(0)) * w, g(4) + (g(6) - g(4)) * w, g(8) + (g(10) - g(8)) * w);
    }
    if (spectrumCode === 6) return spectrumRgb(phase, out, dark, 6);
    return horizonPrismRgb(phase, out, dark);
  }
  function bayer4D(cx, cy) {
    const ax = cx & 1;
    const ay = cy & 1;
    const bx = (cx >> 1) & 1;
    const by = (cy >> 1) & 1;
    return (4 * (2 * Math.abs(ax - ay) + ay) + (2 * Math.abs(bx - by) + by) + 0.5) / 16;
  }
  function createBrandHorizon2DRenderer(canvas) {
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return null;
    let image = null;
    let pixels = null;
    const prismRgb = [0, 0, 0];
    const surgeRgb = [0, 0, 0];
    const toneRgb = [0, 0, 0];
    function ensureImage(w, h) {
      if (!image || image.width !== w || image.height !== h) {
        image = ctx.createImageData(w, h);
        pixels = new Uint32Array(image.data.buffer);
      }
    }
    return {
      mode: '2d',
      build() {},
      clear() {
        if (typeof ctx.clearRect === 'function') {
          ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0);
        } else if (canvas.width > 0 && canvas.height > 0) {
          ensureImage(canvas.width, canvas.height);
          pixels.fill(0);
          ctx.putImageData(image, 0, 0);
        }
      },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0, pixelSize = 0, optVec = null) {
        if (!w || !h) return;
        ensureImage(w, h);
        pixels.fill(0);
        const M = Math, E = M.exp, S = M.sin, C = M.cos, P = M.pow, N = valueNoise, Mn = M.min, Mx = M.max, Ab = M.abs, Hy = M.hypot, Fl = M.floor, Rd = M.round, t = timeSec;
        const c8 = (v) => Rd(Mn(255, Mx(0, v))) & 255;
        const pkC = (r, g, b, a) => (LITTLE_ENDIAN ? ((a << 24) | (b << 16) | (g << 8) | r) : ((r << 24) | (g << 16) | (b << 8) | a)) >>> 0;
        const rEff = Mx(0.01, reach), sSc = 1 + 0.08 * (speed - 1), sUp = Mx(0, surge);
        const ePr = spectrumCode === 5 ? prism * 0.28 : prism, hPr = ePr > 1e-4, hSg = Ab(surge) > 1e-4, cMd = spectrumCode > 0 || semanticCode > 0;
        const cssW = w / Mx(0.5, dpr), cssH = h / Mx(0.5, dpr);
        const ePL = dark ? presence : P(Mx(0, Mn(1, presence)), 0.68);
        const wGL = dark ? 1 : (1.08 + 0.32 * Mx(0, Mn(1, intensity)));
        const dBM = dark ? (0.68 + 0.56 * Mx(0, Mn(1, intensity))) : 1;
        if ((spectrumCode === 6 || spectrumCode >= 9) && pixelSize > 0) {
          const block = Mx(1, Rd(pixelSize * Mx(0.5, dpr)));
          if (spectrumCode >= 9) {
            const bC = Mx(2, Rd(pixelSize * Mx(1, dpr))), dS = Mx(1, bC - (bC >= 8 ? 2 : 1)), g2 = (x) => E(-x * x), G = (d, s) => g2(d / s), im = 0.68 + 0.38 * intensity;
            const fm = rEff > 0.72, iL = (spectrumCode >= 12 && spectrumCode <= 14) || spectrumCode >= 18, iH = spectrumCode === 13, iV = spectrumCode === 14, iS = spectrumCode === 18;
            const aC = iL ? (iH ? 0.74 : 0.84) : 0.94, rH = Mx(0.76, Mn(1, rEff * 1.95)), en = 0.96 + 0.52 * Mx(0, Mn(1, intensity));
            const cX = optVec ? optVec[2] : 0.5, cY = optVec ? optVec[1] : (fm ? 0.42 : 0.24), cA = optVec ? optVec[3] : -1;
            const hC = cA >= 0 && cA < 1.26, cp = hC ? Mx(0, Mn(1, cA / 1.25)) : 0;
            const cE = hC ? smooth(cp / 0.055) * P(1 - cp, fm ? 1.32 : 1.3) : 0, ap = w / Mx(1, h);
            const rd = fm ? (0.02 + 0.54 * (1 - P(1 - cp, 2.35))) : (0.018 + 0.44 * (1 - P(1 - cp, 2.28)));
            const w1 = fm ? (0.046 + 0.036 * cp) : (0.042 + 0.032 * cp), w2 = fm ? (0.032 + 0.024 * cp) : (0.028 + 0.02 * cp);
            const fF = hC ? (1 - smooth(cp / 0.34)) : 0, rDot = (iH || iS) && dS >= 3;
            for (let py = 0, cy = 0; py < h; py += bC, cy++) {
              const uY = 1 - Mn(h - 0.5, py + bC * 0.5) / h, yH = uY / (iL ? 0.4 : 0.34);
              const tf = fm ? 1 : 1 - smooth((yH - 0.56) / 0.5);
              if (!fm && tf <= 0.002 && !hC) continue;
              const gY = fm ? 1 : (1 - 0.26 * smooth((uY - 0.22) / 0.34));
              for (let px = 0, cx = 0; px < w; px += bC, cx++) {
                const uX = Mn(w - 0.5, px + bC * 0.5) / w;
                let v = 0, wh = 0, hs = 0;
                if (fm) {
                  const nn = N(uX * 4.5 + t * 0.1, uY * 3.8 - t * 0.07);
                  if (iH) {
                    const q1x = (uX - 0.24) * 1.15, q1y = (uY - 0.78) * 1.65, q2x = (uX - 0.76) * 1.05, q2y = (uY - 0.24) * 1.55, q3x = (uX - 0.52) * 1.3, q3y = (uY - 0.14) * 2.1;
                    const b1 = E(-(q1x * q1x + q1y * q1y) * 5.2) * (0.58 + nn * 0.56), b2 = E(-(q2x * q2x + q2y * q2y) * 4.4) * (0.62 + nn * 0.54);
                    v = (b1 + b2 + E(-(q3x * q3x + q3y * q3y) * 6) * (0.48 + nn * 0.44)) * (0.66 + 0.36 * intensity);
                    hs = (b1 > b2 ? 0.14 : -0.05) + 0.08 * S(uX * 5 + t * 0.4);
                  } else if (iV) {
                    const s1 = Ab(uX * 0.82 + uY * 0.58 - (0.76 + 0.06 * S(uY * 4.5 + t * 0.22))), s2 = Ab(uX * 0.74 + uY * 0.68 - (1.16 + 0.05 * C(uX * 5 - t * 0.18))), dp = N(uX * 11 - t * 0.14, uY * 9.5 + t * 0.1);
                    v = (G(s1, 0.18 + nn * 0.09) * (0.46 + dp * 0.64) + G(s2, 0.16 + nn * 0.08) * (0.42 + nn * 0.58) + G(uY, 0.28) * (0.28 + nn * 0.36)) * im;
                    hs = (dp - 0.45) * 0.28;
                  } else if (spectrumCode < 13) {
                    const d = Ab(uY - (0.15 + uX * 0.7 + 0.095 * S(uX * 4.2 + t * 0.22))), nf = N(uX * 9.5 - t * 0.14, uY * 7.2 + t * 0.1);
                    v = Mx(0, E(-P(d / (0.19 + nn * 0.12), 1.95)) * (0.42 + nn * 0.68) + G(d + (nn - 0.5) * 0.06, 0.072) * (0.38 + nf * 0.42) - G(d - 0.046, 0.038) * 0.26) * im;
                  } else if (spectrumCode === 15) {
                    const a1 = uY - 0.22 - uX * 0.52 - 0.09 * S(uX * 4.6 + t * 0.22), ry = 0.52 + 0.48 * S(uX * 16 + nn * 4.2 + t * 0.32);
                    v = Mx(0, G(a1, 0.15 + nn * 0.07) * (0.46 + 0.64 * ry) + G(uY - 0.68 + uX * 0.34 - 0.07 * C(uX * 5.4 - t * 0.18), 0.14 + nn * 0.06) * (0.44 + nn * 0.52) + G(uY, 0.22) * 0.34 - G(a1 - 0.09, 0.045) * 0.22) * im;
                    hs = (ry - 0.5) * 0.3 + (uY - 0.45) * 0.14;
                  } else if (spectrumCode === 16) {
                    const r1 = Hy((uX - 0.76) * ap, uY - 0.22), r2 = Hy((uX - 0.16) * ap, uY - 0.82);
                    v = Mx(0, G(r1 - 0.44, 0.095) * (0.62 + nn * 0.58) + G(r2 - 0.36, 0.085) * (0.54 + nn * 0.52) + E(-r1 * r1 * 14) * 0.42 - G(r1 - 0.31, 0.06) * 0.24) * im;
                    hs = (0.42 - Mn(r1, r2)) * 0.3 + (nn - 0.5) * 0.16;
                  } else if (spectrumCode === 17) {
                    const dvx = (uX - 0.52) * ap, dvy = uY - 0.48, fdx = (uX - 0.76) * ap, fdy = uY - 0.72, rd = Hy(dvx, dvy), df = E(-(fdx * fdx + fdy * fdy) * 26) * 0.78;
                    v = (G(rd - 0.4, 0.085) * (0.72 + nn * 0.58) + G(dvy - dvx * 0.28, 0.095) * E(-Ab(dvx) * 1.15) * (0.58 + nn * 0.36) + df) * smooth((rd - 0.17) / 0.13) * im;
                    hs = df * 0.34 + (0.42 - rd) * 0.2;
                  } else if (iS) {
                    const pk = N(uX * 13 - t * 0.16, uY * 11 + t * 0.12);
                    v = (G(uY - 0.14 - uX * 0.68 - 0.11 * S(uX * 5 + t * 0.24), 0.16 + nn * 0.08) * (0.54 + pk * 0.68) + G(uY - 0.34 + uX * 0.18 - 0.08 * C(uX * 6.2 - t * 0.2), 0.15 + nn * 0.07) * (0.42 + nn * 0.56) + G(uX - 0.84, 0.22) * G(uY - 0.22, 0.26) * (0.44 + pk * 0.42)) * im;
                    hs = (pk - 0.45) * 0.3 + 0.1 * S(uX * 4.5 + t * 0.3);
                  } else if (spectrumCode === 19) {
                    const cr = Ab(S(uX * 8 - uY * 6 + nn * 2.4));
                    v = (G(Ab(uX * 0.62 + uY * 0.78 - 0.86 - 0.05 * S(uY * 5 + t * 0.22)), 0.15 + nn * 0.07) * (0.52 + cr * 0.62) + G(Ab(uX * 0.76 - uY * 0.64 - 0.12 - 0.04 * C(uX * 5.2 - t * 0.18)), 0.14 + nn * 0.06) * (0.46 + nn * 0.54) + G(uY, 0.24) * (0.34 + cr * 0.32)) * im;
                    hs = (cr - 0.48) * 0.32;
                  } else {
                    const arch = 0.82 - 0.16 * S(uX * 3.14159) + 0.09 * S(uX * 11.5 + nn * 2.4 + t * 0.18);
                    v = (G(Mx(0, arch - uY), 0.24 + nn * 0.1) * smooth((uY - 0.18) / 0.74) * (0.54 + 0.52 * (0.5 + 0.5 * S(uX * 15 + nn * 3))) + G(uY - 0.16 - (1 - uX) * 0.26 - 0.06 * C(uX * 4.4 - t * 0.18), 0.18) * (0.56 + nn * 0.5)) * im;
                    hs = (uY - 0.48) * 0.26 + 0.12 * S(uX * 5.2 + t * 0.24);
                  }
                } else if (tf > 0.002) {
                  const hy = Mx(0, Mn(1, 1 - yH / rH));
                  const wv = iH ? (Ab(S(uX * 7.2 + t * 0.35)) * 0.18 + C(uX * 3.6 - t * 0.28) * 0.09) : (S(uX * 5.2 + t * 0.68) * 0.14 + C(uX * 9.5 - t * 0.45) * 0.08);
                  const nn = N(uX * 5.2 + t * 0.22, yH * 2.4 - t * 0.12), dp = iV ? N(uX * 12 - t * 0.22, yH * 5) : 0.5;
                  v = (P(Mx(0, hy + wv * 0.3), 1.32) * (0.5 + nn * 0.66 + (iV ? (dp - 0.5) * 0.38 : 0)) + G(yH - 0.14 - wv * 0.14, 0.14) * 0.24) * en * tf;
                  hs = iH ? 0.16 * S(uX * 6 + t * 0.45) : (iV ? (dp - 0.48) * 0.3 : 0);
                }
                if (hC) {
                  const rD = Hy((uX - cX) * ap, uY - cY);
                  wh = (G(rD - rd, w1) * 1.04 + G(rD - rd * 0.61, w2) * 0.6 + E(-rD * rD * 290) * fF * 0.98) * cE * gY;
                  v += wh;
                }
                v /= 1 + v * (fm ? 0.26 : 0.24);
                if (v < 0.048 || (v < 0.24 && v * 4.1 < bayer4D(cx, cy))) continue;
                const A = Rd(Mn(aC, v * aC * presence) * 255) & 255;
                if (!A) continue;
                const cT = Mx(0, Mn(0.98, (fm ? (P(v, 0.94) + 0.07 * S(uX * 3.4 + t * 0.32)) : (P(v, 0.82) + 0.15 * (0.5 + 0.5 * S(uX * 4.2 + t * 0.36)))) + hs + Mn(0.32, wh * 0.42)));
                sampleHorizonTone2D(spectrumCode, semanticCode, !iL, cT, toneRgb);
                const pk = pkC(toneRgb[0] & 255, toneRgb[1] & 255, toneRgb[2] & 255, A);
                for (let sy = 0; sy < dS && py + sy < h; sy++) for (let sx = 0; sx < dS && px + sx < w; sx++) {
                  if (rDot && (sx === 0 || sx === dS - 1) && (sy === 0 || sy === dS - 1)) continue;
                  pixels[(py + sy) * w + px + sx] = pk;
                }
              }
            }
            ctx.putImageData(image, 0, 0);
            return;
          }
          const lS = Mn(0.03, 18 / Mx(cssW, 1)), lP = Mn(0.22, Mx(64 / Mx(cssW, 1), 0.14)), rS = Mx(0.84, 1 - 52 / Mx(cssW, 1));
          for (let py = 0, cy = 0; py < h; py += block, cy++) {
            const uY = 1 - Mn(h - 0.5, py + block * 0.5) / h, tS = uY > 0.86 ? 1 - smooth((uY - 0.86) / 0.14) : 1;
            if (tS <= 0.002) continue;
            for (let px = 0, cx = 0; px < w; px += block, cx++) {
              const uX = Mn(w - 0.5, px + block * 0.5) / w, yN = uY / rEff - 0.1 * S(uX * M.PI);
              if (yN > 1.55 + 0.25 * sUp) continue;
              const lF = smooth((uX - lS) / Mx(0.01, lP - lS)), rF = 1 - smooth((uX - rS) / Mx(0.01, 1 - rS));
              if (lF * rF <= 0.002) continue;
              const wA = S(uX * 5.2 - t * 0.68), wB = S(uX * 8.6 + t * 0.46 + 1.4), cu = 0.5 + 0.32 * wA + 0.18 * wB;
              const ju = (N(uX * cssW / 220 + t * 0.18, t * 0.11) - 0.5) * 0.68 + (wA * 0.65 + wB * 0.35) * 0.24;
              const hJ = Mx(0, yN + 0.25 * sSc * ju), fl = Mn(1, E(-hJ * hJ * 4) * (0.76 + 0.42 * cu) * lF * rF * tS * 1.12);
              const rA = dark ? Mn(1, fl * 0.56 * dBM * presence) : Mn(0.68, fl * 0.66 * wGL * ePL);
              const b4 = bayer4D(cx, cy), q = Fl(Mn(1, rA * (dark ? 1.25 : 1.32)) * 3 + b4) / 3;
              let oA = q < 0.01 ? 0 : q * (dark ? 0.74 : 0.76);
              const sh = hash(cx * 37 + 11, cy * 53 + 7);
              const tw = sh > 0.962 ? (0.5 + 0.5 * S(t * 2.2 + sh * 31)) * smooth((fl - 0.18) / 0.4) * (dark ? 0.5 : 0.34) * presence : 0;
              oA = Mn(1, oA + tw * (1 - oA));
              const A = Rd(oA * 255) & 255;
              if (!A) continue;
              const bP = uX * 0.9 + t * 0.12 + 0.18 * N(uX * 3 + t * 0.16, yN * 1.4);
              sampleHorizonTone2D(spectrumCode, semanticCode, dark, Fl((((bP % 1) + 1) % 1) * 6 + (b4 - 0.5) * 0.72) / 6, toneRgb);
              let r = toneRgb[0], g = toneRgb[1], b = toneRgb[2];
              if (!dark) { r = P(Mx(0.001, r / 255), 1.16) * 255; g = P(Mx(0.001, g / 255), 1.16) * 255; b = P(Mx(0.001, b / 255), 1.16) * 255; }
              if (tw > 0.01) {
                const wf = tw / Mx(0.001, oA);
                r += ((dark ? Mn(255, r * 1.35 + 38) : r * 0.78) - r) * wf;
                g += ((dark ? Mn(255, g * 1.35 + 38) : g * 0.78) - g) * wf;
                b += ((dark ? Mn(255, b * 1.35 + 38) : b * 0.78) - b) * wf;
              }
              const pk = pkC(c8(r), c8(g), c8(b), A);
              for (let sy = 0; sy < block && py + sy < h; sy++) for (let sx = 0, ro = (py + sy) * w + px; sx < block && px + sx < w; sx++) pixels[ro + sx] = pk;
            }
          }
          ctx.putImageData(image, 0, 0);
          return;
        }
        const step = Mx(1, Rd(dpr));
        for (let py = 0; py < h; py += step) {
          const uY = 1 - py / h, tS = uY > 0.86 ? 1 - smooth((uY - 0.86) / 0.14) : 1;
          if (tS <= 0.002) continue;
          const yN = uY / rEff;
          if (yN > 1.48 + 0.25 * sUp) continue;
          const persp = 1 / (0.55 + uY), gyB = cssH * M.log(0.55 + uY);
          for (let px = 0; px < w; px += step) {
            const uX = px / w, cssX = px / Mx(0.5, dpr);
            const wA = S(uX * 5.2 - t * 0.68), wB = S(uX * 8.6 + t * 0.46 + 1.4), cu = 0.5 + 0.32 * wA + 0.18 * wB;
            const ju = (N(cssX / 220 + t * 0.18, t * 0.11) - 0.5) * 0.68 + (wA * 0.65 + wB * 0.35) * 0.24;
            const hJ = Mx(0, yN + 0.25 * sSc * ju);
            const eF = spectrumCode === 6 ? (uX < 0.015 ? 0 : uX < 0.18 ? smooth((uX - 0.015) / 0.165) : uX > 0.86 ? smooth((1 - uX) / 0.14) : 1) : (uX < 0.14 ? smooth(uX / 0.14) : uX > 0.86 ? smooth((1 - uX) / 0.14) : 1);
            const gV = E(-hJ * hJ * 4) * (0.76 + 0.42 * cu) * eF * tS;
            let fl = dark ? Mn(1, gV * 1.12 * dBM * presence) : Mn(1, gV * 1.12);
            if (!hSg && (dark ? fl < 0.008 : fl * ePL < 0.008)) continue;
            const mS = 0.5 + 0.5 * S(uX * 3.2 + t * 0.48), pP = uX * 1.18 - t * 0.18 + 0.28 * N(uX * 3.1 + 1.7, yN * 1.6 - t * 0.12) + 0.14 * yN;
            let bR, bG, bB, dR = 0, dG = 0, dB = 0;
            if (dark) {
              if (cMd) { sampleHorizonTone2D(spectrumCode, semanticCode, true, uX * 0.8 + t * 0.12, toneRgb); bR = toneRgb[0]; bG = toneRgb[1]; bB = toneRgb[2]; }
              else { bR = 49 + 43 * mS; bG = 134 + 64 * mS; bB = 255 - 3 * mS; }
            } else {
              const cL = 0.48 + 0.52 * smooth((ju + 0.24) / 0.5), dW = Mn(0.94, (0.48 + 0.46 * (cMd ? ePr : prism)) * (0.58 + 0.42 * cL)), dM = Mn(0.9, 0.26 + (cMd ? ePr : prism) * 0.64);
              let t0, t1, t2;
              if (cMd) { sampleHorizonTone2D(spectrumCode, semanticCode, false, pP, prismRgb); sampleHorizonTone2D(spectrumCode, semanticCode, false, uX * 0.5 + t * 0.08, toneRgb); t0 = toneRgb[0]; t1 = toneRgb[1]; t2 = toneRgb[2]; }
              else { horizonPrismRgb(pP, prismRgb, false); t0 = 37 - 35 * mS; t1 = 99 + 33 * mS; t2 = 235 - 36 * mS; }
              bR = t0 + (prismRgb[0] - t0) * dW; bG = t1 + (prismRgb[1] - t1) * dW; bB = t2 + (prismRgb[2] - t2) * dW;
              dR = (cMd ? t0 * 0.86 : 32) * (1 - dM) + prismRgb[0] * 0.92 * dM; dG = (cMd ? t1 * 0.86 : 85) * (1 - dM) + prismRgb[1] * 0.92 * dM; dB = (cMd ? t2 * 0.86 : 202) * (1 - dM) + prismRgb[2] * 0.92 * dM;
            }
            let dBo = 0;
            if (hPr || hSg) {
              if (dark && hPr) {
                sampleHorizonTone2D(spectrumCode, semanticCode, true, pP + 0.18, prismRgb);
                const wP = Mn(0.68, ePr * 1.2 * smooth((fl - 0.04) / 0.32) * (1 - 0.5 * smooth((fl - 0.68) / 0.28)) * (0.52 + 0.48 * smooth((ju + 0.24) / 0.5)));
                bR += (prismRgb[0] - bR) * wP; bG += (prismRgb[1] - bG) * wP; bB += (prismRgb[2] - bB) * wP;
              }
              if (surge > 1e-4) {
                const sp = Mn(1, surge), sE = S(sp * M.PI) * (1 - 0.32 * sp), xR = (uX - 0.5) * 2;
                const dy = yN - (1.15 * (1 - P(1 - sp, 1.45)) - 0.15 * xR * xR + 0.06 * ju);
                const arc = E(-dy * dy * (dy >= 0 ? 24 : 5.2)) * sE * smooth(uX / 0.22) * (1 - smooth((uX - 0.78) / 0.22));
                fl = Mn(1, fl + arc * 0.52 * (dark ? presence : 1));
                sampleHorizonTone2D(spectrumCode, semanticCode, dark, pP + dy * 1.3 - sp * 0.35, surgeRgb);
                const wA2 = Mn(0.88, arc * 0.82);
                bR += (((cMd ? surgeRgb[0] : (dark ? 92 : 37)) * 0.34 + surgeRgb[0] * 0.66) - bR) * wA2;
                bG += (((cMd ? surgeRgb[1] : (dark ? 198 : 99)) * 0.34 + surgeRgb[1] * 0.66) - bG) * wA2;
                bB += (((cMd ? surgeRgb[2] : (dark ? 252 : 235)) * 0.34 + surgeRgb[2] * 0.66) - bB) * wA2;
                dBo += arc * 0.58 * (dark ? presence : 1);
              } else if (surge < -1e-4) {
                const cp = Mn(1, -surge), cE = S(cp * M.PI) * (1 - 0.28 * cp), rx = Ab(uX - 0.5);
                const dr = (rx - (0.04 + 0.43 * (1 - P(1 - cp, 1.35)))) / 0.135, dsy = yN - (0.7 * P(1 - cp, 1.35) + 0.04);
                const ch = (E(-dr * dr) + 0.32 * (1 - cp) * expClamp(rx * rx * 18)) * E(-dsy * dsy * 13.5) * (1 - smooth((yN - 1.05) / 0.3)) * cE;
                fl = Mn(1, fl + ch * 0.46 * (dark ? presence : 1));
                sampleHorizonTone2D(spectrumCode, semanticCode, dark, uX * 1.5 + rx * 2 - cp * 0.35, surgeRgb);
                const wC = Mn(0.88, ch * 0.84);
                bR += ((cMd ? surgeRgb[0] : (dark ? (214 * 0.78 + surgeRgb[0] * 0.22) : (2 * 0.55 + surgeRgb[0] * 0.45))) - bR) * wC;
                bG += ((cMd ? surgeRgb[1] : (dark ? (238 * 0.78 + surgeRgb[1] * 0.22) : (132 * 0.55 + surgeRgb[1] * 0.45))) - bG) * wC;
                bB += ((cMd ? surgeRgb[2] : (dark ? (255 * 0.78 + surgeRgb[2] * 0.22) : (199 * 0.55 + surgeRgb[2] * 0.45))) - bB) * wC;
                dBo += ch * 0.42 * (dark ? presence : 1);
              }
            }
            if (dark ? fl < 0.008 : fl * ePL < 0.008) continue;
            const gx = (cssX - cssW * 0.5) * persp, gy = gyB + 10 * S(gx * 0.007 + t * 0.42) - t * 1.4;
            const di = Hy(gx / 7 - Fl(gx / 7) - 0.5, gy / 7 - Fl(gy / 7) - 0.5);
            const bn = Mn(1, smooth((fl - 0.25) / 0.25) * (1 - smooth((fl - 0.72) / 0.26)) + dBo);
            let fA, dA, R, G, B;
            if (dark) {
              dA = di < 0.26 ? (1 - smooth((di - 0.12) / 0.14)) * bn * 0.65 : 0;
              fA = fl * 0.48;
              const dL = spectrumCode === 5 ? 36 : 56;
              R = c8(bR + dA * (spectrumCode === 5 ? 36 : 72)); G = c8(bG + dA * dL); B = c8(bB + dA * (spectrumCode === 5 ? 38 : 24));
            } else {
              fA = Mn(0.68, fl * 0.66 * wGL * ePL);
              dA = di < 0.24 ? Mn(0.58, (1 - smooth((di - 0.14) / 0.1)) * bn * (0.44 + 0.36 * M.sqrt(fA)) * ePL) : 0;
              const hL = 0.24 * smooth((fl - 0.65) / 0.35), cA2 = fA + dA * (1 - fA);
              if (cA2 <= 0.002) continue;
              const wF = (fA * (1 - dA)) / cA2, wD = dA / cA2;
              R = c8((bR * (1 - hL) + (cMd ? bR * 0.85 : 46) * hL) * wF + dR * wD);
              G = c8((bG * (1 - hL) + (cMd ? bG * 0.85 : 92) * hL) * wF + dG * wD);
              B = c8((bB * (1 - hL) + (cMd ? bB * 0.85 : 235) * hL) * wF + dB * wD);
            }
            const A = M.round(M.max(0, M.min(1, fA + dA * (1 - fA))) * 255) & 255;
            if (!A) continue;
            const pk = pkC(R, G, B, A);
            for (let sy = 0; sy < step && py + sy < h; sy++) for (let sx = 0, ro = (py + sy) * w + px; sx < step && px + sx < w; sx++) pixels[ro + sx] = pk;
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
  }
  function expClamp(v) {
    return v > 40 ? 0 : M.exp(-v);
  }

  function parseAmbientScale(raw) {
    if (raw === null || raw === undefined || raw === '') return 1;
    const n = Number(raw);
    if (!fin(n)) return 1;
    return n <= 0 ? 0 : n > 1 ? M.max(0, M.min(1, n / 100)) : M.max(0, M.min(1, n));
  }

  function mountBrandHorizonGlow(canvas, options = {}) {
    if (!canvas) {
      return {
        mode: 'none',
        resize() {},
        invalidate() {},
        clear() {},
        setAuraParams() { return { ...DEFAULT_HORIZON_AURA }; },
        getAuraParams() { return { ...DEFAULT_HORIZON_AURA }; },
        getExtendedState() {
          return { ...DEFAULT_HORIZON_AURA, spectrum: 'default', semantic: 'none', ambientIntensity: 1, sleeping: true };
        },
        draw() {},
        drawStaticSnapshot() { return false; },
        isSleeping() { return true; },
        dispose() {},
      };
    }
    const force2D = Boolean(options.force2D) || (typeof globalThis !== 'undefined' && globalThis.__agRippleForce2D === true);
    const renderer = (force2D ? null : createBrandHorizonGLRenderer(canvas)) || createBrandHorizon2DRenderer(canvas);
    let cssW = M.max(0, Number(options.width || canvas.clientWidth || 0));
    let cssH = M.max(0, Number(options.height || canvas.clientHeight || 0));
    let dpr = M.max(0.5, M.min(2, Number(options.dpr || 1)));
    const baseAura = {
      reach: clampFinite(options.reach, DEFAULT_HORIZON_AURA.reach, 0.05, 1),
      prism: clampFinite(options.prism, DEFAULT_HORIZON_AURA.prism, 0, 1),
      surge: clampFinite(options.surge, DEFAULT_HORIZON_AURA.surge, -1, 1),
      speed: clampFinite(options.speed, DEFAULT_HORIZON_AURA.speed, 0, 3),
    };
    const activeAura = { ...baseAura };
    let baseSpectrum = options.spectrum !== undefined ? String(options.spectrum) : (options.accent !== undefined ? String(options.accent) : null);
    let baseSemantic = options.semantic !== undefined ? String(options.semantic) : 'none';
    let baseAmbient = clampFinite(options.ambientIntensity, 1, 0, 1);
    let activeSpectrum = baseSpectrum || 'default';
    let activeSemantic = baseSemantic;
    let activeAmbient = baseAmbient;
    let hasCustom = options.reach !== undefined || options.prism !== undefined || options.surge !== undefined || options.speed !== undefined;
    let startMs = null;
    let lastClockMs = null;
    let lastRawNow = null;
    let flowSec = 0;
    let lastDrawMs = -Infinity;
    let lastDark = null;
    let lastStrength = -1;
    let lastReach = -1;
    let lastPrism = -1;
    let lastSurge = -9;
    let lastSpeed = -1;
    let lastSpectrum = -1;
    let lastSemantic = -1;
    let lastPixelSize = -1;
    let lastClickAge = -1;
    let semMix = 0;
    let holdSem = 0;
    let clearedZero = false;
    let stale = true;
    let sleeping = false;
    function onContextLost(e) { if (e && e.preventDefault) e.preventDefault(); }
    function onContextRestored() {
      if (renderer && renderer.build) renderer.build();
      stale = true;
    }
    if (canvas.addEventListener) {
      canvas.addEventListener('webglcontextlost', onContextLost);
      canvas.addEventListener('webglcontextrestored', onContextRestored);
    }
    function syncSize(w, h, nextDpr) {
      const rw = M.max(0, Number(w || 0));
      const rh = M.max(0, Number(h || 0));
      const nw = M.round(rw);
      const nh = M.round(rh);
      const nd = M.max(0.5, M.min(2, Number(nextDpr || dpr || 1)));
      const pw = M.max(1, M.round(rw * nd));
      const ph = M.max(1, M.round(rh * nd));
      if (nw !== cssW || nh !== cssH || nd !== dpr || canvas.width !== pw || canvas.height !== ph) {
        cssW = nw;
        cssH = nh;
        dpr = nd;
        if (nw > 0 && nh > 0) {
          canvas.width = pw;
          canvas.height = ph;
        }
        clearedZero = false;
        stale = true;
      }
    }
    if (cssW > 0 && cssH > 0 && (!canvas.width || !canvas.height)) {
      syncSize(cssW, cssH, dpr);
    }
    const cf = clampFinite, AB = [['reach', 0.05, 1], ['prism', 0, 1], ['surge', -1, 1], ['speed', 0, 3]];
    function setAuraParams(x) {
      if (!x || typeof x !== 'object') {
        Object.assign(baseAura, DEFAULT_HORIZON_AURA);
        baseSpectrum = null; baseSemantic = activeSemantic = 'none'; baseAmbient = activeAmbient = 1; activeSpectrum = 'default'; hasCustom = false;
      } else {
        for (const [k, lo, hi] of AB) if (x[k] !== undefined) baseAura[k] = cf(x[k], baseAura[k], lo, hi);
        if (x.spectrum !== undefined || x.accent !== undefined) activeSpectrum = baseSpectrum = String(x.spectrum ?? x.accent);
        if (x.semantic !== undefined) activeSemantic = baseSemantic = String(x.semantic);
        if (x.ambientIntensity !== undefined) activeAmbient = baseAmbient = cf(x.ambientIntensity, baseAmbient, 0, 1);
        hasCustom = true;
      }
      Object.assign(activeAura, baseAura);
      stale = true;
      return { ...activeAura };
    }
    function clearCanvas() {
      if (renderer && typeof renderer.clear === 'function') renderer.clear();
      clearedZero = true; sleeping = true;
    }
    function renderInternal(nowInput, o = {}, strengthArg, extraArg, forceStatic = false) {
      if (!renderer || canvas.width <= 0 || canvas.height <= 0 || isCanvasDocHidden(canvas)) return false;
      if (forceStatic && nowInput && typeof nowInput === 'object') {
        extraArg = strengthArg; strengthArg = o; o = nowInput; nowInput = 0;
      }
      const isObj = typeof o === 'object' && o !== null;
      let still = forceStatic, dark = true, rawS = 1, x = null;
      if (isObj) {
        still = forceStatic || Boolean(o.still || o.staticSnapshot);
        dark = o.dark !== false;
        rawS = o.strength ?? o.prismStrength ?? 1;
        const nested = (strengthArg && typeof strengthArg === 'object') ? strengthArg : (o.extra && typeof o.extra === 'object' ? o.extra : null);
        if (nested || ['spectrum', 'accent', 'semantic', 'ambientIntensity'].some((k) => o[k] !== undefined) || AB.some(([k]) => o[k] !== undefined)) {
          x = nested ? { ...o, ...nested } : o;
        }
      } else {
        dark = o !== false; rawS = strengthArg ?? 1;
        x = extraArg && typeof extraArg === 'object' ? extraArg : null;
        still = forceStatic || Boolean(x && (x.still || x.staticSnapshot));
      }
      const ambient = x?.ambientIntensity !== undefined ? cf(x.ambientIntensity, baseAmbient, 0, 1) : baseAmbient;
      activeAmbient = ambient;
      const strength = cf(rawS, 1, 0, 1) * ambient;
      if (ambient <= 0 || (forceStatic && strength <= 0)) {
        if (!clearedZero) clearCanvas(); else sleeping = true;
        return false;
      }
      const [reach, prism, surge, speed] = AB.map(([k, lo, hi]) => (x?.[k] !== undefined ? cf(x[k], baseAura[k], lo, hi) : baseAura[k]));
      Object.assign(activeAura, { reach, prism, surge, speed });
      const rawSpec = x && (x.spectrum !== undefined || x.accent !== undefined) ? (x.spectrum ?? x.accent) : baseSpectrum;
      const spectrumCode = rawSpec != null ? resolveHorizonSpectrumCode(rawSpec) : detectHostSpectrumCode(canvas, dark);
      const rawSem = x?.semantic !== undefined ? x.semantic : baseSemantic;
      const semanticCode = resolveHorizonSemanticCode(rawSem);
      const pixelSize = resolveRainbowPixelSize(canvas, spectrumCode, x);
      const isCosSpec = spectrumCode >= 9;
      const clp = (v, lo, hi, fb) => (x && Number.isFinite(Number(v)) ? M.max(lo, M.min(hi, Number(v))) : fb);
      const optVec = [
        clp(x?.ptrX, 0, 1, 0.5),
        isCosSpec ? clp(x?.clickY, 0.02, 0.98, 0.32) : clp(x?.ptrW, 0, 1, 0),
        clp(x?.clickX, isCosSpec ? 0.02 : 0.06, isCosSpec ? 0.98 : 0.94, 0.5),
        x && Number.isFinite(Number(x.clickAge)) ? Number(x.clickAge) : -1,
      ];
      activeSpectrum = rawSpec || (spectrumCode === 1 ? 'warm' : 'default');
      activeSemantic = String(rawSem || 'none');

      const rawNow = Number(nowInput || 0);
      const inSec = Boolean(x && x.timeUnit === 'sec') || (!isObj && lastRawNow !== null && rawNow > 0 && rawNow < 1e4 && M.abs(rawNow - lastRawNow) > 0 && M.abs(rawNow - lastRawNow) < 0.5);
      lastRawNow = rawNow;
      const nowMs = inSec ? rawNow * 1000 : rawNow;
      if (startMs === null) startMs = nowMs;
      const ext = Boolean(x) || hasCustom;
      const realSec = still ? 0 : M.max(0, (nowMs - startMs) / 1000);
      const ramp = (still || forceStatic || ext) ? 1 : -(M.cos(M.PI * M.min(1, M.max(0, realSec / 1.4))) - 1) * 0.5;
      const basePresence = M.max(0.22, ramp);
      const dirty = forceStatic
        || dark !== lastDark
        || spectrumCode !== lastSpectrum
        || semanticCode !== lastSemantic
        || pixelSize !== lastPixelSize
        || M.abs((semanticCode > 0 ? 1 : 0) - semMix) > 0.005
        || M.abs(strength - lastStrength) >= 0.005
        || M.abs(reach - lastReach) >= 0.002
        || M.abs(prism - lastPrism) >= 0.002
        || M.abs(surge - lastSurge) >= 0.001
        || M.abs(speed - lastSpeed) >= 0.005
        || optVec[3] >= 0
        || (optVec[3] < 0 && lastClickAge >= 0);
      const isGpuGlow = Boolean(renderer && renderer.mode === 'webgl2');
      const frameGap = isGpuGlow ? 0 : (ext ? 14 : (basePresence < 1 ? 33 : 42));
      if (!stale && !dirty && (still || (frameGap > 0 && M.abs(nowMs - lastDrawMs) < frameGap))) {
        if (forceStatic) sleeping = true;
        return false;
      }
      let dtSec = 0;
      if (forceStatic) {
        if (flowSec === 0) flowSec = 2.4;
        lastClockMs = nowMs;
        sleeping = true;
      } else if (still) {
        lastClockMs = nowMs;
        sleeping = true;
      } else {
        sleeping = false;
        if (lastClockMs === null || nowMs < lastClockMs) {
          if (lastClockMs === null) flowSec = M.min(2.4, realSec * speed);
          lastClockMs = nowMs;
        } else {
          dtSec = M.min(0.35, M.max(0, (nowMs - lastClockMs) / 1000));
          lastClockMs = nowMs;
          flowSec += dtSec * speed;
        }
      }
      if (semanticCode > 0) holdSem = semanticCode;
      if (forceStatic || still) {
        semMix = semanticCode > 0 ? 1 : 0;
      } else {
        const tgt = semanticCode > 0 ? 1 : 0;
        const step = M.min(1, M.max(0.04, dtSec / 0.45));
        semMix += (tgt - semMix) * step;
        if (M.abs(tgt - semMix) < 0.01) semMix = tgt;
      }
      const effSem = holdSem > 0 && semMix > 0.005 ? holdSem + (1 - semMix) * 0.98 : 0;
      const breath = forceStatic
        ? 0.64
        : (still ? 0.58 : 0.46 + 0.24 * M.sin(flowSec * 1.15) + 0.06 * M.sin(flowSec * 2.05 + 0.9));
      const isDefaultHome = !ext && strength >= 0.999;
      const intensity = isDefaultHome ? breath * (0.2 + 0.8 * strength) : breath * (0.55 + 0.45 * strength);
      const strengthGain = strength <= 0 ? 0 : (strength >= 0.999 ? 1 : M.pow(strength, 0.78));
      const presence = basePresence * strengthGain;
      renderer.draw(canvas.width, canvas.height, dpr, 12 + flowSec, dark, intensity, presence, reach, prism, surge, speed, spectrumCode, effSem, pixelSize, optVec);
      clearedZero = false;
      lastDrawMs = nowMs;
      lastDark = dark;
      lastStrength = strength;
      lastReach = reach;
      lastPrism = prism;
      lastSurge = surge;
      lastSpeed = speed;
      lastSpectrum = spectrumCode;
      lastSemantic = semanticCode;
      lastPixelSize = pixelSize;
      lastClickAge = optVec[3];
      stale = false;
      return true;
    }
    return {
      mode: renderer ? renderer.mode : 'none',
      resize(w, h, nextDpr) {
        syncSize(w, h, nextDpr);
      },
      invalidate() {
        stale = true;
      },
      releaseBackingStore() {
        renderer?.dropFbo?.();
      },
      clear: clearCanvas,
      setAuraParams,
      getAuraParams() {
        return { ...activeAura };
      },
      getExtendedState() {
        return {
          ...activeAura,
          spectrum: activeSpectrum,
          semantic: activeSemantic,
          ambientIntensity: activeAmbient,
          sleeping,
        };
      },
      isSleeping() {
        return sleeping;
      },
      draw(nowInput, isDarkOrOpts = {}, strengthArg, extraArg) {
        return renderInternal(nowInput, isDarkOrOpts, strengthArg, extraArg, false);
      },
      drawStaticSnapshot(nowInput, isDarkOrOpts = {}, strengthArg, extraArg) {
        stale = true;
        return renderInternal(nowInput, isDarkOrOpts, strengthArg, extraArg, true);
      },
      dispose() {
        sleeping = true;
        if (canvas.removeEventListener) {
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);
        }
        if (renderer) renderer.dispose();
      },
    };
  }
  return {
    RIPPLE,
    SPECTRUM,
    SPECTRUM_LIGHT,
    HORIZON_SPECTRUM,
    HORIZON_PRISM_STOPS,
    HORIZON_DAYLIGHT_STOPS,
    HORIZON_SPECTRUM_MODES,
    HORIZON_SEMANTIC_MODES,
    HORIZON_FRAGMENT_SHADER,
    GLOW_FRAG_SHADER,
    DEFAULT_HORIZON_AURA,
    GLYPHS,
    hash,
    valueNoise,
    fractalNoise,
    glyphIndex,
    cloudClear,
    patchClear,
    spectrumRgb,
    horizonPrismRgb,
    resolveHorizonSpectrumCode,
    resolveHorizonSemanticCode,
    resolveHorizonDpr,
    computeNebulaLobes,
    createWaveField,
    parseCssColorToRgb,
    parseAmbientScale,
    createGlyphField,
    mountBrandHorizonGlow,
  };
});
