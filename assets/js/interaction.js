/* One delegated handler also covers cards, menus and dialogs added after load. */
(() => {
  'use strict';
  const controls = 'a[href],button,summary,select,label,input:not([type=hidden]),textarea,[onclick],[data-action],[role=button],[role=link],[role=tab],[role=switch],[role=option],[role=menuitem],[role=checkbox],[role=radio]';
  const disabled = ':disabled,[inert],[aria-disabled=true],.disabled,.is-disabled';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();

  function targetOf(node) {
    if (!(node instanceof Element) || node.closest(disabled)) return null;
    const control = node.closest(controls);
    if (control instanceof HTMLLabelElement && (!control.control || control.control.disabled)) return null;
    if (control) return control;
    // Some legacy cards use a delegated click and only declare a pointer cursor.
    if (getComputedStyle(node).cursor !== 'pointer') return null;
    while (node.parentElement && getComputedStyle(node.parentElement).cursor === 'pointer') {
      node = node.parentElement;
    }
    return node === document.documentElement || node === document.body ? null : node;
  }

  function release(id, cancel = false) {
    const press = active.get(id);
    if (!press) return;
    active.delete(id);
    if (cancel) press.effect.cancel();
    else press.effect.play();
  }

  function press(id, node, x, y) {
    release(id, true);
    const target = targetOf(node);
    if (!target || !target.animate) return;
    const color = getComputedStyle(target).getPropertyValue('--press-rgb').trim() || '202, 71, 78';
    const shadow = alpha => 'inset 0 0 0 2px rgba(' + color + ',' + alpha + '), inset 0 0 0 100vmax rgba(' + color + ',' + alpha * 0.24 + ')';
    // Add to existing shadows without changing the transform, hit area or click timing.
    const effect = target.animate([
      { boxShadow: shadow(0.85) },
      { boxShadow: shadow(0.85), offset: motion.matches ? 1 : 0.3 },
      { boxShadow: shadow(0) }
    ], { duration: motion.matches ? 90 : 190, composite: 'add' });
    effect.pause();
    active.set(id, { effect, x, y });
  }

  // The account badge and its menu live in separate open shadow roots.
  const source = event => event.composedPath ? event.composedPath()[0] : event.target;
  const listen = (name, fn) => window.addEventListener(name, fn, { capture: true, passive: true });
  listen('pointerdown', e => {
    if (e.button !== 0) return;
    press(e.pointerId, source(e), e.clientX, e.clientY);
  });
  listen('pointermove', e => {
    const p = active.get(e.pointerId);
    if (p && Math.hypot(p.x - e.clientX, p.y - e.clientY) > 10) release(e.pointerId, true);
  });
  listen('pointerup', e => release(e.pointerId));
  listen('pointercancel', e => release(e.pointerId, true));
  listen('keydown', e => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !['Enter', ' '].includes(e.key)) return;
    const node = source(e);
    if (node instanceof Element && node.matches('button,a[href],[role=button],[role=tab],[role=menuitem],input:is([type=submit],[type=button],[type=checkbox],[type=radio])')) {
      if (e.key !== ' ' || !node.matches('a')) press(e.key, node);
    }
  });
  listen('keyup', e => release(e.key));
  const clear = () => active.forEach((_, id) => release(id, true));
  listen('blur', e => { if (e.target === window) clear(); });
  listen('pagehide', clear);
  listen('dragstart', clear);
  listen('visibilitychange', clear);
})();
