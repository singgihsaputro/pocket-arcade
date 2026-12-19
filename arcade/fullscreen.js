// Fullscreen the page so touch controls, dialogs and the PS1 iframe stay together.
// A rejected request (including iOS browsers without the API) uses the viewport.
(() => {
 if (typeof document === 'undefined' || !document.getElementById) return;
 const button = document.getElementById('expand');
 if (!button) return;
 const root = document.documentElement, body = document.body;
 const native = () => document.fullscreenElement || document.webkitFullscreenElement;
 const request = root.requestFullscreen || root.webkitRequestFullscreen;
 const exit = document.exitFullscreen || document.webkitExitFullscreen;
 const pads = document.getElementById('padView');
 let fallback = false, pending = false;
 let showPads = matchMedia('(any-pointer: coarse)').matches;
 const label = (element, active, title) => {
  element.title = title;
  element.setAttribute('aria-pressed', String(active));
  element.setAttribute('aria-label', title);
 };
 function sync() {
  if (native()) fallback = false;
  const full = fallback || !!native();
  body.classList.toggle('play-wide', full);
  body.classList.toggle('with-pads', full && !!pads && showPads);
  const tr = globalThis.T || (en => en);
  label(button, full, full ? tr('Exit full screen','Keluar layar penuh') : tr('Full screen','Layar penuh'));
  button.querySelector?.('path')?.setAttribute('d', full
   ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
   : 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');
  if (pads) {
   pads.hidden = !full;
   label(pads, showPads, showPads ? tr('Hide controls','Sembunyikan kontrol') : tr('Show controls','Tampilkan kontrol'));
  }
 }
 async function toggle() {
  if (pending) return;
  pending = true;
  try {
   if (native()) await exit.call(document);
   else if (fallback) fallback = false;
   else if (request && exit && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false)
    await request.call(root);
   else fallback = true;
  } catch {
   fallback = !native();
  } finally {
   pending = false;
   sync();
   // Return Space/Enter to the game instead of reactivating the button.
   button.blur?.();
  }
 }
 button.onclick = toggle;
 if (pads) pads.onclick = () => { showPads = !showPads; sync(); pads.blur?.() };
 for (const event of ['fullscreenchange','webkitfullscreenchange','pageshow']) addEventListener(event, sync);
 addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.isComposing ||
      e.target?.closest?.('input:not([type=range]), textarea, select, [contenteditable], dialog[open], [role=dialog]')) return;
  if (e.code !== 'KeyF' && !(fallback && e.code === 'Escape')) return;
  e.preventDefault(); e.stopImmediatePropagation(); toggle();
 }, true);
 sync();
})();
