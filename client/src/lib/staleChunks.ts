/* ── Reload once after a deploy ──────────────────────────────
   GitHub Pages replaces every file on deploy. A tab that was already
   open, or a cached index.html, can then ask for page code that no
   longer exists. Reload once to get the new version instead of
   showing the error screen. A second failure within 10 seconds is
   a real error and goes to the ErrorBoundary.
   ─────────────────────────────────────────────────────────── */

const KEY = "stale-chunk-reload";
let reloading = false;

export const isReloadingForUpdate = () => reloading;

export function reloadOnStaleChunks() {
  window.addEventListener("vite:preloadError", (e) => {
    try {
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last < 10_000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      return;
    }
    reloading = true;
    e.preventDefault();
    window.location.reload();
  });
}
