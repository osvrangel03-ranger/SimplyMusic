// Nuestra interfaz. Vive encima de la página oficial, que sigue haciendo la conexión y la reproducción.
(() => {
  const LOCAL = ['app.simplymusic.test', '127.0.0.1'].includes(location.hostname), MOVIL = !!window.__movil, puente = window.__puente || window.chrome?.webview; // la página propia que se abre sin internet
  if ((location.hostname !== 'music.youtube.com' && !LOCAL) || window.top !== window) return;
  const sinRed = () => LOCAL || !navigator.onLine;
  const pedirApp = (accion, mas) => puente?.postMessage(JSON.stringify({ accion, ...mas }));
  const SVG = {
    bajada: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z', listo: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z', basura: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z', carpeta: 'M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z', nube: 'M19.35 10.04A7.49 7.49 0 0 0 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46A5.5 5.5 0 0 1 17.5 11.5v.5H19a3 3 0 0 1 1.13 5.78l1.44 1.44A5 5 0 0 0 19.35 10.04zM3 5.27l2.75 2.74A6 6 0 0 0 6 20h11.73l2 2L21 20.73 4.27 4 3 5.27z',
    tocar: 'M8 5v14l11-7z', pausa: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z', sig: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z', ant: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    lista: 'M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z',
    gusta: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    casa: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z', tema: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z', volumen: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.5 4.5 0 0 0 16.5 12z',
    bajar: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z', cuenta: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  };
  // Celular: buscador arriba, menús abajo y la canción en una barra chica que se abre al tocarla.
  const CSS_MOVIL = `
    .app { -webkit-tap-highlight-color: transparent; user-select: none; -moz-user-select: none; } .app::before { content: ''; position: fixed; inset: 0; background: var(--fondo); }
    .nav:hover, .fila:hover, .ficha:hover, .ahora:hover, .redondo:hover, .mia:hover { background: none; } .nav.activo { background: none; } .fila.suena { background: var(--tono); } .redondo.principal:hover { background: var(--acento); }
    button:active { opacity: .6; } .lado { z-index: 1; } .grande, .barra { z-index: 2; } .avisos { z-index: 3; }
    .lado { top: auto; right: 0; width: auto; height: 64px; bottom: 0; flex-direction: row; align-items: center; padding: 0 6px; gap: 0; background: var(--panel); }
    .lado input { position: fixed; top: 8px; left: 12px; right: 60px; width: auto; height: 46px; margin: 0; font-size: 16px; user-select: text; -moz-user-select: text; } .con-cuenta .lado input { right: 108px; }
    .lado .nav { flex: 1; width: auto; min-width: 0; height: 60px; flex-direction: column; justify-content: center; gap: 2px; padding: 0; font-size: 12px; color: var(--suave); }
    .lado .nav.activo { color: var(--texto); font-weight: 500; } .nav svg { box-sizing: content-box; padding: 3px 18px; border-radius: 16px; } .nav.activo svg { background: var(--acento); color: var(--sobre); }
    .lado .nav.arriba { position: fixed; top: 7px; right: 8px; width: 48px; height: 48px; color: var(--texto); } .lado .nav.arriba svg { padding: 0; } .nav.arriba span, .mias { display: none; } .lado .nav.arriba.cuenta { right: 56px; font-size: 0; }
    .centro { left: 0; top: 62px; bottom: 128px; padding: 10px 14px 24px; overscroll-behavior: contain; } .con-bajada .centro { padding-bottom: 110px; }
    h1 { font-size: 26px; overflow-wrap: anywhere; } .rejilla { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; } .ficha { padding: 6px; }
    .cabeza { flex-direction: column; align-items: center; text-align: center; gap: 14px; } .cabeza img { width: 180px; height: 180px; } .cabeza .botones { justify-content: center; gap: 8px; } .cabeza .botones button { height: 46px; padding: 0 16px 0 10px; gap: 6px; }
    .fila { padding: 0 8px 0 4px; gap: 12px; } .renglon .redondo { visibility: visible; } .carril { grid-auto-columns: 144px; scrollbar-width: none; margin: 0 -6px 24px; } .carril.canciones { grid-auto-columns: 86%; }
    .barra { bottom: 64px; height: 64px; display: flex; gap: 6px; padding: 0 10px 0 4px; border: 0; } .barra .ahora { flex: 1; } .barra .ahora img, .barra .ahora .hueco { width: 46px; height: 46px; border-radius: 10px; } .barra .derecha, .barra .mandos .ant { display: none; }
    .barra .mandos { gap: 6px; } .barra .redondo { width: 46px; height: 46px; } .barra .linea { position: absolute; left: 0; right: 0; top: 0; display: block; pointer-events: none; } .barra .linea span { display: none; } .barra .linea input { display: block; margin: 0; height: 2px; border-radius: 0; }
    .barra .linea input::-moz-range-thumb { width: 0; height: 0; }
    .ampliada .barra { bottom: 0; height: 176px; flex-direction: column; justify-content: center; padding: 0 22px 18px; background: var(--fondo); } .ampliada .barra .ahora { display: none; } .ampliada .barra > div { width: 100%; display: flex; flex-direction: column-reverse; gap: 14px; }
    .ampliada .barra .linea { position: static; display: grid; pointer-events: auto; } .ampliada .barra .linea span { display: inline; } .ampliada .barra .linea input { height: 4px; border-radius: 2px; padding: 0; margin: 12px 0; } .ampliada .barra .linea input::-moz-range-thumb { width: 18px; height: 18px; }
    .ampliada .barra .mandos { gap: 30px; } .ampliada .barra .mandos .ant { display: grid; } .ampliada .barra .redondo { width: 56px; height: 56px; } .ampliada .barra .principal { width: 68px; height: 68px; } .ampliada .barra .redondo svg { width: 32px; height: 32px; } .ampliada .barra .derecha { display: none; }
    .grande { bottom: 176px; padding: 64px 14px 14px; overscroll-behavior: contain; } .grande.abierta { display: block; overflow-y: auto; } .grande .cola { display: block; overflow: visible; margin-top: 28px; } .tapa img { width: min(84vw, 48vh); } .grande > button { position: fixed; top: 8px; left: 8px; width: 48px; height: 48px; }
    .avisos { left: 12px; right: 12px; bottom: 138px; width: auto; } .bajando { position: fixed; left: 10px; right: 10px; bottom: 134px; margin: 0; background: var(--panel); border: 1px solid var(--tono); } .bajando button { padding: 6px 0; } .con-bajada .avisos { bottom: 238px; }
    @media (orientation: landscape) { .rejilla { grid-template-columns: repeat(auto-fill, minmax(150px,1fr)); } .ampliada .barra { height: 132px; padding-bottom: 6px; } .ampliada .barra > div { gap: 0; } .grande { bottom: 132px; } }`;
  const CSS = `
    :host { all: initial; }
    .app { --fondo:#fff; --panel:#f3f3f3; --tono:#e4e4e4; --texto:#111; --suave:#5c5c5c; --acento:#111; --sobre:#fff;
      font: 14px Roboto, 'Segoe UI Variable Text', 'Segoe UI', sans-serif; color: var(--texto); }
    .app.oscuro { --fondo:#000; --panel:#121212; --tono:#262626; --texto:#f2f2f2; --suave:#a6a6a6; --acento:#fff; --sobre:#000; }
    * { box-sizing: border-box; scrollbar-width: thin; scrollbar-color: var(--tono) transparent; }
    button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; text-align: left; padding: 0; }
    button:focus-visible, input:focus-visible { outline: 2px solid var(--acento); outline-offset: -2px; }
    svg { width: 24px; height: 24px; fill: currentColor; flex: none; display: block; }
    img, .hueco { background: var(--tono); object-fit: cover; flex: none; display: block; }
    .corta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .suave { color: var(--suave); font-size: 13px; }
    .lado { position: fixed; left: 0; top: 0; bottom: 88px; width: 248px; background: var(--panel); padding: 12px; display: flex; flex-direction: column; gap: 2px; }
    .lado input { font: inherit; color: var(--texto); background: var(--tono); border: 0; border-radius: 24px; height: 44px; padding: 0 18px; margin-bottom: 10px; width: 100%; }
    .lado input::placeholder { color: var(--suave); }
    .nav { display: flex; align-items: center; gap: 14px; height: 46px; padding: 0 16px; border-radius: 23px; width: 100%; flex: none; }
    .nav:hover, .fila:hover { background: var(--tono); } .nav.activo { background: var(--acento); color: var(--sobre); }
    .mias { flex: 1; overflow-y: auto; margin: 8px 0; border-top: 1px solid var(--tono); padding-top: 8px; min-height: 0; }
    .mia { display: flex; align-items: center; gap: 12px; padding: 6px 8px; border-radius: 14px; width: 100%; } .mia:hover, .mia.activo { background: var(--tono); }
    .mia img, .mia .hueco { width: 40px; height: 40px; border-radius: 10px; }
    .centro { position: fixed; left: 248px; right: 0; top: 0; bottom: 88px; overflow-y: auto; background: var(--fondo); padding: 28px 32px; }
    .oficial .centro { display: none; }
    .cabeza { display: flex; gap: 24px; align-items: end; margin-bottom: 24px; } .cabeza img { width: 168px; height: 168px; border-radius: 24px; }
    h1 { font-size: 30px; font-weight: 500; margin: 0 0 6px; }
    .lleno { background: var(--acento); color: var(--sobre); border-radius: 24px; height: 48px; padding: 0 24px 0 18px; display: inline-flex; align-items: center; gap: 8px; margin-top: 14px; font-weight: 500; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 20px; }
    .ficha { border-radius: 24px; padding: 10px; min-width: 0; } .ficha:hover { background: var(--panel); } .ficha img { width: 100%; aspect-ratio: 1; border-radius: 18px; margin-bottom: 10px; }
    .fila { display: grid; grid-template-columns: 44px minmax(0,1fr) auto; gap: 14px; align-items: center; width: 100%; height: 60px; padding: 0 14px 0 8px; border-radius: 16px;
      content-visibility: auto; contain-intrinsic-size: auto 60px; }
    .fila img, .fila .hueco { width: 44px; height: 44px; border-radius: 10px; } .fila.suena { background: var(--tono); font-weight: 500; }
    .barra { position: fixed; left: 0; right: 0; bottom: 0; height: 88px; background: var(--panel); border-top: 1px solid var(--tono);
      display: grid; grid-template-columns: minmax(0,1fr) minmax(260px,1.3fr) minmax(0,1fr); gap: 20px; align-items: center; padding: 0 20px 0 12px; }
    .ahora { display: flex; gap: 14px; align-items: center; min-width: 0; padding: 6px; border-radius: 18px; } .ahora:hover { background: var(--tono); }
    .ahora img, .ahora .hueco { width: 56px; height: 56px; border-radius: 12px; } .ahora > div:last-child { min-width: 0; }
    .mandos { display: flex; justify-content: center; align-items: center; gap: 14px; } .redondo { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; }
    .redondo:hover { background: var(--tono); } .redondo.principal { background: var(--acento); color: var(--sobre); }
    .linea { display: grid; grid-template-columns: 40px 1fr 40px; gap: 8px; align-items: center; font-size: 12px; color: var(--suave); }
    input[type=range] { appearance: none; width: 100%; height: 4px; border-radius: 2px; background: linear-gradient(to right, var(--acento) var(--p, 0%), var(--tono) var(--p, 0%)); margin: 6px 0; cursor: pointer; }
    input[type=range]::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; border-radius: 50%; background: var(--acento); }
    .derecha { display: flex; gap: 10px; align-items: center; justify-content: end; } .derecha input { max-width: 110px; }
    .grande { position: fixed; inset: 0 0 88px; background: var(--fondo); display: none; grid-template-columns: minmax(0,1fr) minmax(0,400px); gap: 40px; padding: 64px 48px 32px; }
    .grande.abierta { display: grid; } .grande > button { position: absolute; top: 14px; left: 14px; }
    .tapa { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 0; text-align: center; gap: 6px; }
    .tapa img { width: min(100%, 56vh); aspect-ratio: 1; border-radius: 28px; margin-bottom: 18px; } .tapa h1 { font-size: 24px; margin: 0; }
    .cola { overflow-y: auto; min-height: 0; } h2 { font-size: 16px; font-weight: 500; margin: 0 0 12px 8px; }
    .carril { display: grid; grid-auto-flow: column; grid-auto-columns: 172px; gap: 12px; overflow-x: auto; margin: 0 -10px 32px; padding-bottom: 6px; }
    .carril.canciones { grid-template-rows: repeat(4, 60px); grid-auto-columns: minmax(300px, 46%); gap: 0 12px; }
    .centro h2 { font-size: 20px; margin: 0 0 12px; } .vacio { height: 100%; display: grid; place-content: center; justify-items: center; text-align: center; gap: 10px; }
    .vacio > svg { width: 72px; height: 72px; color: var(--suave); } .vacio h1 { font-size: 24px; margin: 8px 0 0; } .vacio p { margin: 0; max-width: 420px; line-height: 1.5; }
    .renglon { display: grid; grid-template-columns: minmax(0,1fr) 44px; align-items: center; content-visibility: auto; contain-intrinsic-size: auto 60px; }
    .renglon .redondo { color: var(--suave); visibility: hidden; } .renglon:hover .redondo, .renglon .redondo:focus-visible, .renglon .redondo.fijo { visibility: visible; } .redondo.fijo { color: var(--texto); cursor: default; }
    .carril .renglon { grid-template-columns: minmax(0,1fr); } .carril .renglon .redondo { display: none; }
    .botones { display: flex; flex-wrap: wrap; gap: 10px; } .tonal { background: var(--tono); border-radius: 24px; height: 48px; padding: 0 22px 0 16px; display: inline-flex; align-items: center; gap: 8px; margin-top: 14px; }
    .avisos { position: fixed; right: 20px; bottom: 104px; width: min(380px, calc(100% - 40px)); display: grid; gap: 10px; }
    .aviso { background: var(--panel); border: 1px solid var(--tono); border-radius: 24px; padding: 18px 20px; line-height: 1.5; } .aviso strong { font-weight: 500; font-size: 16px; }
    .aviso .botones { justify-content: end; margin-top: 12px; } .aviso .botones button { height: 40px; margin: 0; padding: 0 18px; } .aviso .lista { max-height: 180px; overflow-y: auto; margin: 6px 0; }
    .bajando { background: var(--tono); border-radius: 18px; padding: 10px 14px; margin-bottom: 6px; font-size: 13px; display: none; } .bajando.si { display: block; }
    .bajando progress { width: 100%; height: 4px; appearance: none; border: 0; display: block; margin: 8px 0; } .bajando progress::-webkit-progress-bar { background: var(--fondo); border-radius: 2px; } .bajando progress::-webkit-progress-value { background: var(--acento); border-radius: 2px; }
    @media (max-width: 860px) { .grande { grid-template-columns: 1fr; } .grande .cola { display: none; } }
    input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: var(--acento); } progress::-moz-progress-bar { background: var(--acento); border-radius: 2px; } .bajando progress { background: var(--fondo); }
    ${MOVIL ? CSS_MOVIL : ''}`;

  const el = (t, clase, ...hijos) => { const e = document.createElement(t); if (clase) e.className = clase; e.append(...hijos.filter(h => h != null)); return e; };
  const icono = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SVG[n]); s.append(p); return s; };
  const boton = (clase, accion, ...h) => { const b = el('button', clase, ...h); b.onclick = accion; return b; };
  const redondo = (n, nombre, accion, extra = '') => { const b = boton('redondo ' + extra, accion, icono(n)); b.title = nombre; b.setAttribute('aria-label', nombre); return b; };
  const imagen = u => { if (!u) return el('div', 'hueco'); const i = el('img'); i.loading = 'lazy'; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.src = u; return i; };
  const tamano = (u, n) => (u || '').replace(/=w\d+-h\d+.*$/, `=w${n}-h${n}-l90-rj`);
  const llenar = r => r.style.setProperty('--p', 100 * (r.value - r.min) / (r.max - r.min || 1) + '%');
  const reloj = s => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
  const $ = s => document.querySelector(s);

  // --- Datos: se piden con el mismo canal que usa la página, solo para leer.
  const pedir = async (ruta, cuerpo) => {
    const red = $('ytmusic-app')?.networkManager;
    if (!red) throw Error('La página todavía no está lista');
    return red.fetch(ruta, cuerpo);
  };
  const buscarTodo = (o, clave, r = []) => { if (o && typeof o === 'object') for (const k in o) { if (k === clave) r.push(o[k]); else buscarTodo(o[k], clave, r); } return r; };
  const texto = t => t?.runs?.map(r => r.text).join('') || t?.simpleText || '';
  const foto = o => { const t = buscarTodo(o, 'thumbnails')[0]; return t?.length ? t[Math.min(1, t.length - 1)].url : ''; };
  const cancion = r => {
    const cols = (r.flexColumns || []).map(c => texto(c.musicResponsiveListItemFlexColumnRenderer?.text));
    const w = buscarTodo(r.overlay || r, 'watchEndpoint')[0], id = r.playlistItemData?.videoId || w?.videoId;
    const dura = texto(r.fixedColumns?.[0]?.musicResponsiveListItemFixedColumnRenderer?.text) || (cols[1]?.match(/\d+:\d\d(:\d\d)?/) || [''])[0];
    return id && { id, titulo: cols[0], artista: (cols[1] || '').replace(/ • \d+:\d\d(:\d\d)?.*$/, ''), dura, lista: w?.playlistId, foto: foto(r.thumbnail) };
  };
  const ficha = r => { const id = r.navigationEndpoint?.browseEndpoint?.browseId; return id && { id, titulo: texto(r.title), detalle: texto(r.subtitle), foto: foto(r.thumbnailRenderer) }; };
  const siguiente = o => buscarTodo(o, 'continuationCommand')[0]?.token || buscarTodo(o, 'nextContinuationData')[0]?.continuation;

  async function* paginas(id, claveLista) {
    const primera = await pedir('/browse', { browseId: id });
    let zona = claveLista ? buscarTodo(primera, claveLista)[0] || buscarTodo(primera, 'musicShelfRenderer')[0] || primera : primera;
    yield { primera, zona };
    for (let t = siguiente(zona), n = 0; t && n < 60; n++) {
      zona = await pedir('/browse', { continuation: t });
      yield { zona };
      const otro = siguiente(zona); t = otro === t ? null : otro;
    }
  }

  // --- Pantallas
  const ir = endpoint => $('ytmusic-app').dispatchEvent(new CustomEvent('yt-navigate', { bubbles: true, composed: true, detail: { endpoint } }));
  let app, centro, mias, actual = 0, sonando = '';
  const marcar = clave => app.querySelectorAll('[data-clave]').forEach(e => e.classList.toggle('activo', e.dataset.clave === clave));
  const modoOficial = v => { app.classList.toggle('oficial', v); document.documentElement.classList.toggle('vista-oficial', v); };
  let raizVista = null; // a dónde regresa el botón Atrás del celular desde una playlist
  let ultima = null; // la vista en línea que se ve, para recargarla cuando vuelva el internet
  const sinInternet = (clave, ver) => {
    abrirVista(clave); ultima = ver;
    vacio('nube', 'Sin acceso a internet', 'Tu música descargada sigue disponible en Local.');
    centro.firstChild.append(el('div', 'botones', boton('lleno', verLocal, icono('bajada'), 'Ir a Local'), boton('tonal', () => LOCAL ? pedirApp('reintentar') : ver(), 'Reintentar')));
  };
  const abrirVista = clave => { ultima = null; modoOficial(false); grande(false); marcar(clave); centro.replaceChildren(el('p', 'suave', 'Cargando…')); centro.scrollTop = 0; return ++actual; };
  const vacio = (n, titulo, detalle) => centro.replaceChildren(el('div', 'vacio', icono(n), el('h1', '', titulo), el('p', 'suave', detalle)));
  // Windows a veces dice que hay red cuando no la hay; esto lo comprueba de verdad.
  const hayRed = () => fetch('/generate_204', { cache: 'no-store', signal: AbortSignal.timeout(6000) }).then(() => true, () => false);
  const falla = async (turno, x, clave, ver) => {
    const caida = sinRed() || !await hayRed(); if (turno !== actual) return; if (caida) return sinInternet(clave, ver); console.warn('interfaz', x);
    centro.replaceChildren(el('h1', '', 'No pude cargar esta pantalla'), el('p', 'suave', 'La música sigue funcionando. Puedes verla en la página oficial.'), boton('lleno', () => { ir({ browseEndpoint: { browseId: 'FEmusic_home' } }); oficial(); }, 'Abrir página oficial'));
  };
  const fila = (c, lista) => {
    const b = boton('fila', () => tocarYT({ videoId: c.id, ...((lista || c.lista) && { playlistId: lista || c.lista }) }), imagen(c.foto),
      el('div', '', el('div', 'corta', c.titulo), el('div', 'corta suave', c.artista)), el('span', 'suave', c.dura));
    b.dataset.id = c.id; b.classList.toggle('suena', c.id === sonando);
    const r = el('div', 'renglon', b); r.cancion = c; ponerMarca(r); return r;
  };
  // A la derecha de cada canción: palomita si ya está en la carpeta, o el botón para bajarla.
  const ponerMarca = r => {
    const c = r.cancion, ya = !!reg.canciones[c.id]; if (r.ya === ya) return; r.ya = ya; r.children[1]?.remove();
    r.append(ya ? redondo('listo', 'Ya está descargada', () => {}, 'fijo') : redondo('bajada', 'Descargar', () => pedirApp('bajar', { canciones: [datos(c)] })));
  };
  const datos = c => ({ id: c.id, titulo: c.titulo, artista: c.artista, dura: c.dura, foto: c.foto });

  async function verPlaylists() {
    if (sinRed()) return sinInternet('playlists', verPlaylists);
    const turno = abrirVista('playlists'); ultima = raizVista = verPlaylists;
    try {
      const rejilla = el('div', 'rejilla'); let n = 0; const lado = [];
      if (!window.ytcfg?.get('LOGGED_IN')) return centro.replaceChildren(el('h1', '', 'Mis playlists'), el('p', 'suave', 'Inicia sesión para ver tus playlists.'), boton('lleno', entrar, 'Iniciar sesión'));
      for await (const { zona } of paginas('FEmusic_liked_playlists')) {
        if (turno !== actual) return;
        for (const p of buscarTodo(zona, 'musicTwoRowItemRenderer').map(ficha)) {
          if (!p || !/^VL/.test(p.id)) continue; n++;
          rejilla.append(boton('ficha', () => verLista(p), imagen(tamano(p.foto, 320)), el('div', 'corta', p.titulo), el('div', 'corta suave', p.detalle)));
          const m = boton('mia', () => verLista(p), imagen(p.foto), el('div', 'corta', p.titulo)); m.dataset.clave = p.id; lado.push(m);
        }
        if (!n) throw Error('sin playlists');
        centro.replaceChildren(el('h1', '', 'Mis playlists'), rejilla); mias.replaceChildren(...lado);
      }
    } catch (x) { falla(turno, x, 'playlists', verPlaylists); }
  }

  async function verLista(p) {
    if (sinRed()) return sinInternet(p.id, () => verLista(p));
    const todas = [], acciones = el('div', 'botones');
    const turno = abrirVista(p.id); ultima = () => verLista(p); const lista = /^VL/.test(p.id) ? p.id.slice(2) : '', filas = el('div'), cuenta = el('div', 'suave'); let n = 0;
    try {
      for await (const { primera, zona } of paginas(p.id, 'musicPlaylistShelfRenderer')) {
        if (turno !== actual) return;
        const cs = buscarTodo(zona, 'musicResponsiveListItemRenderer').map(cancion).filter(Boolean); n += cs.length;
        cs.forEach(c => { c.foto ||= p.foto; c.artista ||= p.detalle || ''; }); filas.append(...cs.map(c => fila(c, lista))); todas.push(...cs); cuenta.textContent = n === 1 ? '1 canción' : `${n} canciones`;
        if (primera) {
          if (!n) return p.id === 'VLLM' ? vacio('gusta', 'Aquí aparecerán tus canciones favoritas', 'Dale “me gusta” a una canción en YouTube Music y la verás aquí la próxima vez que abras esta sección.')
            : vacio('lista', 'Esta playlist está vacía', 'Agrega canciones desde YouTube Music y aparecerán aquí.');
          const e = buscarTodo(primera, 'musicResponsiveHeaderRenderer')[0] || buscarTodo(primera, 'musicDetailHeaderRenderer')[0];
          centro.replaceChildren(el('div', 'cabeza', imagen(tamano(foto(e) || p.foto, 400)), el('div', '', el('h1', '', texto(e?.title) || p.titulo), cuenta,
            acciones)), filas);
          acciones.append(boton('lleno', () => tocarYT({ videoId: cs[0].id, playlistId: lista || cs[0].lista }), icono('tocar'), 'Reproducir'));
          p.titulo = texto(e?.title) || p.titulo;
        }
      }
      // Solo con la lista completa se puede descargar o comparar.
      if (turno === actual && lista) { const b = el('span'); acciones.append(b); b.pintar = () => b.replaceChildren(botonDescarga(p, todas)); b.className = 'descarga'; b.pintar(); comparar([{ id: p.id, titulo: p.titulo, canciones: todas }]); }
    } catch (x) { if (!n) falla(turno, x, p.id, () => verLista(p)); else if (turno === actual) cuenta.textContent += ' (no pude cargar el resto)'; }
  }

  async function verExplorar() {
    if (sinRed()) return sinInternet('explorar', verExplorar);
    const turno = abrirVista('explorar'); ultima = raizVista = verExplorar; let n = 0, paginasVistas = 0;
    try {
      for await (const { zona } of paginas('FEmusic_home')) {
        if (turno !== actual) return;
        if (!paginasVistas) centro.replaceChildren(el('h1', '', 'Explorar'));
        for (const s of buscarTodo(zona, 'musicCarouselShelfRenderer')) {
          const canciones = buscarTodo(s.contents, 'musicResponsiveListItemRenderer').map(cancion).filter(Boolean).map(c => fila(c));
          const fichas = buscarTodo(s.contents, 'musicTwoRowItemRenderer').map(r => {
            const nav = r.navigationEndpoint, id = nav?.browseEndpoint?.browseId, p = { id, titulo: texto(r.title), detalle: texto(r.subtitle), foto: foto(r.thumbnailRenderer) };
            const abre = nav?.watchEndpoint ? () => tocarYT(nav.watchEndpoint) : /^(VL|MPRE)/.test(id || '') ? () => verLista(p) : null;
            return abre && boton('ficha', abre, imagen(tamano(p.foto, 320)), el('div', 'corta', p.titulo), el('div', 'corta suave', p.detalle));
          }).filter(Boolean);
          const hijos = canciones.length ? canciones : fichas; if (!hijos.length) continue; n++;
          centro.append(el('h2', '', texto(buscarTodo(s.header, 'title')[0]) || 'Para ti'), el('div', canciones.length ? 'carril canciones' : 'carril', ...hijos));
        }
        if (++paginasVistas === 4) break;
      }
      if (!n) throw Error('sin secciones');
    } catch (x) { if (!n) falla(turno, x, 'explorar', verExplorar); }
  }

  async function verBusqueda(q) {
    if (sinRed()) return sinInternet('', () => verBusqueda(q));
    const turno = abrirVista(''); ultima = raizVista = () => verBusqueda(q);
    try {
      const r = await pedir('/search', { query: q, params: 'EgWKAQIIAWoMEA4QChADEAQQCRAF' });
      if (turno !== actual) return;
      const cs = buscarTodo(r, 'musicResponsiveListItemRenderer').map(cancion).filter(Boolean);
      centro.replaceChildren(el('h1', '', q), el('p', 'suave', cs.length ? 'Canciones' : 'No encontré canciones con ese nombre.'), ...cs.map(c => fila(c)));
    } catch (x) { falla(turno, x, '', () => verBusqueda(q)); }
  }

  function atras() {
    const a = avisos.lastElementChild, clave = app.querySelector('.nav.activo')?.dataset.clave;
    if (a) a.remove(); else if (panel.classList.contains('abierta')) grande(false);
    else if (clave === 'local' && vistaLocal) verLocal(); else if (!clave && raizVista && centro.querySelector('.cabeza')) raizVista();
    else if (clave !== (LOCAL ? 'local' : 'playlists')) LOCAL ? verLocal() : verPlaylists(); else pedirApp('salir');
  }
  const oficial = () => { actual++; grande(false); marcar('oficial'); modoOficial(true); };
  const entrar = () => { location.href = 'https://accounts.google.com/ServiceLogin?service=youtube&continue=' + encodeURIComponent('https://www.youtube.com/signin?action_handle_signin=true&next=' + encodeURIComponent('https://music.youtube.com/')); };

  // --- Descargas. La app de Windows baja y revisa la carpeta; aquí solo se muestra y se pregunta.
  let reg = { canciones: {}, playlists: {}, fallas: {}, carpeta: '' }, avisos, bajando, listoReg = false;
  const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  const aviso = (clave, titulo, cuerpo, ...botones) => {
    avisos.querySelector(`[data-clave="${clave}"]`)?.remove(); const a = el('div', 'aviso', el('strong', '', titulo), cuerpo); a.dataset.clave = clave; a.setAttribute('role', 'status');
    const cerrar = f => () => { a.remove(); f?.(); }; a.append(el('div', 'botones', ...botones.map(([n, f, clase]) => boton(clase || 'tonal', cerrar(f), n)))); avisos.append(a); return a;
  };
  const mensaje = m => { const a = aviso('mensaje', 'SimplyMusic', el('div', '', m), ['Entendido', null]); setTimeout(() => a.remove(), 9000); };
  const segundos = d => (d || '').split(':').reduce((s, x) => s * 60 + +x, 0) || 210;
  const peso = cs => { const mb = cs.reduce((s, c) => s + segundos(c.dura), 0) * 0.0167; return mb > 900 ? (mb / 1024).toFixed(1) + ' GB' : Math.max(1, Math.round(mb)) + ' MB'; };

  function botonDescarga(p, todas) {
    if (reg.playlists[p.id]?.sinc) return boton('tonal', () => aviso('soltar', '¿Dejar de sincronizar?', el('div', '', `${p.titulo} ya no avisará de cambios. Las canciones descargadas se quedan.`), ['Cancelar'], ['Dejar de sincronizar', () => pedirApp('soltar', { id: p.id }), 'lleno']), icono('listo'), 'Sincronizada');
    return boton('tonal', () => {
      const faltan = todas.filter(c => !reg.canciones[c.id]);
      aviso('bajar', 'Descargar ' + p.titulo, el('div', '', faltan.length ? `${plural(faltan.length, 'canción', 'canciones')}, unos ${peso(faltan)}. Van una por una y con pausas, así que puede tardar.` : 'Ya tienes todas las canciones. Solo activaré la sincronización.'),
        ['Cancelar'], ['Descargar', () => pedirApp('sincronizar', { playlists: [{ id: p.id, titulo: p.titulo, canciones: todas.map(datos) }] }), 'lleno']);
    }, icono('bajada'), 'Descargar playlist');
  }

  // Compara playlists completas contra la carpeta y pregunta antes de tocar nada.
  const pospuestos = new Set();
  function comparar(listas) {
    const cambios = [];
    for (const l of listas) {
      const r = reg.playlists[l.id]; if (!r?.sinc || !l.canciones.length || bajando.classList.contains('si')) continue;
      const ahora = new Set(l.canciones.map(c => c.id)), nuevas = [...ahora].filter(id => !reg.canciones[id] && !reg.fallas[id]).length, quitadas = r.ids.filter(id => !ahora.has(id)).length;
      const clave = [l.id, nuevas, quitadas].join(); if ((nuevas || quitadas) && !pospuestos.has(clave)) cambios.push({ l, nuevas, quitadas, clave, muchas: quitadas > 5 && quitadas > r.ids.length / 2 });
    }
    if (!cambios.length) return;
    const lista = el('div', 'lista', ...cambios.map(x => el('div', '', `${x.l.titulo}: ` + [x.nuevas && plural(x.nuevas, 'por descargar', 'por descargar'), x.quitadas && plural(x.quitadas, 'quitada', 'quitadas')].filter(Boolean).join(', ') + (x.muchas ? '. Son muchas quitadas: revisa que sea correcto.' : ''))));
    aviso('cambios', 'Tus playlists cambiaron', el('div', '', lista, el('div', 'suave', '¿Sincronizar descargas? Lo quitado ' + BORRA + ' si no está en otra playlist.')),
      ['Ahora no', () => cambios.forEach(x => pospuestos.add(x.clave))], ['Sincronizar', () => pedirApp('sincronizar', { playlists: cambios.map(x => ({ id: x.l.id, titulo: x.l.titulo, canciones: x.l.canciones.map(datos) })) }), 'lleno']);
  }
  async function leerLista(id) {
    const cs = []; for await (const { zona } of paginas(id, 'musicPlaylistShelfRenderer')) cs.push(...buscarTodo(zona, 'musicResponsiveListItemRenderer').map(cancion).filter(Boolean)); return cs;
  }
  let revisando = false;
  async function buscarCambios() {
    if (sinRed() || revisando || !window.ytcfg?.get('LOGGED_IN') && !window.__probando) return; revisando = true; const listas = [];
    for (const [id, p] of Object.entries(reg.playlists)) if (p.sinc) try { listas.push({ id, titulo: p.titulo, canciones: await leerLista(id) }); } catch (x) { console.warn('no pude revisar', id, x); } // a medias no se compara
    revisando = false; comparar(listas);
  }

  // --- Local: funciona siempre, con o sin internet.
  let MUSICA = 'https://descargas.simplymusic.test/'; const BORRA = MOVIL ? 'se borrará del teléfono' : 'se irá a la Papelera';
  const deLocal = id => ({ id, ...reg.canciones[id], foto: reg.canciones[id].caratula ? MUSICA + '.simplymusic/caratulas/' + id + '.jpg' : '' });
  const enUso = id => Object.values(reg.playlists).some(p => p.ids.includes(id));
  const filaLocal = (ids, i) => {
    const c = deLocal(ids[i]), b = boton('fila', () => tocarLocal(ids, i), imagen(c.foto), el('div', '', el('div', 'corta', c.titulo), el('div', 'corta suave', c.artista)), el('span', 'suave', c.dura));
    b.dataset.id = c.id; b.classList.toggle('suena', c.id === sonando);
    return el('div', 'renglon', b, enUso(c.id) ? null : redondo('basura', 'Borrar descarga', () => aviso('borrar', '¿Borrar descarga?', el('div', '', c.titulo + ' ' + BORRA + '.'), ['Cancelar'], ['Borrar', () => pedirApp('eliminar', { id: c.id }), 'lleno'])));
  };
  function verLocal(cual) {
    cual = typeof cual === 'string' ? cual : ''; const altura = vistaLocal === cual ? centro.scrollTop : 0; abrirVista('local'); vistaLocal = cual; raizVista = () => verLocal();
    const p = reg.playlists[cual], ids = p ? p.ids.filter(id => reg.canciones[id]) : Object.keys(reg.canciones).sort((a, b) => reg.canciones[a].titulo.localeCompare(reg.canciones[b].titulo));
    const listas = Object.entries(reg.playlists).filter(([, l]) => l.ids.some(id => reg.canciones[id]));
    const cabeza = p ? [boton('tonal', () => verLocal(), 'Volver a Local'), el('h1', '', p.titulo), el('p', 'suave', `${ids.length} de ${p.ids.length} descargadas` + (p.sinc ? '' : ', sin sincronizar'))]
      : [el('h1', '', 'Local'), el('p', 'suave', reg.carpeta), el('div', 'botones', boton('tonal', () => pedirApp('abrirCarpeta'), icono('carpeta'), 'Abrir carpeta'), MOVIL ? null : boton('tonal', () => pedirApp('cambiarCarpeta'), 'Cambiar carpeta'))];
    if (p) cabeza[0].style.margin = '0 0 18px';
    if (!ids.length) { centro.replaceChildren(...cabeza, el('p', 'suave', 'Todavía no hay música descargada. Abre una playlist y elige “Descargar playlist”.')); return; }
    const secciones = p || !listas.length ? [] : [el('h2', '', 'Playlists descargadas'), el('div', 'carril', ...listas.map(([id, l]) => { const hay = l.ids.filter(x => reg.canciones[x]); return boton('ficha', () => verLocal(id), imagen(deLocal(hay[0]).foto), el('div', 'corta', l.titulo), el('div', 'corta suave', `${hay.length} de ${l.ids.length}`)); }))];
    if (secciones[0]) secciones[0].style.marginTop = '28px';
    const tocar = boton('lleno', () => tocarLocal(ids, 0), icono('tocar'), 'Reproducir'); tocar.style.marginBottom = '16px';
    const t = el('h2', '', plural(ids.length, 'canción descargada', 'canciones descargadas')); t.style.marginTop = '24px';
    centro.replaceChildren(...cabeza, ...secciones, t, tocar, ...ids.map((_, i) => filaLocal(ids, i))); centro.scrollTop = altura;
  }
  let vistaLocal = null;

  // --- Reproducción: la página oficial en línea, o un audio propio para lo descargado.
  const yt = window.nuestro || {}, audio = new Audio(); audio.preload = 'auto'; audio.addEventListener('play', () => { modo = 'local'; });
  let modo = 'yt', lista = [], pos = 0, seguidas = 0, pintar = () => {}, volumenActual = 100;
  const tocarYT = watchEndpoint => { audio.pause(); modo = 'yt'; ir({ watchEndpoint }); };
  const estadoLocal = () => { const c = lista[pos] && reg.canciones[lista[pos]] && deLocal(lista[pos]); if (modo === 'local' && c) pintar({ id: c.id, titulo: c.titulo, artista: c.artista, caratula: c.foto, estado: audio.paused ? 2 : 1, seg: audio.currentTime, dura: audio.duration || segundos(c.dura), vol: volumenActual }); };
  function tocarLocal(ids, i) {
    lista = ids; pos = i; if (!reg.canciones[ids[i]]) return saltar(1); const c = deLocal(ids[i]);
    document.getElementById('movie_player')?.pauseVideo?.(); modo = 'local'; audio.volume = volumenActual / 100;
    audio.src = MUSICA + c.archivo.split('/').map(encodeURIComponent).join('/'); audio.play().catch(x => { if (x.name !== 'AbortError') console.warn('local', x); });
    navigator.mediaSession.metadata = new MediaMetadata({ title: c.titulo, artist: c.artista, artwork: c.foto ? [{ src: c.foto }] : [] });
    for (const [a, f] of [['play', mando.tocar], ['pause', mando.pausar], ['nexttrack', mando.siguiente], ['previoustrack', mando.anterior], ['seekto', x => mando.irA(x.seekTime)]]) navigator.mediaSession.setActionHandler(a, f);
    estadoLocal();
  }
  const saltar = n => { if (pos + n >= 0 && pos + n < lista.length) tocarLocal(lista, pos + n); else audio.pause(); };
  audio.onplaying = () => { seguidas = 0; }; audio.onended = () => saltar(1);
  audio.onerror = () => { if (++seguidas < 4) saltar(1); else mensaje('No pude abrir los archivos descargados.'); pedirApp('registro'); };
  for (const e of ['timeupdate', 'play', 'pause', 'loadedmetadata']) audio.addEventListener(e, estadoLocal);
  // El sistema necesita saber la duración y el segundo exacto para su propia barra de avance.
  const posicionSistema = () => { if (modo === 'local' && isFinite(audio.duration)) try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: 1 }); } catch { } };
  for (const e of ['loadedmetadata', 'play', 'pause', 'seeked']) audio.addEventListener(e, posicionSistema);
  const mando = {
    // Tocar y pausar nunca alternan: Android manda "detener" aunque ya esté en pausa.
    tocar: () => { if (modo === 'local') audio.play().catch(() => {}); else yt.tocar?.(); }, pausar: () => { audio.pause(); yt.pausar?.(); },
    alternar: () => modo === 'local' ? (audio.paused ? audio.play() : audio.pause()) : yt.alternar?.(), siguiente: () => modo === 'local' ? saltar(1) : yt.siguiente?.(),
    anterior: () => modo === 'local' ? (audio.currentTime > 4 ? audio.currentTime = 0 : saltar(-1)) : yt.anterior?.(), irA: s => modo === 'local' ? audio.currentTime = s : yt.irA?.(s),
    volumen: v => { volumenActual = v; audio.volume = v / 100; yt.volumen?.(v); },
  };

  // --- Carátula completa y cola: solo se abren si se toca la barra.
  let panel, tapa, cola, largoCola = 0;
  const enCola = () => [...document.querySelectorAll('ytmusic-player-queue ytmusic-player-queue-item')].filter(x => x.data?.videoId);
  function grande(ver = !panel.classList.contains('abierta')) { panel.classList.toggle('abierta', ver); app.classList.toggle('ampliada', ver); if (ver) pintarGrande(); }
  function pintarGrande() {
    const m = navigator.mediaSession.metadata; if (!m) return;
    if (modo === 'local') {
      tapa.replaceChildren(imagen(m.artwork?.[0]?.src), el('h1', '', m.title), el('div', 'suave', m.artist));
      cola.replaceChildren(el('h2', '', 'En la cola'), ...lista.slice(pos, pos + 60).filter(id => reg.canciones[id]).map(id => filaLocal(lista, lista.indexOf(id)))); return;
    }
    const u = m.artwork?.length ? m.artwork[m.artwork.length - 1].src : '';
    tapa.replaceChildren(imagen(tamano(u, 544)), el('h1', '', m.title), el('div', 'suave', m.artist));
    const items = enCola().slice(0, 60); largoCola = enCola().length;
    cola.replaceChildren(el('h2', '', 'En la cola'), ...items.map(i => {
      const b = boton('fila', () => i.querySelector('ytmusic-play-button-renderer')?.click(), imagen(foto(i.data)),
        el('div', '', el('div', 'corta', texto(i.data?.title)), el('div', 'corta suave', texto(i.data?.shortBylineText))), el('span', 'suave', texto(i.data?.lengthText)));
      b.classList.toggle('suena', i.data?.videoId === sonando); return b;
    }));
  }

  // --- Tema: sistema, blanco o negro. El acento queda en una variable para elegir colores después.
  const TEMAS = ['sistema', 'claro', 'oscuro'], NOMBRES = { sistema: 'Tema: automático', claro: 'Tema: blanco', oscuro: 'Tema: negro' }, noche = matchMedia('(prefers-color-scheme: dark)');
  let tema = window.__tema !== 'sistema' && window.__tema || localStorage.getItem('nuestro-tema') || 'sistema', letreroTema;
  const ponerTema = t => {
    tema = TEMAS.includes(t) ? t : 'sistema'; localStorage.setItem('nuestro-tema', tema); pedirApp('tema', { tema });
    const oscuro = tema === 'oscuro' || (tema === 'sistema' && noche.matches);
    app.classList.toggle('oscuro', oscuro); letreroTema.textContent = NOMBRES[tema]; puente?.postMessage(JSON.stringify({ oscuro }));
  };

  function armar() {
    const casa = document.createElement('div'); casa.id = 'nuestra-interfaz';
    casa.style.cssText = 'position:fixed;z-index:2147483000;left:0;top:0;width:0;height:0';
    const raiz = casa.attachShadow({ mode: 'open' }), estilo = el('style'); estilo.textContent = CSS;
    const nav = (n, clave, nombre, f) => { const b = boton('nav', f, icono(n), nombre); b.dataset.clave = clave; return b; };
    const buscar = el('input'); buscar.placeholder = 'Buscar canciones'; buscar.setAttribute('aria-label', 'Buscar canciones');
    buscar.onkeydown = e => { if (e.key === 'Enter' && buscar.value.trim()) { verBusqueda(buscar.value.trim()); if (MOVIL) buscar.blur(); } };
    const bTexto = el('div', 'corta'), bBarra = el('progress'); bBarra.max = 100; bajando = el('div', 'bajando', bTexto, bBarra, boton('suave', () => pedirApp('cancelar'), 'Detener')); avisos = el('div', 'avisos');
    letreroTema = el('span'); mias = el('div', 'mias'); centro = el('main', 'centro');
    const sinCuenta = !LOCAL && !window.ytcfg?.get('LOGGED_IN');
    const lado = el('nav', 'lado', buscar, nav('lista', 'playlists', MOVIL ? 'Playlists' : 'Mis playlists', verPlaylists), nav('gusta', 'VLLM', 'Me gusta', () => verLista({ id: 'VLLM', titulo: 'Me gusta' })),
      nav('casa', 'explorar', 'Explorar', verExplorar), nav('bajada', 'local', 'Local', () => verLocal()), mias, bajando,
      boton('nav arriba', () => { ponerTema(TEMAS[(TEMAS.indexOf(tema) + 1) % 3]); if (MOVIL) mensaje(NOMBRES[tema]); }, icono('tema'), letreroTema), sinCuenta ? nav('cuenta', 'cuenta', 'Iniciar sesión', entrar) : null);
    if (sinCuenta) lado.lastChild.classList.add('arriba', 'cuenta');

    const portada = el('div'), titulo = el('div', 'corta', 'Elige una canción'), artista = el('div', 'corta suave');
    const ahora = boton('ahora', () => grande(), portada, el('div', '', titulo, artista)); ahora.title = 'Ver carátula y cola';
    const play = redondo('tocar', 'Reproducir o pausar', () => mando.alternar(), 'principal');
    const t1 = el('span', '', '0:00'), t2 = el('span', '', '0:00'), avance = el('input'), vol = el('input');
    avance.type = vol.type = 'range'; avance.min = vol.min = 0; vol.max = 100; avance.max = 1; avance.value = 0; avance.setAttribute('aria-label', 'Avance'); vol.setAttribute('aria-label', 'Volumen'); t1.style.textAlign = 'right'; t2.style.textAlign = 'left';
    let arrastra = false; avance.oninput = () => { arrastra = true; t1.textContent = reloj(avance.value); llenar(avance); }; avance.onchange = () => { mando.irA(+avance.value); arrastra = false; };
    vol.value = 100; vol.oninput = () => { mando.volumen(+vol.value); llenar(vol); }; llenar(vol);
    const barra = el('footer', 'barra', ahora, el('div', '', el('div', 'mandos', redondo('ant', 'Anterior', () => mando.anterior(), 'ant'), play, redondo('sig', 'Siguiente', () => mando.siguiente())), el('div', 'linea', t1, avance, t2)),
      el('div', 'derecha', icono('volumen'), vol));
    tapa = el('div', 'tapa'); cola = el('div', 'cola'); panel = el('section', 'grande', redondo('bajar', 'Cerrar', () => grande(false)), tapa, cola);
    app = el('div', 'app', lado, centro, panel, avisos, barra); app.classList.toggle('con-cuenta', sinCuenta); raiz.append(estilo, app);
    for (const t of ['keydown', 'keyup', 'keypress']) casa.addEventListener(t, e => { if (e.key === 'Escape') grande(false); e.stopPropagation(); });
    document.body.append(casa); ponerTema(tema); noche.onchange = () => ponerTema(tema);

    let anterior = '', icon = '';
    window.addEventListener('nuestro-estado', ({ detail }) => { if (modo === 'yt') pintar(detail); });
    pintar = d => {
      const clave = d.id + d.titulo + d.caratula, suena = d.estado === 1 || d.estado === 3;
      if (!arrastra) { avance.max = Math.max(1, d.dura); avance.value = d.seg; llenar(avance); t1.textContent = reloj(d.seg); } t2.textContent = reloj(d.dura);
      if (d.vol >= 0 && raiz.activeElement !== vol) { vol.value = d.vol; llenar(vol); }
      if (icon !== (icon = suena ? 'pausa' : 'tocar')) play.replaceChildren(icono(icon));
      if (panel.classList.contains('abierta') && enCola().length !== largoCola) pintarGrande();
      if (clave === anterior) return; anterior = clave; sonando = d.id;
      puente?.postMessage(JSON.stringify({ titulo: d.titulo ? d.titulo + ' · ' + d.artista : 'SimplyMusic' })); titulo.textContent = d.titulo || 'Elige una canción'; artista.textContent = d.artista; portada.replaceChildren(imagen(d.caratula));
      app.querySelectorAll('.fila[data-id]').forEach(f => f.classList.toggle('suena', f.dataset.id === sonando));
      if (panel.classList.contains('abierta')) pintarGrande();
    };
    puente?.addEventListener('message', ({ data: m }) => {
      if (m.tipo === 'registro') {
        reg = m; MUSICA = m.base || MUSICA; app.querySelectorAll('.renglon').forEach(r => r.cancion && ponerMarca(r)); app.querySelectorAll('.descarga').forEach(b => b.pintar()); if (vistaLocal !== null && app.querySelector('.nav.activo')?.dataset.clave === 'local') verLocal(vistaLocal);
        if (!listoReg) { listoReg = true; setTimeout(buscarCambios, 3000); setInterval(buscarCambios, 30 * 60000); }
      } else if (m.tipo === 'avance') {
        bajando.classList.toggle('si', m.activo); app.classList.toggle('con-bajada', m.activo); if (m.activo) { bTexto.textContent = `Descargando ${m.numero} de ${m.total}: ${m.titulo}`; bBarra.value = m.por; }
      } else if (m.tipo === 'mensaje') mensaje(m.texto); else if (m.tipo === 'atras') atras(); else if (m.tipo === 'pausar') mando.pausar();
    });
    window.addEventListener('offline', () => { if (ultima) { const v = ultima; v(); } mensaje('Te quedaste sin internet. Local sigue disponible.'); });
    window.addEventListener('online', () => {
      if (!LOCAL) { if (ultima) ultima(); buscarCambios(); } else if (audio.paused) pedirApp('reintentar');
      else aviso('volvio', 'Volvió el internet', el('div', '', 'Al conectar se detiene la canción que suena.'), ['Después'], ['Conectar', () => pedirApp('reintentar'), 'lleno']);
    });
    window.nuestro = { ...yt }; Object.assign(window.nuestro, { verPlaylists, verLista, verBusqueda, grande, oficial, ponerTema, verExplorar, verLocal, buscarCambios, comparar, mando, atras, audio, registro: () => reg, raiz });
    window.quitarPortada?.(); if (LOCAL) verLocal(); else { verPlaylists(); hayRed().then(si => si || pedirApp('sinRed')); } pedirApp('registro');
  }
  const espera = setInterval(() => { if (document.body && (LOCAL || $('ytmusic-app')?.networkManager && window.ytcfg && window.nuestro)) { clearInterval(espera); try { armar(); } catch (x) { console.error('interfaz', x); } } }, 100);
})();
