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
    #nuestra-portada { position: fixed; inset: 0; z-index: 2147483001; display: grid; place-content: center; justify-items: center; gap: 20px; background: ${oscuro ? '#000' : '#fff'}; color: ${oscuro ? '#fff' : '#111'}; font: 500 30px Roboto, 'Segoe UI', sans-serif; }`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, hoja];
  const portada = document.createElement('div'); portada.id = 'nuestra-portada'; 
  // La corchea del icono, con su mismo acabado hundido. El trazo suavizado sale de logo/portada.py.
  const svg = (n, a, ...h) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); e.append(...h); return e; };
  const sombra = (dx, dy, r, dentro, color, fuerza, sale) => [svg('feOffset', { in: 'SourceAlpha', dx, dy }), svg('feGaussianBlur', { stdDeviation: r }), svg('feComposite', dentro ? { in: 'SourceAlpha', operator: 'out', result: sale + '0' } : { in2: 'SourceAlpha', operator: 'out', result: sale + '0' }),
    svg('feFlood', { 'flood-color': color, 'flood-opacity': fuerza }), svg('feComposite', { in2: sale + '0', operator: 'in', result: sale })];
  const dibujo = svg('svg', { viewBox: '293 240 420 540', width: 97 }, svg('defs', {},
    svg('linearGradient', { id: 'sm-tinta', x1: 0, y1: 0, x2: .35, y2: 1 }, svg('stop', { offset: 0, 'stop-color': oscuro ? '#fff' : '#0a0a0a' }), svg('stop', { offset: 1, 'stop-color': oscuro ? '#cfcfcf' : '#2a2a2a' })),
    svg('filter', { id: 'sm-hundido', x: '-10%', y: '-10%', width: '125%', height: '125%', 'color-interpolation-filters': 'sRGB' }, ...sombra(7, 10, 8, true, '#000', oscuro ? .38 : .85, 'hueco'), ...sombra(4, 6, 4, false, oscuro ? '#fff' : '#000', oscuro ? .3 : .22, 'filo'),
      svg('feMerge', {}, ...['filo', 'SourceGraphic', 'hueco'].map(x => svg('feMergeNode', { in: x }))))),
    svg('path', { fill: 'url(#sm-tinta)', filter: 'url(#sm-hundido)', d: 'M521.7 263.9Q513.5 262.2 506.9 265.8Q500.3 269.4 497.9 277.2Q495.4 285.0 495.2 293.5Q495.0 302.0 495.0 310.6Q495.0 319.2 495.0 327.8Q495.0 336.4 495.0 345.0Q495.0 353.6 495.0 362.2Q495.0 370.9 495.0 379.5Q495.0 388.1 495.0 396.7Q495.0 405.3 495.0 413.9Q495.0 422.5 495.0 431.1Q495.0 439.7 495.0 448.3Q495.0 457.0 495.0 465.6Q495.0 474.2 495.0 482.8Q495.0 491.4 495.0 500.0Q495.0 508.6 495.0 517.2Q495.0 525.8 495.0 534.4Q495.0 543.1 495.0 551.7Q495.0 560.3 494.8 568.8Q494.7 577.3 490.0 583.3Q485.4 589.4 477.3 588.7Q469.2 588.0 461.0 587.0Q452.8 586.0 444.3 586.2Q435.8 586.4 427.7 587.6Q419.6 588.8 411.8 590.8Q404.1 592.8 396.6 595.7Q389.2 598.6 382.1 602.2Q375.0 605.8 368.3 610.3Q361.7 614.8 355.3 620.3Q348.9 625.7 343.4 632.0Q337.9 638.4 333.5 645.2Q329.2 652.0 326.1 659.3Q322.9 666.7 321.2 674.6Q319.4 682.5 319.4 690.9Q319.4 699.3 321.4 707.1Q323.3 714.9 327.1 721.9Q330.8 729.0 336.2 735.2Q341.7 741.5 348.3 746.4Q354.9 751.2 362.1 754.8Q369.3 758.3 376.9 760.6Q384.6 762.8 392.8 764.0Q401.0 765.2 409.5 765.3Q418.0 765.4 426.1 764.4Q434.3 763.3 442.1 761.4Q450.0 759.5 457.4 756.8Q464.9 754.1 472.1 750.7Q479.2 747.2 486.0 742.9Q492.8 738.6 499.2 733.3Q505.6 727.9 511.4 721.7Q517.2 715.5 521.9 708.7Q526.5 702.0 529.8 694.8Q533.1 687.6 535.1 679.8Q537.2 671.9 537.9 663.6Q538.6 655.3 538.8 646.8Q539.0 638.3 539.0 629.7Q539.0 621.0 539.0 612.4Q539.0 603.8 539.0 595.2Q539.0 586.6 539.0 578.0Q539.0 569.4 539.0 560.8Q539.0 552.2 539.0 543.6Q539.0 534.9 539.0 526.3Q539.0 517.7 539.0 509.1Q539.0 500.5 539.0 491.9Q539.0 483.3 539.0 474.7Q539.0 466.1 539.5 457.7Q540.0 449.3 545.1 443.4Q550.1 437.6 558.1 438.6Q566.1 439.5 573.4 442.6Q580.7 445.6 587.9 449.3Q595.0 452.9 601.8 457.2Q608.6 461.4 615.1 466.4Q621.5 471.4 627.6 477.2Q633.6 483.1 638.9 489.6Q644.1 496.0 648.4 502.9Q652.6 509.8 656.4 516.9Q660.2 523.9 666.1 527.0Q672.1 530.2 674.1 522.3Q676.0 514.4 675.3 506.1Q674.5 497.9 672.8 490.0Q671.1 482.1 668.7 474.5Q666.3 466.9 663.2 459.6Q660.1 452.2 656.5 445.1Q652.8 438.1 648.6 431.2Q644.5 424.3 639.8 417.7Q635.1 411.1 630.0 404.5Q625.0 398.0 619.5 391.6Q614.1 385.3 608.5 378.9Q603.0 372.6 597.4 366.4Q591.8 360.2 586.2 353.9Q580.7 347.6 575.3 341.1Q569.9 334.7 565.0 328.2Q560.1 321.6 555.6 314.8Q551.2 308.0 547.5 300.8Q543.9 293.7 541.3 286.2Q538.8 278.6 534.3 272.1Q529.8 265.6 521.7 263.9Z' }));
  const marca = document.createElement('div'); marca.textContent = 'SimplyMusic'; portada.append(dibujo, marca);
  const poner = () => { if (document.documentElement) document.documentElement.append(portada); else setTimeout(poner, 0); };
  poner();
  window.quitarPortada = () => portada.remove();
  // La página usa el espacio y varias letras como atajos y se los quitaba al buscador. Con nuestra interfaz a la vista, las teclas son solo nuestras.
  for (const t of ['keydown', 'keypress', 'keyup']) window.addEventListener(t, e => {
    if (!window.nuestro?.raiz || (document.documentElement.classList.contains('vista-oficial') && e.target?.id !== 'nuestra-interfaz')) return;
    e.stopImmediatePropagation(); window.nuestro.tecla(e);
  }, true);
  if (LOCAL) return; // sin internet no hay página oficial que limpiar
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
  if (LIGERO) document.addEventListener('click', () => { for (const t of [0, 80, 300, 800]) setTimeout(ocultarEdicion, t); }, true);

  // 3. Órdenes que manda la ventana.
  const $ = s => document.querySelector(s);
  const rep = () => document.getElementById('movie_player');
  const ir = endpoint => $('ytmusic-app').dispatchEvent(
    new CustomEvent('yt-navigate', { bubbles: true, composed: true, detail: { endpoint } }));
  window.nuestro = {
    alternar() { const p = rep(); if (p) p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo(); },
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
    estilo(); if (LIGERO) ocultarEdicion();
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
