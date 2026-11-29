(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agCsRippleCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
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
    h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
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
    return digit ? Math.floor(pick * DIGITS.length) : DIGITS.length + Math.floor(pick * LETTERS.length);
  }
  function smooth(value) {
    const clamped = Math.max(0, Math.min(1, value));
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
  const GLYPH_SPECTRA_DARK = {
    0: SPECTRUM,
    1: [
      [148, 74, 52],
      [217, 119, 87],
      [238, 155, 122],
      [246, 189, 96],
    ],
    2: [
      [27, 73, 178],
      [49, 134, 255],
      [92, 198, 252],
      [140, 224, 255],
    ],
    3: [
      [91, 33, 182],
      [139, 92, 246],
      [165, 138, 248],
      [221, 214, 254],
    ],
    4: [
      [146, 64, 14],
      [217, 119, 6],
      [242, 184, 75],
      [253, 230, 138],
    ],
    5: [
      [100, 116, 139],
      [148, 163, 184],
      [203, 213, 225],
      [241, 245, 249],
    ],
    6: [
      [251, 113, 133],
      [251, 191, 36],
      [52, 211, 153],
      [56, 189, 248],
    ],
    9: [
      [168, 85, 247],
      [244, 114, 182],
      [125, 211, 252],
      [244, 222, 255],
    ],
    10: [
      [76, 29, 149],
      [124, 58, 237],
      [129, 140, 248],
      [221, 214, 254],
    ],
    11: [
      [29, 78, 216],
      [37, 99, 235],
      [56, 189, 248],
      [186, 230, 253],
    ],
  };
  const GLYPH_SPECTRA_LIGHT = {
    0: SPECTRUM_LIGHT,
    1: [
      [154, 52, 18],
      [194, 89, 52],
      [217, 119, 87],
      [217, 119, 6],
    ],
    2: [
      [29, 78, 216],
      [37, 99, 235],
      [2, 132, 199],
      [56, 189, 248],
    ],
    3: [
      [76, 29, 149],
      [109, 40, 217],
      [124, 58, 237],
      [147, 51, 234],
    ],
    4: [
      [120, 53, 15],
      [180, 83, 9],
      [217, 119, 6],
      [234, 88, 12],
    ],
    5: [
      [30, 41, 59],
      [51, 65, 85],
      [71, 85, 105],
      [100, 116, 139],
    ],
    6: [
      [244, 102, 152],
      [250, 152, 104],
      [68, 206, 194],
      [146, 110, 248],
    ],
  };
  function spectrumRgb(t, out, dark = true, spectrumCode = 0) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    const stops = bank[spectrumCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
    let f = (t - Math.floor(t)) * 4;
    const i = Math.min(3, Math.floor(f));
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
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const diag = Math.sqrt(w * w + h * h);
    const periods = RIPPLE.nebulaPeriods || [8.4, 10.8, 12.8];
    for (let i = 0; i < 3; i++) {
      const period = Math.max(1, Number(periods[i]) || 10);
      const rawSin = 0.5 + 0.5 * Math.sin((TAU * t) / period + NEBULA_PHASES[i]);
      const env = rawSin * rawSin * (3 - 2 * rawSin);
      const strength = still ? 0.28 : 0.04 + 0.96 * Math.pow(env, 1.3);
      const dir = i === 1 ? -1 : 1;
      const ang = NEBULA_ANGLES[i] + 0.52 * Math.sin(t * (0.13 + i * 0.023) + i * 1.7) + dir * t * (0.045 + i * 0.006);
      const ringR = 0.34 + 0.045 * Math.cos(t * (0.11 + i * 0.019) + i * 1.1);
      const lobe = out[i];
      lobe.x = (0.5 + ringR * 1.06 * Math.cos(ang)) * w;
      lobe.y = (0.5 + ringR * 0.92 * Math.sin(ang)) * h;
      lobe.radius = diag * (0.29 + 0.06 * strength);
      lobe.strength = strength;
      const hue = NEBULA_HUES[i] + 0.14 * Math.sin(t * 0.09 + i * 2.1);
      lobe.hue = hue - Math.floor(hue);
    }
    return out;
  }
  function createWaveField(columns, rows, random = Math.random) {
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
    const loadDecay = Math.exp(-WAVE_STEP / RIPPLE.injectLoadDecay);
    const wakeLoadDecay = Math.exp(-WAVE_STEP / 0.2);
    const knee = RIPPLE.heightKnee;
    const span = Math.max(0.01, RIPPLE.heightCap - RIPPLE.heightKnee);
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
      const gCols = Math.ceil(columns / 2) + 1;
      const gRows = Math.ceil(rows / 2) + 1;
      const coarse = new Float32Array(gCols * gRows);
      for (let gr = 0; gr < gRows; gr++) {
        const r = Math.min(rows - 1, gr * 2);
        const ny = (r * cellHeight) / RIPPLE.turbulenceScale + seed;
        for (let gc = 0; gc < gCols; gc++) {
          const c = Math.min(columns - 1, gc * 2);
          coarse[gr * gCols + gc] = fractalNoise((c * cellWidth) / RIPPLE.turbulenceScale + seed, ny);
        }
      }
      for (let row = 0; row < rows; row++) {
        const gr = row >> 1;
        const ty = (row & 1) * 0.5;
        const rowOff0 = gr * gCols;
        const rowOff1 = Math.min(gRows - 1, gr + 1) * gCols;
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const gc = column >> 1;
          const gc1 = Math.min(gCols - 1, gc + 1);
          const tx = (column & 1) * 0.5;
          const n0 = coarse[rowOff0 + gc] + (coarse[rowOff0 + gc1] - coarse[rowOff0 + gc]) * tx;
          const n1 = coarse[rowOff1 + gc] + (coarse[rowOff1 + gc1] - coarse[rowOff1 + gc]) * tx;
          const noise = n0 + (n1 - n0) * ty;
          speedFactor[cell] = Math.min(1.4, Math.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
          const edge = Math.min(column, row, columns - 1 - column, rows - 1 - row);
          const border = Math.max(0, 1 - edge / RIPPLE.borderCells) ** 2;
          damping[cell] = RIPPLE.damping + border * 12;
        }
      }
    } else {
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const noise = fractalNoise((column * cellWidth) / RIPPLE.turbulenceScale + seed, (row * cellHeight) / RIPPLE.turbulenceScale + seed);
          speedFactor[cell] = Math.min(1.4, Math.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
          const edge = Math.min(column, row, columns - 1 - column, rows - 1 - row);
          const border = Math.max(0, 1 - edge / RIPPLE.borderCells) ** 2;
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
      const reachCols = Math.ceil(maxReachPx / cellWidth);
      const reachRows = Math.ceil(maxReachPx / cellHeight);
      const r0 = Math.max(0, row - reachRows);
      const r1 = Math.min(rows - 1, row + reachRows);
      const c0 = Math.max(0, column - reachCols);
      const c1 = Math.min(columns - 1, column + reachCols);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight;
        const dy2 = dy * dy;
        const rowBase = r * columns;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth;
          const d2 = dx * dx + dy2;
          if (d2 > maxReachSq) continue;
          const cell = rowBase + c;
          const speed = (RIPPLE.speedFar + nearMinusFar * Math.exp(-Math.sqrt(d2) / RIPPLE.speedFalloff)) * speedFactor[cell];
          const squared = speed * speed;
          if (squared > speedSquared[cell]) speedSquared[cell] = squared;
        }
      }
    }
    function raiseWakeSpeeds(column, row, speedNorm) {
      primeFarBaseline();
      const wakeBoost = (RIPPLE.speedNear - RIPPLE.speedFar) * (0.14 + 0.14 * speedNorm);
      const reachPx = RIPPLE.speedFalloff * 0.65;
      const reachCols = Math.ceil(reachPx / cellWidth);
      const reachRows = Math.ceil(reachPx / cellHeight);
      const r0 = Math.max(0, row - reachRows);
      const r1 = Math.min(rows - 1, row + reachRows);
      const c0 = Math.max(0, column - reachCols);
      const c1 = Math.min(columns - 1, column + reachCols);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight;
        const dy2 = dy * dy;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth;
          const dist = Math.sqrt(dx * dx + dy2);
          if (dist > reachPx) continue;
          const cell = r * columns + c;
          const speed = (RIPPLE.speedFar + wakeBoost * Math.exp(-dist / (RIPPLE.speedFalloff * 0.55))) * speedFactor[cell];
          const squared = speed * speed;
          if (squared > speedSquared[cell]) speedSquared[cell] = squared;
        }
      }
    }
    function injectGain() {
      const k = RIPPLE.injectSoftness;
      const n = 1 + load;
      return Math.tanh(k * n) / (Math.tanh(k) * n);
    }
    function skimmerGain() {
      const k = 0.85;
      const n = 1 + wakeLoad;
      return Math.tanh(k * n) / (Math.tanh(k) * n);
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
        const envelope = Math.sin((Math.PI * source.time) / source.duration);
        const rate = Math.cos(TAU * freq * source.time) * TAU * RIPPLE.sourceFrequency;
        const radius = RIPPLE.sourceRadius * source.radiusScale;
        const inv2r2 = 1 / (2 * radius * radius);
        const gain = RIPPLE.sourceAmplitude * source.amplitudeScale * envelope * rate * WAVE_STEP;
        const reachColumns = Math.ceil((radius * 3) / cellWidth);
        const reachRows = Math.ceil((radius * 3) / cellHeight);
        const r0 = Math.max(0, source.row - reachRows);
        const r1 = Math.min(rows - 1, source.row + reachRows);
        const c0 = Math.max(0, source.column - reachColumns);
        const c1 = Math.min(columns - 1, source.column + reachColumns);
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
            let v = height[i] + gain * Math.exp(-(dx * dx + dy2) * inv2r2);
            const av = v < 0 ? -v : v;
            if (av > knee) v = (v < 0 ? -1 : 1) * (knee + span * Math.tanh((av - knee) / span));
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
        const rStart = Math.max(0, actR0 - 1);
        const rEnd = Math.min(rows - 1, actR1 + 1);
        const cStart = Math.max(0, actC0 - 1);
        const cEnd = Math.min(columns - 1, actC1 + 1);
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
            const a = Math.abs(height[rowBase + c]);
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
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = Math.max(0, Math.min(columns - 1, Math.floor(column)));
        const r = Math.max(0, Math.min(rows - 1, Math.floor(row)));
        const hasOpts = opts && typeof opts === 'object';
        if (hasOpts && opts.wake) {
          raiseWakeSpeeds(c, r, Number.isFinite(opts.speedNorm) ? Math.max(0, Math.min(1, opts.speedNorm)) : 0.5);
        } else {
          raiseSpeeds(c, r);
        }
        const duration = hasOpts && Number.isFinite(opts.duration) && opts.duration > 0
          ? opts.duration
          : (2 + Math.floor(random() * 2)) / RIPPLE.sourceFrequency;
        const radiusScale = hasOpts && Number.isFinite(opts.radiusScale) && opts.radiusScale > 0
          ? opts.radiusScale
          : 0.78 + random() * 0.92;
        const baseAmp = hasOpts && Number.isFinite(opts.amplitudeScale)
          ? Math.max(0, opts.amplitudeScale)
          : 0.78 + random() * 0.72;
        const frequency = hasOpts && Number.isFinite(opts.frequency) && opts.frequency > 0
          ? opts.frequency
          : RIPPLE.sourceFrequency;
        const loadWeight = hasOpts && Number.isFinite(opts.loadWeight)
          ? Math.max(0, opts.loadWeight)
          : 1;
        const delay = hasOpts && Number.isFinite(opts.delay) && opts.delay > 0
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
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = Math.max(0, Math.min(columns - 1, Math.floor(column)));
        const r = Math.max(0, Math.min(rows - 1, Math.floor(row)));
        const s = Number.isFinite(Number(speedNorm)) ? Math.max(0, Math.min(1, Number(speedNorm))) : 0.5;
        raiseWakeSpeeds(c, r, s);
        const amp = (0.048 + 0.088 * s) * skimmerGain();
        const last = sources.length > 0 ? sources[sources.length - 1] : null;
        if (last && last.skimmer && Math.abs(last.column - c) <= 2 && Math.abs(last.row - r) <= 2 && last.time < 0.036) {
          last.column = c;
          last.row = r;
          last.amplitudeScale = Math.min(0.145, Math.max(last.amplitudeScale, amp));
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
const vec3 COBALT = vec3(66.0 / 255.0, 133.0 / 255.0, 244.0 / 255.0);
const vec3 IRIS = vec3(155.0 / 255.0, 114.0 / 255.0, 203.0 / 255.0);
const vec3 CORAL = vec3(234.0 / 255.0, 67.0 / 255.0, 53.0 / 255.0);
const vec3 AMBER = vec3(251.0 / 255.0, 188.0 / 255.0, 4.0 / 255.0);
const vec3 COBALT_L = vec3(37.0 / 255.0, 99.0 / 255.0, 235.0 / 255.0);
const vec3 IRIS_L = vec3(124.0 / 255.0, 58.0 / 255.0, 237.0 / 255.0);
const vec3 CORAL_L = vec3(234.0 / 255.0, 67.0 / 255.0, 53.0 / 255.0);
const vec3 AMBER_L = vec3(217.0 / 255.0, 119.0 / 255.0, 6.0 / 255.0);
vec3 spectrum(float t, float light, float mode) {
float f = fract(t) * 4.0;
vec3 c0 = COBALT; vec3 c1 = IRIS; vec3 c2 = CORAL; vec3 c3 = AMBER;
vec3 l0 = COBALT_L; vec3 l1 = IRIS_L; vec3 l2 = CORAL_L; vec3 l3 = AMBER_L;
if(mode>7.5){c0=l0=vec3(.549,.353,.169);c1=l1=vec3(.706,.506,.271);c2=l2=vec3(.847,.675,.447);c3=l3=vec3(.957,.871,.753);}
else if(mode>6.5){c0=l0=vec3(.22,.741,.973);c1=l1=vec3(.192,.361,.922);c2=l2=vec3(.545,.361,.965);c3=vec3(.729,.902,.992);l3=vec3(.388,.4,.945);}
else if (mode > 5.5) {
c0 = vec3(0.984, 0.443, 0.522); c1 = vec3(0.984, 0.749, 0.141); c2 = vec3(0.204, 0.827, 0.600); c3 = vec3(0.220, 0.741, 0.973);
l0 = vec3(0.957, 0.400, 0.596); l1 = vec3(0.980, 0.596, 0.408); l2 = vec3(0.267, 0.808, 0.761); l3 = vec3(0.573, 0.431, 0.973);
} else if (mode > 4.5) {
c0 = vec3(0.392, 0.455, 0.545); c1 = vec3(0.580, 0.639, 0.722); c2 = vec3(0.796, 0.835, 0.882); c3 = vec3(0.945, 0.961, 0.976);
l0 = vec3(0.118, 0.161, 0.231); l1 = vec3(0.200, 0.255, 0.333); l2 = vec3(0.278, 0.333, 0.412); l3 = vec3(0.392, 0.455, 0.545);
} else if (mode > 3.5) {
c0 = vec3(0.573, 0.251, 0.055); c1 = vec3(0.851, 0.467, 0.024); c2 = vec3(0.949, 0.722, 0.294); c3 = vec3(0.992, 0.902, 0.541);
l0 = vec3(0.471, 0.208, 0.059); l1 = vec3(0.706, 0.325, 0.035); l2 = vec3(0.851, 0.467, 0.024); l3 = vec3(0.918, 0.345, 0.047);
} else if (mode > 2.5) {
c0 = vec3(0.357, 0.129, 0.714); c1 = vec3(0.545, 0.361, 0.965); c2 = vec3(0.647, 0.541, 0.973); c3 = vec3(0.867, 0.839, 0.996);
l0 = vec3(0.298, 0.114, 0.584); l1 = vec3(0.427, 0.157, 0.851); l2 = vec3(0.486, 0.227, 0.929); l3 = vec3(0.576, 0.200, 0.918);
} else if (mode > 1.5) {
c0 = vec3(0.106, 0.286, 0.698); c1 = vec3(0.192, 0.525, 1.000); c2 = vec3(0.361, 0.776, 0.988); c3 = vec3(0.549, 0.878, 1.000);
l0 = vec3(0.114, 0.306, 0.847); l1 = vec3(0.145, 0.388, 0.922); l2 = vec3(0.008, 0.518, 0.780); l3 = vec3(0.220, 0.741, 0.973);
} else if (mode > 0.5) {
c0 = vec3(0.580, 0.290, 0.204); c1 = vec3(0.851, 0.467, 0.341); c2 = vec3(0.933, 0.608, 0.478); c3 = vec3(0.965, 0.741, 0.376);
l0 = vec3(0.604, 0.204, 0.071); l1 = vec3(0.761, 0.349, 0.204); l2 = vec3(0.851, 0.467, 0.341); l3 = vec3(0.851, 0.467, 0.024);
}
vec3 d;
vec3 l;
if (f < 1.0) { d = mix(c0, c1, f); l = mix(l0, l1, f); }
else if (f < 2.0) { d = mix(c1, c2, f - 1.0); l = mix(l1, l2, f - 1.0); }
else if (f < 3.0) { d = mix(c2, c3, f - 2.0); l = mix(l2, l3, f - 2.0); }
else { d = mix(c3, c0, f - 3.0); l = mix(l3, l0, f - 3.0); }
return mix(d, l, light);
}
void main() {
vec2 position = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
vec2 cell = min(floor(position / cellPixels), grid - 1.0);
vec4 data = texelFetch(cells, ivec2(cell), 0);
if (data.g <= 0.0) { color = vec4(0.0); return; }
vec2 local = position - cell * cellPixels;
float glyph = floor(data.r * 255.0 + 0.5);
vec2 inAtlas = vec2(glyph * atlasCell.x + local.x * atlasCell.x / cellPixels.x, local.y * atlasCell.y / cellPixels.y);
float coverage = texture(atlas, inAtlas / vec2(glyphCount * atlasCell.x, atlasCell.y)).a;
if (coverage <= 0.001) { color = vec4(0.0); return; }
vec3 rgb = mix(ink, wave, data.b);
float alpha = data.g;
float packed = floor(data.a * 255.0 + 0.5);
float level = floor(packed / 32.0);
float prismAmt = level / 7.0;
float hue = (packed - level * 32.0) / 32.0;
float wAura = 0.0;
vec3 auraRgb = COBALT;
if (aura.w > 0.001) {
vec2 rel = position - aura.xy;
float ar = max(1.0, aura.z);
if (abs(rel.x) < ar && abs(rel.y) < ar) {
float d2 = dot(rel, rel);
if (d2 < ar * ar) {
float rNorm = sqrt(d2) / ar;
float u = 1.0 - rNorm;
float s = u * u * (3.0 - 2.0 * u);
wAura = s * (0.35 + 0.65 * s);
float ang = atan(rel.y, rel.x + 1e-5) * 0.15915494 + 0.5;
auraRgb = spectrum(ang - rNorm * 0.45 + auraPhase, lightMode, spectrumMode);
}
}
}
float wNeb = 0.0;
vec3 nebAcc = vec3(0.0);
for (int i = 0; i < 3; i++) {
vec4 nb = i == 0 ? neb0 : (i == 1 ? neb1 : neb2);
float nh = i == 0 ? nebOpt.x : (i == 1 ? nebOpt.y : nebOpt.z);
if (nb.w > 0.001) {
vec2 nr = position - nb.xy;
float rad = max(1.0, nb.z);
if (abs(nr.x) < rad && abs(nr.y) < rad) {
float nd2 = dot(nr, nr);
if (nd2 < rad * rad) {
float rn = sqrt(nd2) / rad;
float u = 1.0 - rn;
float s = u * u * (3.0 - 2.0 * u);
float wi = s * (0.30 + 0.70 * s) * nb.w;
float nang = atan(nr.y, nr.x + 1e-5) * 0.15915494;
wNeb += wi;
nebAcc += spectrum(nh + nang * 0.22 - rn * 0.26, lightMode, spectrumMode) * wi;
}
}
}
}
vec3 nebRgb = wNeb > 0.0001 ? nebAcc / wNeb : COBALT;
float wNebC = min(1.0, wNeb);
float nebT = wNebC * nebOpt.w;
float auraT = wAura * optics.x * aura.w;
float prismT = prismAmt * optics.y * optics.w * (0.88 + 0.12 * wAura);
float total = auraT + prismT + nebT;
if (lightMode > 0.5) {
alpha = min(0.88, alpha * (1.0 + (auraLift + 0.72) * wAura * aura.w + prismT * 0.62 + nebulaLift * 0.66 * wNebC));
} else if (wAura > 0.0 || wNebC > 0.0) {
alpha = min(1.0, alpha * (1.0 + auraLift * wAura * aura.w + nebulaLift * wNebC));
}
if (total > 0.0001) {
float capped = min(optics.z, total);
float mixAmt = mix(capped, min(0.96, capped * 1.36), lightMode);
vec3 tintRgb = (auraRgb * auraT + spectrum(hue, lightMode, spectrumMode) * prismT + nebRgb * nebT) / total;
rgb = mix(rgb, tintRgb, mixAmt);
}
float a = alpha * coverage;
color = vec4(rgb * a, a);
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
            const B = Math.round(cb) & 255;
            const rgb = LITTLE_ENDIAN ? (B << 16) | (G << 8) | R : (R << 24) | (G << 16) | (B << 8);
            const dx0 = Math.round(c * stepX);
            if (dx0 >= W) continue;
            const wCols = Math.min(gw, W - dx0);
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
      if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) continue;
      out.push({
        x,
        y,
        w,
        h,
        alpha: Number.isFinite(Number(z.alpha)) ? Math.max(0, Math.min(1, Number(z.alpha))) : RIPPLE.calmAlpha,
        feather: Number.isFinite(Number(z.feather)) ? Math.max(1, Number(z.feather)) : RIPPLE.calmFeather,
      });
    }
    return out;
  }
  function zonesKey(list) {
    let key = '';
    for (const z of list) key += `${Math.round(z.x)},${Math.round(z.y)},${Math.round(z.w)},${Math.round(z.h)},${z.alpha},${z.feather};`;
    return key;
  }
  function clampFinite(val, fallback, min, max) {
    const n = Number(val);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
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
    const colClouds = new Array(Math.max(0, columns));
    const featherCols = Math.max(1, columns * RIPPLE.edgeFeather);
    const featherRows = Math.max(1, rows * RIPPLE.edgeFeather);
    for (let row = 0; row < rows; row++) {
      const y = row * cellHeight + cellHeight / 2;
      const ey = smooth((Math.min(row, rows - 1 - row) + 0.5) / featherRows);
      const rowBase = row * columns;
      for (let column = 0; column < columns; column++) {
        const cell = rowBase + column;
        const x = column * cellWidth + cellWidth / 2;
        patch[cell] = patchClear(x, y);
        const ex = smooth((Math.min(column, columns - 1 - column) + 0.5) / featherCols);
        edge[cell] = ex * ey;
        mask[cell] = edge[cell];
        const phase = fractalNoise(x / RIPPLE.breathScale + 53, y / RIPPLE.breathScale + 71) * TAU * 1.7;
        breathSin[cell] = Math.sin(phase);
        breathCos[cell] = Math.cos(phase);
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
            const dx = Math.max(z.x - x, 0, x - (z.x + z.w));
            const dy = Math.max(z.y - y, 0, y - (z.y + z.h));
            const signed = dx > 0 || dy > 0
              ? Math.sqrt(dx * dx + dy * dy)
              : -Math.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y);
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
      return still ? 0 : Math.floor((now / 1000) * RIPPLE.changeRate);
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
        effective.ink[i] = Math.round(ink[i] + (RIPPLE.lightInkCool[i] - ink[i]) * mix);
        effective.wave[i] = Math.round(wave[i] + (RIPPLE.lightWaveCool[i] - wave[i]) * mix * 0.65);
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
      effective.prismStrength = (Number.isFinite(ps) ? Math.max(0, Math.min(1, ps)) : 1) * ambient;
      const ph = Number.isFinite(Number(palette.auraPhase)) ? Number(palette.auraPhase) : seconds * 0.12;
      effective.auraPhase = ph - Math.floor(ph);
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
        const col = Math.max(0, Math.min(columns - 1, Math.round(nx * (columns - 1))));
        const row = Math.max(0, Math.min(rows - 1, Math.round(ny * (rows - 1))));
        waves.disturb(col, row, {
          amplitudeScale: 1.55,
          radiusScale: 1.45,
          duration: 0.42,
          frequency: 6.4,
          loadWeight: 0.22,
        });
        waves.disturb(col, Math.max(0, row - 1), {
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
        const baseRow = Math.max(0, rows - 1 - Math.min(2, Math.floor(rows * 0.06)));
        const anchors = [
          { nx: 0.5, delay: 0, amp: 0.78, rad: 1.32, dur: 0.62, freq: 3.2 },
          { nx: 0.22, delay: 0.07, amp: 0.66, rad: 1.18, dur: 0.6, freq: 3.1 },
          { nx: 0.78, delay: 0.14, amp: 0.66, rad: 1.18, dur: 0.6, freq: 3.1 },
        ];
        for (let i = 0; i < anchors.length; i++) {
          const a = anchors[i];
          const col = Math.max(0, Math.min(columns - 1, Math.round(a.nx * (columns - 1))));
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
        return Math.abs(now - lastDraw) >= RIPPLE.nebulaFrameMs;
      },
      draw(now, palette, still) {
        if (columns <= 0 || rows <= 0 || isCanvasDocHidden(canvas)) return;
        const rawDt = lastDraw > -Infinity ? Math.max(0, (now - lastDraw) / 1000) : 0;
        if (!renderer) {
          // 无渲染上下文时依然准确推进尾迹与爆发增益衰减，防止 busy() 永久卡 true
          if (!waves.active()) {
            glowing = false;
            prismBurst = 0;
          } else if (prismBurst > 0) {
            prismBurst = still ? 0 : prismBurst * Math.exp(-Math.max(0.016, rawDt) / 0.38);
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
          eff.prismStrength = Math.min(1.35, Math.max(eff.prismStrength, 0.96) + 0.34 * burst);
        }
        const tick = tickAt(now, still);
        const waveActive = waves.active();
        const needIdleRefresh =
          stale ||
          tick !== lastTick ||
          eff.dark !== lastIdleDark ||
          renderer.mode !== 'webgl2' ||
          Math.abs(now - lastIdleRefreshMs) >= 40;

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
        const drift = Math.floor((seconds * RIPPLE.cloudDrift) / cellWidth);
        if (needIdleRefresh) {
          for (const abs of cloudColumns.keys()) if (abs < drift) cloudColumns.delete(abs);
          lastIdleRefreshMs = now;
          lastIdleDark = eff.dark;
        }
        const decay = still
          ? 0
          : (rawDt > 0 ? Math.exp(-rawDt / RIPPLE.glowDecay) : (waveActive ? 1 : 0.88));
        const idleAlpha = eff.dark ? RIPPLE.idleAlphaDark : RIPPLE.idleAlphaLight;
        const themeScale = eff.dark ? 1 : RIPPLE.lightAlphaScale;
        const omega = (TAU / RIPPLE.breathPeriod) * seconds;
        const bs = Math.sin(omega);
        const bc = Math.cos(omega);
        const breathHalf = RIPPLE.breathDepth * 0.5;
        const cap = RIPPLE.waveAlphaCap;
        const slopeScale = RIPPLE.prismSlopeScale;
        const prismThreshold = Math.min(0.95, Math.max(0, RIPPLE.prismThreshold * (1 - 0.38 * burst)));
        const crestScale = 0.78 + 0.34 * burst;
        const bandScale = RIPPLE.prismBands / TAU;
        const invCap = 1 / cap;
        const inv2CellW = 1 / (2 * cellWidth);
        const inv2CellH = 1 / (2 * cellHeight);
        const invPrismSpan = 1 / Math.max(1e-4, 1 - prismThreshold);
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
            const strength = Math.tanh(RIPPLE.waveGain * (here < 0 ? -here : here));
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
              alpha += cap * Math.tanh(rawRatio);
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
              const slopeG = Math.sqrt(gx * gx + gy * gy) * slopeScale;
              const crestG = strength * crestScale;
              const g = slopeG > crestG ? slopeG : crestG;
              if (g > prismThreshold) {
                const amt = smooth((g - prismThreshold) * invPrismSpan);
                const level = Math.round(amt * PRISM_LEVELS);
                if (level > 0) {
                  let hue = Math.atan2(gy, gx + 1e-6) * bandScale + Math.tanh(here * 2.4) * 0.3;
                  hue -= Math.floor(hue);
                  packed = (level << 5) | (Math.floor(hue * HUE_LEVELS) & 31);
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
          prismBurst = still ? 0 : burst * Math.exp(-Math.max(0.016, rawDt) / 0.38);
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

  const HORIZON_SPECTRUM_MODES = Object.freeze({
    default: 0,
    follow: 0,
    warm: 1,
    alabaster: 1,
    claude: 1,
    cobalt: 2,
    iris: 3,
    amber: 4,
    mono: 5,
    graphite: 5,
    rainbow: 6,
    silk: 7,
    champagne: 8,
    cosmic: 9,
    'cosmic-nova': 9,
    'cosmic-violet': 10,
    'cosmic-cobalt': 11,
  });

  const HORIZON_SEMANTIC_MODES = Object.freeze({
    none: 0,
    'awaiting-decision': 1,
    decision: 1,
    'error-halted': 2,
    error: 2,
    'long-task-complete': 3,
    'complete-jade': 3,
  });

  function resolveHorizonSpectrumCode(mode) {
    if (typeof mode === 'number' && Number.isFinite(mode)) {
      return Math.max(0, Math.min(11, Math.round(mode)));
    }
    const key = String(mode || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(HORIZON_SPECTRUM_MODES, key)
      ? HORIZON_SPECTRUM_MODES[key]
      : 0;
  }

  function resolveHorizonSemanticCode(sem) {
    if (typeof sem === 'number' && Number.isFinite(sem)) {
      return Math.max(0, Math.min(3, Math.round(sem)));
    }
    const key = String(sem || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(HORIZON_SEMANTIC_MODES, key)
      ? HORIZON_SEMANTIC_MODES[key]
      : 0;
  }

  function resolveHorizonDpr(devicePixelRatio = 1, baseScale = 0.72) {
    const raw = Number.isFinite(Number(devicePixelRatio)) && Number(devicePixelRatio) > 0 ? Number(devicePixelRatio) : 1;
    const sc = Number.isFinite(Number(baseScale)) && Number(baseScale) > 0 ? Number(baseScale) : 0.72;
    if (raw <= 1) return Math.max(0.5, +(raw * sc).toFixed(3));
    return Math.max(0.72, Math.min(1.35, +(raw * Math.min(0.68, sc * 0.9)).toFixed(3)));
  }

  function detectHostSpectrumCode(canvas, dark = true) {
    try {
      const doc = (canvas && canvas.ownerDocument) || (typeof document !== 'undefined' ? document : null);
      const html = doc && doc.documentElement;
      if (!html || typeof html.getAttribute !== 'function') return 0;
      const pal = String(html.getAttribute('data-ag-cs-palette') || '').trim().toLowerCase();
      if (pal === 'cosmic') {
        const cs = String(html.getAttribute('data-ag-cosmic-style') || 'nova').trim().toLowerCase();
        return cs === 'violet' ? 10 : cs === 'cobalt' ? 11 : 9;
      }
      if (pal === 'champagne') return 8;
      if (pal === 'silk') return 7;
      if (pal === 'rainbow') return 6;
      const accent = String(html.getAttribute('data-ag-cs-accent') || '').trim().toLowerCase();
      if (accent && accent !== 'follow' && accent !== 'default' && Object.prototype.hasOwnProperty.call(HORIZON_SPECTRUM_MODES, accent)) {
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
    if (spectrumCode >= 9) {
      let p = extra?.cosmicPixelSize ?? canvas?.ownerDocument?.documentElement?.getAttribute?.('data-ag-cosmic-px') ?? (typeof document !== 'undefined' ? document.documentElement?.getAttribute?.('data-ag-cosmic-px') : null);
      const n = Number(p);
      return n === 4 || n === 6 || n === 8 ? n : Number.isFinite(n) && n >= 2 && n <= 12 ? Math.round(n) : 4;
    }
    if (spectrumCode !== 6) return 0;
    let rawStyle = extra && extra.rainbowStyle !== undefined ? extra.rainbowStyle : null;
    let rawPx = extra && extra.rainbowPixelSize !== undefined ? extra.rainbowPixelSize : null;
    try {
      const doc = (canvas && canvas.ownerDocument) || (typeof document !== 'undefined' ? document : null);
      const html = doc && doc.documentElement;
      if (html && typeof html.getAttribute === 'function') {
        if (rawStyle === null || rawStyle === undefined) rawStyle = html.getAttribute('data-ag-rainbow-style');
        if (rawPx === null || rawPx === undefined) rawPx = html.getAttribute('data-ag-rainbow-px');
      }
    } catch {}
    if (String(rawStyle || 'aurora').trim().toLowerCase() !== 'pixel') return 0;
    const n = Number(rawPx);
    if (n === 4 || n === 6 || n === 8) return n;
    return Number.isFinite(n) && n >= 2 && n <= 12 ? Math.round(n) : 6;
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
    let f = (t - Math.floor(t)) * 5;
    const i = Math.min(4, Math.floor(f));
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
out vec4 outColor;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float bayer4(vec2 c){vec2 a=mod(floor(c),2.),b=mod(floor(floor(c)*.5),2.);return (4.*(2.*abs(a.x-a.y)+a.y)+(2.*abs(b.x-b.y)+b.y)+.5)/16.;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
float halftone(vec2 px,vec2 res,float y,float t,float cell,float msk){float persp=1./(.55+y);vec2 g=vec2((px.x-res.x*.5)*persp,res.y*log(.55+y));g.y+=10.*sin(g.x*.007+t*.42)+3.2*sin(g.x*.019-t*.28)-t*1.5;float dist=length(fract(g/cell)-.5),aa=clamp(fwidth(dist)*1.15,.035,.14),r=.08+.16*msk;return(1.-smoothstep(r-aa,r+aa*.35,dist))*msk;}
const vec3 DEEP_SPACE_BLUE=vec3(.059,.09,.227),ZENITH_BLUE=vec3(.192,.525,1.),SKY_BLUE=vec3(.361,.776,.988),HAZE_BLUE=vec3(.733,.886,1.),PRISM_COBALT=vec3(.259,.522,.957),PRISM_IRIS=vec3(.608,.447,.796),PRISM_CORAL=vec3(.918,.263,.208),PRISM_AMBER=vec3(.984,.737,.016),ICE_MIST=vec3(.839,.933,1.),DAY_COBALT=vec3(.145,.388,.922),DAY_IRIS=vec3(.486,.227,.929),DAY_CORAL=vec3(.918,.263,.208),DAY_AMBER=vec3(.851,.467,.024),DAY_CERULEAN=vec3(.008,.518,.78),WARM_DARK_A=vec3(.58,.29,.204),WARM_DARK_B=vec3(.851,.467,.341),WARM_DARK_C=vec3(.933,.682,.365),DAY_TERRACOTTA=vec3(.761,.349,.204),DAY_SIENNA=vec3(.635,.247,.141),MONO_DARK_LO=vec3(.62,.659,.725),MONO_DARK_HI=vec3(.847,.878,.929),MONO_LIGHT_LO=vec3(.267,.318,.4),MONO_LIGHT_HI=vec3(.416,.475,.569),SEM_AMBER_D=vec3(.949,.722,.294),SEM_AMBER_L=vec3(.851,.467,.024),SEM_CORAL_D=vec3(.851,.345,.365),SEM_CORAL_L=vec3(.863,.149,.149),SEM_JADE_D=vec3(.314,.745,.576),SEM_JADE_L=vec3(.02,.588,.412);
vec3 blueLoop(float x){float t=fract(x)*4.,f=smoothstep(0.,1.,fract(t));vec3 indigo=mix(DEEP_SPACE_BLUE,ZENITH_BLUE,.84),ice=mix(SKY_BLUE,HAZE_BLUE,.35);return t<1.?mix(ZENITH_BLUE,indigo,f):t<2.?mix(indigo,SKY_BLUE,f):t<3.?mix(SKY_BLUE,ice,f):mix(ice,ZENITH_BLUE,f);}
vec3 prismLoop(float x){float t=fract(x)*5.,f=smoothstep(0.,1.,fract(t));return t<1.?mix(PRISM_COBALT,PRISM_IRIS,f):t<2.?mix(PRISM_IRIS,PRISM_CORAL,f):t<3.?mix(PRISM_CORAL,PRISM_AMBER,f):t<4.?mix(PRISM_AMBER,SKY_BLUE,f):mix(SKY_BLUE,PRISM_COBALT,f);}
vec3 daylightInkLoop(float x){float t=fract(x)*5.,f=smoothstep(0.,1.,fract(t));return t<1.?mix(DAY_COBALT,DAY_IRIS,f):t<2.?mix(DAY_IRIS,DAY_CORAL,f):t<3.?mix(DAY_CORAL,DAY_AMBER,f):t<4.?mix(DAY_AMBER,DAY_CERULEAN,f):mix(DAY_CERULEAN,DAY_COBALT,f);}
vec3 rainbowLoop(float x,float l){float t=fract(x)*6.,f=smoothstep(0.,1.,fract(t));vec3 r0=l>.5?vec3(.965,.545,.695):vec3(.984,.443,.522),r1=l>.5?vec3(.985,.695,.545):vec3(.984,.749,.141),r2=l>.5?vec3(.30,.81,.78):vec3(.204,.827,.6),r3=l>.5?vec3(.32,.66,.98):vec3(.22,.741,.973),r4=l>.5?vec3(.59,.46,.97):vec3(.659,.333,.969),r5=l>.5?vec3(.89,.53,.90):vec3(.957,.447,.714);return t<1.?mix(r0,r1,f):t<2.?mix(r1,r2,f):t<3.?mix(r2,r3,f):t<4.?mix(r3,r4,f):t<5.?mix(r4,r5,f):mix(r5,r0,f);}
vec3 cosmic6(float s,float x,float dec){float t=clamp(x,0.,1.)*5.,f=smoothstep(0.,1.,fract(t));int i=int(min(4.,floor(t)));vec3 c0,c1,c2,c3,c4,c5;if(s<9.5){c0=mix(vec3(.055,.027,.118),vec3(.063,.039,.133),dec);c1=mix(vec3(.220,.071,.376),vec3(.243,.133,.400),dec);c2=mix(vec3(.494,.149,.729),vec3(.541,.329,.651),dec);c3=mix(vec3(.792,.259,.651),vec3(.855,.620,.682),dec);c4=mix(vec3(.439,.729,.973),vec3(.961,.816,.663),dec);c5=mix(vec3(.957,.871,1.),vec3(1.,.965,.878),dec);}else if(s<10.5){c0=mix(vec3(.039,.031,.110),vec3(.047,.039,.133),dec);c1=mix(vec3(.133,.078,.345),vec3(.180,.110,.447),dec);c2=mix(vec3(.298,.141,.659),vec3(.376,.243,.800),dec);c3=mix(vec3(.486,.227,.929),vec3(.580,.525,.980),dec);c4=mix(vec3(.612,.573,.988),vec3(.769,.800,1.),dec);c5=mix(vec3(.910,.886,1.),vec3(.949,.957,1.),dec);}else{c0=mix(vec3(.024,.055,.133),vec3(.024,.071,.141),dec);c1=mix(vec3(.055,.157,.376),vec3(.047,.220,.408),dec);c2=mix(vec3(.110,.337,.722),vec3(.055,.455,.682),dec);c3=mix(vec3(.173,.596,.910),vec3(.133,.761,.886),dec);c4=mix(vec3(.455,.839,.988),vec3(.533,.933,.973),dec);c5=mix(vec3(.894,.973,1.),vec3(.918,.996,.996),dec);}return i==0?mix(c0,c1,f):i==1?mix(c1,c2,f):i==2?mix(c2,c3,f):i==3?mix(c3,c4,f):mix(c4,c5,f);}
vec3 cosmicLoop(float s,float x){return cosmic6(s,x,0.);}
vec3 spectrumBaseDark(float s,float ph){float w=.5+.5*sin(ph*6.2831853);return s>8.5?cosmicLoop(s,w*.88+.08):s>7.5?mix(vec3(.549,.353,.169),vec3(.847,.675,.447),w):s>6.5?mix(vec3(.192,.361,.922),vec3(.22,.741,.973),w):s>5.5?rainbowLoop(ph,0.):s>4.5?mix(MONO_DARK_LO,MONO_DARK_HI,w):s>3.5?mix(vec3(.82,.545,.2),SEM_AMBER_D,w):s>2.5?mix(vec3(.44,.36,.82),PRISM_IRIS,w):s>1.5?blueLoop(ph):s>.5?mix(WARM_DARK_A,WARM_DARK_B,.35+.65*w):blueLoop(ph);}
vec3 spectrumPrismDark(float s,float ph){float w=.5+.5*sin(ph*6.2831853+1.1);return s>8.5?cosmicLoop(s,.25+w*.75):s>7.5?mix(vec3(.847,.675,.447),vec3(.957,.871,.753),w):s>6.5?mix(vec3(.545,.361,.965),vec3(.729,.902,.992),w):s>5.5?rainbowLoop(ph+.16,0.):s>4.5?mix(MONO_DARK_LO,MONO_DARK_HI,w):s>3.5?mix(SEM_AMBER_D,WARM_DARK_C,w):s>2.5?mix(PRISM_IRIS,vec3(.71,.56,.96),w):s>1.5?mix(PRISM_COBALT,SKY_BLUE,w):s>.5?mix(WARM_DARK_B,WARM_DARK_C,w):prismLoop(ph);}
vec3 spectrumInkLight(float s,float ph,float wp){float w=.5+.5*sin(ph*6.2831853),sw=.5+.5*sin(wp);return s>8.5?cosmicLoop(s,.2+w*.7):s>7.5?mix(vec3(.706,.506,.271),vec3(.549,.353,.169),w):s>6.5?mix(vec3(.192,.361,.922),mix(vec3(.22,.741,.973),vec3(.545,.361,.965),sw),w):s>5.5?rainbowLoop(ph,1.):s>4.5?mix(MONO_LIGHT_LO,MONO_LIGHT_HI,.5*(w+sw)):s>3.5?mix(DAY_AMBER,vec3(.706,.325,.035),w):s>2.5?mix(DAY_IRIS,vec3(.31,.275,.898),w):s>1.5?mix(DAY_COBALT,DAY_CERULEAN,sw):s>.5?mix(DAY_TERRACOTTA,mix(DAY_AMBER,DAY_SIENNA,sw),.45+.45*w):daylightInkLoop(ph);}
vec3 semanticColor(float sem, float dark, float ph) {
float w = 0.5 + 0.5 * sin(ph * 6.2831853);
if (sem < 1.5) {
if (uSpectrum > 8.5) {
return uSpectrum < 9.5 ? mix(vec3(.69,.416,.96), vec3(.961,.816,.663), w)
  : uSpectrum < 10.5 ? mix(vec3(.486,.227,.929), vec3(.77,.80,1.), w)
  : mix(vec3(.008,.518,.78), vec3(.533,.933,.973), w);
}
if (uSpectrum > 5.5 && uSpectrum < 6.5) return dark > 0.5 ? mix(vec3(.957,.447,.714),vec3(.506,.549,.973),w) : mix(vec3(.925,.282,.6),vec3(.486,.227,.929),w);
return dark > 0.5
  ? mix(SEM_AMBER_D, vec3(0.980, 0.835, 0.480), 0.35 * w)
  : mix(SEM_AMBER_L, vec3(0.706, 0.325, 0.035), 0.40 * w);
}
if (sem < 2.5) {
return dark > 0.5
  ? mix(SEM_CORAL_D, vec3(0.690, 0.235, 0.265), 0.40 * w)
  : mix(SEM_CORAL_L, vec3(0.620, 0.110, 0.120), 0.35 * w);
}
return dark > 0.5
  ? mix(SEM_JADE_D, SKY_BLUE, 0.38 * w)
  : mix(SEM_JADE_L, DAY_CERULEAN, 0.42 * w);
}
vec3 sm(vec3 a,float d,float p,float i,float w){return w>.001?mix(a,semanticColor(i,d,p),w):a;}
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
if(isCos>.5){float t=uTime,dprC=max(uDpr,1.),psD=max(2.,floor(ps*dprC+.5)),mW=step(7.5,psD)+1.,ct=(psD-mW)*.5;vec2 pC=floor(gl_FragCoord.xy/psD),ci=gl_FragCoord.xy-pC*psD,uvC=((pC+.5)*psD)/max(uRes,vec2(1.));float b4c=bayer4(pC),id=step(ci.x,psD-mW)*step(ci.y,psD-mW),si=floor(uSpectrum>0.?uSemantic+.001:0.),sw=si>.5?clamp(1.-(uSemantic-si)/.98,0.,1.):0.,decW=(si>.5&&si<1.5)?sw:0.,v=0.,st=0.,wvHit=0.,sh=hash(pC*1.37+7.1),pin=step(max(abs(ci.x-ct),abs(ci.y-ct)),.85*dprC),ca=uOptB.y,asp=uRes.x/max(uRes.y,1.);if(uReach>.72){float sp=.15+uvC.x*.70+.095*sin(uvC.x*4.2+t*.22),d=abs(uvC.y-sp),nn=fbm(vec2(uvC.x*4.5+t*.12,uvC.y*3.4-t*.08)),nf=noise(vec2(uvC.x*9.5-t*.14,uvC.y*7.2+t*.10)),body=exp(-pow(d/(.19+nn*.12),1.95))*(.42+nn*.68),core=exp(-pow(abs(d+(nn-.5)*.06)/.072,2.))*(.38+nf*.42),rift=exp(-pow(abs(d-.046)/.038,2.))*.26;v=max(0.,body+core-rift)*mix(.68,1.08,uIntensity);if(ca>=0.&&ca<1.26){float cp=clamp(ca/1.25,0.,1.),cE=smoothstep(0.,.045,cp)*pow(1.-cp,1.32),rad=.02+.54*(1.-pow(1.-cp,2.35));vec2 dd=vec2((uvC.x-uOptB.x)*asp,uvC.y-uOptA.y);float rD=length(dd),r1=exp(-pow((rD-rad)/(.046+.036*cp),2.)),r2=exp(-pow((rD-rad*.62)/(.032+.024*cp),2.))*.62,wk=smoothstep(rad+.022,rad-.022,rD)*exp(-max(0.,rad-rD)/(.12+.08*cp))*.24,f0=exp(-rD*rD*300.)*(1.-smoothstep(0.,.32,cp))*1.08,crx=(exp(-abs(dd.x)*74.)*exp(-abs(dd.y)*12.)+exp(-abs(dd.y)*74.)*exp(-abs(dd.x)*12.))*(1.-smoothstep(0.,.38,cp))*.80;wvHit=(r1*1.10+r2+wk+f0+crx)*cE;v+=wvHit;}if(uSurge>.001){float rD=length(vec2((uvC.x-uOptB.x)*asp,uvC.y-.38)),rk=(rD-uSurge*.62)/.075;v+=exp(-rk*rk)*sin(clamp(uSurge,0.,1.)*3.14159)*.48;}v/=(1.+v*.26);float crs=step(.9994,sh)*(step(abs(ci.y-ct),.65*dprC)*step(abs(ci.x-ct),psD*.48)+step(abs(ci.x-ct),.65*dprC)*step(abs(ci.y-ct),psD*.48));st=clamp(step(.9982,sh)*pin+crs,0.,1.)*(.42+.58*(.5+.5*sin(t*(1.1+fract(sh*19.)*1.4)+sh*41.)))*uPresence;}else{float yH=uvC.y/.34;bool hasClk=ca>=0.&&ca<1.26;if(yH>1.08&&!hasClk){outColor=vec4(0.);return;}float rH=max(.76,min(1.,uReach*1.95)),hy=0.,tfH=0.;if(yH<1.08){hy=clamp(1.-yH/rH,0.,1.);float wv=sin(uvC.x*5.2+t*.68)*.14+cos(uvC.x*9.5-t*.45)*.08,nn=fbm(vec2(uvC.x*5.2+t*.22,yH*2.4-t*.12)),en=mix(.96,1.48,clamp(uIntensity,0.,1.)),cr=exp(-pow((yH-(.14+wv*.14))/.14,2.))*.24;tfH=1.-smoothstep(.56,1.06,yH);v=(pow(max(0.,hy+wv*.30),1.32)*(.50+nn*.66)+cr)*en*tfH;}if(hasClk){float cp=clamp(ca/1.25,0.,1.),rad=.018+.44*(1.-pow(1.-cp,2.28));vec2 dd=vec2((uvC.x-uOptB.x)*asp,uvC.y-uOptA.y);float rD=length(dd);if(yH>=1.08&&rD>rad+.18&&rD>.16){outColor=vec4(0.);return;}float cE=smoothstep(0.,.045,cp)*pow(1.-cp,1.30),r1=exp(-pow((rD-rad)/(.042+.032*cp),2.)),r2=exp(-pow((rD-rad*.60)/(.028+.020*cp),2.))*.58,wk=smoothstep(rad+.018,rad-.018,rD)*exp(-max(0.,rad-rD)/(.09+.06*cp))*.18,f0=exp(-rD*rD*280.)*(1.-smoothstep(0.,.34,cp))*.95,crx=(exp(-abs(dd.x)*68.)*exp(-abs(dd.y)*14.)+exp(-abs(dd.y)*68.)*exp(-abs(dd.x)*14.))*(1.-smoothstep(0.,.36,cp))*.68,gY=mix(1.,.74,smoothstep(.22,.56,uvC.y));wvHit=(r1*1.05+r2+wk+f0+crx)*cE*gY;v+=wvHit;}if(uSurge>.001&&yH<1.08){float sp=clamp(uSurge,0.,1.),env=sin(sp*3.14159)*(1.-.28*sp),rx=(abs(uvC.x-uOptB.x)-sp*.48)/.14,ry=(yH-sp*.55)/.26;v+=exp(-rx*rx)*exp(-ry*ry)*env*.54*tfH;}v/=(1.+v*.24);st=tfH>.001?step(.9988,sh)*pin*smoothstep(.06,.45,hy)*tfH*(.45+.55*(.5+.5*sin(t*(1.2+fract(sh*17.)*1.5)+sh*37.)))*uPresence:0.;}float vs=step(.048,v)*mix(step(b4c,v*4.1),1.,step(.24,v))*id,na=clamp(v*.94*uPresence,0.,.94)*vs,colT=clamp((uReach>.72?(pow(v,.94)+.07*sin(uvC.x*3.4+t*.32)):(pow(v,.82)+.15*(.5+.5*sin(uvC.x*4.2+t*.36))))+min(.32,wvHit*.42),0.,.98);vec3 nc=cosmic6(uSpectrum,colT,decW);if(si>1.5)nc=sm(nc,1.,uvC.x*.9+t*.12,si,sw);vec3 sc=uSpectrum<9.5?vec3(.96,.86,1.):uSpectrum<10.5?vec3(.87,.84,1.):vec3(.8,.95,1.);float oa=clamp(na+st*(1.-na),0.,1.);outColor=clamp(vec4(nc*na*(1.-st)+sc*st,oa),0.,1.);return;}
if(isOpt>.5){
float H=min(res.y,340.),y01=pxRaw.y/max(H,1.);
if(y01>1.08){outColor=vec4(0.);return;}
float nx=clamp(pxRaw.x/max(res.x,1.),0.,1.),t=uTime*.48,lf=clamp((uSpeed-1.)/1.45,0.,1.),ic=step(7.5,uSpectrum),si=floor(uSemantic+.001),sw=si>.5?clamp(1.-(uSemantic-si)/.98,0.,1.):0.;
float ef=pow(max(.0001,sin(nx*3.14159265)),.55),es=.45+.55*ef,is=uOptB.y>=0.?smoothstep(0.,.09,uOptB.y)*exp(-uOptB.y*1.85):0.,id=abs(nx-uOptB.x),wf=max(0.,uOptB.y)*.52,ik=(id-wf)*9.5,pk=nx-uOptA.x;
float imp=is>.004?cos((id-wf)*26.)*exp(-ik*ik)*.085*is:0.,pl=uOptA.y>.005?exp(-pk*pk*26.)*.032*uOptA.y:0.;
vec2 gc=vec2(res.x*(.5+.08*sin(t*.55)),-H*.05);
float gd=clamp(length(pxRaw-gc)/max(res.x*.65,H*1.05),0.,1.),ga=gd<.44?mix(.24+.08*lf,.12+.05*lf,gd/.44):mix(.12+.05*lf,0.,(gd-.44)/.56);
vec3 acc=mix(ic>.5?vec3(.847,.675,.447):vec3(.22,.741,.973),ic>.5?vec3(.549,.353,.169):vec3(.388,.4,.945),clamp(gd/.55,0.,1.))*ga;
float accA=ga;
for(int i=0;i<3;i++){
float fi=float(i),u=nx+.065*sin(nx*4.3+t*.72+fi*1.9)+.032*cos(nx*8.9-t*.53+fi*3.1);
float cr=(.42+fi*.08+lf*.11-(.064+lf*.032)*sin(u*4.71+t*(.85+fi*.14)+fi*2.1)-(.036+lf*.018)*sin(u*8.13-t*(.61+fi*.11)+fi*.9)-(.016+lf*.009)*cos(u*13.7+t*.37+fi*4.2)+pl+imp*(1.-fi*.22))*es;
float dPx=(y01-cr)*H,ins=1.-smoothstep(-.8,.9,dPx),vf=smoothstep(0.,max(.12,cr),y01);
float fOp=i==0?(ic>.5?.2:.18):i==1?(ic>.5?.17:.16):(ic>.5?.12:.13),fa=ins*(.25+.75*vf)*fOp;
vec3 fc=ic>.5?(i==0?mix(vec3(.408,.251,.11),vec3(.659,.439,.212),vf):i==1?mix(vec3(.549,.353,.169),vec3(.847,.675,.447),vf):mix(vec3(.706,.486,.243),vec3(.957,.871,.753),vf)):(i==0?mix(vec3(.388,.4,.945),vec3(.49,.827,.988),vf):i==1?mix(vec3(.545,.361,.965),vec3(.231,.51,.965),vf):mix(vec3(.231,.51,.965),vec3(.055,.647,.914),vf));
acc=fc*fa+acc*(1.-fa);accA=fa+accA*(1.-fa);
float lw=i==0?1.35:i==1?1.2:1.,sh=.5+.26*sin(t*(.7+fi*.23)+fi*1.7),se=smoothstep(0.,.22,nx)*(1.-smoothstep(.78,1.,nx)),ka=(nx-sh+.18)*3.6,kb=(nx-sh-.18)*3.6,kl=dPx/lw,gA=exp(-ka*ka),gB=exp(-kb*kb);
float sa=exp(-kl*kl)*se*(.28+.72*max(gA,gB))*(i==1?(ic>.5?.78:.88):i==0?.48:.38),gw=gA/max(gA+gB,.001);
vec3 sc=ic>.5?(i==1?mix(vec3(.847,.675,.447),vec3(1.,.957,.878),gw):mix(vec3(.847,.675,.447),vec3(.957,.871,.753),1.-gw)):(i==1?mix(vec3(.22,.741,.973),vec3(1.),gw):mix(vec3(.22,.741,.973),vec3(.545,.361,.965),1.-gw));
acc=sc*sa+acc*(1.-sa);accA=sa+accA*(1.-sa);
}
if(is>.005){
float bd=clamp(length(pxRaw-vec2(uOptB.x*res.x,H*.14))/(30.+uOptB.y*res.x*.42),0.,1.),ba=(bd<.5?mix(1.,.44,bd*2.):mix(.44,0.,(bd-.5)*2.))*.36*is;
vec3 bc=ic>.5?mix(vec3(1.,.949,.839),vec3(.847,.675,.447),bd):mix(vec3(.729,.902,.992),vec3(.231,.51,.965),bd);
acc=bc*ba+acc*(1.-ba);accA=ba+accA*(1.-ba);
}
if(sw>.001)acc=mix(acc,semanticColor(si,uDark,nx+t*.15)*accA,sw*.72);
float gn=clamp(uPresence,0.,1.)*(1.-smoothstep(.92,1.06,y01));
outColor=clamp(vec4(acc*gn,accA*gn),0.,1.);return;
}
float reach = max(uReach, 0.01);
float stretch = uStretch * (1.0 + 0.08 * (uSpeed - 1.0));
float surgeUp = max(uSurge, 0.0);
float yCut = uv.y / reach - 0.25 * stretch;
if (yCut > 1.6 + 0.22 * surgeUp) {
outColor = vec4(0.0);
return;
}
float topFeather = (1.0 - smoothstep(1.15 + 0.14 * surgeUp, 1.58 + 0.22 * surgeUp, yCut)) * (1.0 - smoothstep(0.86, 1.0, uv.y));
float t = uTime;
vec2 p = (px - res * 0.5) / max(res.y, 1.0);
vec2 q = p + 0.09 * vec2(fbm(p * 2.0 + vec2(t * 0.16, 0.0)), fbm(p * 2.0 + vec2(3.1, -t * 0.13))) - 0.045;
float y = uv.y / reach - isPxR * 0.10 * sin(uv.x * 3.14159265);
float waveA = sin(uv.x * 5.2 - t * 0.68);
float waveB = sin(uv.x * 8.6 + t * 0.46 + 1.4);
float curtain = 0.5 + 0.32 * waveA + 0.18 * waveB;
float jut = (fbm(vec2(px.x / 220.0 + t * 0.18, t * 0.11)) - 0.5) * 0.68 + (waveA * 0.65 + waveB * 0.35) * 0.24;
float h = y + stretch * (0.36 * jut + 0.11 * (fbm(vec2(px.x / 90.0 - t * 0.21, t * 0.14 + 3.0)) - 0.5));
float lPad = min(0.22, max(64.0 / max(res.x, 1.0), 0.14));
float lStart = min(0.03, 18.0 / max(res.x, 1.0));
float lFade = isPxR > 0.5 ? smoothstep(lStart, lPad, uv.x) : (isRb > 0.5 ? smoothstep(0.015, 0.18, uv.x) : smoothstep(0.0, 0.14, uv.x));
float rFade = 1.0 - smoothstep(isPxR > 0.5 ? max(0.84, 1.0 - 52.0 / max(res.x, 1.0)) : 0.86, 1.0, uv.x);
float glow = exp(-max(h, 0.0) * max(h, 0.0) * 4.0) * (0.76 + 0.42 * curtain) * lFade * rFade;
float basePhase = px.x / max(res.x, 1.0) * 0.9 + t * (isPxR > 0.5 ? 0.12 : 0.15) + (isPxR > 0.5 ? 0.18 * fbm(q * 1.4) : 0.22 * fbm(q * 1.5));
if (isPxR > 0.5) basePhase = floor(fract(basePhase) * 6.0 + (b4 - 0.5) * 0.72) / 6.0;
float semId = floor(uSemantic + 0.001);
float semW = semId > 0.5 ? clamp(1.0 - (uSemantic - semId) / 0.98, 0.0, 1.0) : 0.0;
vec3 base = sm(spectrumBaseDark(uSpectrum, basePhase), 1.0, basePhase, semId, semW);
float n = fbm(q * 3.0 + t * 0.16);
float field = (1.0 - exp(-1.8 * glow * (0.75 + 0.45 * n))) / (1.0 - exp(-1.8 * 1.2));
float pPhase = isPxR > 0.5 ? fract(basePhase + 0.08) : (uv.x * 1.18 - t * 0.18 + 0.28 * fbm(q * 2.1 + vec2(0.0, t * 0.12)) + 0.14 * y);
vec3 dotPrismTint = vec3(0.0);
float dotPrismMix = 0.0;
float dotBoost = 0.0;
float surgeArc = 0.0;
float surgeDy = 0.0;
float chimeWave = 0.0;
float chimePhase = 0.0;
float effPrism = uSpectrum > 4.5 && uSpectrum < 5.5 ? uPrism * 0.28 : uPrism;
if (effPrism > 0.0001 || abs(uSurge) > 0.0001) {
vec3 pCol = sm(spectrumPrismDark(uSpectrum, pPhase), 1.0, pPhase, semId, semW);
if (effPrism > 0.0001) {
float wing = smoothstep(0.06, 0.42, field) * (1.0 - 0.52 * smoothstep(0.72, 0.98, field));
float caustics = 0.52 + 0.48 * smoothstep(-0.24, 0.26, jut);
base = mix(base, pCol, clamp(effPrism * 1.15 * wing * caustics, 0.0, 0.68));
dotPrismTint = pCol;
dotPrismMix = clamp(effPrism * 1.25 * (0.45 + 0.55 * caustics), 0.0, 0.78);
}
if (uSurge > 0.0001) {
float sp = clamp(uSurge, 0.0, 1.0);
float sEnv = sin(sp * 3.14159265) * (1.0 - 0.32 * sp);
float xRel = (uv.x - 0.5) * 2.0;
float xSpan = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x));
float frontY = 1.15 * (1.0 - pow(1.0 - sp, 1.45)) - 0.15 * xRel * xRel + 0.06 * jut;
float dy = y - frontY;
float arc = (dy >= 0.0 ? exp(-dy * dy * 24.0) : exp(-dy * dy * 5.2)) * sEnv * xSpan;
surgeArc = arc;
surgeDy = dy - sp * 0.35;
vec3 surgeLead = sm(isRb > 0.5 ? rainbowLoop(pPhase + 0.25, 0.0) : uSpectrum > 4.5 && uSpectrum < 5.5 ? MONO_DARK_HI : (uSpectrum > 0.5 && uSpectrum < 1.5 ? WARM_DARK_C : SKY_BLUE), 1.0, pPhase + 0.2, semId, semW);
vec3 surgeTrail = sm(spectrumPrismDark(uSpectrum, pPhase + surgeDy * 1.3), 1.0, pPhase + surgeDy * 1.3, semId, semW);
vec3 surgeCol = mix(surgeLead, surgeTrail, 0.62);
field = clamp(field + arc * 0.52, 0.0, 1.0);
base = mix(base, surgeCol, clamp(arc * 0.78, 0.0, 0.85));
dotBoost += arc * 0.58;
dotPrismTint = mix(dotPrismTint, surgeCol, clamp(arc * 0.85, 0.0, 1.0));
dotPrismMix = max(dotPrismMix, clamp(arc * 0.82, 0.0, 0.85));
} else if (uSurge < -0.0001) {
float cp = clamp(-uSurge, 0.0, 1.0);
float cEnv = sin(cp * 3.14159265) * (1.0 - 0.28 * cp);
float rx = abs(uv.x - 0.5);
float ringR = 0.04 + 0.43 * (1.0 - pow(1.0 - cp, 1.35));
float dr = (rx - ringR) / 0.135;
float hRip = exp(-dr * dr) + 0.32 * (1.0 - cp) * exp(-rx * rx * 18.0);
float setY = 0.70 * pow(1.0 - cp, 1.35) + 0.04;
float dsy = y - setY;
float vSet = exp(-dsy * dsy * 13.5) * (1.0 - smoothstep(1.05, 1.35, y));
float chime = hRip * vSet * cEnv;
chimeWave = chime;
chimePhase = uv.x * 1.5 + rx * 2.0 - cp * 0.35;
vec3 chimeLead = sm(isRb > 0.5 ? rainbowLoop(chimePhase, 0.0) : uSpectrum > 4.5 && uSpectrum < 5.5 ? MONO_DARK_HI : (uSpectrum > 0.5 && uSpectrum < 1.5 ? WARM_DARK_C : ICE_MIST), 1.0, chimePhase, semId, semW);
vec3 chimeCol = mix(mix(chimeLead, spectrumPrismDark(uSpectrum, chimePhase), 0.22), chimeLead, semW);
field = clamp(field + chime * 0.46, 0.0, 1.0);
base = mix(base, chimeCol, clamp(chime * 0.82, 0.0, 0.88));
dotBoost += chime * 0.42;
dotPrismTint = mix(dotPrismTint, chimeCol, clamp(chime * 0.8, 0.0, 1.0));
dotPrismMix = max(dotPrismMix, clamp(chime * 0.75, 0.0, 0.82));
}
}
float hot = 0.75 * smoothstep(0.65, 1.0, field);
field *= topFeather;
dotBoost *= topFeather;
float band = smoothstep(0.3, 0.55, field) * (1.0 - smoothstep(0.7, 0.98, field));
float dotMsk = clamp(band * 0.8 * smoothstep(0.12, 0.32, -jut) + dotBoost, 0.0, 1.0);
float dA = halftone(px, res, uv.y, t, 7.0, dotMsk);
float grain = isPxR > 0.5 ? 0.0 : hash(px + fract(t * 7.0) * 91.0) - 0.5;
vec3 c;
vec3 dc;
float a;
float da;
if (uDark > 0.5) {
vec3 fill = base * (1.0 + 0.25 * hot) * mix(0.72, 1.16, uIntensity);
c = fill + grain * 0.05;
dc = min(fill * 1.6, 1.0);
if (dotPrismMix > 0.0001) {
dc = mix(dc, min(dotPrismTint * 1.22 + 0.08, 1.0), dotPrismMix);
}
float breathMod = mix(0.68, 1.24, clamp(uIntensity, 0.0, 1.0));
a = clamp(field * 0.56 * breathMod * uPresence, 0.0, 1.0);
da = clamp(dA * sqrt(a) * 0.78, 0.0, 1.0);
} else {
float washPh = uv.x * 3.1 + t * 0.48 + 1.3 * n;
vec3 prismInk = sm(spectrumInkLight(uSpectrum, pPhase, washPh), 0.0, pPhase, semId, semW);
vec3 washBase = sm(uSpectrum > 0.5 ? spectrumInkLight(uSpectrum, basePhase, washPh) : mix(DAY_COBALT, DAY_CERULEAN, 0.5 + 0.5 * sin(washPh)), 0.0, basePhase, semId, semW);
float causticsL = 0.48 + 0.52 * smoothstep(-0.24, 0.26, jut);
float dichroicW = clamp((0.48 + 0.46 * effPrism) * (0.58 + 0.42 * causticsL), 0.0, 0.94);
vec3 inkRgb = mix(washBase, prismInk, dichroicW);
if (surgeArc > 0.0001) {
vec3 surgeInk = sm(mix(washBase, spectrumInkLight(uSpectrum, pPhase + surgeDy * 1.3, washPh), 0.68), 0.0, pPhase + surgeDy * 1.3, semId, semW);
inkRgb = mix(inkRgb, surgeInk, clamp(surgeArc * 0.85, 0.0, 0.90));
} else if (chimeWave > 0.0001) {
vec3 chimeInk = sm(mix(washBase, spectrumInkLight(uSpectrum, chimePhase, washPh), 0.45), 0.0, chimePhase, semId, semW);
inkRgb = mix(inkRgb, chimeInk, clamp(chimeWave * 0.86, 0.0, 0.90));
}
vec3 hotAnchor = mix(isRb > 0.5 ? rainbowLoop(pPhase, 1.0) : uSpectrum > 4.5 && uSpectrum < 5.5 ? MONO_LIGHT_LO : (uSpectrum > 0.5 && uSpectrum < 1.5 ? DAY_SIENNA : DAY_COBALT * 0.84 + DAY_IRIS * 0.16), washBase * 0.88, semW);
inkRgb = mix(inkRgb, hotAnchor, hot * 0.24);
c = clamp(inkRgb + grain * 0.022, 0.0, 1.0);
dc = clamp(mix(washBase * 0.86, prismInk * 0.92, clamp(0.26 + dotPrismMix * 0.68, 0.0, 0.90)), 0.0, 1.0);
float effPres = pow(clamp(uPresence, 0.0, 1.0), 0.68);
float washGain = mix(1.08, 1.40, clamp(uIntensity, 0.0, 1.0));
a = clamp(field * 0.66 * washGain * effPres, 0.0, 0.68);
da = clamp(dA * (0.44 + 0.36 * sqrt(a)) * effPres, 0.0, 0.58);
}
if (isPxR > 0.5) {
if (uDark <= 0.5) c = clamp(pow(max(c, vec3(0.001)), vec3(1.16)), 0.0, 1.0);
float dens = clamp(a * (uDark > 0.5 ? 1.25 : 1.32), 0.0, 1.0);
float q = floor(dens * 3.0 + b4) / 3.0;
a = q < 0.01 ? 0.0 : q * (uDark > 0.5 ? 0.74 : 0.76);
float sh = hash(pCell * 1.37);
float tw = step(0.962, sh) * (0.5 + 0.5 * sin(t * 2.2 + sh * 31.0));
da = tw * smoothstep(0.18, 0.58, field) * (uDark > 0.5 ? 0.50 : 0.34) * uPresence;
dc = uDark > 0.5 ? min(c * 1.35 + 0.15, 1.0) : clamp(c * 0.78, 0.0, 1.0);
}
float outAlpha = clamp(a + da * (1.0 - a), 0.0, 1.0);
vec3 premulRgb = clamp(c, 0.0, 1.0) * a * (1.0 - da) + clamp(dc, 0.0, 1.0) * da;
if (outAlpha > 0.0015 && isPxR < 0.5) {
vec2 dp = gl_FragCoord.xy + fract(t * 3.0) * vec2(37.0, 19.0);
float tpdf = ign(dp) - ign(dp.yx + vec2(11.3, 27.1));
premulRgb += (tpdf / 255.0) * min(1.0, outAlpha * 2.5);
outAlpha = clamp(outAlpha + tpdf * (0.5 / 255.0), 0.0, 1.0);
}
outColor = clamp(vec4(premulRgb, outAlpha), 0.0, 1.0);
}`;
  const GLOW_FRAG_SHADER = HORIZON_FRAGMENT_SHADER;
  function createBrandHorizonGLRenderer(canvas) {
    const gl = canvas && canvas.getContext
      ? canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false })
      : null;
    if (!gl) return null;
    let program = null;
    const u = {};
    function compile(type, source) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'glow shader compile error';
        gl.deleteShader(sh);
        throw new Error(log);
      }
      return sh;
    }
    function build() {
      const vs = compile(gl.VERTEX_SHADER, GLOW_VERT_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, HORIZON_FRAGMENT_SHADER);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'glow program link error');
      }
      gl.useProgram(program);
      for (const name of ['uRes', 'uDpr', 'uTime', 'uDark', 'uReach', 'uIntensity', 'uStretch', 'uPresence', 'uPrism', 'uSurge', 'uSpeed', 'uSpectrum', 'uSemantic', 'uPixelSize', 'uOptA', 'uOptB']) {
        u[name] = gl.getUniformLocation(program, name);
      }
    }
    try {
      build();
    } catch {
      if (program) gl.deleteProgram(program);
      return null;
    }
    return {
      mode: 'webgl2',
      build,
      clear() {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0, pixelSize = 0, optVec = null) {
        gl.viewport(0, 0, w, h);
        gl.useProgram(program);
        gl.uniform2f(u.uRes, w, h);
        gl.uniform1f(u.uDpr, dpr);
        gl.uniform1f(u.uTime, timeSec);
        gl.uniform1f(u.uDark, dark ? 1 : 0);
        gl.uniform1f(u.uReach, reach);
        gl.uniform1f(u.uIntensity, intensity);
        gl.uniform1f(u.uStretch, 0.6);
        gl.uniform1f(u.uPresence, presence);
        gl.uniform1f(u.uPrism, prism);
        gl.uniform1f(u.uSurge, surge);
        gl.uniform1f(u.uSpeed, speed);
        if (u.uSpectrum) gl.uniform1f(u.uSpectrum, spectrumCode);
        if (u.uSemantic) gl.uniform1f(u.uSemantic, semanticCode);
        if (u.uPixelSize) gl.uniform1f(u.uPixelSize, pixelSize);
        if (u.uOptA) gl.uniform2f(u.uOptA, optVec ? optVec[0] : 0.5, optVec ? optVec[1] : 0);
        if (u.uOptB) gl.uniform2f(u.uOptB, optVec ? optVec[2] : 0.5, optVec ? optVec[3] : -1);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        if (program) gl.deleteProgram(program);
        program = null;
      },
    };
  }
  function sampleHorizonTone2D(spectrumCode, semanticCode, dark, phase, out) {
    const w = 0.5 + 0.5 * Math.sin(phase * TAU);
    if (spectrumCode >= 9 && semanticCode <= 1) {
      const dec = semanticCode === 1;
      const st = spectrumCode === 9
        ? (dec ? [[16, 10, 34], [62, 34, 102], [138, 84, 166], [218, 158, 174], [245, 208, 169], [255, 246, 224]]
          : [[14, 7, 30], [56, 18, 96], [126, 38, 186], [202, 66, 166], [112, 186, 248], [244, 222, 255]])
        : spectrumCode === 10
        ? (dec ? [[12, 10, 34], [46, 28, 114], [96, 62, 204], [148, 134, 250], [196, 204, 255], [242, 244, 255]]
          : [[10, 8, 28], [34, 20, 88], [76, 36, 168], [124, 58, 237], [156, 146, 252], [232, 226, 255]])
        : (dec ? [[6, 18, 36], [12, 56, 104], [14, 116, 174], [34, 194, 226], [136, 238, 248], [234, 254, 255]]
          : [[6, 14, 34], [14, 40, 96], [28, 86, 184], [44, 152, 232], [116, 214, 252], [228, 248, 255]]);
      const t = Math.max(0, Math.min(1, phase)) * 5;
      const idx = Math.min(4, Math.floor(t)), f = smooth(t - idx);
      out[0] = st[idx][0] + (st[idx + 1][0] - st[idx][0]) * f;
      out[1] = st[idx][1] + (st[idx + 1][1] - st[idx][1]) * f;
      out[2] = st[idx][2] + (st[idx + 1][2] - st[idx][2]) * f;
      return out;
    }
    if (semanticCode >= 1) {
      if (semanticCode === 1) {
        if (spectrumCode === 6) {
          out[0] = dark ? 244 - 115 * w : 236 - 112 * w;
          out[1] = dark ? 114 + 26 * w : 72 - 14 * w;
          out[2] = dark ? 182 + 66 * w : 153 + 84 * w;
          return out;
        }
        out[0] = dark ? 242 + 8 * w : 217 - 37 * w;
        out[1] = dark ? 184 + 28 * w : 119 - 36 * w;
        out[2] = dark ? 75 + 47 * w : 6 + 3 * w;
        return out;
      }
      if (semanticCode === 2) {
        out[0] = dark ? 217 - 41 * w : 220 - 62 * w;
        out[1] = dark ? 88 - 28 * w : 38 - 10 * w;
        out[2] = dark ? 93 - 25 * w : 38 - 8 * w;
        return out;
      }
      out[0] = dark ? 80 + 12 * w : 5 - 3 * w;
      out[1] = dark ? 190 + 8 * w : 150 - 18 * w;
      out[2] = dark ? 147 + 105 * w : 105 + 94 * w;
      return out;
    }
    if (spectrumCode === 8) {
      out[0] = dark ? 140 + 76 * w : 180 - 40 * w;
      out[1] = dark ? 90 + 82 * w : 129 - 39 * w;
      out[2] = dark ? 43 + 71 * w : 69 - 26 * w;
      return out;
    }
    if (spectrumCode === 7) {
      out[0] = 49 + 7 * w;
      out[1] = 92 + 97 * w;
      out[2] = 235 + 13 * w;
      return out;
    }
    if (spectrumCode === 6) {
      return spectrumRgb(phase, out, dark, 6);
    }
    if (spectrumCode === 5) {
      out[0] = dark ? 158 + 58 * w : 68 + 38 * w;
      out[1] = dark ? 168 + 56 * w : 81 + 40 * w;
      out[2] = dark ? 185 + 52 * w : 102 + 43 * w;
      return out;
    }
    if (spectrumCode === 4) {
      out[0] = dark ? 209 + 33 * w : 217 - 37 * w;
      out[1] = dark ? 139 + 45 * w : 119 - 36 * w;
      out[2] = dark ? 51 + 24 * w : 6 + 3 * w;
      return out;
    }
    if (spectrumCode === 3) {
      out[0] = dark ? 112 + 69 * w : 124 - 45 * w;
      out[1] = dark ? 92 + 51 * w : 58 + 12 * w;
      out[2] = dark ? 209 + 36 * w : 237 - 8 * w;
      return out;
    }
    if (spectrumCode === 2) {
      out[0] = dark ? 49 + 43 * w : 37 - 35 * w;
      out[1] = dark ? 134 + 64 * w : 99 + 33 * w;
      out[2] = dark ? 255 - 3 * w : 235 - 36 * w;
      return out;
    }
    if (spectrumCode === 1) {
      out[0] = dark ? 168 + 64 * w : 194 - 28 * w;
      out[1] = dark ? 86 + 72 * w : 89 + 16 * w;
      out[2] = dark ? 58 + 35 * w : 52 - 22 * w;
      return out;
    }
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
        const rEff = Math.max(0.01, reach);
        const stretchScale = 1 + 0.08 * (speed - 1);
        const surgeUp = Math.max(0, surge);
        const effPrism = spectrumCode === 5 ? prism * 0.28 : prism;
        const hasPrism = effPrism > 0.0001;
        const hasSurge = Math.abs(surge) > 0.0001;
        const customMode = spectrumCode > 0 || semanticCode > 0;
        const cssW = w / Math.max(0.5, dpr);
        const cssH = h / Math.max(0.5, dpr);
        const effPresL = dark ? presence : Math.pow(Math.max(0, Math.min(1, presence)), 0.68);
        const washGainL = dark ? 1 : (1.08 + 0.32 * Math.max(0, Math.min(1, intensity)));
        const darkBreathMod = dark ? (0.68 + 0.56 * Math.max(0, Math.min(1, intensity))) : 1;
        if ((spectrumCode === 6 || spectrumCode >= 9) && pixelSize > 0) {
          const block = Math.max(1, Math.round(pixelSize * Math.max(0.5, dpr)));
          const dotSpan = Math.max(1, block - 1);
          if (spectrumCode >= 9) {
            const blockC = Math.max(2, Math.round(pixelSize * Math.max(1, dpr)));
            const dotSpanC = Math.max(1, blockC - (blockC >= 8 ? 2 : 1));
            const fullMode = rEff > 0.72;
            const rH = Math.max(0.76, Math.min(1, rEff * 1.95));
            const en = 0.96 + 0.52 * Math.max(0, Math.min(1, intensity));
            const clkX = optVec ? optVec[2] : 0.5;
            const clkY = optVec ? optVec[1] : (fullMode ? 0.42 : 0.24);
            const clkA = optVec ? optVec[3] : -1;
            const hasClk = clkA >= 0 && clkA < 1.26;
            const cp = hasClk ? Math.max(0, Math.min(1, clkA / 1.25)) : 0;
            const cEnv = hasClk ? smooth(cp / 0.055) * Math.pow(1 - cp, fullMode ? 1.32 : 1.30) : 0;
            const asp = w / Math.max(1, h);
            const rad = fullMode ? (0.02 + 0.54 * (1 - Math.pow(1 - cp, 2.35))) : (0.018 + 0.44 * (1 - Math.pow(1 - cp, 2.28)));
            const w1 = fullMode ? (0.046 + 0.036 * cp) : (0.042 + 0.032 * cp);
            const w2 = fullMode ? (0.032 + 0.024 * cp) : (0.028 + 0.020 * cp);
            const fFade = hasClk ? (1 - smooth(cp / 0.34)) : 0;
            for (let py = 0, cy = 0; py < h; py += blockC, cy++) {
              const uvY = 1 - Math.min(h - 0.5, py + blockC * 0.5) / h;
              const yH = uvY / 0.34;
              const tfH = fullMode ? 1 : 1 - smooth((yH - 0.56) / 0.50);
              if (!fullMode && tfH <= 0.002 && !hasClk) continue;
              const gY = fullMode ? 1 : (1 - 0.26 * smooth((uvY - 0.22) / 0.34));
              for (let px = 0, cx = 0; px < w; px += blockC, cx++) {
                const uvX = Math.min(w - 0.5, px + blockC * 0.5) / w;
                let v = 0;
                let wvHit = 0;
                if (fullMode) {
                  const d = Math.abs(uvY - (0.15 + uvX * 0.70 + 0.095 * Math.sin(uvX * 4.2 + timeSec * 0.22)));
                  const nn = valueNoise(uvX * 4.5 + timeSec * 0.12, uvY * 3.4 - timeSec * 0.08);
                  const nf = valueNoise(uvX * 9.5 - timeSec * 0.14, uvY * 7.2 + timeSec * 0.10);
                  const body = Math.exp(-Math.pow(d / (0.19 + nn * 0.12), 1.95)) * (0.42 + nn * 0.68);
                  const core = Math.exp(-Math.pow((d + (nn - 0.5) * 0.06) / 0.072, 2)) * (0.38 + nf * 0.42);
                  const rift = Math.exp(-Math.pow((d - 0.046) / 0.038, 2)) * 0.26;
                  v = Math.max(0, body + core - rift) * (0.68 + 0.40 * intensity);
                  if (hasClk) {
                    const dx = (uvX - clkX) * asp, dy = uvY - clkY, rD = Math.hypot(dx, dy);
                    const r1 = Math.exp(-Math.pow((rD - rad) / w1, 2));
                    const r2 = Math.exp(-Math.pow((rD - rad * 0.62) / w2, 2)) * 0.62;
                    const f0 = Math.exp(-rD * rD * 300) * fFade * 1.05;
                    wvHit = (r1 * 1.05 + r2 + f0) * cEnv;
                    v += wvHit;
                  }
                  v /= 1 + v * 0.26;
                } else {
                  if (tfH > 0.002) {
                    const hy = Math.max(0, Math.min(1, 1 - yH / rH));
                    const wv = Math.sin(uvX * 5.2 + timeSec * 0.68) * 0.14 + Math.cos(uvX * 9.5 - timeSec * 0.45) * 0.08;
                    const nn = valueNoise(uvX * 5.2 + timeSec * 0.22, yH * 2.4 - timeSec * 0.12);
                    const cr = Math.exp(-Math.pow((yH - (0.14 + wv * 0.14)) / 0.14, 2)) * 0.24;
                    v = (Math.pow(Math.max(0, hy + wv * 0.30), 1.32) * (0.50 + nn * 0.66) + cr) * en * tfH;
                  }
                  if (hasClk) {
                    const dx = (uvX - clkX) * asp, dy = uvY - clkY, rD = Math.hypot(dx, dy);
                    const r1 = Math.exp(-Math.pow((rD - rad) / w1, 2));
                    const r2 = Math.exp(-Math.pow((rD - rad * 0.60) / w2, 2)) * 0.58;
                    const f0 = Math.exp(-rD * rD * 280) * fFade * 0.92;
                    wvHit = (r1 * 1.02 + r2 + f0) * cEnv * gY;
                    v += wvHit;
                  }
                  v /= 1 + v * 0.24;
                }
                if (v < 0.048 || (v < 0.24 && v * 4.1 < bayer4D(cx, cy))) continue;
                const A = Math.round(Math.min(0.94, v * 0.94 * presence) * 255) & 255;
                if (!A) continue;
                const baseColT = fullMode ? (Math.pow(v, 0.94) + 0.07 * Math.sin(uvX * 3.4 + timeSec * 0.32)) : (Math.pow(v, 0.82) + 0.15 * (0.5 + 0.5 * Math.sin(uvX * 4.2 + timeSec * 0.36)));
                const colT = Math.max(0, Math.min(0.98, baseColT + Math.min(0.32, wvHit * 0.42)));
                sampleHorizonTone2D(spectrumCode, semanticCode, true, colT, toneRgb);
                const R = toneRgb[0] & 255, G = toneRgb[1] & 255, B = toneRgb[2] & 255;
                const pk = LITTLE_ENDIAN ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0 : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0;
                for (let sy = 0; sy < dotSpanC && py + sy < h; sy++) for (let sx = 0; sx < dotSpanC && px + sx < w; sx++) pixels[(py + sy) * w + px + sx] = pk;
              }
            }
            ctx.putImageData(image, 0, 0);
            return;
          }
          const lStart = Math.min(0.03, 18 / Math.max(cssW, 1));
          const lPad = Math.min(0.22, Math.max(64 / Math.max(cssW, 1), 0.14));
          const rStart = Math.max(0.84, 1 - 52 / Math.max(cssW, 1));
          for (let py = 0, cy = 0; py < h; py += block, cy++) {
            const uvY = 1 - Math.min(h - 0.5, py + block * 0.5) / h;
            const topSafe = uvY > 0.86 ? 1 - smooth((uvY - 0.86) / 0.14) : 1;
            if (topSafe <= 0.002) continue;
            for (let px = 0, cx = 0; px < w; px += block, cx++) {
              const uvX = Math.min(w - 0.5, px + block * 0.5) / w;
              const yNorm = uvY / rEff - 0.10 * Math.sin(uvX * Math.PI);
              if (yNorm > 1.55 + 0.25 * surgeUp) continue;
              const lFade = smooth((uvX - lStart) / Math.max(0.01, lPad - lStart));
              const rFade = 1 - smooth((uvX - rStart) / Math.max(0.01, 1 - rStart));
              if (lFade * rFade <= 0.002) continue;
              const cssX = uvX * cssW;
              const waveA = Math.sin(uvX * 5.2 - timeSec * 0.68);
              const waveB = Math.sin(uvX * 8.6 + timeSec * 0.46 + 1.4);
              const curtain = 0.5 + 0.32 * waveA + 0.18 * waveB;
              const jut = (valueNoise(cssX / 220 + timeSec * 0.18, timeSec * 0.11) - 0.5) * 0.68 + (waveA * 0.65 + waveB * 0.35) * 0.24;
              const hJut = Math.max(0, yNorm + 0.25 * stretchScale * jut);
              const gVal = Math.exp(-hJut * hJut * 4.0) * (0.76 + 0.42 * curtain) * lFade * rFade * topSafe;
              const field = Math.min(1, gVal * 1.12);
              const rawA = dark
                ? Math.min(1, field * 0.56 * darkBreathMod * presence)
                : Math.min(0.68, field * 0.66 * washGainL * effPresL);
              const b4 = bayer4D(cx, cy);
              const dens = Math.min(1, rawA * (dark ? 1.25 : 1.32));
              const q = Math.floor(dens * 3 + b4) / 3;
              let outA = q < 0.01 ? 0 : q * (dark ? 0.74 : 0.76);
              const sh = hash(cx * 37 + 11, cy * 53 + 7);
              const tw = sh > 0.962 ? (0.5 + 0.5 * Math.sin(timeSec * 2.2 + sh * 31)) * smooth((field - 0.18) / 0.4) * (dark ? 0.5 : 0.34) * presence : 0;
              outA = Math.min(1, outA + tw * (1 - outA));
              const A = Math.round(outA * 255) & 255;
              if (A === 0) continue;
              const bPh = uvX * 0.9 + timeSec * 0.12 + 0.18 * valueNoise(uvX * 3 + timeSec * 0.16, yNorm * 1.4);
              const qPh = Math.floor((((bPh % 1) + 1) % 1) * 6 + (b4 - 0.5) * 0.72) / 6;
              sampleHorizonTone2D(spectrumCode, semanticCode, dark, qPh, toneRgb);
              let r = toneRgb[0], g = toneRgb[1], b = toneRgb[2];
              if (!dark) {
                r = Math.pow(Math.max(0.001, r / 255), 1.16) * 255;
                g = Math.pow(Math.max(0.001, g / 255), 1.16) * 255;
                b = Math.pow(Math.max(0.001, b / 255), 1.16) * 255;
              }
              if (tw > 0.01) {
                const tr = dark ? Math.min(255, r * 1.35 + 38) : r * 0.78;
                const tg = dark ? Math.min(255, g * 1.35 + 38) : g * 0.78;
                const tb = dark ? Math.min(255, b * 1.35 + 38) : b * 0.78;
                const wf = tw / Math.max(0.001, outA);
                r = r * (1 - wf) + tr * wf;
                g = g * (1 - wf) + tg * wf;
                b = b * (1 - wf) + tb * wf;
              }
              const R = Math.round(Math.min(255, Math.max(0, r))) & 255;
              const G = Math.round(Math.min(255, Math.max(0, g))) & 255;
              const B = Math.round(Math.min(255, Math.max(0, b))) & 255;
              const packed = LITTLE_ENDIAN ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0 : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0;
              for (let sy = 0; sy < block && py + sy < h; sy++) {
                const rowOff = (py + sy) * w + px;
                for (let sx = 0; sx < block && px + sx < w; sx++) pixels[rowOff + sx] = packed;
              }
            }
          }
          ctx.putImageData(image, 0, 0);
          return;
        }
        const step = Math.max(1, Math.round(dpr));
        for (let py = 0; py < h; py += step) {
          const uvY = 1 - py / h;
          const topSafe = uvY > 0.86 ? 1 - smooth((uvY - 0.86) / 0.14) : 1;
          if (topSafe <= 0.002) continue;
          const yNorm = uvY / rEff;
          if (yNorm > 1.48 + 0.25 * surgeUp) continue;
          const persp = 1 / (0.55 + uvY);
          const gyBase = cssH * Math.log(0.55 + uvY);
          for (let px = 0; px < w; px += step) {
            const uvX = px / w;
            const cssX = px / Math.max(0.5, dpr);
            const waveA = Math.sin(uvX * 5.2 - timeSec * 0.68);
            const waveB = Math.sin(uvX * 8.6 + timeSec * 0.46 + 1.4);
            const curtain = 0.5 + 0.32 * waveA + 0.18 * waveB;
            const jut = (valueNoise(cssX / 220 + timeSec * 0.18, timeSec * 0.11) - 0.5) * 0.68 + (waveA * 0.65 + waveB * 0.35) * 0.24;
            const hJut = Math.max(0, yNorm + 0.25 * stretchScale * jut);
            const edgeFade = spectrumCode === 6
              ? (uvX < 0.015 ? 0 : uvX < 0.18 ? smooth((uvX - 0.015) / 0.165) : uvX > 0.86 ? smooth((1 - uvX) / 0.14) : 1)
              : (uvX < 0.14 ? smooth(uvX / 0.14) : uvX > 0.86 ? smooth((1 - uvX) / 0.14) : 1);
            const gVal = Math.exp(-hJut * hJut * 4.0) * (0.76 + 0.42 * curtain) * edgeFade * topSafe;
            let field = dark
              ? Math.min(1, gVal * 1.12 * darkBreathMod * presence)
              : Math.min(1, gVal * 1.12);
            if (!hasSurge && (dark ? field < 0.008 : field * effPresL < 0.008)) continue;
            const mixSky = 0.5 + 0.5 * Math.sin(uvX * 3.2 + timeSec * 0.48);
            const pPhase = uvX * 1.18 - timeSec * 0.18 + 0.28 * valueNoise(uvX * 3.1 + 1.7, yNorm * 1.6 - timeSec * 0.12) + 0.14 * yNorm;
            let baseR;
            let baseG;
            let baseB;
            let dotR = 0;
            let dotG = 0;
            let dotB = 0;
            if (dark) {
              if (customMode) {
                sampleHorizonTone2D(spectrumCode, semanticCode, true, uvX * 0.8 + timeSec * 0.12, toneRgb);
                baseR = toneRgb[0];
                baseG = toneRgb[1];
                baseB = toneRgb[2];
              } else {
                baseR = 49 + (92 - 49) * mixSky;
                baseG = 134 + (198 - 134) * mixSky;
                baseB = 255 + (252 - 255) * mixSky;
              }
            } else if (customMode) {
              sampleHorizonTone2D(spectrumCode, semanticCode, false, pPhase, prismRgb);
              sampleHorizonTone2D(spectrumCode, semanticCode, false, uvX * 0.5 + timeSec * 0.08, toneRgb);
              const causticsL = 0.48 + 0.52 * smooth((jut + 0.24) / 0.5);
              const dichroicW = Math.min(0.94, (0.48 + 0.46 * effPrism) * (0.58 + 0.42 * causticsL));
              baseR = toneRgb[0] + (prismRgb[0] - toneRgb[0]) * dichroicW;
              baseG = toneRgb[1] + (prismRgb[1] - toneRgb[1]) * dichroicW;
              baseB = toneRgb[2] + (prismRgb[2] - toneRgb[2]) * dichroicW;
              const dotMix = Math.min(0.9, 0.26 + effPrism * 0.64);
              dotR = toneRgb[0] * 0.86 * (1 - dotMix) + prismRgb[0] * 0.92 * dotMix;
              dotG = toneRgb[1] * 0.86 * (1 - dotMix) + prismRgb[1] * 0.92 * dotMix;
              dotB = toneRgb[2] * 0.86 * (1 - dotMix) + prismRgb[2] * 0.92 * dotMix;
            } else {
              // 白昼高透水彩棱镜折射（2D 分支镜像：Royal Cobalt #2563EB + 四色宝石彩墨，零泛白）
              horizonPrismRgb(pPhase, prismRgb, false);
              const cobR = 37 + (2 - 37) * mixSky;
              const cobG = 99 + (132 - 99) * mixSky;
              const cobB = 235 + (199 - 235) * mixSky;
              const causticsL = 0.48 + 0.52 * smooth((jut + 0.24) / 0.5);
              const dichroicW = Math.min(0.94, (0.48 + 0.46 * prism) * (0.58 + 0.42 * causticsL));
              baseR = cobR + (prismRgb[0] - cobR) * dichroicW;
              baseG = cobG + (prismRgb[1] - cobG) * dichroicW;
              baseB = cobB + (prismRgb[2] - cobB) * dichroicW;
              const dotMix = Math.min(0.9, 0.26 + prism * 0.64);
              dotR = 32 * (1 - dotMix) + prismRgb[0] * 0.92 * dotMix;
              dotG = 85 * (1 - dotMix) + prismRgb[1] * 0.92 * dotMix;
              dotB = 202 * (1 - dotMix) + prismRgb[2] * 0.92 * dotMix;
            }
            let dotBoost = 0;
            if (hasPrism || hasSurge) {
              if (dark && hasPrism) {
                sampleHorizonTone2D(spectrumCode, semanticCode, true, pPhase + 0.18, prismRgb);
                const wing = smooth((field - 0.04) / 0.32) * (1 - 0.5 * smooth((field - 0.68) / 0.28));
                const caustics = 0.52 + 0.48 * smooth((jut + 0.24) / 0.5);
                const wPrism = Math.min(0.68, effPrism * 1.2 * wing * caustics);
                baseR += (prismRgb[0] - baseR) * wPrism;
                baseG += (prismRgb[1] - baseG) * wPrism;
                baseB += (prismRgb[2] - baseB) * wPrism;
              }
              if (surge > 0.0001) {
                const sp = Math.min(1, surge);
                const sEnv = Math.sin(sp * Math.PI) * (1 - 0.32 * sp);
                const xRel = (uvX - 0.5) * 2;
                const xSpan = smooth(uvX / 0.22) * (1 - smooth((uvX - 0.78) / 0.22));
                const frontY = 1.15 * (1 - Math.pow(1 - sp, 1.45)) - 0.15 * xRel * xRel + 0.06 * jut;
                const dy = yNorm - frontY;
                const arc = (dy >= 0 ? Math.exp(-dy * dy * 24) : Math.exp(-dy * dy * 5.2)) * sEnv * xSpan;
                field = Math.min(1, field + arc * 0.52 * (dark ? presence : 1));
                sampleHorizonTone2D(spectrumCode, semanticCode, dark, pPhase + dy * 1.3 - sp * 0.35, surgeRgb);
                const leadR = customMode ? surgeRgb[0] : (dark ? 92 : 37);
                const leadG = customMode ? surgeRgb[1] : (dark ? 198 : 99);
                const leadB = customMode ? surgeRgb[2] : (dark ? 252 : 235);
                const sr = leadR * 0.34 + surgeRgb[0] * 0.66;
                const sg = leadG * 0.34 + surgeRgb[1] * 0.66;
                const sb = leadB * 0.34 + surgeRgb[2] * 0.66;
                const wArc = Math.min(0.88, arc * 0.82);
                baseR += (sr - baseR) * wArc;
                baseG += (sg - baseG) * wArc;
                baseB += (sb - baseB) * wArc;
                dotBoost += arc * 0.58 * (dark ? presence : 1);
              } else if (surge < -0.0001) {
                const cp = Math.min(1, -surge);
                const cEnv = Math.sin(cp * Math.PI) * (1 - 0.28 * cp);
                const rx = Math.abs(uvX - 0.5);
                const ringR = 0.04 + 0.43 * (1 - Math.pow(1 - cp, 1.35));
                const dr = (rx - ringR) / 0.135;
                const hRip = Math.exp(-dr * dr) + 0.32 * (1 - cp) * expClamp(rx * rx * 18);
                const setY = 0.70 * Math.pow(1 - cp, 1.35) + 0.04;
                const dsy = yNorm - setY;
                const vSet = Math.exp(-dsy * dsy * 13.5) * (1 - smooth((yNorm - 1.05) / 0.3));
                const chime = hRip * vSet * cEnv;
                field = Math.min(1, field + chime * 0.46 * (dark ? presence : 1));
                sampleHorizonTone2D(spectrumCode, semanticCode, dark, uvX * 1.5 + rx * 2 - cp * 0.35, surgeRgb);
                const cr = customMode ? surgeRgb[0] : (dark ? (214 * 0.78 + surgeRgb[0] * 0.22) : (2 * 0.55 + surgeRgb[0] * 0.45));
                const cg = customMode ? surgeRgb[1] : (dark ? (238 * 0.78 + surgeRgb[1] * 0.22) : (132 * 0.55 + surgeRgb[1] * 0.45));
                const cb = customMode ? surgeRgb[2] : (dark ? (255 * 0.78 + surgeRgb[2] * 0.22) : (199 * 0.55 + surgeRgb[2] * 0.45));
                const wChime = Math.min(0.88, chime * 0.84);
                baseR += (cr - baseR) * wChime;
                baseG += (cg - baseG) * wChime;
                baseB += (cb - baseB) * wChime;
                dotBoost += chime * 0.42 * (dark ? presence : 1);
              }
            }
            if (dark ? field < 0.008 : field * effPresL < 0.008) continue;
            const gx = (cssX - cssW * 0.5) * persp;
            const gy = gyBase + 10 * Math.sin(gx * 0.007 + timeSec * 0.42) - timeSec * 1.4;
            const cellX = gx / 7 - Math.floor(gx / 7) - 0.5;
            const cellY = gy / 7 - Math.floor(gy / 7) - 0.5;
            const dist = Math.sqrt(cellX * cellX + cellY * cellY);
            const band = Math.min(1, smooth((field - 0.25) / 0.25) * (1 - smooth((field - 0.72) / 0.26)) + dotBoost);
            let fillA;
            let dotA;
            let R;
            let G;
            let B;
            if (dark) {
              dotA = dist < 0.26 ? (1 - smooth((dist - 0.12) / 0.14)) * band * 0.65 : 0;
              fillA = field * 0.48;
              const dLift = spectrumCode === 5 ? 36 : 56;
              R = Math.round(Math.min(255, Math.max(0, baseR + dotA * (spectrumCode === 5 ? 36 : 72)))) & 255;
              G = Math.round(Math.min(255, Math.max(0, baseG + dotA * dLift))) & 255;
              B = Math.round(Math.min(255, Math.max(0, baseB + dotA * (spectrumCode === 5 ? 38 : 24)))) & 255;
            } else {
              fillA = Math.min(0.68, field * 0.66 * washGainL * effPresL);
              dotA = dist < 0.24 ? Math.min(0.58, (1 - smooth((dist - 0.14) / 0.1)) * band * (0.44 + 0.36 * Math.sqrt(fillA)) * effPresL) : 0;
              const hotL = 0.24 * smooth((field - 0.65) / 0.35);
              const ancR = customMode ? baseR * 0.85 : 46;
              const ancG = customMode ? baseG * 0.85 : 92;
              const ancB = customMode ? baseB * 0.85 : 235;
              const inkR = baseR * (1 - hotL) + ancR * hotL;
              const inkG = baseG * (1 - hotL) + ancG * hotL;
              const inkB = baseB * (1 - hotL) + ancB * hotL;
              const compA = fillA + dotA * (1 - fillA);
              if (compA <= 0.002) continue;
              const wFill = (fillA * (1 - dotA)) / compA;
              const wDot = dotA / compA;
              R = Math.round(Math.min(255, Math.max(0, inkR * wFill + dotR * wDot))) & 255;
              G = Math.round(Math.min(255, Math.max(0, inkG * wFill + dotG * wDot))) & 255;
              B = Math.round(Math.min(255, Math.max(0, inkB * wFill + dotB * wDot))) & 255;
            }
            const outA = Math.max(0, Math.min(1, fillA + dotA * (1 - fillA)));
            const A = Math.round(outA * 255) & 255;
            if (A === 0) continue;
            const packed = LITTLE_ENDIAN ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0 : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0;
            for (let sy = 0; sy < step && py + sy < h; sy++) {
              const rowOff = (py + sy) * w + px;
              for (let sx = 0; sx < step && px + sx < w; sx++) {
                pixels[rowOff + sx] = packed;
              }
            }
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
  }
  function expClamp(v) {
    return v > 40 ? 0 : Math.exp(-v);
  }

  function parseAmbientScale(raw) {
    if (raw === null || raw === undefined || raw === '') return 1;
    const n = Number(raw);
    if (!Number.isFinite(n)) return 1;
    return n <= 0 ? 0 : n > 1 ? Math.max(0, Math.min(1, n / 100)) : Math.max(0, Math.min(1, n));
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
    let cssW = Math.max(0, Number(options.width || canvas.clientWidth || 0));
    let cssH = Math.max(0, Number(options.height || canvas.clientHeight || 0));
    let dpr = Math.max(0.5, Math.min(2, Number(options.dpr || 1)));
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
      const rw = Math.max(0, Number(w || 0));
      const rh = Math.max(0, Number(h || 0));
      const nw = Math.round(rw);
      const nh = Math.round(rh);
      const nd = Math.max(0.5, Math.min(2, Number(nextDpr || dpr || 1)));
      const pw = Math.max(1, Math.round(rw * nd));
      const ph = Math.max(1, Math.round(rh * nd));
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
    function setAuraParams(extra) {
      if (!extra || typeof extra !== 'object') {
        baseAura.reach = DEFAULT_HORIZON_AURA.reach;
        baseAura.prism = DEFAULT_HORIZON_AURA.prism;
        baseAura.surge = DEFAULT_HORIZON_AURA.surge;
        baseAura.speed = DEFAULT_HORIZON_AURA.speed;
        baseSpectrum = null;
        baseSemantic = 'none';
        baseAmbient = 1;
        activeSpectrum = 'default';
        activeSemantic = 'none';
        activeAmbient = 1;
        hasCustom = false;
      } else {
        if (extra.reach !== undefined) baseAura.reach = clampFinite(extra.reach, baseAura.reach, 0.05, 1);
        if (extra.prism !== undefined) baseAura.prism = clampFinite(extra.prism, baseAura.prism, 0, 1);
        if (extra.surge !== undefined) baseAura.surge = clampFinite(extra.surge, baseAura.surge, -1, 1);
        if (extra.speed !== undefined) baseAura.speed = clampFinite(extra.speed, baseAura.speed, 0, 3);
        if (extra.spectrum !== undefined || extra.accent !== undefined) {
          baseSpectrum = String(extra.spectrum ?? extra.accent);
          activeSpectrum = baseSpectrum;
        }
        if (extra.semantic !== undefined) {
          baseSemantic = String(extra.semantic);
          activeSemantic = baseSemantic;
        }
        if (extra.ambientIntensity !== undefined) {
          baseAmbient = clampFinite(extra.ambientIntensity, baseAmbient, 0, 1);
          activeAmbient = baseAmbient;
        }
        hasCustom = true;
      }
      Object.assign(activeAura, baseAura);
      stale = true;
      return { ...activeAura };
    }
    function clearCanvas() {
      if (renderer && typeof renderer.clear === 'function') {
        renderer.clear();
      }
      clearedZero = true;
      sleeping = true;
    }
    function renderInternal(nowInput, isDarkOrOpts = {}, strengthArg, extraArg, forceStatic = false) {
      if (!renderer || canvas.width <= 0 || canvas.height <= 0 || isCanvasDocHidden(canvas)) return false;
      // 支持 drawStaticSnapshot({ dark, strength, ... }) 单对象简写
      if (forceStatic && nowInput && typeof nowInput === 'object') {
        extraArg = strengthArg;
        strengthArg = isDarkOrOpts;
        isDarkOrOpts = nowInput;
        nowInput = 0;
      }
      const isObjOpts = typeof isDarkOrOpts === 'object' && isDarkOrOpts !== null;
      let still = forceStatic;
      let dark = true;
      let rawStrength = 1;
      let extra = null;
      if (isObjOpts) {
        still = forceStatic || Boolean(isDarkOrOpts.still || isDarkOrOpts.staticSnapshot);
        dark = isDarkOrOpts.dark !== false;
        rawStrength = isDarkOrOpts.strength ?? isDarkOrOpts.prismStrength ?? 1;
        const nested = (strengthArg && typeof strengthArg === 'object')
          ? strengthArg
          : (isDarkOrOpts.extra && typeof isDarkOrOpts.extra === 'object' ? isDarkOrOpts.extra : null);
        if (
          nested ||
          isDarkOrOpts.reach !== undefined ||
          isDarkOrOpts.prism !== undefined ||
          isDarkOrOpts.surge !== undefined ||
          isDarkOrOpts.speed !== undefined ||
          isDarkOrOpts.spectrum !== undefined ||
          isDarkOrOpts.accent !== undefined ||
          isDarkOrOpts.semantic !== undefined ||
          isDarkOrOpts.ambientIntensity !== undefined
        ) {
          extra = nested ? { ...isDarkOrOpts, ...nested } : isDarkOrOpts;
        }
      } else {
        dark = isDarkOrOpts !== false;
        rawStrength = strengthArg ?? 1;
        extra = extraArg && typeof extraArg === 'object' ? extraArg : null;
        still = forceStatic || Boolean(extra && (extra.still || extra.staticSnapshot));
      }
      const ambient = extra && extra.ambientIntensity !== undefined
        ? clampFinite(extra.ambientIntensity, baseAmbient, 0, 1)
        : baseAmbient;
      activeAmbient = ambient;
      const strength = clampFinite(rawStrength, 1, 0, 1) * ambient;
      if (ambient <= 0 || (forceStatic && strength <= 0)) {
        if (!clearedZero) clearCanvas();
        else sleeping = true;
        return false;
      }
      const reach = extra && extra.reach !== undefined ? clampFinite(extra.reach, baseAura.reach, 0.05, 1) : baseAura.reach;
      const prism = extra && extra.prism !== undefined ? clampFinite(extra.prism, baseAura.prism, 0, 1) : baseAura.prism;
      const surge = extra && extra.surge !== undefined ? clampFinite(extra.surge, baseAura.surge, -1, 1) : baseAura.surge;
      const speed = extra && extra.speed !== undefined ? clampFinite(extra.speed, baseAura.speed, 0, 3) : baseAura.speed;
      const rawSpec = extra && (extra.spectrum !== undefined || extra.accent !== undefined)
        ? (extra.spectrum ?? extra.accent)
        : baseSpectrum;
      const spectrumCode = rawSpec !== null && rawSpec !== undefined
        ? resolveHorizonSpectrumCode(rawSpec)
        : detectHostSpectrumCode(canvas, dark);
      const rawSem = extra && extra.semantic !== undefined ? extra.semantic : baseSemantic;
      const semanticCode = resolveHorizonSemanticCode(rawSem);
      const pixelSize = resolveRainbowPixelSize(canvas, spectrumCode, extra);
      const isCosSpec = spectrumCode >= 9;
      const optVec = [
        extra && Number.isFinite(Number(extra.ptrX)) ? Math.max(0, Math.min(1, Number(extra.ptrX))) : 0.5,
        isCosSpec
          ? (extra && Number.isFinite(Number(extra.clickY)) ? Math.max(0.02, Math.min(0.98, Number(extra.clickY))) : 0.32)
          : (extra && Number.isFinite(Number(extra.ptrW)) ? Math.max(0, Math.min(1, Number(extra.ptrW))) : 0),
        extra && Number.isFinite(Number(extra.clickX))
          ? Math.max(isCosSpec ? 0.02 : 0.06, Math.min(isCosSpec ? 0.98 : 0.94, Number(extra.clickX)))
          : 0.5,
        extra && Number.isFinite(Number(extra.clickAge)) ? Number(extra.clickAge) : -1,
      ];
      activeAura.reach = reach;
      activeAura.prism = prism;
      activeAura.surge = surge;
      activeAura.speed = speed;
      activeSpectrum = rawSpec || (spectrumCode === 1 ? 'warm' : 'default');
      activeSemantic = String(rawSem || 'none');

      const rawNow = Number(nowInput || 0);
      const inSec = Boolean(extra && extra.timeUnit === 'sec') || (!isObjOpts && lastRawNow !== null && rawNow > 0 && rawNow < 1e4 && Math.abs(rawNow - lastRawNow) > 0 && Math.abs(rawNow - lastRawNow) < 0.5);
      lastRawNow = rawNow;
      const nowMs = inSec ? rawNow * 1000 : rawNow;
      if (startMs === null) startMs = nowMs;
      const ext = Boolean(extra) || hasCustom;
      const realSec = still ? 0 : Math.max(0, (nowMs - startMs) / 1000);
      const ramp = (still || forceStatic || ext) ? 1 : -(Math.cos(Math.PI * Math.min(1, Math.max(0, realSec / 1.4))) - 1) * 0.5;
      const basePresence = Math.max(0.22, ramp);
      const dirty = forceStatic
        || dark !== lastDark
        || spectrumCode !== lastSpectrum
        || semanticCode !== lastSemantic
        || pixelSize !== lastPixelSize
        || Math.abs((semanticCode > 0 ? 1 : 0) - semMix) > 0.005
        || Math.abs(strength - lastStrength) >= 0.005
        || Math.abs(reach - lastReach) >= 0.002
        || Math.abs(prism - lastPrism) >= 0.002
        || Math.abs(surge - lastSurge) >= 0.001
        || Math.abs(speed - lastSpeed) >= 0.005
        || optVec[3] >= 0
        || (optVec[3] < 0 && lastClickAge >= 0);
      const isGpuGlow = Boolean(renderer && renderer.mode === 'webgl2');
      const frameGap = isGpuGlow ? 0 : (ext ? 14 : (basePresence < 1 ? 33 : 42));
      if (!stale && !dirty && (still || (frameGap > 0 && Math.abs(nowMs - lastDrawMs) < frameGap))) {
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
          if (lastClockMs === null) flowSec = Math.min(2.4, realSec * speed);
          lastClockMs = nowMs;
        } else {
          dtSec = Math.min(0.35, Math.max(0, (nowMs - lastClockMs) / 1000));
          lastClockMs = nowMs;
          flowSec += dtSec * speed;
        }
      }
      if (semanticCode > 0) holdSem = semanticCode;
      if (forceStatic || still) {
        semMix = semanticCode > 0 ? 1 : 0;
      } else {
        const tgt = semanticCode > 0 ? 1 : 0;
        const step = Math.min(1, Math.max(0.04, dtSec / 0.45));
        semMix += (tgt - semMix) * step;
        if (Math.abs(tgt - semMix) < 0.01) semMix = tgt;
      }
      const effSem = holdSem > 0 && semMix > 0.005 ? holdSem + (1 - semMix) * 0.98 : 0;
      const breath = forceStatic
        ? 0.64
        : (still ? 0.58 : 0.46 + 0.24 * Math.sin(flowSec * 1.15) + 0.06 * Math.sin(flowSec * 2.05 + 0.9));
      const isDefaultHome = !ext && strength >= 0.999;
      const intensity = isDefaultHome ? breath * (0.2 + 0.8 * strength) : breath * (0.55 + 0.45 * strength);
      const strengthGain = strength <= 0 ? 0 : (strength >= 0.999 ? 1 : Math.pow(strength, 0.78));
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
