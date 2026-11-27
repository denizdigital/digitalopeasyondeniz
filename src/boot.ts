// Lifts the loading mark from index.html. Pages call it when their first screen is really ready
// (fonts and the hero image, or the opening sphere's first frame); main.tsx also calls it on error or after 6 s.
let lifted = false;
export function bootDone() {
  if (lifted) return;
  lifted = true;
  const el = document.getElementById('boot');
  if (!el) return;
  el.classList.add('done');
  window.setTimeout(() => el.remove(), 600);
}
// Waits for web fonts and any image marked fetchpriority="high" in the first screen, at most 4 s.
export function bootWhenPainted(root: ParentNode = document) {
  const images = Array.from(root.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]')).filter(img => !img.complete);
  const waits = [document.fonts?.ready, ...images.map(img => new Promise(done => { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }))];
  Promise.race([Promise.all(waits), new Promise(done => window.setTimeout(done, 4000))]).then(() => requestAnimationFrame(bootDone));
}
