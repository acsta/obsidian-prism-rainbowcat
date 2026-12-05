// Obsidian Prism — FastDOM Smooth Typing Caret Engine
// Extracted from ui-runtime.js: separates measure & mutate phases with zero forced layout reflow.

(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : window);
  if (!G) return;

  const A_VIS = 'data-ag-cs-caret-visible';
  const A_EMP = 'data-ag-cs-caret-empty';
  const A_TYP = 'data-ag-cs-caret-typing';
  const A_HST = 'data-ag-cs-caret-host';
  const A_SM = 'data-ag-cs-smooth-caret';
  const C_CLS = 'ag-cs-smooth-caret';
  const C_SEL = '.' + C_CLS;
  const ED_SEL = '[data-testid="agent-input-box"] [contenteditable="true"]';

  const isFn = (v) => typeof v === 'function';
  const raf = (fn) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : 0);
  const caf = (id) => {
    if (id && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
  };
  const st = (fn, ms) => (typeof setTimeout === 'function' ? setTimeout(fn, ms) : null);
  const clrTm = (id) => {
    if (id && typeof clearTimeout === 'function') clearTimeout(id);
  };
  const okRect = (r) => Boolean(r && r.height > 0 && (r.left > 0 || r.top > 0 || r.right > 0));
  const rEdge = (r) => (Number.isFinite(r.right) ? r.right : r.left + (r.width || 0));
  const rmAttr = (el, a) => {
    if (el.hasAttribute(a)) el.removeAttribute(a);
  };
  const getBcr = (n) => (isFn(n?.getBoundingClientRect) ? n.getBoundingClientRect() : null);

  function snapDevicePx(value, dpr = 1) {
    const v = Number(value) || 0;
    const d = Number.isFinite(Number(dpr)) && Number(dpr) > 0 ? Math.min(4, Number(dpr)) : 1;
    return +(Math.round(v * d) / d).toFixed(3);
  }

  function createSmoothCaretController({ isDestroyed, isEnabled, setAttrIfChanged, runGuardedMut }) {
    let caretTypingTimer = null;
    let caretSettleTimer = null;
    let caretRaf = 0;
    let pendingCaretTyping = false;
    let pendingCaretRefreshMetrics = false;
    let pendingCaretScroll = false;
    let pendingCaretForce = false;
    let pendingCaretSettle = false;
    let editorMetricsEpoch = 1;
    let cachedEditors = [];
    let lastEditorScanAt = 0;
    const editorMetricsCache = new WeakMap();
    let emptyCaretProbeCache = new WeakMap();
    const caretPrevState = new WeakMap();
    const caretNodeCache = new WeakMap();
    const selectionSigCache = new WeakMap();

    const clrSettle = () => {
      clrTm(caretSettleTimer);
      caretSettleTimer = null;
    };

    const scheduleSettle = () => {
      caretSettleTimer = st(() => {
        caretSettleTimer = null;
        if (!isDestroyed() && isEnabled()) sync(false, false, true, true);
      }, 48);
    };

    const cancelRaf = () => {
      caf(caretRaf);
      caretRaf = 0;
    };

    const teardown = () => {
      clrTm(caretTypingTimer);
      caretTypingTimer = null;
      clrSettle();
      cancelRaf();
      pendingCaretTyping = pendingCaretRefreshMetrics = pendingCaretScroll = pendingCaretForce = pendingCaretSettle = false;
      cachedEditors = [];
      lastEditorScanAt = 0;
      if (typeof document === 'undefined') return;
      document.querySelectorAll(C_SEL).forEach((n) => n.remove());
      document.querySelectorAll(`[${A_SM}]`).forEach((n) => n.removeAttribute(A_SM));
      document.querySelectorAll(`[${A_HST}]`).forEach((n) => n.removeAttribute(A_HST));
    };

    const bumpMetricsEpoch = () => {
      editorMetricsEpoch += 1;
      lastEditorScanAt = 0;
      emptyCaretProbeCache = new WeakMap();
    };

    const getCachedEditorMetrics = (ed, forceRefresh = false) => {
      let rec = editorMetricsCache.get(ed);
      if (rec && !forceRefresh && rec.e === editorMetricsEpoch) return rec;
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(ed) : null;
      const padL = parseFloat(cs?.paddingLeft || '8') || 8;
      const padT = parseFloat(cs?.paddingTop || '8') || 8;
      const fontSize = parseFloat(cs?.fontSize || '14') || 14;
      const lineH = parseFloat(cs?.lineHeight || '22') || fontSize * 1.5 || 22;
      const h = Math.max(16, Math.min(24, Math.round(fontSize * 1.28)));
      const y = padT + Math.max(0, Math.round((Math.max(16, Math.min(28, lineH)) - h) / 2));
      rec = { l: padL, h, y, r: cs?.direction === 'rtl', e: editorMetricsEpoch };
      editorMetricsCache.set(ed, rec);
      return rec;
    };

    const probeTextEdge = (node, offset, toRight) => {
      if (!node || typeof document === 'undefined' || !isFn(document.createRange)) return null;
      const val = typeof node.nodeValue === 'string' ? node.nodeValue : '';
      const len = val.length;
      if (!len) return null;
      let a;
      let b;
      if (toRight) {
        if (offset <= 0 || offset > len) return null;
        a = offset - 1;
        b = offset;
        const c = val.charCodeAt(a);
        if (c >= 0xdc00 && c <= 0xdfff && a > 0) a -= 1;
      } else {
        if (offset < 0 || offset >= len) return null;
        a = offset;
        b = offset + 1;
        const c = val.charCodeAt(a);
        if (c >= 0xd800 && c <= 0xdbff && b < len) b += 1;
      }
      const code = val.charCodeAt(a);
      if (code === 10 || code === 13 || code === 8203) return null;
      try {
        const rg = document.createRange();
        rg.setStart(node, a);
        rg.setEnd(node, b);
        const rs = isFn(rg.getClientRects) ? rg.getClientRects() : null;
        const r = rs && rs.length > 0 ? rs[toRight ? rs.length - 1 : 0] : getBcr(rg);
        return okRect(r) ? r : null;
      } catch {
        return null;
      }
    };

    const getElEdgeRect = (el, toRight, gh) => {
      if (!el) return null;
      const rs = isFn(el.getClientRects) ? el.getClientRects() : null;
      let r = null;
      if (rs && rs.length > 0) {
        for (let i = toRight ? rs.length - 1 : 0; toRight ? i >= 0 : i < rs.length; i += toRight ? -1 : 1) {
          if (rs[i] && rs[i].height > 0) {
            r = rs[i];
            break;
          }
        }
      }
      if (!r) r = getBcr(el);
      if (!okRect(r)) return null;
      const height = Math.min(gh, r.height || gh);
      return {
        collapsed: true,
        left: toRight ? rEdge(r) : r.left,
        top: r.height > gh + 2 ? r.top + (r.height - gh) / 2 : r.top,
        height,
      };
    };

    const probeChild = (n, toR, gh) => {
      if (!n || n.nodeName === 'BR') return null;
      if (n.nodeType === 3) {
        const pr = probeTextEdge(n, toR ? (n.nodeValue || '').length : 0, toR);
        return pr ? { collapsed: true, left: toR ? rEdge(pr) : pr.left, top: pr.top, height: pr.height } : null;
      }
      return n.nodeType === 1 ? getElEdgeRect(n, toR, gh) : null;
    };

    const getTextSig = (ed, fNode) => {
      let nodeSig;
      if (fNode && typeof fNode.nodeValue === 'string') {
        const v = fNode.nodeValue;
        const n = v.length;
        if (n <= 256) nodeSig = v;
        else {
          const mid = (n - 64) >> 1;
          nodeSig = `${n}:${v.slice(0, 64)}|${v.slice(mid, mid + 64)}|${v.slice(n - 64)}`;
        }
      } else {
        nodeSig = typeof ed.firstChild?.textContent === 'string' ? ed.firstChild.textContent.length : (ed.textContent || '').length;
      }
      const p = fNode && fNode !== ed ? fNode.parentNode : null;
      const g = p && p !== ed ? p.parentNode : null;
      const blk = g && g !== ed ? g : p;
      const bLen = typeof blk?.textContent === 'string' ? blk.textContent.length : -1;
      return `${p?.childNodes?.length ?? -1}:${g?.childNodes?.length ?? -1}:${bLen}:${nodeSig}`;
    };

    const measureEditorCaretBox = (ed, refreshMetrics = false) => {
      if (!ed) return null;
      const edRect = ed.getBoundingClientRect();
      const { l: padL, h: estGlyphH, y: estEmptyTopOffset, r: isRtl } = getCachedEditorMetrics(ed, refreshMetrics);

      const checkScrollBounds = (box) => {
        if (!box || !box.collapsed) return box;
        if ((ed.scrollHeight || 0) > (ed.clientHeight || 0) + 2 && edRect.height > 0) {
          if (box.top < edRect.top - 4 || box.top + box.height > edRect.bottom + 6) return { collapsed: false };
        }
        return box;
      };
      const mkBox = (left, top, height) => checkScrollBounds({ collapsed: true, left, top, height });

      const cacheEmptyProbe = (boxRect) => {
        if (boxRect && boxRect.height > 0 && boxRect.height < 36 && edRect.height > 0) {
          emptyCaretProbeCache.set(ed, {
            x: boxRect.left - edRect.left,
            y: boxRect.top - edRect.top,
            h: boxRect.height,
            e: editorMetricsEpoch,
          });
        }
      };

      if (typeof document !== 'undefined' && isFn(document.getSelection)) {
        const sel = document.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = isFn(sel.getRangeAt) ? sel.getRangeAt(0) : null;
          const isCol0 = range && typeof range.collapsed === 'boolean' ? range.collapsed : Boolean(sel.isCollapsed);
          if (!isCol0) return { collapsed: false };
          if (range && ed.contains && ed.contains(range.startContainer)) {
            const sc = range.startContainer;
            const so = range.startOffset;
            const rects = isFn(range.getClientRects) ? range.getClientRects() : [];
            const r0 = rects && rects.length > 0 ? rects[rects.length - 1] : getBcr(range);
            if (r0 && r0.height > 0 && (r0.left > 0 || r0.top > 0)) {
              let left = r0.left;
              if (!isRtl && sc?.nodeType === 3 && so > 0) {
                const cc = typeof sc.nodeValue === 'string' ? sc.nodeValue.charCodeAt(so - 1) : 0;
                if (!(cc >= 0x0590 && cc <= 0x08ff) && !(cc >= 0xfb1d && cc <= 0xfefc)) {
                  const pr = probeTextEdge(sc, so, true);
                  if (
                    pr &&
                    pr.width > 0 &&
                    Number.isFinite(pr.right) &&
                    Math.abs(pr.top + pr.height / 2 - (r0.top + r0.height / 2)) < Math.max(pr.height, r0.height) * 0.6 &&
                    r0.left >= pr.left - 2 &&
                    r0.left < pr.right - 0.75
                  ) {
                    left = pr.right;
                  }
                }
              }
              return mkBox(left, r0.top, r0.height);
            }

            if (sc?.nodeType === 3) {
              const prPrev = probeTextEdge(sc, so, true);
              if (prPrev) return mkBox(rEdge(prPrev), prPrev.top, prPrev.height);
              const prNext = probeTextEdge(sc, so, false);
              if (prNext) return mkBox(prNext.left, prNext.top, prNext.height);
              if (sc.parentElement && sc.parentElement !== ed) {
                const box = getElEdgeRect(sc.parentElement, so > 0, estGlyphH);
                if (box) return checkScrollBounds(box);
              }
            }
            if (sc?.nodeName === 'BR') {
              const brRect = getBcr(sc);
              if (brRect && brRect.height > 0 && (brRect.left > 0 || brRect.top > 0)) {
                if (!ed.textContent) cacheEmptyProbe(brRect);
                return mkBox(brRect.left, brRect.top, brRect.height);
              }
            }
            if (sc && sc.nodeType === 1) {
              const childAt = sc.childNodes?.[so];
              if (childAt?.nodeName === 'BR') {
                const brRect = getBcr(childAt);
                if (brRect && brRect.height > 0 && (brRect.left > 0 || brRect.top > 0)) {
                  if (sc.childNodes.length <= 1 && !ed.textContent) cacheEmptyProbe(brRect);
                  return mkBox(brRect.left, brRect.top, brRect.height);
                }
              }
              const childPrev = so > 0 ? sc.childNodes?.[so - 1] : null;
              if (childPrev?.nodeName === 'BR') {
                const brRect = getBcr(childPrev);
                if (brRect && brRect.height > 0 && (brRect.left > 0 || brRect.top > 0)) {
                  const isManagedEmptyLine =
                    (isFn(childPrev.hasAttribute) && childPrev.hasAttribute('data-lexical-managed-linebreak')) ||
                    sc.childNodes.length === 1;
                  const scRect = getBcr(sc);
                  const lineLeft = scRect && scRect.left > 0 ? scRect.left : brRect.left;
                  const lineTop = isManagedEmptyLine ? brRect.top : brRect.bottom;
                  const box = { collapsed: true, left: lineLeft, top: lineTop, height: brRect.height };
                  if (isManagedEmptyLine && sc.childNodes.length <= 1 && !ed.textContent) cacheEmptyProbe(box);
                  return checkScrollBounds(box);
                }
              }
              const box = probeChild(childPrev, true, estGlyphH) || (so === 0 ? probeChild(childAt, false, estGlyphH) : null);
              if (box) return checkScrollBounds(box);
              if (sc !== ed) {
                const scRect = getBcr(sc);
                if (scRect && (scRect.left > 0 || scRect.top > 0)) {
                  return mkBox(scRect.left, scRect.top, Math.min(estGlyphH, scRect.height || estGlyphH));
                }
              }
            }
          }
        }
      }

      const cached = emptyCaretProbeCache.get(ed);
      if (cached && cached.e === editorMetricsEpoch) {
        return mkBox(edRect.left + cached.x, edRect.top + cached.y, cached.h);
      }

      return mkBox(edRect.left + padL, edRect.top + estEmptyTopOffset, estGlyphH);
    };

    const resolveComposerEditors = (activeEl, refreshMetrics) => {
      const now = Date.now();
      const activeIsEditable = Boolean(
        activeEl && (activeEl.isContentEditable || activeEl.getAttribute?.('contenteditable') === 'true')
      );
      const cacheValid =
        !refreshMetrics &&
        cachedEditors.length > 0 &&
        now - lastEditorScanAt < 1200 &&
        cachedEditors.every((e) => e && e.isConnected !== false) &&
        (!activeIsEditable || cachedEditors.includes(activeEl));
      if (cacheValid) return cachedEditors;
      cachedEditors = Array.from(document.querySelectorAll(ED_SEL));
      lastEditorScanAt = now;
      return cachedEditors;
    };

    const measureSnapshot = (refreshMetrics = false, checkScroll = true, forceMeasure = false) => {
      if (isDestroyed() || !isEnabled() || typeof document === 'undefined') return null;
      const activeEl = document.activeElement;
      const editors = resolveComposerEditors(activeEl, refreshMetrics);
      if (editors.length === 0) return null;
      const sel = isFn(document.getSelection) ? document.getSelection() : null;
      const list = [];
      for (const ed of editors) {
        const host = ed.parentElement;
        if (!host) continue;
        const isFocused = activeEl === ed || Boolean(activeEl && ed.contains && ed.contains(activeEl));
        if (!isFocused) {
          selectionSigCache.delete(ed);
          const cachedCaret = caretNodeCache.get(host);
          const caretVis =
            cachedCaret && cachedCaret.isConnected !== false
              ? cachedCaret.getAttribute?.(A_VIS) === '1'
              : Boolean(host.querySelector?.(`${C_SEL}[${A_VIS}="1"]`));
          if (!host.hasAttribute?.(A_HST) || ed.hasAttribute?.(A_SM) || caretVis) {
            list.push({ ed, host, f: false, m: null, hr: null, cl: 0, ct: 0, sl: 0, st: 0, em: true });
          }
          continue;
        }
        let scrolledOnly = false;
        const rc = sel ? sel.rangeCount || 0 : 0;
        const r0 = rc > 0 && isFn(sel.getRangeAt) ? sel.getRangeAt(0) : null;
        const isCol = r0 && typeof r0.collapsed === 'boolean' ? r0.collapsed : rc > 0 ? Boolean(sel.isCollapsed) : true;
        const fNode = r0 && r0.endContainer !== undefined ? r0.endContainer : rc > 0 ? sel.focusNode : null;
        const fOff = r0 && typeof r0.endOffset === 'number' ? r0.endOffset : rc > 0 ? sel.focusOffset : -1;
        const childCnt = ed.childNodes ? ed.childNodes.length : 0;
        const textSig = getTextSig(ed, fNode);
        const prevSig = selectionSigCache.get(ed);
        const alreadySynced = Boolean(prevSig) && (ed.hasAttribute?.(A_SM) || prevSig.h);
        let sameSelection = false;
        if (!refreshMetrics && !forceMeasure && alreadySynced) {
          sameSelection =
            prevSig.e === editorMetricsEpoch &&
            prevSig.r === rc &&
            prevSig.c === isCol &&
            prevSig.n === fNode &&
            prevSig.o === fOff &&
            prevSig.k === childCnt &&
            prevSig.t === textSig;
          // Zero forced-reflow fast path: skip scrollLeft/scrollTop DOM layout reads unless scroll was flagged or selection actually changed!
          if (sameSelection && !checkScroll) continue;
        }
        const edScrollLeft = ed.scrollLeft || 0;
        const edScrollTop = ed.scrollTop || 0;
        const hostScrollLeft = host.scrollLeft || 0;
        const hostScrollTop = host.scrollTop || 0;
        if (!refreshMetrics && alreadySynced && sameSelection) {
          if (
            prevSig.el === edScrollLeft &&
            prevSig.et === edScrollTop &&
            prevSig.hl === hostScrollLeft &&
            prevSig.ht === hostScrollTop
          ) {
            continue;
          }
          scrolledOnly = true;
        }
        const measured = measureEditorCaretBox(ed, refreshMetrics);
        const hostRect = measured && measured.collapsed ? host.getBoundingClientRect() : null;
        selectionSigCache.set(ed, {
          e: editorMetricsEpoch,
          r: rc,
          c: isCol,
          n: fNode,
          o: fOff,
          k: childCnt,
          t: textSig,
          el: edScrollLeft,
          et: edScrollTop,
          hl: hostScrollLeft,
          ht: hostScrollTop,
          h: !(measured && measured.collapsed && hostRect),
        });
        const cleanText = (ed.textContent || '').replace(/\u200b/g, '');
        const isNowEmpty =
          cleanText.length === 0 &&
          ed.querySelectorAll('p, div').length <= 1 &&
          !ed.querySelector?.('[contenteditable="false"], svg, img');
        list.push({
          ed,
          host,
          f: isFocused,
          m: measured,
          hr: hostRect,
          cl: host.clientLeft || 0,
          ct: host.clientTop || 0,
          sl: hostScrollLeft,
          st: hostScrollTop,
          em: isNowEmpty,
          so: scrolledOnly,
        });
      }
      return list;
    };

    const applyMutations = (snapshotList, isTypingEvent = false) => {
      if (isDestroyed() || !isEnabled()) {
        teardown();
        return;
      }
      if (!snapshotList || snapshotList.length === 0 || typeof document === 'undefined') return;
      runGuardedMut(() => {
        for (const item of snapshotList) {
          const { ed, host, f: isFocused, m: measured, hr: hostRect, cl: clientLeft, ct: clientTop, sl: scrollLeft, st: scrollTop, em: isNowEmpty, so: scrolledOnly } = item;
          setAttrIfChanged(host, A_HST, '1');
          let caret = caretNodeCache.get(host);
          if (!caret || caret.parentElement !== host) caret = host.querySelector(C_SEL);
          if (!caret) {
            caret = document.createElement('div');
            caret.className = C_CLS;
            caret.setAttribute('aria-hidden', 'true');
            caret.setAttribute('data-ag-no-i18n', '');
            host.appendChild(caret);
          }
          caretNodeCache.set(host, caret);

          if (!measured || !measured.collapsed || !hostRect) {
            rmAttr(caret, A_VIS);
            rmAttr(caret, A_EMP);
            rmAttr(ed, A_SM);
            continue;
          }

          const rawDpr = (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1;
          const x = snapDevicePx(measured.left - hostRect.left - clientLeft + scrollLeft, rawDpr);
          const y = snapDevicePx(measured.top - hostRect.top - clientTop + scrollTop, rawDpr);
          const h = Math.max(15, snapDevicePx(measured.height || 18, rawDpr));
          const wasVisible = caret.getAttribute(A_VIS) === '1';
          const prev = caretPrevState.get(caret);
          const clearedToEmpty = Boolean(prev && prev.em === false && isNowEmpty);

          if ((isFocused && !wasVisible) || clearedToEmpty || scrolledOnly) {
            caret.style.transition = 'none';
            caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            caret.style.height = `${h}px`;
            if (typeof requestAnimationFrame === 'function') {
              raf(() => {
                if (caret.isConnected) caret.style.transition = '';
              });
            } else {
              caret.style.transition = '';
            }
          } else {
            if (!prev || prev.x !== x || prev.y !== y) caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            if (!prev || prev.h !== h) caret.style.height = `${h}px`;
          }
          caretPrevState.set(caret, { x, y, h, em: isNowEmpty });

          if (isFocused) {
            setAttrIfChanged(caret, A_VIS, '1');
            if (isNowEmpty) setAttrIfChanged(caret, A_EMP, '1');
            else rmAttr(caret, A_EMP);
            setAttrIfChanged(ed, A_SM, '1');
            if (isTypingEvent) {
              setAttrIfChanged(caret, A_TYP, '1');
              clrTm(caretTypingTimer);
              caretTypingTimer = st(() => {
                caretTypingTimer = null;
                if (caret.isConnected) caret.removeAttribute(A_TYP);
              }, 420);
            } else if (prev && (prev.x !== x || prev.y !== y) && isFn(caret.getAnimations)) {
              for (const anim of caret.getAnimations()) {
                if (anim && anim.animationName === 'ag-cs-caret-blink') anim.currentTime = 0;
              }
            }
          } else {
            rmAttr(caret, A_VIS);
            rmAttr(caret, A_EMP);
            rmAttr(ed, A_SM);
          }
        }
      });
    };

    const sync = (isTypingEvent = false, refreshMetrics = false, checkScroll = true, forceMeasure = false) => {
      if (isDestroyed() || !isEnabled()) {
        teardown();
        return;
      }
      const snap = measureSnapshot(refreshMetrics, checkScroll || isTypingEvent, forceMeasure || isTypingEvent);
      applyMutations(snap, isTypingEvent);
    };

    const flushPending = (isTyping = false, refreshMetrics = false, isScroll = false, settle = false) => {
      const t = pendingCaretTyping || isTyping;
      const r = pendingCaretRefreshMetrics || refreshMetrics;
      const s = pendingCaretScroll || isScroll;
      const f = pendingCaretForce;
      const e = pendingCaretSettle || settle;
      pendingCaretTyping = pendingCaretRefreshMetrics = pendingCaretScroll = pendingCaretForce = pendingCaretSettle = false;
      sync(t, r, s, f);
      return { r, e };
    };

    const queue = (isTyping = false, immediate = false, refreshMetrics = false, isScroll = false, settle = false) => {
      if (isDestroyed() || !isEnabled()) return;
      clrSettle();
      if (isTyping) pendingCaretTyping = true;
      if (refreshMetrics) pendingCaretRefreshMetrics = true;
      if (isScroll) pendingCaretScroll = true;
      if (isTyping || refreshMetrics || settle) pendingCaretForce = true;
      if (settle) pendingCaretSettle = true;
      cancelRaf();
      if (immediate) {
        const { r, e } = flushPending(isTyping, refreshMetrics, isScroll, settle);
        caretRaf = raf(() => {
          caretRaf = 0;
          if (!isDestroyed() && isEnabled()) sync(false, r, true, true);
          if (e) scheduleSettle();
        });
        if (!caretRaf && e) scheduleSettle();
        return;
      }
      caretRaf = raf(() => {
        caretRaf = 0;
        const { e } = flushPending(false, false, false, false);
        if (e) scheduleSettle();
      });
    };

    return {
      teardown,
      bumpMetricsEpoch,
      measureSnapshot,
      applyMutations,
      sync,
      queue,
    };
  }

  const api = { createSmoothCaretController, snapDevicePx };
  if (typeof module === 'object' && module.exports) module.exports = api;
  G.__agPrismSmoothCaret = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
