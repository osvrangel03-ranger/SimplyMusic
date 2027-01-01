// Corre dentro de music.youtube.com antes que la página.
(() => {
  const LOCAL = ['app.simplymusic.test', '127.0.0.1'].includes(location.hostname); // PC y celular
  const puente = window.__puente || window.chrome?.webview;
  if ((location.hostname !== 'music.youtube.com' && !LOCAL) || window.top !== window) return;
  if (!LOCAL && !navigator.onLine) puente?.postMessage(JSON.stringify({ accion: 'sinRed' }));
  const LIGERO = /*LIGERO*/true;
  const cuenta = { anunciosQuitados: 0, anunciosSaltados: 0, pausasEvitadas: 0 };

  // 0. Portada propia desde el primer instante: la página oficial nunca se ve cargar.
  const oscuro = /^glassy/.test(window.__color || '') || (t => t === 'oscuro' || (t !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches))(window.__tema);
  const hoja = new CSSStyleSheet();
  hoja.replaceSync(`html:not(.vista-oficial) { overflow: hidden !important; background: ${oscuro ? '#000' : '#fff'} !important; }
    html:not(.vista-oficial) body { background: transparent !important; }
    html:not(.vista-oficial) body > *:not(#nuestra-interfaz), html:not(.vista-oficial) body > *:not(#nuestra-interfaz) * { visibility: hidden !important; }
    /* Detrás de nuestra interfaz, la portada y la cola oficiales ni se acomodan ni cargan sus imágenes. */
    html:not(.vista-oficial) ytmusic-app-layout > #content, html:not(.vista-oficial) ytmusic-player-queue { display: none !important; }
    #nuestra-portada { position: fixed; inset: 0; z-index: 2147483001; display: grid; place-content: center; justify-items: center; gap: 20px; background: ${oscuro ? '#000' : '#fff'}; color: ${oscuro ? '#fff' : '#111'}; font: 500 30px Roboto, 'Segoe UI', sans-serif; }`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, hoja];
  const portada = document.createElement('div'); portada.id = 'nuestra-portada'; 
  // El símbolo del icono: una corchea con un carrete de cassette como cabeza. El trazo lo pone pc/icono.py.
  const svg = (n, a, ...h) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); e.append(...h); return e; };
  const NOTA = 'M510 570L510 234Q510 212 532 212L560 212Q579 212 581 232C590 322 704 352 704 444C704 488 697 516 689 535Q680 547 675 531C664 454 644 398 580 376L580 650L545 650ZM280 650A150 150 0 0 1 580 650A150 150 0 0 1 280 650ZM346 650A84 84 0 0 0 514 650A84 84 0 0 0 346 650ZM413 562L447 562L447 599L441 605L419 605L413 599ZM497.7 591.3L514.7 620.7L482.7 639.2L474.5 637L463.5 618L465.7 609.8ZM514.7 679.3L497.7 708.7L465.7 690.2L463.5 682L474.5 663L482.7 660.8ZM447 738L413 738L413 701L419 695L441 695L447 701ZM362.3 708.7L345.3 679.3L377.3 660.8L385.5 663L396.5 682L394.3 690.2ZM345.3 620.7L362.3 591.3L394.3 609.8L396.5 618L385.5 637L377.3 639.2Z'; window.__nota = NOTA;
  const dibujo = svg('svg', { viewBox: '276 208 432 596', width: 104 }, svg('path', { fill: oscuro ? '#fff' : '#0e0e10', d: NOTA }));
  const marca = document.createElement('div'); marca.textContent = 'SimplyMusic'; portada.append(dibujo, marca);
  const poner = () => { if (document.documentElement) document.documentElement.append(portada); else setTimeout(poner, 0); };
  poner();
  window.quitarPortada = () => portada.remove();
  // La página usa el espacio y varias letras como atajos y se los quitaba al buscador. Con nuestra interfaz a la vista, las teclas son solo nuestras.
  for (const t of ['keydown', 'keypress', 'keyup']) window.addEventListener(t, e => {
    if (!window.nuestro?.raiz || (document.documentElement.classList.contains('vista-oficial') && e.target?.id !== 'nuestra-interfaz')) return;
    e.stopImmediatePropagation(); window.nuestro.tecla(e);
  }, true);
  if (LOCAL || window.__ligera) return; // sin internet, o con la página ligera de Android, no hay página oficial que limpiar
  // Si nuestra interfaz no llega a cargar, se muestra la página oficial en vez de dejarte sin música.
  setTimeout(() => { if (!window.nuestro?.raiz) { portada.remove(); document.documentElement.classList.add('vista-oficial'); hoja.insertRule('ytmusic-app { margin-left: 0 !important; width: 100% !important; }'); } }, 20000);

  // 1. Quita los anuncios de los datos antes de que el reproductor los lea.
  if (LIGERO) {
    const limpiar = o => {
      if (!o || typeof o !== 'object') return o;
      for (const r of [o, o.playerResponse]) {
        if (!r || typeof r !== 'object') continue;
        for (const k of ['adPlacements', 'playerAds', 'adSlots', 'adBreakHeartbeatParams'])
          if (k in r) { delete r[k]; cuenta.anunciosQuitados++; }
      }
      return o;
    };
    const parse = JSON.parse;
    JSON.parse = function () { return limpiar(parse.apply(this, arguments)); };
    const json = Response.prototype.json;
    Response.prototype.json = function () { return json.apply(this, arguments).then(limpiar); };
  }

  // Un momento después de empezar una canción, la página pide "lo que sigue". Si para entonces ya se tocó otra, esa respuesta caía sobre la nueva:
  // tardaba 3 s en sonar y la cola quedaba vacía. Al tocar otra canción se cancela lo que siga pendiente de la anterior.
  let pendientes = new AbortController(); const traer = window.fetch;
  window.fetch = function (que, como) {
    if (!/\/youtubei\/v1\/next\b/.test(que?.url || que)) return traer.apply(this, arguments);
    return traer.call(this, que, { ...como, signal: AbortSignal.any([pendientes.signal, como?.signal || que.signal].filter(Boolean)) });
  };

  // La cola oficial nunca se ve, pero al empezar cada canción dibujaba 50 renglones con sus menús y congelaba el celular más de un segundo.
  // Ahora esos renglones existen, pero sin contenido. Nuestra cola lee los datos del almacén de la página, no de ellos.
  if (LIGERO) {
    const definir = customElements.define;
    customElements.define = function (nombre, clase, mas) { return definir.call(this, nombre, nombre === 'ytmusic-player-queue-item' ? class extends clase { connectedCallback() { } disconnectedCallback() { } } : clase, mas); };
  }

  // 2. Oculta lo que reemplaza nuestra interfaz.
  const css = `
    ytmusic-nav-bar, ytmusic-player-bar, ytmusic-guide-renderer, tp-yt-app-drawer,
    #guide-wrapper, #mini-guide, #mini-guide-background, #nav-bar-background, #nav-bar-divider,
    #player-bar-background, ytmusic-mealbar-promo-renderer { display: none !important; }
    html, ytmusic-app, ytmusic-app-layout {
      --ytmusic-nav-bar-height: 0px !important; --ytmusic-player-bar-height: 0px !important;
      --ytmusic-guide-width: 0px !important; --ytmusic-mini-guide-width: 0px !important; }
    #content.ytmusic-app-layout { margin-left: 0 !important; }
    /* El reproductor gigante de YouTube nunca se muestra. */
    ytmusic-player-page, ytmusic-player-page * { visibility: hidden !important; pointer-events: none !important; }
    ytmusic-app { display: block; margin-left: 248px !important; width: calc(100% - 248px) !important; padding: 0 0 88px 28px !important; box-sizing: border-box; }
    html { overflow-x: hidden !important; }
    /* Aunque YouTube crea que su reproductor está abierto, el contenido sigue a la vista. */
    html.vista-oficial ytmusic-app-layout[player-page-open] #content { visibility: visible !important; display: block !important; opacity: 1 !important; transform: none !important; }
    ytmusic-player-page { transform: translateY(200vh) !important; }
    ytmusic-app-layout:not([player-page-open]) #player { visibility: hidden !important; pointer-events: none !important; }
    ytmusic-menu-service-item-download-renderer, ytmusic-like-button-renderer, ytmusic-subscribe-button-renderer, .solo-lectura { display: none !important; }
    ${window.__movil ? 'ytmusic-app { margin-left: 0 !important; width: 100% !important; padding: 0 0 128px !important; }' : ''}
    * { scrollbar-width: thin !important; scrollbar-color: #444 transparent !important; }
    *, *::before, *::after { animation: none !important; transition: none !important;
      backdrop-filter: none !important; }`;
  const estilo = () => {
    if (!LIGERO || document.getElementById('nuestro')) return;
    const s = document.createElement('style'); s.id = 'nuestro'; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  };
  document.addEventListener('DOMContentLoaded', estilo);

  // Solo lectura: esconde las opciones que cambian la cuenta. El bloqueo real está en SimplyMusic.cs.
  const edita = /"(addToPlaylistEndpoint|playlistEditEndpoint|createPlaylistEndpoint|deletePlaylistEndpoint|playlistEditorEndpoint|likeEndpoint|subscribeEndpoint|unsubscribeEndpoint)"/;
  const iconosEdita = /^(ADD_TO_PLAYLIST|PLAYLIST_ADD|LIBRARY_|BOOKMARK|KEEP|UNKEEP|FAVORITE|UNFAVORITE|LIKE|DISLIKE|NOT_INTERESTED|VISIBILITY_OFF|REMOVE|DELETE|EDIT|SUBSCRIBE|OFFLINE_DOWNLOAD|DOWNLOAD)/;
  const ocultarEdicion = () => {
    for (const e of document.querySelectorAll('ytmusic-menu-navigation-item-renderer, ytmusic-menu-service-item-renderer, ytmusic-toggle-menu-service-item-renderer, ytmusic-button-renderer, ytmusic-toggle-button-renderer, yt-button-renderer')) {
      const o = e.data || e.__data?.data || {}; let d = ''; try { d = JSON.stringify(o); } catch { }
      e.classList.toggle('solo-lectura', edita.test(d) || (/menu/i.test(e.tagName) && iconosEdita.test((o.icon || o.defaultIcon)?.iconType || '')));
    }
  };
  if (LIGERO) document.addEventListener('click', () => { if (document.documentElement.classList.contains('vista-oficial')) for (const t of [0, 80, 300, 800]) setTimeout(ocultarEdicion, t); }, true);

  // 3. Órdenes que manda la ventana.
  const $ = s => document.querySelector(s);
  const rep = () => document.getElementById('movie_player');
  const ir = endpoint => $('ytmusic-app').dispatchEvent(
    new CustomEvent('yt-navigate', { bubbles: true, composed: true, detail: { endpoint } }));
  window.nuestro = {
    alternar() { const p = rep(); if (p) p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo(); },
    otraCancion() { pendientes.abort(); pendientes = new AbortController(); },
    tocar() { rep()?.playVideo?.(); },
    pausar() { rep()?.pauseVideo?.(); },
    siguiente() { $('ytmusic-player-bar .next-button')?.click(); },
    anterior() { $('ytmusic-player-bar .previous-button')?.click(); },
    irA(seg) { rep()?.seekTo(seg, true); },
    volumen(v) { rep()?.setVolume(v); },
    abrir(id) { ir({ browseEndpoint: { browseId: id } }); },
    buscar(q) { ir({ searchEndpoint: { query: q } }); },
    cola() { $('ytmusic-player-bar .toggle-player-page-button')?.click(); },
  };

  // 4. Informa el estado y atiende lo que se escape.
  let calidad = '';
  setInterval(() => {
    estilo(); if (LIGERO && document.documentElement.classList.contains('vista-oficial')) ocultarEdicion(); // lo demás del tiempo esos menús no se ven
    const p = rep(); const listo = p && p.getPlayerState;
    const anuncio = !!(p && p.classList.contains('ad-showing'));
    if (LIGERO && anuncio) {
      const v = p.querySelector('video');
      if (v && isFinite(v.duration) && v.currentTime < v.duration - 0.2) {
        v.currentTime = v.duration; cuenta.anunciosSaltados++;
      }
      p.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button')?.click();
    }
    if (LIGERO && $('ytmusic-app-layout[player-page-open]')) $('ytmusic-player-bar .toggle-player-page-button')?.click();
    const sigues = $('ytmusic-you-there-renderer button');
    if (LIGERO && sigues && sigues.offsetParent) { sigues.click(); cuenta.pausasEvitadas++; }
    const id = listo ? (p.getVideoData?.().video_id || '') : '';
    if (LIGERO && id && id !== calidad) { p.setPlaybackQualityRange?.('tiny', 'tiny'); calidad = id; }
    const m = navigator.mediaSession.metadata;
    window.dispatchEvent(new CustomEvent('nuestro-estado', { detail: {
      titulo: m?.title || '', artista: m?.artist || '', id,
      caratula: m?.artwork?.length ? m.artwork[m.artwork.length - 1].src : '',
      vol: listo ? p.getVolume() : -1, estado: listo ? p.getPlayerState() : -9, seg: listo ? p.getCurrentTime() || 0 : 0,
      dura: listo ? p.getDuration() || 0 : 0, anuncio, ruta: location.pathname + location.search,
      ...cuenta } }));
  }, 500);
})();
