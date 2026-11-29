/**
 * Smart-City-Led.com — Non-blocking Background & Hover 3D Asset Preloader
 * Pre-warms Three.js CDN modules and local city-demo 3D scripts during browser idle time
 * or immediately when hovering/focusing any link to city-demo.html.
 */

const THREE_CDN_MODULES = [
  'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js'
];

const LOCAL_3D_ASSETS = [
  'city-demo.html',
  'css/styles.css',
  'js/main.js',
  'js/scene-builder.js',
  'js/scroll-director.js',
  'js/scene/textures-helpers.js',
  'js/utils/webgl-memory.js'
];

function injectModulePreload(href) {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.head.querySelector(`link[rel="modulepreload"][href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'modulepreload';
  link.href = href;
  link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
}

export function init3DPreloader({ onStatusChange } = {}) {
  const report = (state, loaded, total) => {
    const percent = total > 0 ? Math.round((loaded / total) * 100) : 0;
    onStatusChange?.({ state, loaded, total, percent });
  };

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    report('deferred', 0, LOCAL_3D_ASSETS.length);
    return { triggerNow: () => {} };
  }

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn?.saveData || conn?.effectiveType === '2g') {
    report('deferred', 0, LOCAL_3D_ASSETS.length);
    return { triggerNow: () => {} };
  }

  let started = false;
  let completed = false;

  async function runPreload() {
    if (started || completed) return;
    started = true;
    const total = THREE_CDN_MODULES.length + LOCAL_3D_ASSETS.length;
    let loaded = 0;
    report('loading', loaded, total);

    THREE_CDN_MODULES.forEach((modUrl) => {
      injectModulePreload(modUrl);
    });

    const cdnTasks = THREE_CDN_MODULES.map((url) =>
      fetch(url, { cache: 'force-cache', mode: 'cors' })
        .catch(() => null)
        .finally(() => {
          loaded++;
          report('loading', loaded, total);
        })
    );

    const localTasks = LOCAL_3D_ASSETS.map((assetUrl) =>
      fetch(assetUrl, { cache: 'force-cache', priority: 'low' })
        .catch(() => null)
        .finally(() => {
          loaded++;
          report('loading', loaded, total);
        })
    );

    await Promise.all([...cdnTasks, ...localTasks]);
    completed = true;
    report('ready', total, total);
  }

  // Warm immediately on hover or keyboard focus over any city-demo link
  if (typeof document !== 'undefined') {
    document.querySelectorAll('a[href*="city-demo.html"]').forEach((link) => {
      link.addEventListener('pointerenter', () => runPreload(), { once: true, passive: true });
      link.addEventListener('focus', () => runPreload(), { once: true, passive: true });
    });
  }

  // Schedule non-blocking idle preload after first paint
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => runPreload(), { timeout: 2500 });
  } else {
    window.setTimeout(() => runPreload(), 1400);
  }

  return { triggerNow: runPreload };
}
