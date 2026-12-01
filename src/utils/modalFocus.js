/**
 * Moves keyboard focus into any aria-modal dialog when it opens, and puts it back
 * where it was when the dialog closes. One observer instead of per-modal effects.
 * It never steals focus from an input the dialog already focused itself.
 */
export function installModalFocus() {
  if (typeof document === 'undefined' || window.__kuraModalFocus) return;
  window.__kuraModalFocus = true;
  const stack = []; // [{ el, from }]
  const sel = '[role="dialog"][aria-modal="true"]';
  const sync = () => {
    const open = [...document.querySelectorAll(sel)];
    // opened
    open.forEach((el) => {
      if (stack.some((s) => s.el === el)) return;
      const from = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
      stack.push({ el, from });
      requestAnimationFrame(() => { if (el.isConnected && !el.contains(document.activeElement)) el.focus?.({ preventScroll: true }); });
    });
    // closed
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i].el.isConnected) continue;
      const { from } = stack.splice(i, 1)[0];
      // The opener can be gone or hidden (e.g. a menu item inside a sheet that closed); fall back to a marked element.
      const usable = from && from.isConnected && !from.closest('[inert]') && (from.checkVisibility ? from.checkVisibility({ visibilityProperty: true }) : true);
      const target = usable ? from : document.querySelector('[data-return-focus]');
      if (target) requestAnimationFrame(() => target.focus?.({ preventScroll: true }));
    }
  };
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true });
}
