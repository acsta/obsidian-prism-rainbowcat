// Obsidian Prism — Multi-State Semantic Conversation Horizon Aura Controller (.ag-cs-conv-aura-host)
// Split-Rate 300Hz VSync (~30fps cap in running, 1200ms idle settle -> 0fps) + Ambient Intensity + 3-State 0fps Semantic Afterglow.

(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : window);
  if (!G) return;

  const CONV_AURA_HEIGHT_RATIO = 0.32;
  const CONV_AURA_START_MS = 1150;
  const CONV_AURA_COMPLETE_MS = 1400;
  const CONV_AURA_IDLE_SLEEP_MS = 1200;
  const CONV_AURA_DECISION_BREATH_MS = 1600;
  const CONV_AURA_DECISION_CLEAR_MS = 400;
  const CONV_AURA_ERROR_MS = 900;
  const CONV_AURA_LONG_TASK_THRESHOLD_MS = 15000;
  const CONV_AURA_LONG_COMPLETE_MS = 1200;
  const CONV_AURA_FOCUS_FADE_MS = 600;

  function scaleConvReach(fullViewportReach) {
    return Math.max(0.08, Math.min(0.78, +(fullViewportReach / CONV_AURA_HEIGHT_RATIO).toFixed(4)));
  }

  function clamp01(v, fallback = 1) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
  }

  function isVisibleAuraNode(el, skipSyncVis = false) {
    if (!el || el.hidden === true || el.isConnected === false) return false;
    const st = el.style;
    if (st && (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0')) return false;
    if (typeof el.closest === 'function' && el.closest('[hidden], .hidden')) return false;
    if (!skipSyncVis && typeof el.checkVisibility === 'function' && !el.checkVisibility()) return false;
    return true;
  }

  let cachedRunningVal = false;
  let cachedRunningAt = -1;
  let cachedRunningEl = null;
  let cachedDecisionVal = false;
  let cachedDecisionAt = -1;
  let cachedDecisionEl = null;
  let cachedErrorAt = -1;
  let lastFullVisAt = -1;
  const seenErrorNodes = typeof WeakSet === 'function' ? new WeakSet() : null;

  function readNowMs() {
    return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  }

  const RUNNING_SEL =
    '[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="cancel-button"], [data-testid="agent-loading"], [data-testid="thinking-collapsible-trigger"][data-op-thought-state="streaming"]';
  const DECISION_SEL = '[data-testid="interaction-takeover-card"], [data-testid="side-question-panel"]';
  const SUBAGENT_SEL = '[data-testid="subagent-tab-conversation"]';

  function isLiveMatchedIndicator(el, sel, skipSyncVis = false) {
    return Boolean(
      el &&
        el.isConnected === true &&
        typeof el.nodeType === 'number' &&
        typeof el.matches === 'function' &&
        el.matches(sel) &&
        !el.closest?.(SUBAGENT_SEL) &&
        isVisibleAuraNode(el, skipSyncVis)
    );
  }

  function isConvRunning(skipSyncVis = false) {
    if (typeof document === 'undefined') return false;
    const now = readNowMs();
    if (cachedRunningAt >= 0 && Math.abs(now - cachedRunningAt) < 200) {
      return cachedRunningVal;
    }
    if (isLiveMatchedIndicator(cachedRunningEl, RUNNING_SEL, skipSyncVis)) {
      cachedRunningVal = true;
      cachedRunningAt = now;
      if (!skipSyncVis) lastFullVisAt = now;
      return true;
    }
    cachedRunningEl = null;
    const nodes = document.querySelectorAll(RUNNING_SEL);
    let running = false;
    for (const n of nodes) {
      if (n.closest?.(SUBAGENT_SEL)) continue;
      if (isVisibleAuraNode(n, skipSyncVis)) {
        running = true;
        cachedRunningEl = n;
        break;
      }
    }
    cachedRunningVal = running;
    cachedRunningAt = now;
    if (!skipSyncVis) lastFullVisAt = now;
    return running;
  }

  function isAwaitingDecision(skipSyncVis = false) {
    if (typeof document === 'undefined') return false;
    const now = readNowMs();
    if (cachedDecisionAt >= 0 && Math.abs(now - cachedDecisionAt) < 200) {
      return cachedDecisionVal;
    }
    if (isLiveMatchedIndicator(cachedDecisionEl, DECISION_SEL, skipSyncVis)) {
      cachedDecisionVal = true;
      cachedDecisionAt = now;
      return true;
    }
    cachedDecisionEl = null;
    const nodes = document.querySelectorAll(DECISION_SEL);
    let awaiting = false;
    for (const n of nodes) {
      if (n.closest?.(SUBAGENT_SEL)) continue;
      if (isVisibleAuraNode(n, skipSyncVis)) {
        awaiting = true;
        cachedDecisionEl = n;
        break;
      }
    }
    cachedDecisionVal = awaiting;
    cachedDecisionAt = now;
    return awaiting;
  }

  function consumeFreshDomError(convView) {
    if (!seenErrorNodes || typeof document === 'undefined') return false;
    const now = readNowMs();
    if (cachedErrorAt >= 0 && Math.abs(now - cachedErrorAt) < 240) return false;
    cachedErrorAt = now;
    const scope = convView || document;
    if (typeof scope.querySelectorAll !== 'function') return false;
    const errs = scope.querySelectorAll(
      '.ag-cs-thinking-spark[data-state="error"], [data-testid="agent-error"], [role="alert"][data-error="true"]'
    );
    let hitFresh = false;
    for (const n of errs) {
      if (n.closest?.('[data-testid="subagent-tab-conversation"]')) continue;
      if (!seenErrorNodes.has(n) && isVisibleAuraNode(n)) {
        seenErrorNodes.add(n);
        hitFresh = true;
      }
    }
    return hitFresh;
  }

  const OPTICS_BUF = { strength: 0, reach: 0.5, prism: 0, surge: 0, speed: 0, semantic: 'none', frameMs: 110 };
  const DRAW_EXTRA_BUF = { reach: 0.5, prism: 0, surge: 0, speed: 0, semantic: 'none', ambientIntensity: 1, still: false, spectrum: undefined };

  function fillOptics(out, strength, reach, prism, surge, speed, semantic, frameMs) {
    out.strength = strength;
    out.reach = reach;
    out.prism = prism;
    out.surge = surge;
    out.speed = speed;
    out.semantic = semantic;
    out.frameMs = frameMs;
    return out;
  }

  function computeConvAuraOptics(phase, phaseAt, now, dark, wasRunning, out = {}) {
    const idleStr = dark ? 0.21 : 0.52;
    const runBase = dark ? 0.31 : 0.64;
    const idlePrism = dark ? 0.14 : 0.30;
    if (phase === 'start') {
      const p = Math.max(0, Math.min(1, (now - phaseAt) / CONV_AURA_START_MS));
      const s = Math.sin(p * Math.PI);
      const peakStr = dark ? 0.46 : 0.78;
      const endStr = wasRunning ? runBase : idleStr;
      const endFullReach = wasRunning ? 0.22 : 0.16;
      const rawReach = p <= 0.5 ? 0.16 + (0.26 - 0.16) * s : endFullReach + (0.26 - endFullReach) * s;
      const endPrism = wasRunning ? 0.70 : idlePrism;
      const settleEase = Math.pow(p, 2.4);
      const endSpeed = wasRunning ? 1.45 : 0.72;
      return fillOptics(
        out,
        p <= 0.5 ? idleStr + (peakStr - idleStr) * s : endStr + (peakStr - endStr) * s,
        scaleConvReach(rawReach),
        p <= 0.5 ? idlePrism + (0.74 - idlePrism) * s : endPrism + (0.74 - endPrism) * s,
        Number((0.50 * (1 - 0.32 * settleEase)).toFixed(4)),
        Number((1.95 - (1.95 - endSpeed) * settleEase).toFixed(4)),
        'none',
        22
      );
    }
    if (phase === 'running') {
      return fillOptics(
        out,
        runBase + (dark ? 0.035 : 0.045) * Math.sin(now * 0.0021),
        scaleConvReach(0.22),
        0.70,
        0.025 * (1 + Math.sin(now * 0.0016)),
        1.45,
        'none',
        32
      );
    }
    if (phase === 'awaiting-decision') {
      const elapsed = Math.max(0, now - phaseAt);
      const p = Math.min(1, elapsed / CONV_AURA_DECISION_BREATH_MS);
      const wave = p < 1 ? Math.sin(p * Math.PI * 2) * (1 - 0.35 * p) : 0;
      const baseHold = dark ? 0.22 : 0.42;
      return fillOptics(
        out,
        Math.max(0.08, baseHold + (dark ? 0.045 : 0.065) * wave),
        scaleConvReach(0.18 + 0.025 * Math.max(0, wave)),
        0.32,
        p < 1 ? Number((0.12 * wave).toFixed(4)) : 0,
        p < 1 ? 0.85 : 0,
        'awaiting-decision',
        36
      );
    }
    if (phase === 'decision-clear') {
      const p = Math.max(0, Math.min(1, (now - phaseAt) / CONV_AURA_DECISION_CLEAR_MS));
      const ease = 1 - Math.pow(1 - p, 2);
      const startHold = dark ? 0.22 : 0.42;
      return fillOptics(
        out,
        startHold * (1 - ease),
        scaleConvReach(0.18 - 0.04 * ease),
        0.24 * (1 - ease),
        -0.14 * (1 - ease),
        0.65 * (1 - ease),
        'awaiting-decision',
        28
      );
    }
    if (phase === 'error-halted') {
      const p = Math.max(0, Math.min(1, (now - phaseAt) / CONV_AURA_ERROR_MS));
      const ease = 1 - Math.pow(1 - p, 2.2);
      const peakErr = dark ? 0.26 : 0.46;
      return fillOptics(
        out,
        peakErr * (1 - ease),
        scaleConvReach(0.21 - 0.09 * ease),
        0.36 * (1 - ease),
        Number((-0.44 * (1 - ease)).toFixed(4)),
        0.9 * (1 - 0.6 * ease),
        'error-halted',
        28
      );
    }
    if (phase === 'long-task-complete') {
      const p = Math.max(0, Math.min(1, (now - phaseAt) / CONV_AURA_LONG_COMPLETE_MS));
      const ease = 1 - Math.pow(1 - p, 2.05);
      const startStr = dark ? 0.36 : 0.62;
      const holdStr = dark ? 0.16 : 0.30;
      return fillOptics(
        out,
        startStr + (holdStr - startStr) * ease,
        scaleConvReach(0.24 + (0.17 - 0.24) * ease),
        0.52 + (0.24 - 0.52) * ease,
        Number((-0.48 * (1 - ease * 0.92)).toFixed(4)),
        1.25 + (0.55 - 1.25) * ease,
        'long-task-complete',
        28
      );
    }
    if (phase === 'focus-fade') {
      const p = Math.max(0, Math.min(1, (now - phaseAt) / CONV_AURA_FOCUS_FADE_MS));
      const ease = 1 - Math.pow(1 - p, 2);
      const holdStr = dark ? 0.16 : 0.30;
      return fillOptics(
        out,
        holdStr + (idleStr - holdStr) * ease,
        scaleConvReach(0.17 + (0.16 - 0.17) * ease),
        0.24 + (idlePrism - 0.24) * ease,
        0,
        0.55 + (0.72 - 0.55) * ease,
        'none',
        32
      );
    }
    if (phase === 'complete') {
      const p = Math.max(0, Math.min(1, (now - phaseAt) / CONV_AURA_COMPLETE_MS));
      const ease = 1 - Math.pow(1 - p, 2.1);
      const startStr = dark ? 0.38 : 0.70;
      const rawReach = 0.24 + (0.16 - 0.24) * ease;
      return fillOptics(
        out,
        startStr + (idleStr - startStr) * ease,
        scaleConvReach(rawReach),
        0.76 + (idlePrism - 0.76) * ease,
        -0.36 * (1 - ease * 0.85),
        1.45 + (0.72 - 1.45) * ease,
        'none',
        28
      );
    }
    return fillOptics(
      out,
      idleStr + (dark ? 0.024 : 0.038) * Math.sin(now * 0.0018),
      scaleConvReach(dark ? 0.16 : 0.20),
      idlePrism,
      0,
      0.72,
      'none',
      110
    );
  }

  function invokeConvGlowDraw(glow, now, dark, still, opt, ambientIntensity = 1, spectrum = undefined, optMeta = null) {
    if (!glow) return;
    try {
      const extra = DRAW_EXTRA_BUF;
      extra.reach = opt.reach;
      extra.prism = opt.prism;
      extra.surge = opt.surge;
      extra.speed = opt.speed;
      extra.semantic = opt.semantic || 'none';
      extra.ambientIntensity = ambientIntensity;
      extra.still = Boolean(still);
      extra.spectrum = spectrum !== undefined && spectrum !== null ? spectrum : undefined;
      extra.ptrX = optMeta ? optMeta.ptrX : 0.5;
      extra.ptrW = optMeta ? optMeta.ptrW : 0;
      extra.clickX = optMeta ? optMeta.clickX : 0.5;
      extra.clickY = optMeta && Number.isFinite(optMeta.clickY) ? optMeta.clickY : 0.24;
      extra.clickAge = optMeta ? optMeta.clickAge : -1;
      if (still && typeof glow.drawStaticSnapshot === 'function') {
        extra.still = true;
        glow.drawStaticSnapshot(now, dark, opt.strength, extra);
        return;
      }
      if (typeof glow.draw === 'function') {
        glow.draw(now, dark, opt.strength, extra);
      }
    } catch {}
  }

  function createConvAuraController({
    isDestroyed,
    isHomeRippleEnabled,
    isMotionStandardOrUltra,
    isDarkTheme,
    getMinFrameGapMs,
    getAmbientIntensity,
    getSpectrumMode,
    isWindowFocused,
    rippleCore,
    setAttrIfChanged,
    runGuardedMut,
  }) {
    let convAura = null;
    let overrideAmbient = null;
    let overrideSpectrum = null;
    let externalAwaiting = null;
    let externalErrorPending = false;
    let wb = false;
    const WB = 'data-ag-cs-win-blur';
    const isAB = () => typeof document !== 'undefined' && document.documentElement?.getAttribute?.(WB) === '1';
    const isH = () => Boolean(typeof document !== 'undefined' && document.hidden);
    const isP = () => Boolean(isH() || isAB() || wb);

    function normAmbientVal(v) {
      if (v === null || v === undefined || v === '') return 1;
      const n = Number(v);
      if (!Number.isFinite(n)) return 1;
      return n <= 0 ? 0 : n > 1 ? Math.min(1, n / 100) : n;
    }

    function resolveAmbient() {
      if (overrideAmbient !== null) return normAmbientVal(overrideAmbient);
      if (typeof getAmbientIntensity === 'function') return normAmbientVal(getAmbientIntensity());
      try {
        if (typeof document !== 'undefined' && document.documentElement?.getAttribute) {
          const raw = document.documentElement.getAttribute('data-ag-cs-ambient');
          if (raw !== null && raw !== '') return normAmbientVal(raw);
        }
      } catch {}
      return 1;
    }

    function resolveSpectrum() {
      if (overrideSpectrum !== null) return overrideSpectrum;
      if (typeof getSpectrumMode === 'function') return getSpectrumMode();
      return undefined;
    }

    function checkWindowFocused() {
      if (typeof isWindowFocused === 'function') return Boolean(isWindowFocused());
      try {
        if (typeof document !== 'undefined' && typeof document.hasFocus === 'function') {
          return Boolean(document.hasFocus());
        }
      } catch {}
      return true;
    }

    function findConvAuraView() {
      if (typeof document === 'undefined' || !isHomeRippleEnabled() || document.querySelector('.agy-home')) return null;
      if (
        convAura &&
        convAura.convView &&
        convAura.convView.isConnected !== false &&
        !convAura.convView.closest?.('.agy-home') &&
        !convAura.convView.closest?.('[data-testid="subagent-tab-conversation"]')
      ) {
        return convAura.convView;
      }
      const views = document.querySelectorAll('[data-testid="conversation-view"]');
      for (const cv of views) {
        if (cv.closest?.('.agy-home') || cv.closest?.('[data-testid="subagent-tab-conversation"]')) continue;
        return cv;
      }
      return null;
    }

    function detachFocusWakeListeners(st) {
      const fn = st?.onUserReturn;
      if (!fn) return;
      st.onUserReturn = null;
      try {
        if (typeof window !== 'undefined') { window.removeEventListener?.('focus', fn); window.removeEventListener?.('pointermove', fn); }
        if (typeof document !== 'undefined') document.removeEventListener?.('pointerenter', fn);
      } catch {}
    }

    function attachFocusWakeListeners(st) {
      if (!st || st.onUserReturn) return;
      const onReturn = () => {
        detachFocusWakeListeners(st);
        if (!convAura || convAura !== st || !st.unfocusedHold) return;
        st.unfocusedHold = false;
        st.sleepReason = '';
        st.phase = 'focus-fade';
        st.phaseAt = readNowMs();
        setAttrIfChanged(st.host, 'data-aura-phase', 'focus-fade');
        st.wake(true);
      };
      st.onUserReturn = onReturn;
      const opt = { once: true, passive: true };
      try {
        if (typeof window !== 'undefined') { window.addEventListener?.('focus', onReturn, opt); window.addEventListener?.('pointermove', onReturn, opt); }
        if (typeof document !== 'undefined') document.addEventListener?.('pointerenter', onReturn, opt);
      } catch {}
    }

    function advancePhase(now = readNowMs(), fromAnimLoop = false) {
      if (!convAura || !convAura.host || !convAura.host.isConnected) return 'off';
      const skipSyncVis = Boolean(fromAnimLoop && lastFullVisAt >= 0 && Math.abs(now - lastFullVisAt) < 2000);
      const runningNow = isConvRunning(skipSyncVis);
      const awaitingNow = externalAwaiting !== null ? Boolean(externalAwaiting) : isAwaitingDecision(skipSyncVis);
      const freshErr = externalErrorPending || (!runningNow && consumeFreshDomError(convAura.convView));
      if (externalErrorPending) externalErrorPending = false;

      if (freshErr) {
        detachFocusWakeListeners(convAura);
        convAura.wasRunning = false;
        convAura.decisionHolding = false;
        convAura.unfocusedHold = false;
        convAura.sleepReason = '';
        convAura.phase = 'error-halted';
        convAura.phaseAt = now;
      } else if (awaitingNow) {
        detachFocusWakeListeners(convAura);
        convAura.wasRunning = runningNow;
        convAura.unfocusedHold = false;
        if (convAura.phase !== 'awaiting-decision') {
          convAura.decisionHolding = false;
          convAura.sleepReason = '';
          convAura.phase = 'awaiting-decision';
          convAura.phaseAt = now;
        }
      } else {
        if (convAura.phase === 'awaiting-decision') {
          convAura.decisionHolding = false;
          convAura.sleepReason = '';
          if (runningNow) {
            convAura.wasRunning = true;
            convAura.runStartedAt = now;
            convAura.phase = 'start';
            convAura.phaseAt = now;
          } else {
            convAura.phase = 'decision-clear';
            convAura.phaseAt = now;
          }
        } else if (runningNow && !convAura.wasRunning) {
          detachFocusWakeListeners(convAura);
          convAura.unfocusedHold = false;
          convAura.decisionHolding = false;
          convAura.sleepReason = '';
          convAura.wasRunning = true;
          convAura.runStartedAt = now;
          if (convAura.phase !== 'start') {
            convAura.phase = 'start';
            convAura.phaseAt = now;
          }
        } else if (!runningNow && convAura.wasRunning) {
          convAura.wasRunning = false;
          convAura.sleepReason = '';
          const runDur = convAura.runStartedAt > 0 ? now - convAura.runStartedAt : 0;
          convAura.runStartedAt = 0;
          convAura.phase = runDur >= CONV_AURA_LONG_TASK_THRESHOLD_MS ? 'long-task-complete' : 'complete';
          convAura.phaseAt = now;
        }
      }

      if (convAura.phase === 'start' && now - convAura.phaseAt >= CONV_AURA_START_MS) {
        convAura.phase = convAura.wasRunning ? 'running' : 'idle';
        convAura.phaseAt = now;
      } else if (convAura.phase === 'complete' && now - convAura.phaseAt >= CONV_AURA_COMPLETE_MS) {
        convAura.phase = 'idle';
        convAura.phaseAt = now;
      } else if (convAura.phase === 'decision-clear' && now - convAura.phaseAt >= CONV_AURA_DECISION_CLEAR_MS) {
        convAura.phase = 'idle';
        convAura.phaseAt = now;
      } else if (convAura.phase === 'error-halted' && now - convAura.phaseAt >= CONV_AURA_ERROR_MS) {
        convAura.pendingErrorClear = true;
        convAura.phase = 'idle';
        convAura.phaseAt = now - CONV_AURA_IDLE_SLEEP_MS;
      } else if (convAura.phase === 'focus-fade' && now - convAura.phaseAt >= CONV_AURA_FOCUS_FADE_MS) {
        convAura.phase = 'idle';
        convAura.phaseAt = now - CONV_AURA_IDLE_SLEEP_MS;
      } else if (
        convAura.phase === 'long-task-complete' &&
        !convAura.unfocusedHold &&
        now - convAura.phaseAt >= CONV_AURA_LONG_COMPLETE_MS &&
        checkWindowFocused()
      ) {
        convAura.phase = 'idle';
        convAura.phaseAt = now - CONV_AURA_IDLE_SLEEP_MS;
      }

      const syncWaveBusyAttr = (busy, dec) => {
        const h = typeof document !== 'undefined' ? document.documentElement : null;
        if (!h || typeof h.setAttribute !== 'function') return;
        const cur = h.getAttribute('data-ag-wave-busy') === '1';
        if (busy && !cur) runGuardedMut(() => h.setAttribute('data-ag-wave-busy', '1'));
        else if (!busy && cur) runGuardedMut(() => h.removeAttribute('data-ag-wave-busy'));
        const curD = h.getAttribute('data-ag-wave-decision') === '1';
        if (dec && !curD) runGuardedMut(() => h.setAttribute('data-ag-wave-decision', '1'));
        else if (!dec && curD) runGuardedMut(() => h.removeAttribute('data-ag-wave-decision'));
      };
      syncWaveBusyAttr(convAura.phase === 'start' || convAura.phase === 'running', convAura.phase === 'awaiting-decision');
      if (convAura.host.getAttribute('data-aura-phase') !== convAura.phase) {
        runGuardedMut(() => {
          convAura.host.setAttribute('data-aura-phase', convAura.phase);
        });
      }
      return convAura.phase;
    }

    function unmount() {
      const h = typeof document !== 'undefined' ? document.documentElement : null;
      if (h?.hasAttribute?.('data-ag-wave-busy')) runGuardedMut(() => h.removeAttribute('data-ag-wave-busy'));
      if (h?.hasAttribute?.('data-ag-wave-decision')) runGuardedMut(() => h.removeAttribute('data-ag-wave-decision'));
      if (!convAura) return;
      const a = convAura;
      detachFocusWakeListeners(a);
      if (a.timer) clearTimeout(a.timer);
      if (a.resizeTimer) { clearTimeout(a.resizeTimer); a.resizeTimer = 0; }
      if (a.rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(a.rafId);
      a.ro?.disconnect();
      a.uW?.();
      try { a.glow?.dispose?.(); } catch {}
      a.host?.remove();
      convAura = null;
    }

    function park() {
      const h = typeof document !== 'undefined' ? document.documentElement : null;
      if (h?.hasAttribute?.('data-ag-wave-busy')) runGuardedMut(() => h.removeAttribute('data-ag-wave-busy'));
      if (!convAura) return;
      detachFocusWakeListeners(convAura);
      if (convAura.timer) { clearTimeout(convAura.timer); convAura.timer = 0; }
      if (convAura.resizeTimer) { clearTimeout(convAura.resizeTimer); convAura.resizeTimer = 0; }
      if (convAura.rafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(convAura.rafId); convAura.rafId = 0; }
      try { convAura.ro?.disconnect(); } catch {}
      convAura.host?.remove();
      convAura.seatParent = convAura.convView = null;
      convAura.releaseBacking?.();
      convAura.sleeping = convAura.parked = true;
    }

    function prime() {
      cachedRunningAt = -1;
      cachedDecisionAt = -1;
      cachedErrorAt = -1;
      if (isDestroyed() || !isHomeRippleEnabled()) return;
      if (!findConvAuraView()) return;
      isConvRunning();
      if (externalAwaiting === null) isAwaitingDecision();
    }

    function sync(preserveCache = false) {
      if (!preserveCache) {
        cachedRunningAt = -1;
        cachedDecisionAt = -1;
        cachedErrorAt = -1;
      }
      if (isDestroyed() || !isHomeRippleEnabled()) {
        unmount();
        return;
      }
      const convView = findConvAuraView();
      const seatParent = convView ? convView.parentElement || convView : null;
      if (!convView || !seatParent || typeof document === 'undefined') {
        if (convAura) park();
        return;
      }

      if (convAura) {
        if (convAura.seatParent !== seatParent || !convAura.host.isConnected || !convAura.canvas.isConnected) {
          if (convAura.ro) {
            try {
              convAura.ro.disconnect();
            } catch {}
          }
          convAura.seatParent = seatParent;
          convAura.convView = convView;
          convAura.parked = false;
          seatParent.insertBefore(convAura.host, seatParent.firstChild);
          if (convAura.ro) {
            try {
              convAura.ro.observe(seatParent);
            } catch {}
          }
          const canDeferRelayout =
            !convAura.backingReleased &&
            Boolean(convAura.ro) &&
            convAura.width > 0 &&
            convAura.height > 0 &&
            typeof requestAnimationFrame === 'function' &&
            !document.hidden;
          if (!canDeferRelayout && typeof convAura.relayout === 'function') convAura.relayout();
          const nowRe = readNowMs();
          const runRe = isConvRunning();
          convAura.wasRunning = runRe;
          convAura.runStartedAt = runRe ? nowRe : 0;
          convAura.decisionHolding = false;
          convAura.unfocusedHold = false;
          convAura.sleepReason = '';
          convAura.phase = runRe ? 'running' : 'idle';
          convAura.phaseAt = runRe ? nowRe : nowRe - Math.max(0, CONV_AURA_IDLE_SLEEP_MS - 240);
          setAttrIfChanged(convAura.host, 'data-aura-phase', convAura.phase);
          convAura.wake(false);
          return;
        }
        const prevPhase = convAura.phase;
        const nextPhase = advancePhase(readNowMs());
        if (!isAB()) wb = false;
        if (isH()) {
          convAura.releaseBacking?.();
          return;
        }
        if (!convAura.sleeping && (!isMotionStandardOrUltra() || isP())) {
          convAura.wake(true);
          return;
        }
        const shouldResumeFromMotionOrVis =
          isMotionStandardOrUltra() &&
          !isP() &&
          convAura.sleeping &&
          convAura.sleepReason !== 'settled' &&
          convAura.sleepReason !== 'ambient-zero';
        if (nextPhase !== prevPhase || shouldResumeFromMotionOrVis || (!isH() && convAura.backingReleased)) {
          if (shouldResumeFromMotionOrVis && nextPhase === 'idle') {
            convAura.phaseAt = readNowMs();
          }
          convAura.sleepReason = '';
          convAura.wake(true);
        }
        return;
      }

      const host = document.createElement('div');
      host.className = 'ag-cs-conv-aura-host';
      host.setAttribute('data-ag-no-i18n', '');
      host.setAttribute('aria-hidden', 'true');
      host.style.setProperty('top', 'auto', 'important');
      host.style.setProperty('bottom', '0', 'important');
      host.style.setProperty('left', '0', 'important');
      host.style.setProperty('right', '0', 'important');
      host.style.setProperty('height', '32%', 'important');

      const glowCanvas = document.createElement('canvas');
      glowCanvas.className = 'ag-cs-conv-glow';
      host.appendChild(glowCanvas);
      seatParent.insertBefore(host, seatParent.firstChild);

      const initNow = readNowMs();
      const initRunning = isConvRunning();
      const initAwaiting = externalAwaiting !== null ? Boolean(externalAwaiting) : isAwaitingDecision();
      const initPhase = initAwaiting ? 'awaiting-decision' : initRunning ? 'running' : 'idle';
      host.setAttribute('data-aura-phase', initPhase);
      consumeFreshDomError(convView); // prime historical errors without firing false alarm on initial mount

      const state = {
        seatParent,
        convView,
        host,
        canvas: glowCanvas,
        width: -1,
        height: -1,
        dpr: 0,
        phase: initPhase,
        phaseAt: initNow,
        runStartedAt: initRunning ? initNow : 0,
        liftoffAt: 0,
        sleeping: false,
        sleepReason: '',
        backingReleased: false,
        decisionHolding: false,
        unfocusedHold: false,
        pendingErrorClear: false,
        onUserReturn: null,
        drawCount: 0,
        lastOptics: null,
        wasRunning: initRunning,
        glow: rippleCore?.mountBrandHorizonGlow
          ? rippleCore.mountBrandHorizonGlow(glowCanvas)
          : { mode: 'none', resize() {}, clear() {}, draw() {}, drawStaticSnapshot() {}, dispose() {} },
        timer: 0,
        resizeTimer: 0,
        rafId: 0,
        ro: null,
        uW: null,
        wake: null,
        refreshTheme: null,
      };

      let frameWanted = false;
      let drawnOnce = false;
      let lastGpuDrawAt = 0;
      let forceImmediateDraw = false;
      let bkRel = false;
      let pendingW = 0;
      let pendingH = 0;
      let hasPendingResize = false;
      let lastRoAt = -1;

      const RESIZE_DEBOUNCE_MS = 120;
      const RESIZE_BURST_WINDOW_MS = 180;
      const isResizing = () =>
        typeof document !== 'undefined' && document.documentElement?.getAttribute?.('data-ag-cs-resizing') === '1';

      function clearResizeTimer() {
        if (state.resizeTimer) {
          clearTimeout(state.resizeTimer);
          state.resizeTimer = 0;
        }
      }

      function flushPendingResize() {
        state.resizeTimer = 0;
        if (isDestroyed() || convAura !== state) return;
        if (isH()) {
          hasPendingResize = false;
          pendingW = pendingH = 0;
          return releaseBacking();
        }
        if (isResizing()) {
          state.resizeTimer = setTimeout(flushPendingResize, RESIZE_DEBOUNCE_MS);
          return;
        }
        if (!hasPendingResize) return;
        const tw = pendingW;
        const th = pendingH;
        hasPendingResize = false;
        pendingW = pendingH = 0;
        const prevW = state.width;
        const prevH = state.height;
        if (tw > 0 && th > 0) applySize(tw, th, true);
        else layout(true);
        if (state.width !== prevW || state.height !== prevH) wake(false);
      }

      function releaseBacking() {
        clearResizeTimer();
        hasPendingResize = false;
        pendingW = pendingH = 0;
        enterAuraSleep('hidden');
        if (bkRel && !glowCanvas.width && !glowCanvas.height) return;
        try { state.glow?.releaseBackingStore?.(); } catch {}
        glowCanvas.width = glowCanvas.height = 0;
        bkRel = state.backingReleased = true;
        drawnOnce = false;
      }

      function resizeGlow(w, h, dpr) {
        if (w <= 0 || h <= 0) return;
        try { state.glow?.resize?.(w, h, dpr); } catch {}
        if (!glowCanvas.width || !glowCanvas.height) {
          glowCanvas.width = Math.max(1, Math.round(w * dpr));
          glowCanvas.height = Math.max(1, Math.round(h * dpr));
        }
      }

      function isCosmicMode() {
        const sp = resolveSpectrum();
        const html = typeof document !== 'undefined' ? document.documentElement : null;
        return Boolean(String(sp || '').startsWith('cosmic-') || html?.getAttribute?.('data-ag-cs-palette') === 'cosmic');
      }

      function isCosmicScrimMode() {
        const html = typeof document !== 'undefined' ? document.documentElement : null;
        return Boolean(html?.getAttribute?.('data-ag-cs-palette') === 'cosmic' && html?.getAttribute?.('data-ag-cosmic-bg') === 'scrim');
      }

      function isPixelRainbowMode() {
        const sp = resolveSpectrum();
        const html = typeof document !== 'undefined' ? document.documentElement : null;
        if (String(sp || '').startsWith('cosmic-') || html?.getAttribute?.('data-ag-cs-palette') === 'cosmic') return true;
        const isRb = sp === 'rainbow' || (sp === undefined && html?.getAttribute?.('data-ag-cs-accent') === 'rainbow');
        return Boolean(isRb && html?.getAttribute?.('data-ag-rainbow-style') === 'pixel');
      }

      function applySize(w, parentH, isExact = false) {
        if (isH()) return releaseBacking();
        const isCos = isCosmicMode();
        const scrimMode = isCosmicScrimMode();
        const sp = resolveSpectrum();
        const isOptPal = sp === 'silk' || sp === 'champagne';
        const rw = Math.max(0, Number(w || 0));
        const rph = Math.max(0, Number(parentH || 0));
        const hRatio = (isCos || scrimMode) ? 1 : isOptPal ? 0.5 : CONV_AURA_HEIGHT_RATIO;
        const h = rph > 0 ? Math.max(isOptPal ? 260 : 1, Math.round(rph * hRatio)) : 0;
        const pxMode = isPixelRainbowMode();
        if (pxMode && !isCos) setAttrIfChanged(glowCanvas, 'data-ag-rainbow-pixel', '1');
        else if (glowCanvas.hasAttribute?.('data-ag-rainbow-pixel')) glowCanvas.removeAttribute('data-ag-rainbow-pixel');
        if (isCos) setAttrIfChanged(host, 'data-ag-cosmic-full', '1');
        else if (host.hasAttribute?.('data-ag-cosmic-full')) host.removeAttribute('data-ag-cosmic-full');
        if (host.style) {
          if (isCos) {
            if (host.style.top !== '0px' && host.style.top !== '0') host.style.top = '0';
            if (host.style.height !== '100%') host.style.height = '100%';
          } else {
            if (host.style.top) host.style.top = '';
            if (host.style.height && host.style.height === '100%') host.style.height = '';
          }
        }
        if (scrimMode) setAttrIfChanged(host, 'data-ag-cosmic-scrim', '1');
        else if (host.hasAttribute?.('data-ag-cosmic-scrim')) host.removeAttribute('data-ag-cosmic-scrim');
        const rawDpr = (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1;
        const dpr = (isOptPal || isCos)
          ? Math.min(rawDpr, 2)
          : pxMode
          ? 1
          : rippleCore?.resolveHorizonDpr
          ? rippleCore.resolveHorizonDpr(rawDpr, 0.72)
          : Math.min(rawDpr, 1) * 0.72;
        const wi = Math.round(rw);
        const need = bkRel || (wi > 0 && h > 0 && (!glowCanvas.width || !glowCanvas.height));
        if (!need && wi === state.width && h === state.height && dpr === state.dpr) return;
        let gw = isExact ? rw : wi;
        let gh = isExact ? rph * hRatio : h;
        if (isCos && !isExact && Math.abs(dpr - Math.round(dpr)) > 0.01) {
          const spEl = state.seatParent || seatParent;
          if (typeof spEl?.getBoundingClientRect === 'function') {
            const hr = spEl.getBoundingClientRect();
            if (hr && hr.width > 0 && hr.height > 0) { gw = hr.width; gh = hr.height; }
          }
        }
        state.width = wi;
        state.height = h;
        state.dpr = dpr;
        state._rect = null;
        bkRel = state.backingReleased = drawnOnce = false;
        resizeGlow(gw, gh, dpr);
      }

      function layout(forceRead = false) {
        if (isH()) return releaseBacking();
        if (!forceRead && !bkRel && state.ro && state.width > 0 && state.height > 0) return;
        const sp = state.seatParent || seatParent, cv = state.convView || convView;
        const w = sp?.clientWidth || cv?.clientWidth || 0, parentH = sp?.clientHeight || cv?.clientHeight || 0;
        if (w > 0 && parentH > 0) applySize(w, parentH);
        else if (bkRel && state.width > 0 && state.height > 0) {
          bkRel = state.backingReleased = drawnOnce = false;
          resizeGlow(state.width, state.height, state.dpr || 0.72);
        } else if (!bkRel) applySize(w, parentH);
      }

      function enterAuraSleep(reason = 'settled') {
        if (state.timer) {
          clearTimeout(state.timer);
          state.timer = 0;
        }
        if (state.rafId && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
        frameWanted = false;
        state.sleeping = true;
        state.sleepReason = reason;
        setAttrIfChanged(host, 'data-aura-sleep', '1');
      }

      function drawNow(now) {
        state.rafId = 0;
        frameWanted = false;
        if (isDestroyed() || convAura !== state) return;
        if (isH()) { releaseBacking(); return; }

        const ambient = resolveAmbient();
        if (ambient <= 0) {
          if (glowCanvas.width > 0 && glowCanvas.height > 0) {
            try { state.glow?.clear?.(); } catch {}
          }
          state.lastOptics = fillOptics(OPTICS_BUF, 0, 0.08, 0, 0, 0, 'none', 0);
          enterAuraSleep('ambient-zero');
          return;
        }

        const allowLivingFlow = isMotionStandardOrUltra() && !isP();
        const liftElapsed = state.liftoffAt > 0 ? now - state.liftoffAt : -1;
        const inLiftoffEbb = allowLivingFlow && liftElapsed >= 0 && liftElapsed < 520;
        if (state.liftoffAt > 0 && !inLiftoffEbb) {
          state.liftoffAt = 0;
        }
        const spectrum = resolveSpectrum();
        const isOptPal = spectrum === 'silk' || spectrum === 'champagne';
        const isCosmic = String(spectrum || '').startsWith('cosmic-');
        const clickDur = isOptPal ? 2400 : isCosmic ? 1260 : 880;
        const clickElapsed = state.clickAt > 0 ? Math.max(0, now - state.clickAt) : -1;
        const inClickRipple = allowLivingFlow && clickElapsed >= 0 && clickElapsed < clickDur;
        if (state.clickAt > 0 && clickElapsed >= clickDur) {
          state.clickAt = 0;
        }

        const prevPhaseBeforeAdv = state.phase;
        const phase = advancePhase(now, true);
        const phaseJustChanged = phase !== prevPhaseBeforeAdv;
        const dark = isDarkTheme();

        let opt = computeConvAuraOptics(phase, state.phaseAt, now, dark, state.wasRunning, OPTICS_BUF);
        if (isOptPal) {
          const dtOpt = state.optLastAt > 0 ? Math.min(0.05, Math.max(0.001, (now - state.optLastAt) / 1000)) : 0.016;
          state.optLastAt = now;
          const busyNow = phase === 'start' || phase === 'running';
          const spdTgt = busyNow ? 2.45 : 1.0;
          state.optSpeed = (state.optSpeed || 1.0) + (spdTgt - (state.optSpeed || 1.0)) * Math.min(1, dtOpt * 3.2);
          state.optPtrW = (state.optPtrW || 0) + ((state.optPtrOn ? 1 : 0) - (state.optPtrW || 0)) * Math.min(1, dtOpt * 6);
          opt.strength = 1;
          opt.reach = 1;
          opt.surge = 0;
          opt.speed = state.optSpeed;
          opt.frameMs = 16;
        } else if (inLiftoffEbb) {
          const p = Math.max(0, Math.min(1, liftElapsed / 520));
          const ease = 1 - Math.pow(1 - p, 2.25);
          const endStr = dark ? 0.31 : 0.64;
          opt = fillOptics(
            OPTICS_BUF,
            0.92 + (endStr - 0.92) * ease,
            scaleConvReach(0.31 + (0.22 - 0.31) * ease),
            0.78 + (0.70 - 0.78) * ease,
            0.38 * (1 - ease),
            1.65 + (1.45 - 1.65) * ease,
            'none',
            16
          );
        } else if (inClickRipple) {
          const p = Math.max(0, Math.min(1, clickElapsed / clickDur));
          const s = Math.sin(p * Math.PI) * (1 - 0.22 * p);
          if (!isCosmic) {
            opt.strength = Math.min(1, opt.strength + (dark ? 0.34 : 0.30) * s);
            opt.reach = Math.min(0.95, opt.reach + scaleConvReach(0.09 * s));
            opt.prism = Math.min(1, Math.max(opt.prism, 0.78 * s));
            opt.surge = Number((opt.surge + 0.56 * s).toFixed(4));
            opt.speed = Number(Math.max(opt.speed, 0.95 + 1.45 * s).toFixed(4));
          }
          opt.frameMs = 16;
        }

        if (isCosmic) {
          if (isCosmicScrimMode()) {
            opt.reach = 0.90;
            opt.strength = Math.min(0.44, Math.max(0.24, opt.strength));
          } else {
            opt.reach = Math.min(0.68, opt.reach);
          }
        }

        // Split-Rate 300Hz VSync throttle; on real WebGL2 with explicit targetFps (minGap>0), drive smooth VSync 60fps for active phases and ~30fps (33ms) for pre-sleep settling phases
        const isGpuGlow = Boolean(state.glow && state.glow.mode === 'webgl2');
        const minGap = isGpuGlow && typeof getMinFrameGapMs === 'function' ? Number(getMinFrameGapMs() || 0) : 0;
        const smoothGpu = isGpuGlow && minGap > 0;
        const isPreSleepPhase = !isOptPal && !inLiftoffEbb && !inClickRipple && (phase === 'idle' || phase === 'awaiting-decision' || phase === 'long-task-complete');
        const smoothActiveGpu = smoothGpu && !isPreSleepPhase;
        const smoothPreSleep = smoothGpu && isPreSleepPhase;
        const isBurstTransient = inLiftoffEbb || inClickRipple || phase === 'start';
        const schedFrameMs = isOptPal
          ? minGap
          : smoothPreSleep
          ? Math.max(33, minGap)
          : smoothActiveGpu
          ? Math.max(isCosmic && !inClickRipple ? 33 : 16, minGap)
          : (phase === 'idle' ? Math.max(160, opt.frameMs || 160) : opt.frameMs || 32);
        const burstGap = Math.max(minGap, inLiftoffEbb ? 16 : 20);
        const effectiveMinGap = isOptPal
          ? Math.max(0, minGap - 2)
          : smoothPreSleep
          ? Math.max(31, schedFrameMs - 2)
          : smoothActiveGpu
          ? Math.max(isCosmic && !inClickRipple ? 31 : 15, minGap)
          : isBurstTransient
          ? burstGap
          : Math.max(minGap, Math.max(0, schedFrameMs - 2));

        const phaseElapsed = now - state.phaseAt;
        const settleDecisionHold = !isOptPal && allowLivingFlow && phase === 'awaiting-decision' && !inClickRipple && phaseElapsed >= CONV_AURA_DECISION_BREATH_MS;
        const settleErrorZero = Boolean(state.pendingErrorClear) || (phase === 'error-halted' && phaseElapsed >= CONV_AURA_ERROR_MS);
        const settleLongComplete = !isOptPal && allowLivingFlow && phase === 'long-task-complete' && !inClickRipple && phaseElapsed >= CONV_AURA_LONG_COMPLETE_MS;
        const settleIdleSleep = !isOptPal && allowLivingFlow && phase === 'idle' && !inLiftoffEbb && !inClickRipple && phaseElapsed >= CONV_AURA_IDLE_SLEEP_MS;

        const bypassThrottle =
          forceImmediateDraw || phaseJustChanged || !drawnOnce || settleDecisionHold || settleErrorZero || settleLongComplete || settleIdleSleep;
        forceImmediateDraw = false;

        if (!bypassThrottle && allowLivingFlow && effectiveMinGap > 0 && lastGpuDrawAt > 0 && now - lastGpuDrawAt < effectiveMinGap) {
          if (smoothActiveGpu || isOptPal) { wake(false); return; }
          const rem = Math.max(4, Math.ceil(effectiveMinGap - (now - lastGpuDrawAt)));
          clearTimeout(state.timer);
          state.timer = setTimeout(() => wake(false), rem);
          return;
        }

        lastGpuDrawAt = now;
        layout();
        const hasBuf = state.width > 0 && state.height > 0 && glowCanvas.width > 0 && glowCanvas.height > 0;
        const optMeta = (isOptPal || isCosmic)
          ? { ptrX: state.optPtrX ?? 0.5, ptrW: state.optPtrW || 0, clickX: state.clickX ?? 0.5, clickY: state.clickY ?? 0.24, clickAge: inClickRipple ? clickElapsed / 1000 : -1 }
          : null;
        const paint = (o, st) => {
          if (!hasBuf) return;
          if (st) state.glow?.invalidate?.();
          invokeConvGlowDraw(state.glow, now, dark, st, o, ambient, spectrum, optMeta);
          state.drawCount += 1;
          drawnOnce = true;
        };

        if (settleErrorZero) {
          state.pendingErrorClear = false;
          if (glowCanvas.width > 0 && glowCanvas.height > 0) try { state.glow?.clear?.(); } catch {}
          state.phase = 'idle';
          state.phaseAt = now - CONV_AURA_IDLE_SLEEP_MS;
          setAttrIfChanged(host, 'data-aura-phase', 'idle');
          opt.strength = opt.surge = opt.speed = 0;
          state.lastOptics = opt;
          return enterAuraSleep();
        }

        if (settleDecisionHold) {
          const holdOpt = fillOptics(OPTICS_BUF, dark ? 0.22 : 0.42, scaleConvReach(0.18), 0.30, 0, 0, 'awaiting-decision', 0);
          if (isCosmicScrimMode()) { holdOpt.reach = 0.90; holdOpt.strength = Math.min(0.44, Math.max(0.24, holdOpt.strength)); }
          state.lastOptics = holdOpt;
          state.decisionHolding = true;
          paint(holdOpt, true);
          return enterAuraSleep();
        }

        if (settleLongComplete) {
          if (!checkWindowFocused()) {
            const jadeHoldOpt = fillOptics(OPTICS_BUF, dark ? 0.16 : 0.30, scaleConvReach(0.17), 0.24, 0, 0, 'long-task-complete', 0);
            if (isCosmicScrimMode()) { jadeHoldOpt.reach = 0.90; jadeHoldOpt.strength = Math.min(0.44, Math.max(0.24, jadeHoldOpt.strength)); }
            state.lastOptics = jadeHoldOpt;
            state.unfocusedHold = true;
            paint(jadeHoldOpt, true);
            attachFocusWakeListeners(state);
            return enterAuraSleep('settled');
          }
          state.phase = 'idle';
          state.phaseAt = now - CONV_AURA_IDLE_SLEEP_MS;
          setAttrIfChanged(host, 'data-aura-phase', 'idle');
          const idleSnapOpt = computeConvAuraOptics('idle', state.phaseAt, now, dark, false, OPTICS_BUF);
          if (isCosmicScrimMode()) { idleSnapOpt.reach = 0.90; idleSnapOpt.strength = Math.min(0.44, Math.max(0.24, idleSnapOpt.strength)); }
          state.lastOptics = idleSnapOpt;
          paint(idleSnapOpt, true);
          return enterAuraSleep();
        }

        const still = !allowLivingFlow || settleIdleSleep;
        state.lastOptics = opt;
        paint(opt, still);

        if (isDestroyed() || !allowLivingFlow || settleIdleSleep) {
          const reason = !allowLivingFlow ? (isP() ? 'hidden' : 'motion-still') : 'settled';
          enterAuraSleep(reason);
          return;
        }

        state.sleeping = false;
        state.sleepReason = '';
        if (host.hasAttribute('data-aura-sleep')) host.removeAttribute('data-aura-sleep');

        let nextDelay = isBurstTransient ? burstGap : schedFrameMs;
        if (inLiftoffEbb) {
          nextDelay = Math.min(nextDelay, Math.max(8, 520 - liftElapsed + 4));
        } else if (phase === 'start') {
          nextDelay = Math.min(nextDelay, Math.max(16, CONV_AURA_START_MS - phaseElapsed + 4));
        } else if (phase === 'complete') {
          nextDelay = Math.min(nextDelay, Math.max(16, CONV_AURA_COMPLETE_MS - phaseElapsed + 4));
        } else if (phase === 'awaiting-decision') {
          nextDelay = Math.min(nextDelay, Math.max(16, CONV_AURA_DECISION_BREATH_MS - phaseElapsed + 4));
        } else if (phase === 'error-halted') {
          nextDelay = Math.min(nextDelay, Math.max(16, CONV_AURA_ERROR_MS - phaseElapsed + 4));
        } else if (phase === 'long-task-complete') {
          nextDelay = Math.min(nextDelay, Math.max(16, CONV_AURA_LONG_COMPLETE_MS - phaseElapsed + 4));
        } else if (phase === 'idle') {
          nextDelay = Math.min(nextDelay, Math.max(20, CONV_AURA_IDLE_SLEEP_MS - phaseElapsed + 4));
        }
        clearTimeout(state.timer);
        if (smoothActiveGpu) { wake(false); return; }
        state.timer = setTimeout(() => wake(false), nextDelay);
      }

      function wake(immediate = false) {
        if (state.timer) { clearTimeout(state.timer); state.timer = 0; }
        if (isDestroyed() || convAura !== state) return;
        if (isH()) return releaseBacking();
        if (bkRel) layout(true);
        if (isP()) {
          if (!drawnOnce && glowCanvas.width > 0 && glowCanvas.height > 0) { forceImmediateDraw = true; drawNow(readNowMs()); }
          return enterAuraSleep('hidden');
        }
        if (immediate) {
          if (state.rafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(state.rafId); state.rafId = 0; }
          frameWanted = false;
          forceImmediateDraw = true;
          return drawNow(readNowMs());
        }
        if (frameWanted) return;
        frameWanted = true;
        if (typeof requestAnimationFrame === 'function') state.rafId = requestAnimationFrame(drawNow);
        else drawNow(readNowMs());
      }

      state.wake = wake;
      state.releaseBacking = releaseBacking;
      state.relayout = () => { if (!bkRel) state.width = state.height = -1; drawnOnce = false; layout(true); };
      state.refreshTheme = () => {
        state.glow?.invalidate?.();
        if (isH()) return releaseBacking();
        state._rect = null;
        if (bkRel) layout(true);
        else if (state.width > 0 && state.height > 0) {
          const sp = state.seatParent || seatParent;
          const spMode = resolveSpectrum();
          const hRat = (host.hasAttribute('data-ag-cosmic-full') || host.hasAttribute('data-ag-cosmic-scrim') || isCosmicMode()) ? 1 : (spMode === 'silk' || spMode === 'champagne') ? 0.5 : CONV_AURA_HEIGHT_RATIO;
          const pH = sp?.clientHeight || Math.round(state.height / hRat);
          applySize(state.width, pH);
        }
        if (state.decisionHolding || state.unfocusedHold || state.sleepReason === 'settled') { forceImmediateDraw = true; drawNow(readNowMs()); }
        else { state.sleepReason = ''; wake(true); }
      };
      const onVis = () => {
        if (isH()) return releaseBacking();
        const r = bkRel;
        if (r) { layout(true); state.glow?.invalidate?.(); }
        if (!isP()) { if (r || state.sleepReason === 'hidden') { state.sleepReason = ''; wake(true); } }
        else {
          if (r && !drawnOnce && glowCanvas.width > 0 && glowCanvas.height > 0) { forceImmediateDraw = true; drawNow(readNowMs()); }
          enterAuraSleep('hidden');
        }
      };
      const onBlur = () => { wb = true; enterAuraSleep('hidden'); };
      const onFocus = () => { wb = false; onVis(); };
      document.addEventListener('visibilitychange', onVis);
      const wRef = typeof window !== 'undefined' ? window : null;
      wRef?.addEventListener?.('blur', onBlur);
      wRef?.addEventListener?.('focus', onFocus);
      let bMo = null;
      if (typeof MutationObserver === 'function' && document.documentElement) {
        try {
          bMo = new MutationObserver(() => { if (!isAB()) wb = false; onVis(); });
          bMo.observe(document.documentElement, { attributes: true, attributeFilter: [WB] });
        } catch {}
      }
      state.uW = () => {
        if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis);
        wRef?.removeEventListener?.('blur', onBlur);
        wRef?.removeEventListener?.('focus', onFocus);
        bMo?.disconnect();
      };

      if (typeof ResizeObserver === 'function') {
        state.ro = new ResizeObserver((entries) => {
          if (isH()) return releaseBacking();
          const cr = entries && entries[0] && entries[0].contentRect;
          const hasCr = Boolean(cr && cr.width > 0 && cr.height > 0);
          const nextW = hasCr ? Number(cr.width) : 0;
          const nextH = hasCr ? Number(cr.height) : 0;
          const now = readNowMs();
          const hasLiveBuf = !bkRel && state.width > 0 && state.height > 0 && glowCanvas.width > 0 && glowCanvas.height > 0;
          const defer = hasLiveBuf && (isResizing() || hasPendingResize || (lastRoAt >= 0 && now - lastRoAt <= RESIZE_BURST_WINDOW_MS));
          lastRoAt = now;
          if (defer) {
            hasPendingResize = true;
            if (hasCr) {
              pendingW = nextW;
              pendingH = nextH;
            } else {
              pendingW = pendingH = 0;
            }
            clearResizeTimer();
            state.resizeTimer = setTimeout(flushPendingResize, RESIZE_DEBOUNCE_MS);
            return;
          }
          clearResizeTimer();
          hasPendingResize = false;
          pendingW = pendingH = 0;
          const prevW = state.width;
          const prevH = state.height;
          if (hasCr) {
            applySize(nextW, nextH, true);
          } else {
            layout(true);
          }
          if (state.width !== prevW || state.height !== prevH) wake(false);
        });
        state.ro.observe(seatParent);
      }

      convAura = state;
      layout(true);
      wake(true);
    }

    function triggerStart() {
      if (isDestroyed() || !isHomeRippleEnabled()) return;
      if (!convAura) sync();
      if (!convAura) return;
      const now = readNowMs();
      detachFocusWakeListeners(convAura);
      convAura.decisionHolding = false;
      convAura.unfocusedHold = false;
      convAura.sleepReason = '';
      if (!convAura.runStartedAt) convAura.runStartedAt = now;
      if (convAura.phase !== 'start' || now - convAura.phaseAt > 240) {
        convAura.phase = 'start';
        convAura.phaseAt = now;
        setAttrIfChanged(convAura.host, 'data-aura-phase', 'start');
      }
      convAura.wake(true);
    }

    function triggerLiftoffEbb(now = readNowMs()) {
      if (!convAura) sync();
      if (convAura) {
        convAura.liftoffAt = now;
        convAura.sleepReason = '';
        convAura.wake(true);
      }
    }

    function mapHostX(rawVal, isClientPx) {
      if (!Number.isFinite(rawVal)) return { nx: 0.5, inside: false };
      if (!isClientPx) return { nx: Math.max(0.06, Math.min(0.94, rawVal)), inside: true };
      const now = readNowMs();
      if (!convAura?._rect || convAura._rect.width < 1 || now - (convAura._rectAt || 0) > 500) {
        const el = convAura?.host || convAura?.seatParent;
        if (el && typeof el.getBoundingClientRect === 'function') {
          convAura._rect = el.getBoundingClientRect();
          convAura._rectAt = now;
        }
      }
      const r = convAura?._rect;
      if (r && r.width > 1) {
        const rel = (rawVal - r.left) / r.width;
        return { nx: Math.max(0.06, Math.min(0.94, rel)), inside: rel >= 0 && rel <= 1 };
      }
      const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
      return { nx: Math.max(0.06, Math.min(0.94, rawVal / Math.max(1, vw))), inside: true };
    }

    function triggerClickRipple(now = readNowMs(), clickX = 0.5, isClientPx = false, clickY = NaN) {
      if (isDestroyed() || !isHomeRippleEnabled()) return;
      if (!convAura) sync();
      if (convAura) {
        const sp = resolveSpectrum();
        const isOpt = sp === 'silk' || sp === 'champagne';
        const isCos = String(sp || '').startsWith('cosmic-') || (typeof document !== 'undefined' && document.documentElement?.getAttribute?.('data-ag-cs-palette') === 'cosmic');
        const mapped = mapHostX(clickX, isClientPx);
        const r = convAura._rect;
        if (isCos && isClientPx && (!mapped.inside || (r && r.height > 1 && (clickY < r.top - 8 || clickY > r.bottom + 8)))) return;
        let ny = 0.24;
        if (Number.isFinite(clickY)) {
          if (isClientPx && r && r.height > 1) {
            ny = isCos
              ? Math.max(0.02, Math.min(0.98, 1 - (clickY - r.top) / r.height))
              : (clickY < r.top ? 0.24 : Math.max(0.06, Math.min(0.94, 1 - (clickY - r.top) / r.height)));
          } else if (!isClientPx) {
            ny = Math.max(0.02, Math.min(0.98, clickY));
          }
        }
        convAura.clickAt = now;
        convAura.clickX = isCos && isClientPx && r && r.width > 1 ? Math.max(0.02, Math.min(0.98, (clickX - r.left) / r.width)) : mapped.nx;
        convAura.clickY = ny;
        convAura.sleepReason = '';
        if (!isOpt || convAura.sleeping) convAura.wake(!isOpt);
      }
    }

    function setAmbientIntensity(val) {
      overrideAmbient = val === null || val === undefined ? null : clamp01(val, 1);
      if (convAura) {
        convAura.sleepReason = '';
        convAura.wake(true);
      }
    }

    function setSpectrumMode(mode) {
      overrideSpectrum = mode === null || mode === undefined ? null : String(mode);
      if (convAura && typeof convAura.refreshTheme === 'function') {
        convAura.refreshTheme();
      }
    }

    function setSemanticState(patch = {}) {
      if (!patch || typeof patch !== 'object') return;
      if ('awaitingDecision' in patch) {
        externalAwaiting = patch.awaitingDecision === null ? null : Boolean(patch.awaitingDecision);
      }
      if (patch.hasError === true) {
        externalErrorPending = true;
      }
      if (convAura) {
        const prev = convAura.phase;
        const next = advancePhase(readNowMs());
        if (next !== prev || externalErrorPending) {
          convAura.sleepReason = '';
          convAura.wake(true);
        }
      }
    }

    function triggerErrorHalted(now = readNowMs()) {
      externalErrorPending = true;
      if (!convAura) sync();
      if (convAura) {
        advancePhase(now);
        convAura.wake(true);
      }
    }

    function triggerLongTaskComplete(now = readNowMs()) {
      if (!convAura) sync();
      if (convAura) {
        detachFocusWakeListeners(convAura);
        convAura.wasRunning = false;
        convAura.runStartedAt = 0;
        convAura.decisionHolding = false;
        convAura.unfocusedHold = false;
        convAura.sleepReason = '';
        convAura.phase = 'long-task-complete';
        convAura.phaseAt = now;
        setAttrIfChanged(convAura.host, 'data-aura-phase', 'long-task-complete');
        convAura.wake(true);
      }
    }

    function refreshTheme() {
      if (convAura && typeof convAura.refreshTheme === 'function') convAura.refreshTheme();
    }

    function wake(immediate = false) {
      if (convAura && typeof convAura.wake === 'function') convAura.wake(immediate);
    }

    function setPointer(val, on, isClientPx = false) {
      if (!convAura) return;
      if (!on) { convAura.optPtrOn = 0; return; }
      const mapped = mapHostX(val, isClientPx);
      convAura.optPtrX = mapped.nx;
      convAura.optPtrOn = mapped.inside ? 1 : 0;
    }

    function getInstance() {
      return convAura;
    }

    return {
      prime,
      sync,
      unmount,
      wake,
      triggerStart,
      triggerLiftoffEbb,
      triggerClickRipple,
      setPointer,
      advancePhase,
      refreshTheme,
      setAmbientIntensity,
      setSpectrumMode,
      setSemanticState,
      triggerErrorHalted,
      triggerLongTaskComplete,
      getInstance,
    };
  }

  G.__agPrismConvAura = {
    CONV_AURA_HEIGHT_RATIO,
    CONV_AURA_IDLE_SLEEP_MS,
    CONV_AURA_DECISION_BREATH_MS,
    CONV_AURA_ERROR_MS,
    CONV_AURA_LONG_TASK_THRESHOLD_MS,
    CONV_AURA_LONG_COMPLETE_MS,
    isConvRunning,
    isAwaitingDecision,
    computeConvAuraOptics,
    createConvAuraController,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
