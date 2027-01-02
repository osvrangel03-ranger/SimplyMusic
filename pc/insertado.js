// Corre dentro del reproductor insertado de YouTube (solo Android): quita los anuncios de los datos y pide la imagen más chica, porque aquí solo se oye.
(() => {
  if (location.hostname !== 'www.youtube.com' || !location.pathname.startsWith('/embed/') || window.top === window) return;
  const limpiar = o => { if (o && typeof o === 'object') for (const r of [o, o.playerResponse]) if (r && typeof r === 'object') for (const k of ['adPlacements', 'playerAds', 'adSlots', 'adBreakHeartbeatParams']) if (k in r) delete r[k]; return o; };
  const parse = JSON.parse; JSON.parse = function () { return limpiar(parse.apply(this, arguments)); };
  const json = Response.prototype.json; Response.prototype.json = function () { return json.apply(this, arguments).then(limpiar); };
  // La música sigue con la pantalla apagada.
  Object.defineProperty(Document.prototype, 'hidden', { get: () => false, configurable: true }); Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'visible', configurable: true }); window.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);
  // Sin ventana, Android deja de mandar cuadros y el reproductor se queda esperándolos para arrancar. Si un cuadro no llega, se le da uno.
  const pide = window.requestAnimationFrame.bind(window), quita = window.cancelAnimationFrame.bind(window), cuadros = new Map(); let num = 0;
  window.requestAnimationFrame = f => { const id = ++num, va = t => { const c = cuadros.get(id); if (!c) return; cuadros.delete(id); quita(c[0]); clearTimeout(c[1]); f(t); }; cuadros.set(id, [pide(va), setTimeout(() => va(performance.now()), 250)]); return id; };
  window.cancelAnimationFrame = id => { const c = cuadros.get(id); if (!c) return; cuadros.delete(id); quita(c[0]); clearTimeout(c[1]); };
  let calidad = ''; setInterval(() => {
    const p = document.getElementById('movie_player'); if (!p?.getPlayerState) return; const id = p.getVideoData?.().video_id || ''; if (id && id !== calidad) { p.setPlaybackQualityRange?.('tiny', 'tiny'); calidad = id; }
    if (p.classList.contains('ad-showing')) { const v = p.querySelector('video'); if (v && isFinite(v.duration) && v.currentTime < v.duration - .2) v.currentTime = v.duration; p.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button')?.click(); }
  }, 500);
})();
