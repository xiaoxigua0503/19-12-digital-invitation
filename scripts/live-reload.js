/* Served and injected only by scripts/dev-server.mjs; never loaded in production. */
(() => {
  const positionKey = 'hue.dev.reload-position';
  const events = new EventSource('/__dev/events');
  let reloading = false;
  events.addEventListener('change', () => {
    if (reloading) return;
    reloading = true;
    try { sessionStorage.setItem(positionKey, String(scrollY)); } catch (_) {}
    location.reload();
  });
  let saved;
  try { saved = sessionStorage.getItem(positionKey); sessionStorage.removeItem(positionKey); } catch (_) {}
  if (saved !== null && saved !== undefined) {
    const y = Number(saved);
    if (Number.isFinite(y)) {
      let attempts = 0;
      const restore = () => {
        // The existing preloader temporarily locks scrolling while WebGL boots.
        if (attempts++ < 300 && (document.body.classList.contains('is-locked') || (window.HueI18n && !window.__hue))) {
          setTimeout(restore, 100);
        } else scrollTo(0, y);
      };
      restore();
    }
  }
  addEventListener('pagehide', () => events.close(), { once: true });
})();
