// Nuestra interfaz. Vive encima de la página oficial, que sigue haciendo la conexión y la reproducción.
(() => {
  const LOCAL = ['app.simplymusic.test', '127.0.0.1'].includes(location.hostname), MOVIL = !!window.__movil, TV = !!window.__tv, puente = window.__puente || window.chrome?.webview; // la página propia que se abre sin internet
  if ((location.hostname !== 'music.youtube.com' && !LOCAL) || window.top !== window) return;
  // Dos modos que no se mezclan: "yt" usa la cuenta de Google y puede cambiarla; "simply" guarda todo en el dispositivo. Vacío: falta elegir.
  const MODO = window.__modo || '', SIMPLY = MODO === 'simply', ENTRAR = /smentrar=1/.test(location.hash), PEDIDA = location.hash.match(/smtocar=([\w-]{11})/)?.[1] || new URLSearchParams(location.search).get('tocar'); // PEDIDA: la que se tocó en el widget
  if (/#sm/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  const sinRed = () => LOCAL || !navigator.onLine;
  const pedirApp = (accion, mas) => puente?.postMessage(JSON.stringify({ accion, ...mas }));
  const SVG = {
    cast: 'M21 3H3a2 2 0 0 0-2 2v3h2V5h18v14h-7v2h7a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM1 18v3h3a3 3 0 0 0-3-3zm0-4v2a5 5 0 0 1 5 5h2a7 7 0 0 0-7-7zm0-4v2a9 9 0 0 1 9 9h2A11 11 0 0 0 1 10z',
    bajada: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z', listo: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z', basura: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z', carpeta: 'M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z', nube: 'M19.35 10.04A7.49 7.49 0 0 0 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46A5.5 5.5 0 0 1 17.5 11.5v.5H19a3 3 0 0 1 1.13 5.78l1.44 1.44A5 5 0 0 0 19.35 10.04zM3 5.27l2.75 2.74A6 6 0 0 0 6 20h11.73l2 2L21 20.73 4.27 4 3 5.27z',
    tocar: 'M8 5v14l11-7z', pausa: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z', sig: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z', ant: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    lista: 'M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z',
    gusta: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    casa: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z', tema: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z', volumen: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.5 4.5 0 0 0 16.5 12z',
    menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z', mas: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', cerrar: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    telefono: 'M17 1H7a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10v14z', lapiz: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    corazon: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
    biblioteca: 'M4 6H2v14a2 2 0 0 0 2 2h14v-2H4V6zm16-4H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-2 5h-3v5.5a2.5 2.5 0 1 1-1-2V5h4v2z',
    puntos: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', azar: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
    mix: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM7.76 16.24A6 6 0 0 1 7.76 7.76L6.34 6.34a8 8 0 0 0 0 11.32l1.42-1.42zm9.9 1.42a8 8 0 0 0 0-11.32l-1.42 1.42a6 6 0 0 1 0 8.48l1.42 1.42zM4.93 19.07a10 10 0 0 1 0-14.14L3.51 3.51a12 12 0 0 0 0 16.98l1.42-1.42zM20.49 20.49a12 12 0 0 0 0-16.98l-1.42 1.42a10 10 0 0 1 0 14.14l1.42 1.42z',
    luego: 'M3 4v6l5-3-5-3zm7 2h11v2H10V6zm-7 6h18v2H3v-2zm0 6h18v2H3v-2z', fila: 'M3 4h18v2H3V4zm0 6h18v2H3v-2zm7 6h11v2H10v-2zm-7-2v6l5-3-5-3z', marcador: 'M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2zm0 15l-5-2.18L7 18V5h10v13z', marcado: 'M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z',
    disco: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm0-12a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z', compartir: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z', fijar: 'M16 9V4h1V2H7v2h1v5a3 3 0 0 1-3 3v2h5.97v7l1 1 1-1v-7H19v-2a3 3 0 0 1-3-3z',
    no: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4 12a8 8 0 0 1 12.9-6.31L5.69 16.9A7.9 7.9 0 0 1 4 12zm8 8a7.9 7.9 0 0 1-4.9-1.69L18.31 7.1A8 8 0 0 1 12 20z', candado: 'M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zM9 6a3 3 0 0 1 6 0v2H9V6zm9 14H6V10h12v10z',
    exportar: 'M5 20h14v-2H5v2zM5 10h4v6h6v-6h4l-7-7-7 7z', salir: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8v-2H4V5z',
    bajar: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z', cuenta: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  };
  // Celular: buscador arriba, menús abajo y la canción en una barra chica que se abre al tocarla.
  const CSS_MOVIL = `
    .app { -webkit-tap-highlight-color: transparent; user-select: none; -moz-user-select: none; } .app::before { content: ''; position: fixed; inset: 0; background: var(--fondo); }
    .nav:hover, .fila:hover, .ficha:hover, .ahora:hover, .redondo:hover, .mia:hover, .opcion:hover { background: none; } .nav.activo { background: none; } .fila.suena { background: var(--tono); } .redondo.principal:hover { background: var(--acento); }
    button:active { opacity: .6; } .lado { z-index: 1; } .grande, .barra { z-index: 2; } 
    .lado { top: auto; right: 0; width: auto; height: 64px; bottom: 0; flex-direction: row; align-items: center; padding: 0 6px; gap: 0; background: var(--panel); }
    .lado input { position: fixed; top: 8px; left: 12px; right: 60px; width: auto; height: 46px; margin: 0; font-size: 16px; user-select: text; -moz-user-select: text; }
    .lado .nav { flex: 1; width: auto; min-width: 0; height: 60px; flex-direction: column; justify-content: center; gap: 2px; padding: 0; font-size: 12px; color: var(--suave); }
    .lado .nav.activo { color: var(--texto); font-weight: 500; } .nav svg { box-sizing: content-box; padding: 3px 18px; border-radius: 16px; } .nav.activo svg { background: var(--acento); color: var(--sobre); }
    .lado .nav.arriba { position: fixed; top: 7px; right: 8px; width: 48px; height: 48px; color: var(--texto); } .lado .nav.arriba svg { padding: 0; } .nav.arriba span, .mias { display: none; }
    .centro { left: 0; top: 62px; bottom: 128px; padding: 10px 14px 24px; overscroll-behavior: contain; } .con-bajada .centro { padding-bottom: 110px; }
    h1 { font-size: 26px; overflow-wrap: anywhere; } .rejilla { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; } .ficha { padding: 6px; }
    .cabeza { flex-direction: column; align-items: center; text-align: center; gap: 14px; } .cabeza img { width: 180px; height: 180px; } .cabeza .botones { justify-content: center; gap: 8px; } .cabeza .botones button { height: 46px; padding: 0 16px 0 10px; gap: 6px; }
    .fila { padding: 0 8px 0 4px; gap: 12px; } .burbujas { top: -10px; margin: -10px -14px 8px; padding: 10px 14px; } .telon { align-items: end; padding: 0; } .hoja { width: 100%; max-height: 86%; border-radius: 28px 28px 0 0; padding-bottom: 20px; } .carril { grid-auto-columns: 144px; scrollbar-width: none; margin: 0 -6px 24px; } .carril.canciones { grid-auto-columns: 86%; }
    .barra { bottom: 64px; height: 64px; display: flex; gap: 6px; padding: 0 10px 0 4px; border: 0; } .barra .ahora { flex: 1; } .barra .ahora img, .barra .ahora .hueco { width: 46px; height: 46px; border-radius: 10px; } .barra .derecha, .barra .mandos .ant { display: none; }
    .barra .mandos { gap: 6px; } .barra .redondo { width: 46px; height: 46px; } .barra .linea { position: absolute; left: 0; right: 0; top: 0; display: block; pointer-events: none; } .barra .linea span { display: none; } .barra .linea input { display: block; margin: 0; height: 2px; border-radius: 0; }
    .barra .linea input::-moz-range-thumb { width: 0; height: 0; }
    .ampliada .barra { bottom: 0; height: 176px; flex-direction: column; justify-content: center; padding: 0 22px 18px; background: var(--fondo); } .ampliada .barra .ahora { display: none; } .ampliada .barra > div { width: 100%; display: flex; flex-direction: column-reverse; gap: 14px; }
    .ampliada .barra .linea { position: static; display: grid; pointer-events: auto; } .ampliada .barra .linea span { display: inline; } .ampliada .barra .linea input { height: 4px; border-radius: 2px; padding: 0; margin: 12px 0; } .ampliada .barra .linea input::-moz-range-thumb { width: 18px; height: 18px; }
    .ampliada .barra .mandos { gap: 30px; } .ampliada .barra .mandos .ant { display: grid; } .ampliada .barra .redondo { width: 56px; height: 56px; } .ampliada .barra .principal { width: 68px; height: 68px; } .ampliada .barra .redondo svg { width: 32px; height: 32px; } .ampliada .barra .derecha { display: none; }
    .grande { bottom: 176px; padding: 64px 14px 14px; overscroll-behavior: contain; } .grande.abierta { display: block; overflow-y: auto; } .grande .cola { display: block; overflow: visible; margin-top: 28px; } .tapa img { width: min(84vw, 48vh); } .grande > button { position: fixed; top: 8px; left: 8px; width: 48px; height: 48px; }
    .avisos { left: 12px; right: 12px; bottom: 138px; width: auto; } .bajando { position: fixed; left: 10px; right: 10px; bottom: 134px; margin: 0; background: var(--panel); border: 1px solid var(--tono); } .bajando button { padding: 6px 0; } .con-bajada .avisos { bottom: 238px; }
    @media (orientation: landscape) { .rejilla { grid-template-columns: repeat(auto-fill, minmax(150px,1fr)); } .ampliada .barra { height: 132px; padding-bottom: 6px; } .ampliada .barra > div { gap: 0; } .grande { bottom: 132px; } }`;
  // Televisión: letra más grande, sin nada que pida un ratón, y un marco claro en lo que está elegido con el control.
  const CSS_TV = `
    .app { font-size: 16px; } .suave { font-size: 14px; } .lado { padding: 20px 14px 12px 22px; } .centro { padding: 28px 36px; } .barra { padding: 0 32px 0 20px; } .barra .derecha input, .barra .derecha > svg { display: none; }
    button:focus, input:focus { outline: 3px solid var(--texto); outline-offset: 2px; } .nav:focus, .fila:focus, .mia:focus, .opcion:focus { outline-offset: -3px; } .ficha:focus { outline-offset: -2px; background: var(--panel); } .fila:focus, .opcion:focus { background: var(--tono); }
    .nav:hover:not(.activo), .fila:hover:not(:focus):not(.suena), .ficha:hover:not(:focus), .mia:hover:not(:focus) { background: none; } .renglon, .fila { content-visibility: visible; } .carril { scrollbar-width: none; }
    .barra { height: 96px; } .lado, .centro { bottom: 96px; } .grande { inset: 0 0 96px; } .barra .principal { width: 48px; height: 48px; } .barra .principal svg { width: 30px; height: 30px; } .mandos { gap: 22px; } .redondo:focus { background: var(--tono); } .redondo.principal:focus { background: var(--acento); outline-offset: 3px; }
    .barra input[type=range]:focus { height: 8px; } .tapa img { width: min(100%, 44vh); margin-bottom: 10px; } .grande { padding: 28px 48px 16px; } .grande > button { display: none; } .tapa .botones button { margin-top: 4px; }
    .fila { position: relative; } .fila.suena::after { content: ''; position: absolute; left: 8px; top: 8px; width: 44px; height: 44px; border-radius: 10px; background: rgba(0,0,0,.55) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fff'%3E%3Cpath d='M8 5v14l11-7z'/%3E%3C/svg%3E") center/28px no-repeat; }
    .sonando .fila.suena::after { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fff'%3E%3Cpath d='M6 19h4V5H6zm8-14v14h4V5z'/%3E%3C/svg%3E"); }`;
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
    .fila { display: grid; grid-template-columns: 44px minmax(0,1fr) auto auto; gap: 14px; align-items: center; width: 100%; height: 60px; padding: 0 14px 0 8px; border-radius: 16px;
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
    .renglon { content-visibility: auto; contain-intrinsic-size: auto 60px; } .fila { user-select: none; -webkit-user-select: none; } .fila .ya { width: 18px; height: 18px; color: var(--suave); display: none; } .renglon.bajada .ya { display: block; }
    .burbujas { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; position: sticky; top: -28px; z-index: 1; background: var(--fondo); margin: -28px -32px 14px; padding: 20px 32px 12px; }
    .burbuja { flex: none; height: 38px; padding: 0 16px; border-radius: 12px; background: var(--tono); white-space: nowrap; } .burbuja.si { background: var(--acento); color: var(--sobre); font-weight: 500; }
    .cola .burbujas { top: 0; margin: 0 0 8px; padding: 4px 0 10px; } .letra { white-space: pre-wrap; font-size: 18px; line-height: 1.7; padding: 0 8px 24px; user-select: text; -moz-user-select: text; }
    .tapita { position: relative; margin-bottom: 10px; } .tapita > img, .tapita > .hueco { margin: 0; } .ficha .hueco { width: 100%; aspect-ratio: 1; border-radius: 18px; } .hueco { display: grid; place-items: center; color: var(--suave); } .ficha .hueco svg { width: 40%; height: 40%; }
    .insignia { flex: none; height: 24px; min-width: 24px; padding: 0 5px; border-radius: 8px; background: var(--acento); color: var(--sobre); font-size: 12px; font-weight: 700; display: inline-grid; place-items: center; } .insignia svg { width: 16px; height: 16px; } .tapita .insignia { position: absolute; right: 8px; bottom: 8px; }
    .mia .corta { flex: 1; } .mia .insignia { height: 20px; min-width: 20px; padding: 0 3px; font-size: 10px; } .mia .insignia svg { width: 13px; height: 13px; }
    .mosaico { display: grid; grid-template: 1fr 1fr / 1fr 1fr; overflow: hidden; aspect-ratio: 1; border-radius: 18px; width: 100%; flex: none; } .mosaico img, .ficha .mosaico img, .cabeza .mosaico img { width: 100%; height: 100%; min-height: 0; aspect-ratio: auto; border-radius: 0; margin: 0; }
    .cabeza > .mosaico, .cabeza > .hueco { width: 168px; height: 168px; border-radius: 24px; } .cabeza > .hueco svg { width: 40%; height: 40%; } .mia .mosaico { width: 40px; border-radius: 10px; }
    .telon { position: fixed; inset: 0; z-index: 5; display: none; place-content: center; padding: 24px; background: rgba(0,0,0,.55); backdrop-filter: blur(8px); } .telon.si { display: flex; justify-content: center; align-items: center; } .avisos { z-index: 6; }
    .hoja { background: var(--panel); border-radius: 28px; width: min(420px, 100%); max-height: 100%; overflow-y: auto; padding: 20px; overscroll-behavior: contain; } .hoja h2 { font-size: 18px; margin: 0 0 14px 8px; } .hoja h3 { font-size: 13px; font-weight: 500; color: var(--suave); margin: 18px 0 6px 8px; } .hoja p { margin: 4px 8px 10px; line-height: 1.5; }
    .hoja header { display: flex; align-items: center; gap: 14px; margin: 0 0 12px 8px; } .hoja header > div { min-width: 0; flex: 1; } .hoja header > .hueco, .hoja header > .mosaico { flex: none; width: 52px; } .hoja header .mosaico { border-radius: 12px; } .hoja header > img, .hoja header .hueco { width: 52px; height: 52px; border-radius: 12px; } .hoja header h2 { flex: 1; margin: 0; }
    .opcion { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 50px; padding: 6px 12px; border-radius: 16px; } .opcion:hover { background: var(--tono); } .opcion > div { min-width: 0; flex: 1; } .opcion[disabled] { opacity: .5; cursor: default; }
    .opcion.puesta, .opcion.puesta[disabled] { background: var(--acento); color: var(--sobre); opacity: 1; margin: 6px 0; } .opcion.puesta .suave { color: inherit; opacity: .75; } .candado { display: inline-flex; align-items: center; gap: 4px; margin-left: 10px; } .candado svg { width: 15px; height: 15px; }
    .bienvenida { position: fixed; inset: 0; z-index: 4; background: var(--fondo); overflow-y: auto; display: grid; place-items: center; padding: 24px; } .bienvenida > div { width: min(560px, 100%); display: grid; gap: 14px; } .bienvenida h1 { text-align: center; margin: 0; } .bienvenida > div > p { text-align: center; margin: 0 0 10px; }
    .modo { background: var(--panel); border: 2px solid transparent; border-radius: 24px; padding: 18px 20px; display: grid; gap: 6px; line-height: 1.5; } .modo strong { font-size: 18px; font-weight: 500; display: flex; align-items: center; gap: 10px; } .modo[aria-checked=true] { border-color: var(--acento); } .bienvenida .lleno { justify-content: center; } .lleno[disabled] { opacity: .4; cursor: default; }
    .tres { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .tres button { text-align: center; padding: 0 6px; }
    .hoja input { font: inherit; font-size: 16px; color: var(--texto); background: var(--tono); border: 0; border-radius: 16px; height: 50px; padding: 0 16px; width: 100%; }
    .tapa .botones { justify-content: center; align-items: center; } .hoja .botones { justify-content: end; }
    .botones { display: flex; flex-wrap: wrap; gap: 10px; } .tonal { background: var(--tono); border-radius: 24px; height: 48px; padding: 0 22px 0 16px; display: inline-flex; align-items: center; gap: 8px; margin-top: 14px; }
    .avisos { position: fixed; right: 20px; bottom: 104px; width: min(380px, calc(100% - 40px)); display: grid; gap: 10px; }
    .aviso { background: var(--panel); border: 1px solid var(--tono); border-radius: 24px; padding: 18px 20px; line-height: 1.5; } .aviso strong { font-weight: 500; font-size: 16px; }
    .aviso .botones { justify-content: end; margin-top: 12px; } .aviso .botones button { height: 40px; margin: 0; padding: 0 18px; } .aviso .lista { max-height: 180px; overflow-y: auto; margin: 6px 0; }
    .bajando { background: var(--tono); border-radius: 18px; padding: 10px 14px; margin-bottom: 6px; font-size: 13px; display: none; } .bajando.si { display: block; }
    .bajando progress { width: 100%; height: 4px; appearance: none; border: 0; display: block; margin: 8px 0; } .bajando progress::-webkit-progress-bar { background: var(--fondo); border-radius: 2px; } .bajando progress::-webkit-progress-value { background: var(--acento); border-radius: 2px; }
    @media (max-width: 860px) { .grande.abierta { display: block; overflow-y: auto; } .grande .cola { overflow: visible; margin-top: 28px; } }
    input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: var(--acento); } progress::-moz-progress-bar { background: var(--acento); border-radius: 2px; } .bajando progress { background: var(--fondo); }
    .muestras { display: flex; flex-wrap: wrap; gap: 10px; padding: 4px 8px; } .muestra { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--tono); color: #fff; } .muestra svg { visibility: hidden; filter: drop-shadow(0 0 2px #000); } .muestra[aria-checked=true] { outline: 3px solid var(--texto); outline-offset: 2px; } .muestra[aria-checked=true] svg { visibility: visible; } .iconos .muestra { width: 56px; height: 56px; border-radius: 15px; } .iconos .muestra svg { visibility: visible; width: 100%; height: 100%; filter: none; }
    .letra.sinc { white-space: normal; padding-bottom: 40vh; user-select: none; -moz-user-select: none; } .letra.sinc button { display: block; width: 100%; padding: 7px 0; font-size: 20px; line-height: 1.4; font-weight: 500; color: var(--suave); opacity: .75; } .letra.sinc button.va { color: var(--texto); opacity: 1; font-size: 23px; } .letra.sinc .suave { margin-top: 24px; }
    .emite { display: inline-flex; align-items: center; gap: 6px; } .emite svg { width: 18px; height: 18px; } .volumen { display: flex; align-items: center; gap: 14px; padding: 6px 12px; } .hoja .volumen input { height: 4px; padding: 0; border-radius: 2px; background: linear-gradient(to right, var(--acento) var(--p, 0%), var(--tono) var(--p, 0%)); }
    /* Glassy: un solo degradado fijo detrás de todo y paneles translúcidos. Sin desenfoque en vivo, para no gastar. */
    .app.glassy:not(.oficial)::before { content: ''; position: fixed; inset: 0; background: var(--fondo); } .glassy .centro { background: transparent; } .glassy .lado { border-right: 1px solid var(--filo); } .glassy .barra { border-top: 1px solid var(--filo); }
    .glassy .hoja, .glassy .aviso { background: var(--hoja); border: 1px solid var(--filo); } .glassy .modo, .glassy .burbuja:not(.si), .glassy .tonal { border: 1px solid var(--filo); }
    .glassy .lleno, .glassy .nav.activo, .glassy .redondo.principal, .glassy .burbuja.si, .glassy .opcion.puesta { background: linear-gradient(135deg, var(--acento), var(--acento2)); }
    ${MOVIL ? CSS_MOVIL : ''}${TV ? CSS_TV : ''}
    ${MOVIL ? '.glassy .nav.activo { background: none; } .glassy .lado { border-right: 0; } .glassy .bajando { background: var(--hoja); }' : ''}`;

  const el = (t, clase, ...hijos) => { const e = document.createElement(t); if (clase) e.className = clase; e.append(...hijos.filter(h => h != null)); return e; };
  const icono = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SVG[n]); s.append(p); return s; };
  const boton = (clase, accion, ...h) => { const b = el('button', clase, ...h); b.onclick = accion; return b; };
  const redondo = (n, nombre, accion, extra = '') => { const b = boton('redondo ' + extra, accion, icono(n)); b.title = nombre; b.setAttribute('aria-label', nombre); return b; };
  const imagen = u => { if (!u) return el('div', 'hueco'); const i = el('img'); i.loading = 'lazy'; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.src = u; return i; };
  // Las opciones de una canción salen al dejarla presionada (o con clic derecho en la PC).
  const alPresionar = (b, f) => {
    let t, x, y, hecho = false; const soltar = () => clearTimeout(t);
    b.addEventListener('pointerdown', e => { hecho = false; soltar(); if (e.button) return; x = e.clientX; y = e.clientY; t = setTimeout(() => { hecho = true; f(); }, 550); });
    b.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) soltar(); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'dragstart']) b.addEventListener(n, soltar);
    b.addEventListener('contextmenu', e => { e.preventDefault(); soltar(); if (!hecho) { hecho = MOVIL; f(); } });
    b.addEventListener('click', e => { if (hecho) { hecho = false; if (e.detail) e.stopImmediatePropagation(); } }, true); return b;
  };
  const insignia = deYT => { const e = el('span', 'insignia', deYT ? 'YT' : icono('telefono')); e.title = deYT ? 'De tu cuenta de YouTube Music' : 'Guardada en la app'; return e; };
  const burbujas = (cuales, activa, elegir) => {
    const b = el('div', 'burbujas', ...cuales.map(([clave, nombre]) => { const x = boton('burbuja' + (clave === activa ? ' si' : ''), () => elegir(clave), nombre); x.setAttribute('aria-pressed', clave === activa); return x; }));
    b.addEventListener('wheel', e => { if (!e.deltaX) { b.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    setTimeout(() => { const a = b.querySelector('.si'); if (a) b.scrollLeft = a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2; }, 0); return b;
  };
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
  const delMenu = r => {
    const m = {}; for (const i of (r?.menu?.menuRenderer || r)?.items || []) { const v = Object.values(i)[0], clave = (v?.icon || v?.defaultIcon)?.iconType; if (clave) m[clave] = { texto: texto(v.text || v.defaultText), hacer: v.navigationEndpoint || v.serviceEndpoint || v.defaultServiceEndpoint || {}, deshacer: v.toggledServiceEndpoint }; } return m;
  };
  const cancion = r => {
    const cols = (r.flexColumns || []).map(c => texto(c.musicResponsiveListItemFlexColumnRenderer?.text));
    const w = buscarTodo(r.overlay || r, 'watchEndpoint')[0], id = r.playlistItemData?.videoId || w?.videoId;
    const dura = texto(r.fixedColumns?.[0]?.musicResponsiveListItemFixedColumnRenderer?.text) || (cols[1]?.match(/\d+:\d\d(:\d\d)?/) || [''])[0];
    return id && cols[0] && { id, titulo: cols[0], artista: (cols[1] || '').replace(/ • \d+:\d\d(:\d\d)?.*$/, ''), dura, lista: w?.playlistId, foto: foto(r.thumbnail), menu: delMenu(r), fijo: r.playlistItemData?.playlistSetVideoId, gusta: buscarTodo(r.menu, 'likeStatus').includes('LIKE') };
  };
  const ficha = r => { const id = r.navigationEndpoint?.browseEndpoint?.browseId; return id && { id, titulo: texto(r.title), detalle: texto(r.subtitle), foto: foto(r.thumbnailRenderer), menu: delMenu(r) }; };
  const siguiente = o => buscarTodo(o, 'continuationCommand')[0]?.token || buscarTodo(o, 'nextContinuationData')[0]?.continuation;

  async function* paginas(id, claveLista, params) {
    const primera = await pedir('/browse', { browseId: id, ...(params && { params }) });
    let zona = claveLista ? buscarTodo(primera, claveLista)[0] || buscarTodo(primera, 'musicShelfRenderer')[0] || primera : primera;
    yield { primera, zona };
    for (let t = siguiente(zona), n = 0; t && n < 60; n++) {
      zona = await pedir('/browse', { continuation: t });
      yield { zona };
      const otro = siguiente(zona); t = otro === t ? null : otro;
    }
  }

  // Bloques de una pantalla en el orden en que los manda la página.
  const BLOQUES = ['musicCarouselShelfRenderer', 'gridRenderer', 'musicShelfRenderer'];
  const bloques = (o, r = []) => { if (o && typeof o === 'object') for (const k in o) BLOQUES.includes(k) ? r.push(o[k]) : bloques(o[k], r); return r; };
  const nombreBloque = s => texto(buscarTodo(s.header, 'title')[0]) || texto(s.title);
  const abrirDe = (nav, p) => { const id = nav?.browseEndpoint?.browseId || ''; return nav?.watchEndpoint ? () => tocarYT(nav.watchEndpoint) : /^(VL|MPRE)/.test(id) ? () => verLista({ ...p, id }) : /^(UC|MPLA|MPSP|FEmusic_library_)/.test(id) ? () => verPagina({ ...p, id }) : null; };
  const tarjeta = (p, abre, marca, opciones) => { if (!abre) return null; const b = boton('ficha', abre, el('div', 'tapita', p.portada || imagen(tamano(p.foto, 320)), marca), el('div', 'corta', p.titulo), el('div', 'corta suave', p.detalle || '')); if (p.id) b.dataset.id = p.id; return opciones ? alPresionar(b, opciones) : b; };
  // Convierte lo que manda la página en canciones y tarjetas nuestras.
  const elementos = (o, marca, filtrar) => {
    const canciones = [], fichas = [], fuera = id => filtrar && SIMPLY && bib.ocultas.includes(id);
    const poner = (p, nav) => {
      const v = nav?.watchEndpoint?.videoId; p.id = v || nav?.browseEndpoint?.browseId; if (!p.id || fuera(p.id)) return; if (marca) p.mia = true;
      fichas.push(tarjeta(p, abrirDe(nav, p), marca?.(), v ? () => opciones({ ...p, artista: p.detalle, dura: '' }) : () => opcionesLista(p)));
    };
    for (const r of buscarTodo(o, 'musicResponsiveListItemRenderer')) {
      if (r.navigationEndpoint?.browseEndpoint) { const cols = (r.flexColumns || []).map(c => texto(c.musicResponsiveListItemFlexColumnRenderer?.text)); poner({ titulo: cols[0], detalle: cols[1], foto: foto(r.thumbnail), menu: delMenu(r) }, r.navigationEndpoint); }
      else { const c = cancion(r); if (c && !fuera(c.id)) canciones.push(c); }
    }
    for (const r of buscarTodo(o, 'musicTwoRowItemRenderer')) poner({ titulo: texto(r.title), detalle: texto(r.subtitle), foto: foto(r.thumbnailRenderer), menu: delMenu(r) }, r.navigationEndpoint);
    for (const r of buscarTodo(o, 'musicMultiRowListItemRenderer')) { const id = buscarTodo(r.onTap || r, 'watchEndpoint')[0]?.videoId; if (id) canciones.push({ id, titulo: texto(r.title), artista: texto(r.subtitle), dura: '', foto: foto(r.thumbnail), menu: delMenu(r) }); }
    return { canciones, fichas: fichas.filter(Boolean) };
  };

  // --- Pantallas
  const ir = endpoint => $('ytmusic-app').dispatchEvent(new CustomEvent('yt-navigate', { bubbles: true, composed: true, detail: { endpoint } }));
  let app, centro, mias, actual = 0, sonando = '';
  const marcar = clave => app.querySelectorAll('[data-clave]').forEach(e => e.classList.toggle('activo', e.dataset.clave === clave));
  const modoOficial = v => { app.classList.toggle('oficial', v); document.documentElement.classList.toggle('vista-oficial', v); };
  let raizVista = null; // a dónde regresa el botón Atrás del celular desde una playlist
  let ultima = null; // la vista en línea que se ve, para recargarla cuando vuelva el internet
  let caida = false, sola = false; // caida: se ve "Sin acceso a internet". sola: la pantalla se actualiza por su cuenta, así que no cierra la carátula.
  const alFondo = f => { sola = true; try { return f(); } finally { sola = false; } };
  const sinInternet = (clave, ver) => {
    abrirVista(clave); ultima = ver; caida = true;
    vacio('nube', 'Sin acceso a internet', TV ? 'Revisa la conexión de tu televisión.' : 'Tu música descargada sigue disponible en Local.');
    centro.lastChild.append(el('div', 'botones', TV ? null : boton('lleno', () => verLocal(), icono('bajada'), 'Ir a Local'), boton('tonal', () => LOCAL ? pedirApp('reintentar') : ver(), 'Reintentar')));
  };
  const conBurbujas = (...h) => centro.replaceChildren(...[centro.querySelector('.burbujas')].filter(Boolean), ...h.filter(Boolean));
  const abrirVista = (clave, arriba) => { ultima = null; caida = false; modoOficial(false); if (!sola) grande(false); marcar(clave); centro.replaceChildren(...[arriba, el('p', 'suave', 'Cargando…')].filter(Boolean)); centro.scrollTop = 0; return ++actual; };
  const vacio = (n, titulo, detalle) => conBurbujas(el('div', 'vacio', icono(n), el('h1', '', titulo), el('p', 'suave', detalle)));
  // Windows a veces dice que hay red cuando no la hay; esto lo comprueba de verdad.
  const hayRed = () => fetch('/generate_204', { cache: 'no-store', signal: AbortSignal.timeout(6000) }).then(() => true, () => false);
  // Al cambiar de página se cortan las revisiones pendientes; eso no es quedarse sin internet.
  let seVa = false; window.addEventListener('beforeunload', () => { seVa = true; });
  const revisarRed = async () => { if (!await hayRed() && !seVa && !await hayRed() && !seVa) pedirApp('sinRed'); };
  const falla = async (turno, x, clave, ver) => {
    const caida = sinRed() || !await hayRed(); if (turno !== actual) return; if (caida) return sinInternet(clave, ver); console.warn('interfaz', x);
    if (window.__ligera) return conBurbujas(el('h1', '', 'No pude cargar esta pantalla'), el('p', 'suave', 'La música sigue funcionando.'), boton('lleno', () => ver(), 'Reintentar'));
    conBurbujas(el('h1', '', 'No pude cargar esta pantalla'), el('p', 'suave', 'La música sigue funcionando. Puedes verla en la página oficial.'), boton('lleno', () => { ir({ browseEndpoint: { browseId: 'FEmusic_home' } }); oficial(); }, 'Abrir página oficial'));
  };
  const fila = (c, tocar, desde) => {
    const b = boton('fila', () => { tocada = c; try { typeof tocar === 'function' ? tocar() : tocarYT({ videoId: c.id, ...((tocar || c.lista) && { playlistId: tocar || c.lista }) }); } finally { tocada = null; } }, imagen(c.foto),
      el('div', '', el('div', 'corta', c.titulo), el('div', 'corta suave', c.artista)), icono('listo'), el('span', 'suave', c.dura));
    b.children[2].classList.add('ya'); b.dataset.id = c.id; b.classList.toggle('suena', c.id === sonando); alPresionar(b, () => opciones(c, desde));
    const r = el('div', 'renglon', b); r.cancion = c; ponerMarca(r); return r;
  };
  const ponerMarca = r => r.classList.toggle('bajada', !!reg.canciones[r.cancion.id]); // palomita: ya está en la carpeta
  const datos = c => ({ id: c.id, titulo: c.titulo, artista: c.artista, dura: c.dura, foto: c.foto });

  // --- Biblioteca: lo de la cuenta (YT) y lo que se guarda solo en la app, con filtros que se recuerdan.
  const haySesion = () => !LOCAL && !!window.ytcfg?.get('LOGGED_IN'), APP = 'APP-', GUSTA = 'APP-GUSTA';
  const recordar = (k, v) => { try { localStorage.setItem('nuestro-' + k, v); } catch { } }, recuerdo = k => localStorage.getItem('nuestro-' + k);
  // Si la página no manda sus burbujas, se usan estas.
  const DE_LA_WEB = [['FEmusic_liked_videos', 'Canciones'], ['FEmusic_liked_albums', 'Álbumes'], ['FEmusic_library_corpus_track_artists', 'Artistas'], ['FEmusic_library_non_music_audio_list', 'Podcasts']];
  let deLaWeb = null; const filtrosWeb = () => { if (!deLaWeb) try { deLaWeb = JSON.parse(recuerdo('burbujas')); } catch { } return deLaWeb ||= DE_LA_WEB; };
  const aprenderBurbujas = primera => {
    const b = buscarTodo(primera, 'chipCloudChipRenderer').map(c => [c.navigationEndpoint?.browseEndpoint?.browseId, texto(c.text), c.navigationEndpoint?.browseEndpoint?.params]).filter(([id, n]) => /^FEmusic_/.test(id || '') && n && !/^FEmusic_(liked_playlists|library_landing)$/.test(id));
    if (b.length) { deLaWeb = b; recordar('burbujas', JSON.stringify(b)); } return b.length > 0;
  };
  const filtros = () => SIMPLY ? [['todo', 'Todo'], ['app', 'Playlists de la app'], ['canciones', 'Canciones'], ['albumes', 'Álbumes'], ['artistas', 'Artistas']] : [['todo', 'Todo'], ['yt', 'Playlists de YT'], ...(haySesion() ? filtrosWeb().map(([id, n]) => [id, n]) : [])];
  const tarjetaGustaYT = () => tarjeta({ titulo: 'Me gusta', detalle: 'YouTube Music', portada: el('div', 'hueco', icono('gusta')) }, () => verLista({ id: 'VLLM', titulo: 'Me gusta' }), insignia(true));
  const cuantas = l => plural(l.length, 'canción', 'canciones');
  const tarjetaApp = (id, l) => tarjeta({ id, titulo: l.titulo, detalle: cuantas(l.canciones), portada: id === GUSTA ? el('div', 'hueco', icono('gusta')) : portadaDe(l.canciones) }, () => verPropia(id), insignia(false), () => opcionesLista({ id, titulo: l.titulo }));
  const abrirGuardada = g => abrirDe({ browseEndpoint: { browseId: g.id } }, g);
  const guardadasDe = que => bib.guardadas.filter(g => !que || que.test(g.id)).map(g => tarjeta({ ...g }, abrirGuardada(g), insignia(false), () => opcionesLista({ ...g })));
  const invitar = () => el('div', '', el('h1', '', 'Tu cuenta de YouTube Music'), el('p', 'suave', 'Inicia sesión para ver y modificar tus playlists aquí. Si prefieres no usar cuenta, activa el Modo Simply en el menú.'), boton('lleno', entrar, 'Iniciar sesión'));

  function bibliotecaApp(filtro) {
    const canciones = () => bib.canciones.map((c, i) => fila({ ...c }, () => tocarPropia(bib.canciones, i)));
    const hijos = filtro === 'canciones' ? canciones() : [el('div', 'rejilla', ...(filtro === 'todo' || filtro === 'app' ? [tarjetaApp(GUSTA, propia(GUSTA)), ...Object.entries(bib.playlists).map(([id, l]) => tarjetaApp(id, l))] : []),
      ...guardadasDe({ app: /^VL/, albumes: /^MPRE/, artistas: /^(UC|MPLA|MPSP)/ }[filtro]))];
    if (!hijos.length || !hijos[0].childNodes.length) return vacio('biblioteca', 'Aquí no hay nada todavía', 'Deja presionada una canción, un álbum o un artista y elige “Guardar en la biblioteca”.');
    conBurbujas(...hijos); if (filtro !== 'todo' && filtro !== 'app') return;
    centro.append(el('p', 'suave', 'Todo esto vive solo en este dispositivo. Si borras la app se pierde' + (TV ? '.' : ': exporta una copia de vez en cuando.')),
      el('div', 'botones', boton('lleno', () => crear(), icono('mas'), 'Crear playlist'), ...(TV ? [] : [boton('tonal', exportar, icono('exportar'), 'Exportar'), boton('tonal', () => pedirApp('importar'), icono('bajada'), 'Importar')])));
  }

  async function verBiblioteca(filtro) {
    if (sinRed()) return sinInternet('biblioteca', verBiblioteca);
    if (typeof filtro === 'string') recordar('filtro', filtro); else filtro = recuerdo('filtro') || 'todo';
    if (!filtros().some(([k]) => k === filtro)) filtro = 'todo';
    const turno = abrirVista('biblioteca', burbujas(filtros(), filtro, verBiblioteca)); ultima = raizVista = verBiblioteca;
    if (SIMPLY) return bibliotecaApp(filtro);
    if (!haySesion()) return conBurbujas(invitar());
    const web = filtrosWeb().find(([id]) => id === filtro), rejilla = el('div', 'rejilla'), filas = el('div'), id = filtro === 'todo' ? 'FEmusic_library_landing' : web ? web[0] : 'FEmusic_liked_playlists'; let n = 0;
    try {
      for await (const { primera, zona } of paginas(id, null, web?.[2])) {
        if (turno !== actual) return; const e = elementos(primera ? primera.contents || primera : zona, () => insignia(true)); n += e.canciones.length + e.fichas.length;
        if (primera) {
          if (filtro === 'todo' && aprenderBurbujas(primera)) centro.querySelector('.burbujas').replaceWith(burbujas(filtros(), filtro, verBiblioteca));
          // "Me gusta" de la cuenta siempre está, aunque la página no lo mande en su lista.
          if (!web && !buscarTodo(primera, 'browseId').includes('VLLM')) { rejilla.append(tarjetaGustaYT()); n++; }
          conBurbujas(web ? null : el('div', 'botones', boton('tonal', () => crear(), icono('mas'), 'Crear playlist')), rejilla, filas); const b = centro.querySelector('.centro > .botones'); if (b) b.style.margin = '-10px 0 14px';
        }
        rejilla.append(...e.fichas); filas.append(...e.canciones.map(c => fila(c)));
      }
      if (!n) vacio('biblioteca', 'Aquí no hay nada todavía', 'Lo que guardes en YouTube Music aparecerá en esta sección.');
      if (filtro !== 'todo' && !recuerdo('burbujas')) pedir('/browse', { browseId: 'FEmusic_library_landing' }).then(aprenderBurbujas).catch(() => {});
    } catch (x) { if (!n) falla(turno, x, 'biblioteca', verBiblioteca); else if (turno === actual) centro.append(el('p', 'suave', 'No pude cargar el resto.')); }
  }

  // La lista de la izquierda en la PC.
  let deYT = [];
  const pintarLado = () => mias.replaceChildren(...(SIMPLY ? [...Object.entries(bib.playlists).map(([id, l]) => [{ id, titulo: l.titulo }, portadaDe(l.canciones), () => verPropia(id)]), ...bib.guardadas.filter(g => /^VL/.test(g.id)).map(g => [g, imagen(g.foto), abrirGuardada(g)])]
    : deYT.map(p => [p, imagen(p.foto), () => verLista({ ...p })])).map(([p, img, abre]) => { const m = alPresionar(boton('mia', abre, img, el('div', 'corta', p.titulo)), () => opcionesLista({ ...p })); m.dataset.clave = p.id; return m; }));
  async function leerLado() {
    if (MOVIL || SIMPLY || !haySesion() || sinRed()) return; const l = [];
    try { for await (const { zona } of paginas('FEmusic_liked_playlists')) l.push(...buscarTodo(zona, 'musicTwoRowItemRenderer').map(ficha).filter(p => p && /^VL/.test(p.id)).map(p => ({ ...p, mia: true }))); } catch (x) { return void console.warn('interfaz', x); }
    deYT = l; pintarLado();
  }

  function verGusta() {
    raizVista = verGusta; if (SIMPLY) return verPropia(GUSTA, 'gusta');
    if (haySesion() || sinRed()) return verLista({ id: 'VLLM', titulo: 'Me gusta' }, 'gusta');
    abrirVista('gusta'); conBurbujas(invitar());
  }

  // --- Cambios en la cuenta de Google. Solo en Modo YT, solo cuando se pide algo, uno a la vez y revisando la respuesta.
  let escribiendo = Promise.resolve(); const dormir = ms => new Promise(r => setTimeout(r, ms));
  async function cambiarCuenta(ruta, cuerpo, bien) {
    if (SIMPLY) return null;
    if (!haySesion()) { aviso('entrar', 'Inicia sesión', el('div', '', sinRed() ? 'Necesitas internet para cambiar algo en tu cuenta.' : 'Para guardar esto en YouTube Music necesitas tu cuenta de Google.'), ['Ahora no'], ...(sinRed() ? [] : [['Iniciar sesión', entrar, 'lleno']])); return null; }
    const turno = escribiendo.then(() => pedir(ruta, cuerpo)); escribiendo = turno.catch(() => {});
    try {
      const r = await turno; if (!r || r.error || (r.status && r.status !== 'STATUS_SUCCEEDED') || (r.feedbackResponses && !r.feedbackResponses.every(x => x.isProcessed))) throw Error('respuesta ' + JSON.stringify(r)?.slice(0, 200));
      if (bien) mensaje(bien); return r;
    } catch (x) { console.warn('interfaz', ruta, x); mensaje('No pude confirmar el cambio en tu cuenta. Revisa antes de intentarlo otra vez.'); return null; }
  }
  // Ejecuta lo mismo que haría la página al tocar esa opción.
  const ejecutar = (e, bien) => e?.likeEndpoint ? cambiarCuenta(e.likeEndpoint.status === 'LIKE' ? '/like/like' : '/like/removelike', { target: e.likeEndpoint.target }, bien) : e?.feedbackEndpoint?.feedbackToken ? cambiarCuenta('/feedback', { feedbackTokens: [e.feedbackEndpoint.feedbackToken], isFeedbackTokenUnencrypted: false }, bien) : null;
  const editarYT = (p, acciones, bien) => cambiarCuenta('/browse/edit_playlist', { playlistId: p.id.replace(/^VL/, ''), actions: acciones }, bien);
  const refrescar = async () => { await dormir(900); leerLado(); if (ultima && !panel.classList.contains('abierta') && !telon.classList.contains('si')) { const v = ultima, alto = centro.scrollTop; await v(); centro.scrollTop = alto; } };

  // --- Playlists de la app. Se guardan en el dispositivo; el programa solo escribe el archivo.
  const NUEVA = () => ({ gustan: [], playlists: {}, canciones: [], guardadas: [], fijados: [], ocultas: [] }); let bib = NUEVA(), bibLista = false;
  const portadaDe = cs => { const f = [...new Set(cs.map(c => c.foto).filter(Boolean))]; return f.length > 3 ? el('div', 'mosaico', ...f.slice(0, 4).map(u => imagen(tamano(u, 160)))) : f.length ? imagen(tamano(f[0], 320)) : el('div', 'hueco', icono('lista')); };
  const propia = id => id === GUSTA ? { titulo: 'Me gusta', canciones: bib.gustan } : bib.playlists[id];
  const corto = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  // Todo lo que viene de un archivo se revisa: solo entran identificadores válidos e imágenes de YouTube.
  const DE_YT = /^https:\/\/[\w.-]+\.(googleusercontent|ggpht|ytimg)\.com\//, portadaYT = c => DE_YT.test(c.foto) && c.foto.length < 600 ? c.foto : 'https://i.ytimg.com/vi/' + c.id + '/mqdefault.jpg';
  const paraApp = c => ({ ...datos(c), foto: portadaYT(c) }); // nunca la dirección local de una carátula descargada
  const paraGuardar = p => ({ id: p.id, titulo: corto(p.titulo, 200) || 'Sin título', detalle: corto(p.detalle, 200), foto: DE_YT.test(p.foto) ? corto(p.foto, 600) : '' });
  const sanear = o => {
    const canciones = l => { const vistas = new Set(); return (Array.isArray(l) ? l : []).filter(c => c && /^[\w-]{11}$/.test(c.id) && !vistas.has(c.id) && vistas.add(c.id)).map(c => ({ id: c.id, titulo: corto(c.titulo, 300) || 'Sin título', artista: corto(c.artista, 300), dura: /^[\d:]{1,9}$/.test(c.dura) ? c.dura : '', foto: portadaYT(c) })); };
    if (o?.app !== 'SimplyMusic' || typeof o.playlists !== 'object' || !o.playlists) throw Error('no es una copia de SimplyMusic');
    const unicas = (l, f) => { const v = new Set(); return (Array.isArray(l) ? l : []).map(f).filter(x => x && !v.has(x.id || x) && v.add(x.id || x)); }, idBueno = id => typeof id === 'string' && /^(VL|MPRE|UC|MPLA|MPSP|APP-)[\w-]{2,100}$/.test(id);
    const guardada = g => g && idBueno(g.id) ? paraGuardar(g) : null;
    return { canciones: canciones(o.canciones), guardadas: unicas(o.guardadas, guardada).filter(g => !g.id.startsWith(APP)), ocultas: unicas(o.ocultas, id => idBueno(id) || /^[\w-]{11}$/.test(id) ? id : null), fijados: unicas(o.fijados, f => f && /^[\w-]{11}$/.test(f.id) ? canciones([f])[0] : guardada(f)),
      gustan: canciones(o.gustan), playlists: Object.fromEntries(Object.entries(o.playlists).filter(([id, l]) => /^APP-[\w-]{4,40}$/.test(id) && id !== GUSTA && l).map(([id, l]) => [id, { titulo: corto(l.titulo, 100).trim() || 'Playlist', canciones: canciones(l.canciones) }])) };
  };
  const enTexto = () => JSON.stringify({ app: 'SimplyMusic', version: 1, ...bib });
  const editar = f => { if (!bibLista) { mensaje('No pude leer tus playlists de la app, así que no las voy a cambiar. Cierra y vuelve a abrir SimplyMusic.'); return false; } f(); pedirApp('guardarBiblioteca', { texto: enTexto() }); pintarLado(); return true; };
  const exportar = () => { if (!Object.values(bib).some(v => Object.keys(v).length)) return mensaje('Todavía no hay nada guardado en la app para exportar.'); pedirApp('exportar', { nombre: 'SimplyMusic playlists ' + new Date().toLocaleDateString('sv') + '.json', texto: enTexto() }); };
  const importar = t => {
    let o; try { o = sanear(JSON.parse(t)); } catch { return mensaje('Ese archivo no es una copia de playlists de SimplyMusic.'); }
    let listas = 0, nuevas = 0; const unir = (a, b) => { const ya = new Set(a.map(c => c.id)), faltan = b.filter(c => !ya.has(c.id)); nuevas += faltan.length; a.push(...faltan); };
    // Importar solo agrega: nunca quita canciones ni cambia nombres de lo que ya tienes.
    if (editar(() => { unir(bib.gustan, o.gustan); unir(bib.canciones, o.canciones); for (const k of ['guardadas', 'fijados']) bib[k].push(...o[k].filter(x => !bib[k].some(y => y.id === x.id))); bib.ocultas = [...new Set([...bib.ocultas, ...o.ocultas])]; for (const [id, l] of Object.entries(o.playlists)) { if (!bib.playlists[id]) { listas++; bib.playlists[id] = { titulo: l.titulo, canciones: [] }; } unir(bib.playlists[id].canciones, l.canciones); } }))
      { mensaje('Copia importada: ' + plural(listas, 'playlist nueva', 'playlists nuevas') + ' y ' + plural(nuevas, 'canción agregada', 'canciones agregadas') + '.'); if (marcada() === 'biblioteca') verBiblioteca(); }
  };
  const marcada = () => app.querySelector('.nav.activo')?.dataset.clave;
  // En Modo YT el corazón es el de la cuenta: lo dice la página, o lo último que se cambió aquí.
  const gustos = new Map(), enBarra = () => { const l = $('ytmusic-player-bar ytmusic-like-button-renderer'), d = l?.data; return { id: d?.target?.videoId, si: (d?.likeStatus || l?.getAttribute('like-status')) === 'LIKE' }; };
  const leGusta = c => { if (SIMPLY) return bib.gustan.some(x => x.id === c.id); if (gustos.has(c.id)) return gustos.get(c.id); const b = enBarra(); return b.id === c.id ? b.si : !!c.gusta; };
  async function gustar(c) {
    const ya = leGusta(c);
    if (SIMPLY) { if (!editar(() => { if (ya) bib.gustan = bib.gustan.filter(x => x.id !== c.id); else bib.gustan.unshift(paraApp(c)); })) return; if (app.querySelector('.propia')?.dataset.id === GUSTA) repintarPropia(); }
    else { if (!await cambiarCuenta(ya ? '/like/removelike' : '/like/like', { target: { videoId: c.id } }, ya ? 'Quitada de tus Me gusta.' : 'Agregada a tus Me gusta de YouTube Music.')) return; gustos.set(c.id, !ya); if (marcada() === 'gusta') refrescar(); }
    pintarCorazon();
  }

  let repintarPropia = () => {};
  function verPropia(id, clave = id, arriba) {
    if (sinRed()) return sinInternet(clave, () => verPropia(id, clave, arriba));
    const l = propia(id); if (!l) return verBiblioteca();
    abrirVista(clave, arriba); ultima = repintarPropia = () => { const alto = centro.scrollTop; alFondo(() => verPropia(id, clave, arriba)); centro.scrollTop = alto; };
    const cs = l.canciones, p = { id, titulo: l.titulo }, acciones = el('div', 'botones'), caja = el('div', 'propia'); caja.dataset.id = id;
    if (cs.length) { const b = el('span', 'descarga'); b.pintar = () => b.replaceChildren(botonDescarga(p, cs)); b.pintar(); acciones.append(boton('lleno', () => tocarPropia(cs, 0), icono('tocar'), 'Reproducir'), b); }
    acciones.append(boton('tonal', () => opcionesLista(p), icono('puntos'), 'Opciones'));
    caja.append(el('div', 'cabeza', id === GUSTA && !cs.length ? el('div', 'hueco', icono('gusta')) : portadaDe(cs), el('div', '', el('h1', '', p.titulo), el('div', 'suave', plural(cs.length, 'canción', 'canciones')), acciones)),
      ...(cs.length ? cs.map((c, i) => fila(c, () => tocarPropia(cs, i), id)) : [el('p', 'suave', id === GUSTA ? 'Deja presionada una canción y elige “Me gusta”, o toca el corazón al abrir su carátula.' : 'Está vacía. Busca una canción, déjala presionada y elige “Guardar en una playlist”.')]));
    conBurbujas(caja); if (cs.length) comparar([{ id, titulo: p.titulo, canciones: cs }]);
  }

  // Ventana sobre la pantalla, con lo de atrás oscuro y desenfocado.
  let telon; const cerrarHoja = () => { telon.classList.remove('si'); telon.replaceChildren(); };
  const abrirHoja = (cabeza, ...hijos) => {
    const h = el('div', 'hoja', el('header', '', ...cabeza, redondo('cerrar', 'Cerrar', cerrarHoja)), ...hijos.filter(Boolean)); h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.tabIndex = -1; h.style.outline = 'none';
    telon.replaceChildren(h); telon.classList.add('si'); h.focus();
  };
  const opcion = (n, nombre, f, detalle) => { const b = boton('opcion', f ? () => { cerrarHoja(); f(); } : null, icono(n), el('div', '', el('div', '', nombre), detalle ? el('div', 'suave', detalle) : null)); b.disabled = !f; return b; };
  const preguntarNombre = (titulo, valor, listo, nota) => {
    const e = el('input'); e.value = valor || ''; e.placeholder = 'Nombre de la playlist'; e.maxLength = 100; e.setAttribute('aria-label', 'Nombre de la playlist');
    const ok = () => { const n = e.value.trim(); if (n) { cerrarHoja(); listo(n); } else e.focus(); }; e.alEnter = ok;
    abrirHoja([el('h2', '', titulo)], e, nota ? el('p', 'suave', nota) : null, el('div', 'botones', boton('tonal', cerrarHoja, 'Cancelar'), boton('lleno', ok, 'Guardar'))); e.focus();
  };
  // "que" puede traer canciones sueltas o una lista completa (playlist o álbum).
  const cancionesDe = async p => { if (p.id.startsWith(APP)) return propia(p.id)?.canciones || []; const cs = await leerLista(p.id); cs.forEach(c => { c.foto ||= p.foto; c.artista ||= p.detalle || ''; }); return cs; };
  const listaDe = async p => { // el identificador que usa el reproductor; los álbumes tienen otro
    if (/^VL/.test(p.id)) return p.id.slice(2); const e = p.menu?.MUSIC_SHUFFLE?.hacer.watchPlaylistEndpoint?.playlistId; if (e) return e;
    const id = buscarTodo(await pedir('/browse', { browseId: p.id }), 'watchPlaylistEndpoint')[0]?.playlistId; if (!id) throw Error('sin lista'); return id;
  };
  const reunir = async que => que.canciones || cancionesDe(que.lista);
  const crear = que => preguntarNombre('Crear playlist', '', async n => {
    if (!SIMPLY) { const r = await cambiarCuenta('/playlist/create', { title: n, privacyStatus: 'PRIVATE', ...(que?.canciones ? { videoIds: que.canciones.map(c => c.id) } : que ? { sourcePlaylistId: await listaDe(que.lista) } : {}) }, 'Playlist creada en tu cuenta: ' + n + '.'); if (r) refrescar(); return; }
    const cs = que ? await reunir(que).catch(() => null) : []; if (!cs) return mensaje('No pude leer las canciones.');
    const id = APP + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (editar(() => { bib.playlists[id] = { titulo: n, canciones: cs.map(paraApp) }; })) que ? mensaje(plural(cs.length, 'canción guardada en ', 'canciones guardadas en ') + n + '.') : verPropia(id);
  }, SIMPLY ? 'Se guarda solo en este dispositivo.' : 'Se crea en tu cuenta de YouTube Music, como privada.');
  async function agregar(que) {
    const cuerpo = el('div', '', el('p', 'suave', 'Cargando tus playlists…')), una = que.canciones?.length === 1 && que.canciones[0].id;
    abrirHoja([el('h2', '', 'Guardar en…')], opcion('mas', 'Crear playlist', () => crear(que)), cuerpo);
    if (SIMPLY) return cuerpo.replaceChildren(...Object.entries(bib.playlists).filter(([id]) => id !== que.lista?.id).map(([, l]) => {
      const ya = una && l.canciones.some(x => x.id === una); return opcion(ya ? 'listo' : 'lista', l.titulo, ya ? null : async () => {
        const cs = await reunir(que).catch(() => null); if (!cs) return mensaje('No pude leer las canciones.'); const hay = new Set(l.canciones.map(x => x.id)), van = cs.filter(c => !hay.has(c.id));
        if (editar(() => l.canciones.push(...van.map(paraApp)))) mensaje(plural(van.length, 'canción guardada en ', 'canciones guardadas en ') + l.titulo + '.');
      }, ya ? 'Ya está en esta playlist' : cuantas(l.canciones));
    }));
    if (!haySesion()) return cuerpo.replaceChildren(el('p', 'suave', 'Inicia sesión para ver las playlists de tu cuenta.'));
    try {
      const fuente = que.lista && await listaDe(que.lista), r = await pedir('/playlist/get_add_to_playlist', fuente ? { playlistId: fuente } : { videoIds: que.canciones.map(c => c.id) }), vistas = new Set();
      const ls = buscarTodo(r, 'playlistAddToOptionRenderer').filter(o => o.playlistId && o.playlistId !== 'LM' && o.playlistId !== fuente && !vistas.has(o.playlistId) && vistas.add(o.playlistId));
      cuerpo.replaceChildren(...ls.map(o => { const n = texto(o.title), ya = una && o.containsSelectedVideos === 'ALL'; return opcion(ya ? 'listo' : 'lista', n, ya ? null : async () => {
        if (await editarYT({ id: o.playlistId }, fuente ? [{ action: 'ACTION_ADD_PLAYLIST', addedFullListId: fuente }] : que.canciones.map(c => ({ action: 'ACTION_ADD_VIDEO', addedVideoId: c.id, dedupeOption: 'DEDUPE_OPTION_SKIP' })), 'Guardada en ' + n + '.')) refrescar();
      }, ya ? 'Ya está en esta playlist' : ''); }), ...(ls.length ? [] : [el('p', 'suave', 'Todavía no tienes playlists propias.')]));
    } catch (x) { console.warn('interfaz', x); cuerpo.replaceChildren(el('p', 'suave', 'No pude cargar tus playlists.')); }
  }

  // --- Opciones al dejar presionado (o clic derecho): las mismas de YouTube Music. Cada modo guarda en su lugar.
  const mezclar = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const intentar = f => async () => { try { await f(); } catch (x) { console.warn('interfaz', x); mensaje('No pude hacerlo. Inténtalo otra vez.'); } };
  const mixDe = id => tocarYT({ videoId: id, playlistId: 'RDAMVM' + id, params: 'wAEB' });
  const quitarDeVista = id => centro.querySelectorAll('[data-id]').forEach(e => { if (e.dataset.id === id) (e.closest('.renglon') || e).remove(); });
  // Guardar en la biblioteca: el estado sale del icono que manda la página, o de lo último que se cambió aquí.
  const guardados = new Map(), GUARDAR = ['BOOKMARK_BORDER', 'LIBRARY_ADD'], QUITAR = ['BOOKMARK', 'LIBRARY_SAVED', 'LIBRARY_REMOVE'], delGrupo = (m, g) => g.map(k => m?.[k]).find(Boolean);
  const guardado = x => SIMPLY ? [...bib.canciones, ...bib.guardadas].some(y => y.id === x.id) : guardados.get(x.id) ?? !!delGrupo(x.menu, QUITAR);
  const guardar = (x, esCancion) => intentar(async () => {
    const ya = guardado(x), k = esCancion ? 'canciones' : 'guardadas', nota = ya ? 'Quitada de tu biblioteca.' : 'Guardada en tu biblioteca.';
    if (SIMPLY) { if (editar(() => { bib[k] = ya ? bib[k].filter(y => y.id !== x.id) : [esCancion ? paraApp(x) : paraGuardar(x), ...bib[k]]; })) { mensaje(nota); if (marcada() === 'biblioteca') alFondo(verBiblioteca); } return; }
    const m = x.menu && delGrupo(x.menu, [...GUARDAR, ...QUITAR]) ? x.menu : esCancion ? (await detalles(x.id)).menu : x.menu, si = delGrupo(m, GUARDAR), no = delGrupo(m, QUITAR); let e = ya ? no?.hacer || si?.deshacer : si?.hacer || no?.deshacer;
    if (!e?.likeEndpoint && !e?.feedbackEndpoint) e = esCancion ? null : { likeEndpoint: { status: ya ? 'INDIFFERENT' : 'LIKE', target: { playlistId: await listaDe(x) } } };
    if (!e && haySesion()) return mensaje('YouTube Music no permite guardar esta canción.');
    if (await ejecutar(e || { likeEndpoint: { status: 'LIKE', target: {} } }, nota)) { guardados.set(x.id, !ya); refrescar(); }
  });
  const opcionGuardar = (x, esCancion) => opcion(guardado(x) ? 'marcado' : 'marcador', guardado(x) ? 'Quitar de la biblioteca' : 'Guardar en la biblioteca', guardar(x, esCancion));
  const opcionFijar = (x, esCancion) => {
    if (!SIMPLY) { const m = Object.entries(x.menu || {}).find(([k, v]) => /^(KEEP|UNKEEP|PIN|UNPIN)/.test(k) && v.hacer.feedbackEndpoint)?.[1]; return m && opcion('fijar', m.texto, () => ejecutar(m.hacer, 'Listo. Se verá en Explorar.')); }
    const ya = bib.fijados.some(y => y.id === x.id); return opcion('fijar', ya ? 'Dejar de fijar' : 'Fijar en Volver a escuchar', () => { if (editar(() => { bib.fijados = ya ? bib.fijados.filter(y => y.id !== x.id) : [esCancion ? paraApp(x) : x.id.startsWith(APP) ? { id: x.id, titulo: x.titulo, detalle: '', foto: '' } : paraGuardar(x), ...bib.fijados]; })) { mensaje(ya ? 'Ya no está fijada.' : 'Fijada al principio de Explorar.'); if (marcada() === 'explorar') alFondo(verExplorar); } });
  };
  const opcionNo = x => {
    if (!SIMPLY) { const m = x.menu?.NOT_INTERESTED; return m?.hacer.feedbackEndpoint && opcion('no', 'No me interesa', async () => { if (await ejecutar(m.hacer, 'Entendido. YouTube Music lo tomará en cuenta.')) quitarDeVista(x.id); }); }
    return opcion('no', 'No me interesa', () => { if (editar(() => { bib.ocultas = [...new Set([...bib.ocultas, x.id])]; })) { quitarDeVista(x.id); aviso('oculta', 'Ya no saldrá en Explorar', el('div', '', x.titulo), ['Deshacer', () => { editar(() => { bib.ocultas = bib.ocultas.filter(y => y !== x.id); }); if (marcada() === 'explorar') verExplorar(generoActual); }], ['Entendido', null, 'lleno']); } });
  };
  const compartir = (x, dir) => pedirApp('compartir', { url: 'https://music.youtube.com/' + dir, titulo: x.titulo });
  const detalles = async id => { const p = buscarTodo(await pedir('/next', { videoId: id }), 'playlistPanelVideoRenderer').find(x => x.videoId === id); return { menu: delMenu(p) }; };
  const irDe = (c, cual) => intentar(async () => {
    const m = c.menu?.[cual] || (await detalles(c.id)).menu[cual], id = m?.hacer.browseEndpoint?.browseId; if (!id) return mensaje(cual === 'ALBUM' ? 'Esta canción no tiene álbum en YouTube Music.' : 'No encontré la página del artista.');
    cual === 'ALBUM' ? verLista({ id, titulo: 'Álbum', detalle: c.artista, foto: c.foto }) : verPagina({ id, titulo: c.artista });
  });

  // "desde" es la playlist donde se abrió la canción, si se puede quitar de ahí.
  function opciones(c, desde) {
    const ya = !!reg.canciones[c.id], usada = enUso(c.id), gusta = leGusta(c), red = !sinRed(), con = f => red ? f : null, fila = red || (modo === 'local' && ya);
    const suya = typeof desde === 'string' ? desde !== GUSTA && propia(desde) : desde?.propia && c.fijo && desde;
    const quitar = typeof desde === 'string' ? () => { if (editar(() => { suya.canciones = suya.canciones.filter(x => x.id !== c.id); })) repintarPropia(); }
      : async () => { if (await editarYT(desde, [{ action: 'ACTION_REMOVE_VIDEO', setVideoId: c.fijo, removedVideoId: c.id }], 'Quitada de ' + desde.titulo + '.')) refrescar(); };
    abrirHoja([imagen(c.foto), el('div', '', el('div', 'corta', c.titulo), el('div', 'corta suave', c.artista))],
      opcion(gusta ? 'gusta' : 'corazon', gusta ? 'Quitar de Me gusta' : 'Me gusta', SIMPLY || red ? () => gustar(c) : null), opcion('mix', 'Comenzar mix', con(() => mixDe(c.id))),
      opcion('luego', 'Reproducir a continuación', fila ? intentar(() => encolar({ canciones: [c] }, true)) : null), opcion('fila', 'Agregar a la fila', fila ? intentar(() => encolar({ canciones: [c] }, false)) : null),
      SIMPLY || red ? opcionGuardar(c, true) : null,
      TV ? null : !ya ? opcion('bajada', 'Descargar', con(() => pedirApp('bajar', { canciones: [datos(c)] }))) : usada ? opcion('listo', 'Ya está descargada', null, 'Es parte de una playlist descargada')
        : opcion('basura', 'Borrar descarga', () => aviso('borrar', '¿Borrar descarga?', el('div', '', c.titulo + ' ' + BORRA + '.'), ['Cancelar'], ['Borrar', () => pedirApp('eliminar', { id: c.id }), 'lleno'])),
      opcion('lista', 'Guardar en una playlist', SIMPLY || red ? () => agregar({ canciones: [c] }) : null), suya ? opcion('cerrar', 'Quitar de ' + suya.titulo, SIMPLY || red ? quitar : null) : null,
      opcion('disco', 'Ir al álbum', con(irDe(c, 'ALBUM'))), opcion('cuenta', 'Ir al artista', con(irDe(c, 'ARTIST'))), TV ? null : opcion('compartir', 'Compartir', () => compartir(c, 'watch?v=' + c.id)), opcionFijar(c, true), red ? opcionNo(c) : null);
  }

  function opcionesLista(p) {
    const deApp = p.id.startsWith(APP), gente = /^(UC|MPLA|MPSP)/.test(p.id), l = deApp && propia(p.id), propiaYT = !SIMPLY && (p.propia || !!p.menu?.DELETE), que = { lista: p }, gustas = p.id === 'VLLM' || p.id === GUSTA;
    const azar = p.menu?.MUSIC_SHUFFLE?.hacer, mix = p.menu?.MIX?.hacer;
    const cola = luego => intentar(async () => encolar(deApp ? { canciones: l.canciones } : { playlistId: await listaDe(p) }, luego));
    const renombrar = () => preguntarNombre('Cambiar nombre', p.titulo, async n => {
      if (deApp) { if (editar(() => { l.titulo = n; })) app.querySelector('.propia') ? repintarPropia() : verBiblioteca(); } else if (await editarYT(p, [{ action: 'ACTION_SET_PLAYLIST_NAME', playlistName: n }], 'Ahora se llama ' + n + '.')) { p.titulo = n; refrescar(); }
    }, deApp ? null : 'El nombre cambia en tu cuenta de YouTube Music.');
    const eliminar = () => aviso('borrarLista', '¿Eliminar playlist?', el('div', '', p.titulo + (deApp ? ' se quitará de la app' : ' se eliminará de tu cuenta de YouTube Music, en todos tus dispositivos,') + ' y no se puede recuperar.' + (TV ? '' : ' Las canciones descargadas se quedan.')), ['Cancelar'], ['Eliminar', async () => {
      if (deApp ? !editar(() => { delete bib.playlists[p.id]; bib.fijados = bib.fijados.filter(x => x.id !== p.id); }) : !await cambiarCuenta('/playlist/delete', { playlistId: p.id.slice(2) }, 'Playlist eliminada: ' + p.titulo + '.')) return;
      if (reg.playlists[p.id]?.sinc) pedirApp('soltar', { id: p.id }); if (!deApp) { await dormir(900); leerLado(); } verBiblioteca();
    }, 'lleno']);
    const hay = deApp ? l.canciones.length > 0 : true, si = f => hay && !sinRed() ? f : null;
    abrirHoja([deApp ? portadaDe(l.canciones) : p.foto ? imagen(p.foto) : el('div', 'hueco', icono('lista')), el('div', '', el('div', 'corta', p.titulo), el('div', 'corta suave', p.detalle || (deApp ? cuantas(l.canciones) : '')))],
      gente && !azar ? null : opcion('azar', 'Reproducir aleatoriamente', si(intentar(async () => azar ? tocarEn(azar) : tocarPropia(mezclar(await cancionesDe(p)), 0)))),
      gente && !mix ? null : opcion('mix', 'Comenzar mix', si(intentar(async () => mix ? tocarEn(mix) : deApp ? mixDe(mezclar(l.canciones)[0].id) : tocarEn({ watchPlaylistEndpoint: { playlistId: 'RDAMPL' + await listaDe(p), params: 'wAEB' } })))),
      ...(gente ? [] : [opcion('luego', 'Reproducir a continuación', si(cola(true))), opcion('fila', 'Agregar a la fila', si(cola(false)))]),
      deApp || propiaYT || gustas || (gente && !SIMPLY) ? null : opcionGuardar(p, false), gente ? null : opcion('lista', 'Guardar en una playlist', si(() => agregar(que))),
      deApp || gustas || TV ? null : opcion('compartir', 'Compartir', intentar(async () => compartir(p, gente ? 'browse/' + p.id : 'playlist?list=' + await listaDe(p)))), opcionFijar(p, false),
      (deApp || propiaYT) && !gustas ? opcion('lapiz', 'Cambiar nombre', sinRed() ? null : renombrar) : null, (deApp || propiaYT) && !gustas ? opcion('basura', 'Eliminar playlist', sinRed() ? null : eliminar) : null, deApp || propiaYT || gustas ? null : opcionNo(p));
  }

  // --- Menú de hamburguesa
  function menu() {
    const perfil = el('div'), temas = el('div', 'tres'), color1 = el('div'), color2 = el('div'), pintarTemas = () => {
      const enfocado = raizDe().activeElement?.title, g = Object.hasOwn(GLASSY, color); temas.replaceChildren(...TEMAS.map(t => { const b = boton('burbuja' + (t === tema && !g ? ' si' : ''), () => { ponerTema(t, g ? 'neutro' : color); pintarTemas(); }, NOMBRES[t]); b.title = NOMBRES[t]; return b; }));
      color1.replaceChildren(muestras(COLORES, pintarTemas)); color2.replaceChildren(muestras(GLASSY, pintarTemas)); if (enfocado) telon.querySelector(`[title="${enfocado}"]`)?.focus({ preventScroll: true });
    };
    const simply = opcion('telefono', 'Modo Simply', SIMPLY ? null : activarSimply, SIMPLY ? 'Activado. Todo se guarda en este dispositivo.' : 'Sin cuenta: tu biblioteca se guarda en este dispositivo.'); if (SIMPLY) simply.classList.add('puesta'); simply.setAttribute('aria-pressed', SIMPLY);
    if (sinRed()) perfil.append(el('p', 'suave', 'Necesitas internet para revisar tu cuenta o cambiar de modo.'));
    else if (SIMPLY) perfil.append(opcion('cuenta', 'Iniciar sesión', activarYT, 'Cambia al Modo YT, con tu cuenta de YouTube Music.'), simply);
    else if (!haySesion()) perfil.append(opcion('cuenta', 'Iniciar sesión con Google', entrar, 'Para usar tus playlists de YouTube Music.'), simply);
    else {
      const quien = el('div', '', el('div', 'corta', 'Tu cuenta de YouTube Music'), el('div', 'corta suave', '')), cara = el('div', 'hueco', icono('cuenta')), tarjeta = el('header', '', cara, quien);
      const salir = (titulo, nota, otra) => () => aviso('sesion', titulo, el('div', '', nota), ['Cancelar'], [otra ? 'Cambiar' : 'Cerrar sesión', () => { if (otra) recordar('entrar', '1'); pedirApp('cerrarSesion'); }, 'lleno']);
      const queda = TV ? '' : 'Tu música descargada se queda.';
      perfil.append(tarjeta, opcion('cuenta', 'Cambiar de cuenta', salir('¿Cambiar de cuenta?', 'Se cerrará la sesión actual y podrás entrar con otra. ' + queda, true)), simply, opcion('salir', 'Cerrar sesión', salir('¿Cerrar sesión?', queda)));
      pedir('/account/account_menu', {}).then(r => { const a = buscarTodo(r, 'activeAccountHeaderRenderer')[0]; if (!a) return; quien.firstChild.textContent = texto(a.accountName); quien.lastChild.textContent = texto(a.channelHandle) || texto(a.email); const f = foto(a.accountPhoto); if (f) { const i = imagen(f); i.style.borderRadius = '50%'; cara.replaceWith(i); } }).catch(() => {});
    }
    abrirHoja([el('h2', '', 'Menú')], el('h3', '', 'Perfil'), perfil, transmision(), el('h3', '', 'Tema'), temas, el('h3', '', 'Color'), color1, el('h3', '', 'Glassy, siempre oscuro'), color2, ...(!TV ? [el('h3', '', 'Icono de la app'), muestraIconos(), el('p', 'suave', !MOVIL ? 'Cambia en la ventana, en Inicio y en tus accesos directos. Si fijaste la app en la barra de tareas y no cambia, quítala y vuelve a fijarla.' : 'Cambia unos segundos después de salir. Si lo tenías en tu pantalla de inicio, quizá debas ponerlo otra vez.')] : []),
      ...(SIMPLY && !TV ? [el('h3', '', 'Copia de tu biblioteca'), opcion('exportar', 'Exportar', exportar, 'Guarda un archivo con tus playlists, Me gusta y guardados'), opcion('bajada', 'Importar', () => pedirApp('importar'), 'Agrega lo que falte; no borra nada')] : [])); pintarTemas();
  }

  // --- Cambio de modo. Cada modo tiene su propio espacio en el navegador integrado: la sesión guardada nunca se copia ni se toca.
  function activarSimply() {
    const ir = cerrar => () => pedirApp('modo', { modo: 'simply', cerrar }), nota = 'Tu biblioteca de YouTube Music se ocultará y verás la que guardes en la app. No se borra nada. Si algo está sonando, se detiene.';
    if (!haySesion()) return aviso('modo', '¿Activar el Modo Simply?', el('div', '', nota), ['Cancelar'], ['Activar', ir(false), 'lleno']);
    aviso('modo', '¿Activar el Modo Simply?', el('div', '', nota, el('p', '', 'Si guardas tu sesión de Google en este dispositivo, volver al Modo YT será inmediato. Si la cierras, tendrás que iniciarla otra vez.')), ['Cancelar'], ['Cerrar sesión', ir(true)], ['Guardar sesión', ir(false), 'lleno']);
  }
  const activarYT = () => aviso('modo', '¿Cambiar al Modo YT?', el('div', '', 'Se ocultará todo lo del Modo Simply y se usará tu cuenta de YouTube Music. No se borra: aparece otra vez cuando regreses. Si algo está sonando, se detiene.'), ['Cancelar'], ['Continuar', () => pedirApp('modo', { modo: 'yt' }), 'lleno']);

  // La primera vez se elige el modo.
  function bienvenida() {
    let elegido = haySesion() ? 'yt' : ''; const caja = el('div'), pantalla = el('section', 'bienvenida', caja), listo = boton('lleno', () => { listo.disabled = true; listo.textContent = 'Preparando…'; pedirApp('modo', { modo: elegido }); }, 'Aceptar');
    const modos = [['yt', 'cuenta', 'Modo YT', 'Con tu cuenta de Google: tus playlists sincronizadas, tus Me gusta y tu biblioteca de YouTube Music. Puedes modificarlos desde aquí y los cambios se guardan en tu cuenta.'], ['simply', 'telefono', 'Modo Simply', 'Sin iniciar sesión: tus playlists, Me gusta y biblioteca se guardan solo en este dispositivo. Nada llega a ninguna cuenta.']]
      .map(([k, i, n, d]) => { const b = boton('modo', () => { elegido = k; pintar(); }, el('strong', '', icono(i), n), el('span', 'suave', d)); b.setAttribute('role', 'radio'); b.dataset.modo = k; return b; });
    const pintar = () => { for (const b of modos) b.setAttribute('aria-checked', b.dataset.modo === elegido); listo.disabled = !elegido; }; pintar(); const grupo = el('div', '', ...modos); grupo.setAttribute('role', 'radiogroup'); grupo.style.cssText = 'display:grid;gap:14px';
    caja.append(el('h1', '', '¿Cómo quieres usar SimplyMusic?'), el('p', 'suave', 'Puedes cambiarlo después en el menú. ' + (TV ? 'En los dos modos necesitas internet.' : 'En los dos modos necesitas internet para lo que no hayas descargado.')), grupo, listo); app.append(pantalla);
  }

  async function verLista(p, clave = p.id, arriba) {
    if (sinRed()) return sinInternet(clave, () => verLista(p, clave, arriba));
    const todas = [], acciones = el('div', 'botones');
    const turno = abrirVista(clave, arriba); ultima = () => verLista(p, clave, arriba); const lista = /^VL/.test(p.id) ? p.id.slice(2) : '', filas = el('div'), cuenta = el('span', 'suave'); let n = 0;
    try {
      for await (const { primera, zona } of paginas(p.id, 'musicPlaylistShelfRenderer')) {
        if (turno !== actual) return;
        const cs = buscarTodo(zona, 'musicResponsiveListItemRenderer').map(cancion).filter(Boolean); n += cs.length;
        cs.forEach(c => { c.foto ||= p.foto; c.artista ||= p.detalle || ''; }); if (primera) { p.propia = buscarTodo(primera, 'musicEditablePlaylistDetailHeaderRenderer').length > 0 || !!p.menu?.DELETE; } filas.append(...cs.map(c => fila(c, lista, p))); todas.push(...cs); cuenta.textContent = n === 1 ? '1 canción' : `${n} canciones`;
        if (primera) {
          const candado = !SIMPLY && haySesion() && p.mia && lista && !p.propia && p.id !== 'VLLM' ? boton('candado suave', () => mensaje('Esta playlist es de otra persona: puedes escucharla, descargarla o copiar sus canciones a una tuya, pero no modificarla.'), icono('candado'), 'De otra persona') : null;
          if (!n && !p.propia) return p.id === 'VLLM' ? vacio('gusta', 'Aquí aparecerán tus canciones favoritas', 'Deja presionada una canción y elige “Me gusta”, o toca el corazón al abrir su carátula.')
            : vacio('lista', 'Esta playlist está vacía', 'Agrega canciones desde YouTube Music y aparecerán aquí.');
          const e = buscarTodo(primera, 'musicResponsiveHeaderRenderer')[0] || buscarTodo(primera, 'musicDetailHeaderRenderer')[0];
          conBurbujas(el('div', 'cabeza', imagen(tamano(foto(e) || p.foto, 400)), el('div', '', el('h1', '', texto(e?.title) || p.titulo), el('div', '', cuenta, candado),
            acciones)), filas);
          if (!p.menu || !Object.keys(p.menu).length) p.menu = delMenu(buscarTodo(e, 'menuRenderer')[0]); if (p.menu.DELETE) p.propia = true; p.foto ||= foto(e);
          if (n) acciones.append(boton('lleno', () => tocarYT({ videoId: cs[0].id, playlistId: lista || cs[0].lista }), icono('tocar'), 'Reproducir'));
          p.titulo = texto(e?.title) || p.titulo;
        }
      }
      // Solo con la lista completa se puede descargar o comparar.
      if (turno === actual && n === 0) filas.append(el('p', 'suave', 'Está vacía. Busca una canción, déjala presionada y elige “Guardar en una playlist”.'));
      if (turno === actual && lista && n) { const b = el('span'); acciones.append(b); b.pintar = () => b.replaceChildren(botonDescarga(p, todas)); b.className = 'descarga'; b.pintar(); comparar([{ id: p.id, titulo: p.titulo, canciones: todas }]); }
      if (turno === actual) { p.titulo ||= 'Playlist'; acciones.append(boton('tonal', () => opcionesLista(p), icono('puntos'), 'Opciones')); }
    } catch (x) { if (!n) falla(turno, x, clave, () => verLista(p, clave, arriba)); else if (turno === actual) cuenta.textContent += ' (no pude cargar el resto)'; }
  }

  const pintarBloque = s => {
    const { canciones, fichas } = elementos(s.contents || s.items, null, true), nombre = nombreBloque(s); if (!canciones.length && !fichas.length) return [];
    const carril = canciones.length > 0 && !!s.header && !s.items; // las secciones con flechas llevan carril; las listas van completas
    return [nombre ? el('h2', '', nombre) : null, canciones.length ? el('div', carril ? 'carril canciones' : '', ...canciones.map(c => fila(c))) : null, fichas.length ? el('div', s.items ? 'rejilla' : 'carril', ...fichas) : null].filter(Boolean);
  };

  // Artistas, perfiles y podcasts.
  let padre = null;
  async function verPagina(p, desde = raizVista) {
    if (sinRed()) return sinInternet('', () => verPagina(p, desde));
    const turno = abrirVista(''); padre = desde; ultima = raizVista = () => verPagina(p, desde); let n = 0;
    try {
      for await (const { primera, zona } of paginas(p.id)) {
        if (turno !== actual) return;
        if (primera) centro.replaceChildren(el('h1', 'pagina', texto(buscarTodo(primera.header, 'title')[0]) || p.titulo));
        const b = bloques(primera ? primera.contents : zona).flatMap(pintarBloque); n += b.length; centro.append(...b);
        if (!b.length) { const e = elementos(primera ? primera.contents : zona); n += e.canciones.length + e.fichas.length; centro.append(...e.canciones.map(c => fila(c)), el('div', 'rejilla', ...e.fichas)); }
      }
      if (!n) throw Error('página vacía');
    } catch (x) { if (!n) falla(turno, x, '', () => verPagina(p, desde)); }
  }

  let generos = null, generoActual = '';
  async function verExplorar(genero) {
    genero = typeof genero === 'string' ? genero : ''; if (sinRed()) return sinInternet('explorar', verExplorar);
    const arriba = () => burbujas([['', 'Para ti'], ...(generos || [])], genero, verExplorar);
    const turno = abrirVista('explorar', arriba()); generoActual = genero; ultima = raizVista = () => verExplorar(genero); let n = 0, paginasVistas = 0;
    // Primero los géneros y después los estados de ánimo, tal como los nombra la página.
    if (!generos) pedir('/browse', { browseId: 'FEmusic_moods_and_genres' }).then(r => {
      generos = bloques(r).map(g => buscarTodo(g.items, 'musicNavigationButtonRenderer').map(b => [b.clickCommand?.browseEndpoint?.params, texto(b.buttonText)]).filter(([k, x]) => k && x)).sort((a, b) => b.length - a.length).flat(); if (!generos.length) generos = null;
      if (generos && turno === actual) { const vieja = centro.querySelector('.burbujas'); if (vieja) vieja.replaceWith(arriba()); }
    }).catch(x => console.warn('interfaz', x));
    try {
      for await (const { zona } of genero ? paginas('FEmusic_moods_and_genres_category', null, genero) : paginas('FEmusic_home')) {
        if (turno !== actual) return;
        if (!paginasVistas) conBurbujas(el('h1', '', generos?.find(([k]) => k === genero)?.[1] || 'Explorar'));
        if (!paginasVistas && SIMPLY && !genero && bib.fijados.length) centro.append(el('h2', '', 'Volver a escuchar'), el('div', 'carril', ...bib.fijados.map(f => /^[\w-]{11}$/.test(f.id) ? tarjeta({ ...f, detalle: f.artista }, () => tocarYT({ videoId: f.id }), null, () => opciones({ ...f }))
          : f.id.startsWith(APP) ? propia(f.id) && tarjeta({ id: f.id, titulo: propia(f.id).titulo, detalle: cuantas(propia(f.id).canciones), portada: portadaDe(propia(f.id).canciones) }, () => verPropia(f.id), null, () => opcionesLista({ id: f.id, titulo: propia(f.id).titulo })) : tarjeta({ ...f }, abrirGuardada(f), null, () => opcionesLista({ ...f }))).filter(Boolean)));
        for (const s of bloques(zona)) { const b = pintarBloque(s); if (b.length) { n++; centro.append(...b); } }
        if (++paginasVistas === 4) break;
      }
      if (!n) throw Error('sin secciones');
    } catch (x) { if (!n) falla(turno, x, 'explorar', () => verExplorar(genero)); }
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
    const a = avisos.lastElementChild, clave = marcada(), enBarra = !!raizDe()?.activeElement?.closest('.barra'), enInicio = clave === 'explorar' && !generoActual && !LOCAL;
    if (telon.classList.contains('si')) cerrarHoja(); else if (a) a.remove(); else if (app.querySelector('.bienvenida')) pedirApp('salir'); else if (panel.classList.contains('abierta')) grande(false); else if (TV && enBarra && !enInicio && alcanzables().includes(volverA)) enfocar(volverA); else if (TV && enInicio && !enBarra && ahoraSuena) { anotarFoco(); aPausa(); }
    else if (clave === 'local' && vistaLocal) verLocal(); else if (!clave && padre && centro.querySelector('.pagina')) padre(); else if (!clave && raizVista && centro.querySelector('.cabeza')) raizVista();
    else if (TV && LOCAL) pedirApp('salir'); else if (LOCAL ? clave !== 'local' : clave !== 'explorar' || generoActual) LOCAL ? verLocal() : verExplorar(); else pedirApp('salir');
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
    if (TV) return '';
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
    if (sinRed() || revisando) return; const cuenta = id => window.__probando || (SIMPLY ? bib.guardadas.some(g => g.id === id) : haySesion()); revisando = true; const listas = [];
    for (const [id, p] of Object.entries(reg.playlists)) if (p.sinc && (id.startsWith(APP) ? SIMPLY && propia(id) : cuenta(id))) try { listas.push({ id, titulo: id.startsWith(APP) && id !== GUSTA ? propia(id).titulo : p.titulo, canciones: id.startsWith(APP) ? [...propia(id).canciones] : await leerLista(id) }); } catch (x) { console.warn('no pude revisar', id, x); } // a medias no se compara
    revisando = false; comparar(listas);
  }

  // --- Local: funciona siempre, con o sin internet.
  let MUSICA = 'https://descargas.simplymusic.test/'; const BORRA = MOVIL ? 'se borrará del teléfono' : 'se irá a la Papelera';
  const deLocal = id => ({ id, ...reg.canciones[id], foto: reg.canciones[id].caratula ? MUSICA + '.simplymusic/caratulas/' + id + '.jpg' : '' });
  const enUso = id => Object.values(reg.playlists).some(p => p.ids.includes(id));
  const filaLocal = (ids, i) => {
    return fila(deLocal(ids[i]), () => tocarLocal(ids, i));
  };
  function verLocal(cual) {
    if (TV) return sinInternet('explorar', () => LOCAL ? pedirApp('reintentar') : verExplorar());
    cual = typeof cual === 'string' ? cual : ''; const altura = vistaLocal === cual ? centro.scrollTop : 0; abrirVista('local'); vistaLocal = cual; raizVista = () => verLocal(); if (!emision && !aparatos.length) buscarAparatos();
    const p = reg.playlists[cual], ids = p ? p.ids.filter(id => reg.canciones[id]) : Object.keys(reg.canciones).sort((a, b) => reg.canciones[a].titulo.localeCompare(reg.canciones[b].titulo));
    const listas = Object.entries(reg.playlists).filter(([, l]) => l.ids.some(id => reg.canciones[id]));
    const cabeza = p ? [boton('tonal', () => verLocal(), 'Volver a Local'), el('h1', '', p.titulo), el('p', 'suave', `${ids.length} de ${p.ids.length} descargadas` + (p.sinc ? '' : ', sin sincronizar'))]
      : [el('h1', '', 'Local'), el('p', 'suave', reg.carpeta), el('div', 'botones', boton('tonal', () => pedirApp('abrirCarpeta'), icono('carpeta'), 'Abrir carpeta'), MOVIL ? null : boton('tonal', () => pedirApp('cambiarCarpeta'), 'Cambiar carpeta'), aparatos.length || emision ? boton('tonal', abrirCast, icono('cast'), emision ? emision.nombre : 'Transmitir') : null)];
    if (p) cabeza[0].style.margin = '0 0 18px';
    if (!ids.length) { centro.replaceChildren(...cabeza, el('p', 'suave', 'Todavía no hay música descargada. Abre una playlist y elige “Descargar playlist”, o deja presionada una canción.')); return; }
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
  let turnoCola = 0;
  // --- Chromecast: el teléfono lleva la fila y el aparato pide cada archivo. Solo música descargada.
  let aparatos = [], emision = null, relojCast; // emision: { nombre, pos, seg, dura, jugando, vol, hay, t }
  const buscarAparatos = () => { if (MOVIL) pedirApp('cast', { que: 'buscar' }); }, segCast = () => emision ? Math.min(emision.dura || 1e9, emision.seg + (emision.jugando ? (Date.now() - emision.t) / 1000 : 0)) : 0;
  const paraCast = () => lista.map(id => ({ id, titulo: reg.canciones[id]?.titulo || '', artista: reg.canciones[id]?.artista || '' }));
  const cargarCast = (i, seg = 0) => { pos = i; emision.pos = i; emision.seg = seg; emision.t = Date.now(); emision.dura = segundos(reg.canciones[lista[i]]?.dura); pedirApp('cast', { que: 'cargar', canciones: paraCast(), pos: i, seg }); estadoLocal(); };
  // Una canción que no está descargada no se puede mandar: se explica y se deja elegir.
  const noDescargada = c => aviso('cast', 'Falta descargarla', el('div', '', (c?.titulo ? c.titulo + ' no está' : 'Eso no está') + ' en tu teléfono, y al Chromecast solo se manda música descargada.'), ['Cancelar'], ['Dejar de transmitir', () => pedirApp('cast', { que: 'soltar' })], ...(c?.titulo ? [['Descargar', () => pedirApp('bajar', { canciones: [datos(c)] }), 'lleno']] : []));
  function recibirCast(m) {
    if (m.estado === 'conectado') {
      const nueva = !emision; emision = { ...m, t: Date.now() };
      if (nueva && m.hay && m.fila?.length) { lista = m.fila; pos = m.pos; modo = 'cast'; clearInterval(relojCast); relojCast = setInterval(estadoLocal, 500); estadoLocal(); } // la página se recargó mientras se transmitía
      else if (nueva) {
        const seguia = modo === 'local' && lista.length, seg = audio.currentTime || 0, id = ahoraSuena?.id; audio.pause(); yt.pausar?.();
        if (!seguia && id && reg.canciones[id]) { lista = [id]; pos = 0; } modo = seguia || (id && reg.canciones[id]) ? 'cast' : modo; clearInterval(relojCast); relojCast = setInterval(estadoLocal, 500);
        if (modo === 'cast') cargarCast(pos, seguia ? seg : 0); mensaje('Conectado a ' + m.nombre + (modo === 'cast' ? '.' : '. Elige una canción de Local.'));
      } else if (m.hay) { const otra = pos !== m.pos; pos = m.pos; modo = 'cast'; estadoLocal(); if (otra && panel.classList.contains('abierta')) pintarGrande(); }
    } else if (emision || m.motivo) {
      const seg = segCast(), venia = modo === 'cast'; emision = null; clearInterval(relojCast);
      // La música se queda en pausa en el teléfono: nunca empieza a sonar sola.
      if (venia && reg.canciones[lista[pos]]) { modo = 'local'; prepararLocal(); const de = audio.src; audio.addEventListener('loadedmetadata', () => { if (audio.src === de) audio.currentTime = seg; }, { once: true }); estadoLocal(); } else if (venia) modo = 'yt';
      avisos.querySelector('[data-clave=cast]')?.remove();
      mensaje(m.motivo || 'Dejaste de transmitir.');
    }
    if (panel.classList.contains('abierta')) pintarGrande();
  }
  function abrirCast() {
    buscarAparatos(); if (!emision) return abrirHoja([el('h2', '', 'Transmitir a…')], ...aparatos.map(a => opcion('cast', a.nombre, () => { mensaje('Conectando con ' + a.nombre + '…'); pedirApp('cast', { que: 'conectar', id: a.id }); })), el('p', 'suave', 'Solo se puede transmitir música descargada. Tu teléfono y el aparato deben estar en la misma red Wi-Fi.'));
    const v = el('input'); v.type = 'range'; v.min = 0; v.max = 100; v.value = Math.round(emision.vol * 100); v.setAttribute('aria-label', 'Volumen del aparato'); v.oninput = () => llenar(v); v.onchange = () => pedirApp('cast', { que: 'vol', v: v.value / 100 }); llenar(v);
    abrirHoja([el('h2', '', emision.nombre)], el('div', 'volumen', icono('volumen'), v), opcion('cerrar', 'Dejar de transmitir', () => pedirApp('cast', { que: 'soltar' }), 'La canción se queda en pausa en tu teléfono'));
  }
  const transmision = () => aparatos.length || emision ? opcion('cast', emision ? 'Transmitiendo a ' + emision.nombre : 'Transmitir', () => setTimeout(abrirCast, 0), emision ? 'Volumen y desconectar' : 'Chromecast y bocinas en tu Wi-Fi, con música descargada') : null;

  let tocada = null, esperada = null; // tocada: la canción de la fila que se acaba de tocar. esperada: ya se pidió y todavía no empieza.
  // Al tocar otra canción la página borra su cola. Aquí se recuerda lo que sonaba, para que Anterior pueda volver.
  const historial = []; let origen = null, volviendo = false; // origen: la playlist de la app que está en la cola
  const recordarActual = () => {
    const id = ahoraSuena?.id; if (volviendo || !id || esperada) return; const o = origen, l = lista, i = pos, playlistId = new URLSearchParams(location.search).get('list');
    historial.push({ id, c: { ...ahoraSuena }, volver: modo === 'local' ? () => tocarLocal(l, i) : o?.some(c => c.id === id) ? () => tocarPropia(o, o.findIndex(c => c.id === id)) : () => tocarYT({ videoId: id, ...(playlistId && { playlistId }) }) }); if (historial.length > 50) historial.shift();
  };
  const volver = () => { let h; do h = historial.pop(); while (h && h.id === ahoraSuena?.id); if (!h) return false; volviendo = true; tocada = h.c; try { h.volver(); } finally { volviendo = false; tocada = null; } return true; };
  // La página conserva la posición de la cola anterior: con una de un solo elemento podía seguir en el cuarto, y Anterior no hacía nada.
  const posCola = () => {
    const s = colaPagina(), q = s?.getState().queue; if (!q?.items.length) return 0; if (q.selectedItemIndex < q.items.length) return q.selectedItemIndex;
    const id = document.getElementById('movie_player')?.getVideoData?.().video_id, i = q.items.findIndex(x => enItem(x) === id); if (i < 0) return 0; s.dispatch({ type: 'SET_INDEX', payload: i }); return i;
  };
  // Lo mismo que hace la página al tocar un renglón de su cola: si era una sugerencia, primero pasa a la cola.
  const tocarDeCola = e => {
    const s = colaPagina(), q = s?.getState().queue, { k, data: { videoId: id } } = e; if (!q || !id) return; esperada = null;
    if (enItem(q.items[k]) === id) return void s.dispatch({ type: 'SET_INDEX', payload: k });
    const x = q.automixItems[k - q.items.length], y = enItem(x) === id ? x : q.automixItems.find(z => enItem(z) === id), j = q.items.findIndex(z => enItem(z) === id);
    if (y) { s.dispatch({ type: 'SHIFT_AUTOPLAY_ITEMS', payload: [y] }); s.dispatch({ type: 'SET_INDEX', payload: s.getState().queue.items.length - 1 }); } else if (j >= 0) s.dispatch({ type: 'SET_INDEX', payload: j }); else tocarYT({ videoId: id });
  };
  // La cola se mueve directamente, sin pasar por el botón oculto de la página. Ese queda para cuando ya no hay nada más en la cola.
  const siguienteYT = () => {
    const i = posCola(), q = colaPagina()?.getState().queue, hay = q && !esperada && q.items.length && enCola().find(e => e.k > i); if (hay) tocarDeCola(hay); else yt.siguiente?.();
  };
  const anteriorYT = () => { if (esperada) return void volver(); const i = posCola(); if (mando.ahora() > 4) yt.irA?.(0); else if (i > 0) colaPagina().dispatch({ type: 'SET_INDEX', payload: i - 1 }); else if (!volver()) yt.irA?.(0); };
  const anteriorLocal = () => { if (audio.currentTime <= 4 && lista.slice(0, pos).some(id => reg.canciones[id])) saltar(-1); else if (audio.currentTime > 4 || !volver()) audio.currentTime = 0; };
  const tocarEn = endpoint => {
    if (emision) { const id = endpoint.watchEndpoint?.videoId; if (id && reg.canciones[id]) return tocarLocal([id], 0); const f = id && [...centro.querySelectorAll('.renglon')].find(x => x.cancion?.id === id)?.cancion; return void noDescargada(f); }
    recordarActual(); const antes = modo === 'yt' ? document.getElementById('movie_player')?.getVideoData?.().video_id || '' : ''; turnoCola++; audio.pause(); modo = 'yt'; origen = null;
    // La barra cambia en cuanto se toca, aunque el internet tarde. Si la página no hace caso, se le pide otra vez.
    const c = tocada; esperada = c && c.id !== antes ? { antes, titulo: navigator.mediaSession.metadata?.title, endpoint, t: Date.now(), veces: 1 } : null; if (esperada) pintar({ id: c.id, titulo: c.titulo, artista: c.artista, caratula: c.foto, estado: 3, seg: 0, dura: 0, vol: -1 });
    yt.otraCancion?.(); ir(endpoint); }, tocarYT = watchEndpoint => tocarEn({ watchEndpoint });
  const colaPagina = () => $('#queue')?.queue?.store?.store;
  const pedirCola = async (que, donde) => { const r = await pedir('/music/get_queue', { queueContextParams: colaPagina()?.getState().queue.queueContextParams, queueInsertPosition: donde, ...que }); return (r.queueDatas || []).map(x => x.content).filter(enItem); };
  // Agrega después de la que suena, o al final. Con música local, la fila es la nuestra.
  async function encolar({ canciones: cs, playlistId }, luego) {
    const bien = () => mensaje(luego ? 'Sonará a continuación.' : 'Agregada a la fila.');
    if (modo !== 'yt' && lista.length) {
      const van = (cs || []).filter(c => reg.canciones[c.id]).map(c => c.id); if (!van.length) return mensaje('Está sonando música descargada: a esta fila solo entran canciones que ya descargaste.');
      lista.splice(luego ? pos + 1 : lista.length, 0, ...van); if (emision) pedirApp('cast', { que: 'fila', canciones: paraCast(), pos }); bien(); if (panel.classList.contains('abierta')) pintarCola(); return;
    }
    if (!colaPagina()?.getState().queue.items.length) return cs ? tocarPropia(cs, 0) : tocarEn({ watchPlaylistEndpoint: { playlistId } });
    const donde = luego ? 'INSERT_AFTER_CURRENT_VIDEO' : 'INSERT_AT_END', items = []; if (playlistId) items.push(...await pedirCola({ playlistId }, donde)); else for (let k = 0; k < cs.length; k += 50) items.push(...await pedirCola({ videoIds: cs.slice(k, k + 50).map(c => c.id) }, donde));
    if (!items.length) throw Error('cola vacía'); const s = colaPagina(), q = s.getState().queue;
    s.dispatch({ type: 'ADD_ITEMS', payload: { nextQueueItemId: q.nextQueueItemId, index: luego ? q.selectedItemIndex + 1 : q.items.length, items, shuffleEnabled: false, shouldAssignIds: true } }); bien();
  }
  const renglonDe = x => x?.playlistPanelVideoRenderer || x?.playlistPanelVideoWrapperRenderer?.primaryRenderer?.playlistPanelVideoRenderer, enItem = x => renglonDe(x)?.videoId;
  async function tocarPropia(cs, i) {
    if (emision) { if (!reg.canciones[cs[i].id]) return noDescargada(cs[i]); const hay = cs.filter(c => reg.canciones[c.id]).map(c => c.id); return tocarLocal(hay, hay.indexOf(cs[i].id)); }
    const id = cs[i].id, ids = cs.map(c => c.id); tocada ||= cs[i]; tocarYT({ videoId: id }); tocada = null; origen = [...cs]; const turno = turnoCola, cola = colaPagina;
    try {
      const partes = []; for (let k = 0; k < ids.length; k += 50) partes.push(ids.slice(k, k + 50));
      const items = []; for (const videoIds of partes) { const x = await pedirCola({ videoIds }, 'INSERT_AT_END'); if (turno !== turnoCola) return; items.push(...x); }
      // Espera a que la canción elegida ya esté sonando para no interrumpirla.
      for (let k = 0; ; k++) { if (turno !== turnoCola) return; const q = cola()?.getState().queue; if (q?.items.length && document.getElementById('movie_player')?.getVideoData?.().video_id === id && (q.automixItems.length || k > 25)) break; if (k > 75) throw Error('la canción no empezó'); await new Promise(r => setTimeout(r, 200)); }
      const s = cola(), donde = items.findIndex(x => enItem(x) === id); if (donde < 0) throw Error('la canción no está en la cola');
      s.dispatch({ type: 'CLEAR' }); s.dispatch({ type: 'ADD_ITEMS', payload: { nextQueueItemId: s.getState().queue.nextQueueItemId, index: 0, items, shuffleEnabled: false, shouldAssignIds: true } }); s.dispatch({ type: 'SET_INDEX', payload: donde });
    } catch (x) { console.warn('interfaz', x); if (turno === turnoCola) mensaje('La canción suena, pero no pude poner el resto de la playlist en la cola.'); }
  }
  const estadoLocal = () => { if (modo === 'cast' && emision) { const c = reg.canciones[lista[pos]] && deLocal(lista[pos]); if (c) pintar({ id: c.id, titulo: c.titulo, artista: c.artista, caratula: c.foto, estado: emision.jugando ? 1 : 2, seg: segCast(), dura: emision.dura || segundos(c.dura), vol: -1 }); return; } const c = lista[pos] && reg.canciones[lista[pos]] && deLocal(lista[pos]); if (modo === 'local' && c) pintar({ id: c.id, titulo: c.titulo, artista: c.artista, caratula: c.foto, estado: audio.paused ? 2 : 1, seg: audio.currentTime, dura: audio.duration || segundos(c.dura), vol: volumenActual }); };
  function prepararLocal() {
    const c = deLocal(lista[pos]); audio.src = MUSICA + c.archivo.split('/').map(encodeURIComponent).join('/');
    navigator.mediaSession.metadata = new MediaMetadata({ title: c.titulo, artist: c.artista, artwork: c.foto ? [{ src: c.foto }] : [] });
    for (const [a, f] of [['play', mando.tocar], ['pause', mando.pausar], ['nexttrack', mando.siguiente], ['previoustrack', mando.anterior], ['seekto', x => mando.irA(x.seekTime)]]) navigator.mediaSession.setActionHandler(a, f);
  }
  function tocarLocal(ids, i) {
    if (ids !== lista) recordarActual(); esperada = null; turnoCola++; if (ids !== lista) lista = [...ids]; pos = i; if (!reg.canciones[ids[i]]) return saltar(1); document.getElementById('movie_player')?.pauseVideo?.();
    if (emision) { modo = 'cast'; audio.pause(); return cargarCast(i); }
    modo = 'local'; audio.volume = volumenActual / 100; prepararLocal(); audio.play().catch(x => { if (x.name !== 'AbortError') console.warn('local', x); });
    estadoLocal();
  }
  // El widget pidió seguir con la última canción: se espera a saber si está descargada.
  const seguirCon = id => { const t = setInterval(() => { if (!listoReg) return; clearInterval(t); if (reg.canciones[id]) tocarLocal([id], 0); else if (!sinRed()) tocarYT({ videoId: id }); }, 300); };
  const saltar = n => { let i = pos + n; while (lista[i] && !reg.canciones[lista[i]]) i += n; if (lista[i]) { tocarLocal(lista, i); return true; } if (n < 0) audio.currentTime = 0; else audio.pause(); }; // salta las que ya se borraron
  audio.onplaying = () => { seguidas = 0; }; audio.onended = () => saltar(1);
  audio.onerror = () => { if (++seguidas > 3 || !saltar(1)) mensaje('No pude abrir los archivos descargados.'); pedirApp('registro'); };
  for (const e of ['timeupdate', 'play', 'pause', 'loadedmetadata']) audio.addEventListener(e, estadoLocal);
  // El sistema necesita saber la duración y el segundo exacto para su propia barra de avance.
  const posicionSistema = () => { if (modo === 'local' && isFinite(audio.duration)) try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: 1 }); } catch { } };
  for (const e of ['loadedmetadata', 'play', 'pause', 'seeked']) audio.addEventListener(e, posicionSistema);
  const alCast = (que, mas) => { pedirApp('cast', { que, ...mas }); return true; }, enCast = () => modo === 'cast' && !!emision;
  const mando = {
    // Tocar y pausar nunca alternan: Android manda "detener" aunque ya esté en pausa.
    tocar: () => { if (enCast()) alCast('tocar'); else if (modo !== 'yt') audio.play().catch(() => {}); else yt.tocar?.(); }, pausar: () => { if (enCast()) alCast('pausa'); audio.pause(); yt.pausar?.(); },
    alternar: () => enCast() ? alCast(emision.jugando ? 'pausa' : 'tocar') : modo !== 'yt' ? (audio.paused ? audio.play() : audio.pause()) : yt.alternar?.(), siguiente: () => { if (enCast()) alCast('sig'); else if (modo !== 'yt') saltar(1); else siguienteYT(); },
    anterior: () => enCast() ? alCast('ant') : modo !== 'yt' ? anteriorLocal() : anteriorYT(), irA: s => { if (enCast()) { emision.seg = s; emision.t = Date.now(); alCast('ir', { seg: s }); } else if (modo !== 'yt') audio.currentTime = s; else yt.irA?.(s); },
    volumen: v => { volumenActual = v; audio.volume = v / 100; yt.volumen?.(v); },
  // Segundo exacto de lo que suena, para la letra.
    ahora: () => enCast() ? segCast() : modo !== 'yt' ? audio.currentTime : document.getElementById('movie_player')?.getCurrentTime?.() || 0,
  };

  // --- Carátula completa y cola: solo se abren si se toca la barra.
  let panel, tapa, cola, largoCola = 0, pestana = 'cola', ahoraSuena = null, duraActual = 0, corazones = []; const letras = new Map();
  const enCola = () => { const q = colaPagina()?.getState().queue; return q ? [...q.items, ...q.automixItems].map((x, k) => ({ k, data: renglonDe(x) })).filter(x => x.data?.videoId) : []; };
  function grande(ver = !panel.classList.contains('abierta')) { panel.classList.toggle('abierta', ver); app.classList.toggle('ampliada', ver); if (ver) { buscarAparatos(); pintarGrande(); } else if (TV) enfocar(alcanzables().includes(focoDe['.centro']) ? focoDe['.centro'] : app.querySelector('.barra .principal')); }
  const pintarCorazon = () => { const si = !!ahoraSuena?.id && leGusta(ahoraSuena); for (const b of corazones) if (b.getAttribute('aria-pressed') !== String(si)) { b.replaceChildren(icono(si ? 'gusta' : 'corazon')); b.setAttribute('aria-pressed', si); } };
  const corazon = () => { const b = redondo('corazon', 'Me gusta', () => ahoraSuena?.id ? gustar(ahoraSuena) : null); corazones.push(b); return b; };
  function pintarGrande() {
    const c = modo === 'cast' && reg.canciones[lista[pos]] && deLocal(lista[pos]), m = c ? { title: c.titulo, artist: c.artista, artwork: c.foto ? [{ src: c.foto }] : [] } : navigator.mediaSession.metadata; if (!m) return;
    const u = m.artwork?.length ? m.artwork[m.artwork.length - 1].src : ''; corazones = corazones.filter(b => !tapa.contains(b));
    tapa.replaceChildren(...[imagen(modo !== 'yt' ? u : tamano(u, 544)), el('h1', '', m.title), el('div', 'suave', m.artist), emision ? el('div', 'suave emite', icono('cast'), emision.nombre) : null, el('div', 'botones', corazon(), redondo('lista', 'Guardar en una playlist', () => ahoraSuena?.id && agregar({ canciones: [ahoraSuena] })), redondo('puntos', 'Opciones', () => ahoraSuena?.id && opciones({ ...ahoraSuena })), aparatos.length || emision ? redondo('cast', 'Transmitir', abrirCast) : null, MOVIL ? boton('burbuja', () => { pestana = 'letra'; pintarCola(); cola.scrollIntoView({ block: 'start' }); }, 'Ver letra') : null)].filter(Boolean)); pintarCorazon(); pintarCola();
  }
  function pintarCola() {
    const arriba = burbujas([['cola', 'En la cola'], ['letra', 'Letra']], pestana, p => { pestana = p; pintarCola(); }); largoCola = enCola().length;
    if (pestana === 'letra') return pintarLetra(arriba);
    if (modo !== 'yt') return cola.replaceChildren(arriba, ...lista.slice(pos, pos + 60).map((id, k) => reg.canciones[id] && filaLocal(lista, pos + k)).filter(Boolean));
    const elegida = TV && cola.contains(raizTV.activeElement) && raizTV.activeElement.dataset.id;
    cola.replaceChildren(arriba, ...enCola().slice(0, 60).map(i => {
      const r = fila({ id: i.data.videoId, titulo: texto(i.data.title), artista: texto(i.data.shortBylineText), dura: texto(i.data.lengthText), foto: foto(i.data), menu: delMenu(i.data) }, () => tocarDeCola(i)); return r;
    })); if (elegida) cola.querySelector(`.fila[data-id="${elegida}"]`)?.focus({ preventScroll: true });
  }
  // --- Letra. Primero la sincronizada de LRCLIB (abierta, sin cuenta; solo recibe título y artista) y, si no hay una segura, la de YouTube Music.
  const llano = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), junto = s => llano(s).replace(/&/g, ' y ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const VERSION = /\b(vivo|live|remix|mix|acustic[oa]|acoustic|karaoke|cover|instrumental|slowed|sped|speed|nightcore|demo|sinfonic[oa]|unplugged|session|sesion|version|edit|reverb)\b/g, versiones = s => [...new Set(llano(s).match(VERSION) || [])].sort().join();
  const sinAdornos = s => junto(llano(s).replace(/[([][^)\]]*[)\]]/g, ' ').replace(/\b(feat|ft|con la participacion de)\b.*$/, ' ').replace(/\s[|•].*$/, ' '));
  const artistas = s => llano(s).replace(/ [•·] .*$/, '').split(/,|;|\/|&| y | and | x | con |\bfeat\b\.?|\bft\b\.?|\bfeaturing\b/).map(a => junto(a).replace(/^(la|los|las|el|the) /, '').replace(/ (topic|vevo|oficial|official)$/, '')).filter(Boolean);
  // Hay versiones en vivo y remixes con el mismo nombre: ante la duda no se usa, porque una letra desfasada es peor que una fija.
  function elegirLetra(todas, c, dura) {
    const quien = artistas(c.artista), propio = sinAdornos(c.titulo), nombres = new Set([propio, ...quien.map(a => propio.startsWith(a + ' ') ? propio.slice(a.length + 1) : propio)]), ver = versiones(c.titulo);
    return todas.filter(x => x.syncedLyrics && nombres.has(sinAdornos(x.trackName)) && versiones(x.trackName) === ver && artistas(x.artistName).some(a => quien.includes(a)) && Math.abs(x.duration - dura) <= 2).sort((a, b) => Math.abs(a.duration - dura) - Math.abs(b.duration - dura))[0];
  }
  const enLineas = s => s.split('\n').flatMap(l => { const x = l.replace(/^(\[\d+:\d+(?:[.:]\d+)?\])+/, '').trim(); return [...l.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)].map(m => [m[1] * 60 + +m[2], x]); }).sort((a, b) => a[0] - b[0]);
  const esperaLetra = new Map(), letraGuardada = id => new Promise(r => { const t = setTimeout(() => { esperaLetra.delete(id); r(null); }, 1500); esperaLetra.set(id, x => { clearTimeout(t); r(x); }); pedirApp('letra', { id }); });
  let lrcHasta = 0;
  async function deLRCLIB(c, dura) {
    if (Date.now() < lrcHasta) return null; const titulo = c.titulo.replace(/[([][^)\]]*[)\]]/g, ' ').replace(/\s+/g, ' ').trim() || c.titulo, primero = c.artista.split(/ [•·] |,| y | & /)[0].trim();
    const r = await fetch('https://lrclib.net/api/search?' + new URLSearchParams({ track_name: titulo, artist_name: primero }), { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000) });
    if (!r.ok) { if (r.status === 429) lrcHasta = Date.now() + 1000 * (+r.headers.get('retry-after') || 60); throw Error('LRCLIB ' + r.status); } const l = elegirLetra(await r.json(), c, dura); return l ? l.syncedLyrics : '';
  }
  async function leerLetra(c, dura) {
    const bajada = !!reg.canciones[c.id]; if (bajada || LOCAL) try { const g = JSON.parse(await letraGuardada(c.id)); if (g && (g.lineas || g.letra)) return g; } catch { }
    if (sinRed()) return { red: true }; let l = null, seguro = true;
    try { const s = await deLRCLIB(c, dura), n = s && enLineas(s); if (n?.length > 3) l = { lineas: n, fuente: 'Letra sincronizada de LRCLIB' }; } catch (x) { seguro = false; console.warn('letra', x); }
    if (!l) { const n = await pedir('/next', { videoId: c.id, isAudioOnly: true }), dir = buscarTodo(n, 'browseId').find(x => /^MPLY/.test(x)), r = dir && await pedir('/browse', { browseId: dir }), s = buscarTodo(r, 'musicDescriptionShelfRenderer')[0]; if (s) l = { letra: texto(s.description), fuente: texto(s.footer) }; }
    if (l && bajada && seguro) pedirApp('guardarLetra', { id: c.id, texto: JSON.stringify(l) }); return l || { nada: true, otra: !seguro };
  }
  let relojLetra, quieta = 0;
  async function pintarLetra(arriba) {
    clearInterval(relojLetra); const c = ahoraSuena, id = c?.id, caja = el('div', 'letra suave', 'Buscando la letra…'); caja.style.minHeight = '60vh'; cola.replaceChildren(arriba, caja); cola.scrollTop = 0; if (!id) return void (caja.textContent = 'Elige una canción.');
    // La duración llega un poco después que el título.
    for (let k = 0; k < 20 && !duraActual; k++) await dormir(250); if (!caja.isConnected || ahoraSuena?.id !== id) return;
    try {
      let l = letras.get(id); if (!l) { l = await leerLetra(c, duraActual); if (!l.red && !l.otra) letras.set(id, l); } if (!caja.isConnected) return;
      if (l.red || l.nada) return void (caja.textContent = l.red ? 'Necesitas internet para ver la letra.' : 'No encontré la letra de esta canción.');
      caja.classList.remove('suave'); if (!l.lineas) return caja.replaceChildren(l.letra, el('div', 'suave', '\n' + l.fuente));
      const filas = l.lineas.map(([s, x]) => boton('', () => { quieta = 0; mando.irA(s); }, x || '♪')); caja.classList.add('sinc'); caja.replaceChildren(...filas, el('div', 'suave', l.fuente)); let va = -1; quieta = 0;
      for (const n of ['wheel', 'touchmove']) caja.addEventListener(n, () => { quieta = Date.now() + 5000; }, { passive: true }); // si se mueve la letra, deja de seguir un momento
      const seguir = () => {
        if (!caja.isConnected || !panel.classList.contains('abierta')) { if (!caja.isConnected) clearInterval(relojLetra); return; }
        const s = mando.ahora() + .25; let n = -1; while (n + 1 < l.lineas.length && l.lineas[n + 1][0] <= s) n++; if (n === va && !(quieta && Date.now() > quieta)) return;
        filas[va]?.classList.remove('va'); va = n; filas[n]?.classList.add('va'); if (Date.now() < quieta) return; quieta = 0;
        const zona = cola.scrollHeight > cola.clientHeight + 4 ? cola : panel, z = zona.getBoundingClientRect(), f = (filas[n] || filas[0]).getBoundingClientRect(); if (zona === panel && caja.getBoundingClientRect().top > z.top + z.height * .55) return; // en el celular, solo si ya está viendo la letra
        zona.scrollTo({ top: zona.scrollTop + f.top - z.top - z.height * .38, behavior: 'smooth' });
      }; relojLetra = setInterval(seguir, 200); seguir();
    } catch (x) { console.warn('interfaz', x); caja.textContent = 'No pude cargar la letra.'; }
  }

  // --- Tema. La base es sistema, blanco o negro; el color es aparte y cada uno trae su variante clara y oscura. Los glassy son siempre oscuros.
  const TEMAS = ['sistema', 'claro', 'oscuro'], NOMBRES = { sistema: 'Automático', claro: 'Blanco', oscuro: 'Negro' }, noche = matchMedia('(prefers-color-scheme: dark)');
  const VARS = ['fondo', 'panel', 'tono', 'suave', 'acento', 'sobre'], COLORES = {
    neutro: ['Blanco y negro', '#fff #f3f3f3 #e4e4e4 #5c5c5c #111 #fff', '#000 #121212 #262626 #a6a6a6 #fff #000'],
    azul: ['Azul', '#f5f8fd #e9f0fb #d3e1f7 #505b6d #0b57d0 #fff', '#080a0c #12161c #222832 #a6abb3 #a8c7fa #191e26'], verde: ['Verde', '#f6f9f7 #eaf2ec #d5e5d9 #515e55 #146c2e #fff', '#050b07 #0c170f #162b1c #9dada2 #6dd58c #102015'],
    naranja: ['Naranja', '#fbf8f5 #f6eee8 #edded1 #65594e #9a4600 #fff', '#0d0907 #1c140f #33251b #b3a9a1 #ffb787 #261b14'], rojo: ['Rojo', '#fcf6f6 #f8ebeb #f1d8d7 #695453 #b3261e #fff', '#0d0909 #1c1413 #332422 #b3a8a7 #ffb4ab #261b1a'],
    morado: ['Morado', '#f9f8fb #f1eff7 #e4e0ef #5e5a67 #6750a4 #fff', '#0a090d #17151c #2a2633 #aca9b3 #d0bcff #1f1c26'], rosa: ['Rosa', '#fbf7f9 #f6ecf1 #eddae3 #66555d #9c2f63 #fff', '#0d090a #1c1317 #332329 #b3a8ac #ffb0cd #261a1f'],
    turquesa: ['Turquesa', '#f5f9f9 #e8f2f2 #d1e4e4 #4e5e5e #006a6a #fff', '#040b0b #091818 #102b2b #99aeae #4fd8d8 #0c2020'], amarillo: ['Amarillo', '#f9f8f5 #f2f0e8 #e6e2d1 #5f5c4e #725c00 #fff', '#0c0a00 #1a1600 #2f2700 #b0aa8d #e9c400 #231d00'],
  };
  // Glassy: arriba, abajo, dos manchas de luz, dos acentos y el texto sobre el acento.
  const GLASSY = {
    'glassy-azul': ['Glassy azul', '#0c1a3a #070a16 #1e4fc4 #0e7490 #a8c7fa #7fd4f5 #0a1c40'], 'glassy-morado': ['Glassy morado', '#231343 #0b0716 #6d3fc0 #a02c86 #d9c2ff #f3b5e6 #2a1450'], 'glassy-verde': ['Glassy verde', '#08291c #040d09 #0f7a4a #0e6b74 #7fe3a8 #7fdcd6 #05291a'],
    'glassy-rosa': ['Glassy rosa', '#3a0f27 #12060d #b0275f #7a35a8 #ffb0cd #e6bcff #3d0c25'], 'glassy-naranja': ['Glassy naranja', '#38180a #120805 #a84512 #a32a45 #ffc08f #ffaeb0 #3a1504'], 'glassy-rojo': ['Glassy rojo', '#380d10 #120506 #a3202a #8a2f7a #ffb4ab #ffb0dc #3b080c'], 'glassy-turquesa': ['Glassy turquesa', '#06292d #030d0f #0b7480 #2050a8 #7fe0e4 #a5c8ff #04282b'],
  };
  const partes = c => c.replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3').match(/../g).map(x => parseInt(x, 16)), mezcla = (a, b, n) => '#' + partes(a).map((x, k) => Math.round(x * (1 - n) + partes(b)[k] * n).toString(16).padStart(2, '0')).join('');
  let tema = window.__tema !== 'sistema' && window.__tema || localStorage.getItem('nuestro-tema') || 'sistema', color = window.__color || localStorage.getItem('nuestro-color') || 'neutro';
  const ponerTema = (t, c = color, elegido = true) => {
    tema = TEMAS.includes(t) ? t : 'sistema'; color = Object.hasOwn(COLORES, c) || Object.hasOwn(GLASSY, c) ? c : 'neutro'; localStorage.setItem('nuestro-tema', tema); localStorage.setItem('nuestro-color', color); if (elegido) pedirApp('tema', { tema, color });
    const g = GLASSY[color], oscuro = !!g || tema === 'oscuro' || (tema === 'sistema' && noche.matches), v = {}; let solidos;
    if (g) {
      const [arriba, abajo, m1, m2, acento, acento2, sobre] = g[1].split(' ');
      Object.assign(v, { fondo: `radial-gradient(75% 28% at 14% 30%, ${m1}80, transparent) fixed, radial-gradient(85% 30% at 88% 68%, ${m2}80, transparent) fixed, linear-gradient(${arriba}, ${abajo}) fixed, ${abajo}`, panel: 'rgba(255,255,255,.07)', tono: 'rgba(255,255,255,.14)', suave: '#d0d0d8', acento, acento2, sobre, filo: 'rgba(255,255,255,.12)', hoja: `linear-gradient(160deg, ${mezcla(arriba, '#ffffff', .14)}, ${mezcla(abajo, '#ffffff', .08)})` });
      solidos = { fondo: arriba, panel: mezcla(abajo, '#ffffff', .07), suave: v.suave, acento, sobre };
    } else { COLORES[color][oscuro ? 2 : 1].split(' ').forEach((x, k) => { v[VARS[k]] = x; }); solidos = v; }
    for (const k of [...VARS, 'acento2', 'filo', 'hoja']) v[k] ? app.style.setProperty('--' + k, v[k]) : app.style.removeProperty('--' + k);
    app.classList.toggle('oscuro', oscuro); app.classList.toggle('glassy', !!g);
    const colores = { texto: oscuro ? '#f2f2f2' : '#111111' }; for (const k of ['fondo', 'panel', 'suave', 'acento', 'sobre']) colores[k] = mezcla(solidos[k], solidos[k], 0); puente?.postMessage(JSON.stringify({ oscuro, colores }));
  };
  const muestras = (grupo, cambio) => { const m = el('div', 'muestras', ...Object.entries(grupo).map(([k, x]) => {
    const b = boton('muestra', () => { ponerTema(tema, k); cambio(); }, icono('listo')), c = x[1].split(' '), o = x[2]?.split(' '); b.title = x[0]; b.setAttribute('aria-label', x[0]); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === color);
    b.style.background = !o ? `linear-gradient(135deg, ${c[2]}, ${c[3]})` : k === 'neutro' ? 'linear-gradient(135deg, #fff 50%, #000 50%)' : `linear-gradient(135deg, ${o[4]} 50%, ${c[4]} 50%)`; return b;
  })); m.setAttribute('role', 'radiogroup'); return m; };

  // --- Icono de la app, en la PC y el celular. En la PC cambia al momento; en el celular, al salir.
  let iconoApp = 'principal'; const ICONOS = { principal: 'Blanco, el principal', azul: 'Glassy azul', verde: 'Glassy verde', morado: 'Glassy morado', naranja: 'Glassy naranja', rojo: 'Glassy rojo', negro: 'Negro y plata' };
  const muestraIconos = () => { const m = el('div', 'muestras iconos'), pintar = () => m.replaceChildren(...Object.entries(ICONOS).map(([k, nombre]) => {
    const svg = (n, a, ...h) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const x in a) e.setAttribute(x, a[x]); e.append(...h); return e; }, plata = k === 'negro', g = GLASSY['glassy-' + k]?.[1].split(' ');
    const b = boton('muestra', () => { iconoApp = k; pedirApp('icono', { icono: k }); pintar(); m.querySelector('[aria-checked=true]').focus({ preventScroll: true }); }, svg('svg', { viewBox: '0 0 1024 1024' }, plata ? svg('linearGradient', { id: 'plata', gradientUnits: 'userSpaceOnUse', x1: 512, y1: 307, x2: 512, y2: 1024 }, svg('stop', { offset: 0, 'stop-color': '#fff' }), svg('stop', { offset: 1, 'stop-color': '#a4a6ae' })) : '', ...[['detalle', g ? '#ffffff6b' : plata ? '#5a5c65' : '#8b8e97'], ['cinta', g ? '#ffffffb0' : plata ? '#8a8c95' : '#3a3b42'], ['tinta', plata ? 'url(#plata)' : g ? '#fff' : '#0e0e10']].map(([n, fill]) => svg('path', { d: window.__icono?.[n] || '', fill }))));
    b.title = nombre; b.setAttribute('aria-label', nombre); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === iconoApp);
    b.style.background = g ? `radial-gradient(85% 85% at 12% 12%, ${g[2]}, transparent), radial-gradient(80% 80% at 95% 95%, ${g[3]}, transparent), linear-gradient(${g[0]}, ${g[1]})` : plata ? '#0e0e10' : 'linear-gradient(135deg, #fff, #c9cbd1)'; return b;
  })); pintar(); m.setAttribute('role', 'radiogroup'); m.setAttribute('aria-label', 'Icono de la app'); return m; };

  // --- Control remoto: las flechas buscan lo más cercano en esa dirección, OK toca y OK sostenido abre las opciones.
  let raizTV; const raizDe = () => raizTV;
  const capaTV = () => { const b = app.querySelector('.bienvenida'), v = [...avisos.children].reverse().find(a => a.querySelectorAll('button').length > 1); return v || (telon.classList.contains('si') ? telon.firstChild : b || (panel.classList.contains('abierta') ? null : app)); };
  const alcanzables = () => { const z = capaTV(); return (z ? [z] : [panel, app.querySelector('.barra'), avisos]).flatMap(x => [...x.querySelectorAll('button:not([disabled]), input:not([type=range]), input[aria-label=Avance]')]).filter(e => { if (z === app && (e.closest('.grande') || e.closest('.telon'))) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); };
  const enfocar = e => { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); };
  const primero = () => { const z = capaTV(), l = alcanzables(), en = s => l.find(e => e.matches(s)); enfocar(z && z !== app ? en('.lleno') || en('.modo') || en('.opcion') || l[0] : en('.centro .lleno') || en('.centro .fila') || en('.centro .ficha') || en('.centro .botones button') || en('.principal') || en('.centro .burbuja.si') || en('.nav.activo') || l[0]); };
  // Cada zona recuerda dónde estabas: ir a los controles y regresar no te pierde de lugar en la lista.
  const ZONAS = ['.lado', '.centro', '.barra', '.tapa', '.cola'], zonaDe = e => ZONAS.find(z => e?.closest(z)), focoDe = {}; let volverA = null;
  const anotarFoco = () => { const a = raizTV.activeElement, z = zonaDe(a); if (z) { focoDe[z] = a; if (z !== '.barra') volverA = a; } };
  const aPausa = () => enfocar(app.querySelector('.barra .principal'));
  function mover(dir) {
    anotarFoco(); const de = raizTV.activeElement, va = elegir(dir), l = alcanzables(); if (!l.includes(de)) return primero(); const zona = zonaDe(de), otra = zonaDe(va);
    if (zona === '.barra' && dir === 'ArrowUp' && !(va && otra === '.barra')) return enfocar(l.includes(volverA) ? volverA : va);
    if (zona === '.centro' && dir === 'ArrowRight' && otra !== '.centro' && ahoraSuena) return aPausa();
    if (!va) return; if (otra !== zona && otra === '.barra') return aPausa(); if (otra !== zona && l.includes(focoDe[otra]) && /^Arrow(Left|Right)$/.test(dir)) return enfocar(focoDe[otra]); enfocar(va);
  }
  function elegir(dir) {
    const a = raizTV.activeElement, l = alcanzables(); if (!a || !l.includes(a)) return; const r = a.getBoundingClientRect(), h = dir === 'ArrowLeft' || dir === 'ArrowRight', s = dir === 'ArrowRight' || dir === 'ArrowDown' ? 1 : -1; let mejor, menos = Infinity;
    for (const e of l) {
      if (e === a) continue; const q = e.getBoundingClientRect(), avance = h ? (s > 0 ? q.left - r.right : r.left - q.right) : (s > 0 ? q.top - r.bottom : r.top - q.bottom); if (avance < -Math.min(h ? r.width : r.height, h ? q.width : q.height) / 2) continue;
      const lado = h ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), centro_ = h ? Math.abs(q.top + q.height / 2 - r.top - r.height / 2) : Math.abs(q.left + q.width / 2 - r.left - r.width / 2);
      const misma = ['.lado', '.barra', '.burbujas', '.carril', '.tapa', '.cola', '.centro'].some(z => { const x = a.closest(z); return x && x === e.closest(z); }); if (h && lado > 0 && misma) continue;
      const d = Math.max(0, avance) + lado * 4 + centro_ * .3 + (misma ? 0 : 60); if (d < menos) { menos = d; mejor = e; }
    }
    return mejor;
  }
  let teclaTV = () => false; // regresa true si ya atendió la tecla
  function controlTV() {
    let t, largo = false, tecla = Date.now(), ultimoOk = 0; const opcionesDe = e => e?.matches('.fila, .ficha, .mia') && e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    const baja = e => {
      const a = raizTV.activeElement, escribe = a?.tagName === 'INPUT' && a.type !== 'range'; tecla = Date.now(); if (app.classList.contains('oficial')) return true;
      if (/^Arrow/.test(e.key)) {
        if (escribe && /Left|Right/.test(e.key) && a.value) return true; e.preventDefault(); if (a?.type === 'range' && /Left|Right/.test(e.key)) mando.irA(Math.max(0, mando.ahora() + (e.key === 'ArrowRight' ? 10 : -10))); else mover(e.key); return true;
      } else if (e.key === 'Enter') {
        if (escribe) { if (!a.value.trim() || !e.isTrusted) { e.preventDefault(); pedirApp('teclado'); return true; } return false; }
        e.preventDefault(); if (e.repeat) return true; if (!a) { primero(); return true; } largo = false; clearTimeout(t); t = setTimeout(() => { largo = !!opcionesDe(a) || a.matches('.fila, .ficha, .mia'); }, 600); return true;
      } else if (e.key === 'ContextMenu') { e.preventDefault(); opcionesDe(a); return true; }
    };
    const sube = e => { const a = raizTV.activeElement; if (e.key !== 'Enter' || (a?.tagName === 'INPUT' && a.type !== 'range')) return false; e.preventDefault(); clearTimeout(t); if (!largo && a) {
      // OK sobre la canción que ya suena: pausa o sigue. Dos toques muy seguidos cuentan como uno.
      if (a.matches('.fila.suena')) { if (Date.now() - ultimoOk > 700) mando.alternar(); } else a.click(); ultimoOk = Date.now();
    } largo = false; return true; };
    teclaTV = e => e.type === 'keydown' ? baja(e) : e.type === 'keyup' && sube(e);
    // Cuando la pantalla cambia después de usar el control, lo primero de la nueva queda elegido.
    let espera; new MutationObserver(() => { clearTimeout(espera); espera = setTimeout(() => { const a = raizTV.activeElement; if (Date.now() - tecla < 15000 && (!a || !alcanzables().includes(a)) && !centro.textContent.startsWith('Cargando')) primero(); }, 250); }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setTimeout(primero, 1500);
    // Sin tocar el control un rato y con música: carátula grande y la pausa ya elegida.
    setInterval(() => { if (Date.now() - tecla > 30000 && app.classList.contains('sonando') && capaTV() === app) { anotarFoco(); grande(true); aPausa(); } }, 5000);
  }

  // Todas las teclas llegan aquí desde pagina.js, antes de que la página las vea. Lo que no se atiende hace lo normal: escribir, copiar, pasar al siguiente botón.
  function tecla(e) {
    const a = raizTV.activeElement, abajo = e.type === 'keydown', escribe = a?.tagName === 'INPUT' && a.type !== 'range', suelta = e.ctrlKey || e.altKey || e.metaKey; if (TV && teclaTV(e)) return;
    if (e.key === 'Escape') { if (abajo) telon.classList.contains('si') ? cerrarHoja() : grande(false); }
    else if (escribe) { if (abajo && e.key === 'Enter') a.alEnter?.(); }
    // Espacio: reproducir o pausar. En las ventanas y en la bienvenida oprime el botón elegido.
    else if (e.key === ' ' && !TV && !suelta && !telon.classList.contains('si') && !app.querySelector('.bienvenida')) { e.preventDefault(); if (abajo && !e.repeat) mando.alternar(); }
  }

  function armar() {
    const casa = document.createElement('div'); casa.id = 'nuestra-interfaz';
    casa.style.cssText = 'position:fixed;z-index:2147483000;left:0;top:0;width:0;height:0';
    const raiz = raizTV = casa.attachShadow({ mode: 'open' }), estilo = el('style'); estilo.textContent = CSS;
    const nav = (n, clave, nombre, f) => { const b = boton('nav', f, icono(n), nombre); b.dataset.clave = clave; return b; };
    const buscar = el('input'); buscar.placeholder = 'Buscar canciones'; buscar.setAttribute('aria-label', 'Buscar canciones');
    buscar.alEnter = () => { if (buscar.value.trim()) { verBusqueda(buscar.value.trim()); if (MOVIL || TV) buscar.blur(); } };
    const bTexto = el('div', 'corta'), bBarra = el('progress'); bBarra.max = 100; bajando = el('div', 'bajando', bTexto, bBarra, boton('suave', () => pedirApp('cancelar'), 'Detener')); avisos = el('div', 'avisos');
    telon = el('div', 'telon'); telon.onclick = e => { if (e.target === telon) cerrarHoja(); }; mias = el('div', 'mias'); centro = el('main', 'centro');
    const lado = el('nav', 'lado', buscar, nav('casa', 'explorar', 'Explorar', () => verExplorar()), nav('gusta', 'gusta', 'Me gusta', () => verGusta()), nav('biblioteca', 'biblioteca', 'Biblioteca', () => verBiblioteca()),
      TV ? null : nav('bajada', 'local', 'Local', () => verLocal()), mias, bajando, boton('nav arriba', menu, icono('menu'), el('span', '', 'Menú')));
    lado.lastChild.setAttribute('aria-label', 'Menú');

    const portada = el('div'), titulo = el('div', 'corta', 'Elige una canción'), artista = el('div', 'corta suave');
    const ahora = boton('ahora', () => (ahoraSuena?.id || panel.classList.contains('abierta')) && grande(), portada, el('div', '', titulo, artista)); ahora.title = 'Ver carátula y cola';
    const play = redondo('tocar', 'Reproducir o pausar', () => mando.alternar(), 'principal');
    const t1 = el('span', '', '0:00'), t2 = el('span', '', '0:00'), avance = el('input'), vol = el('input');
    avance.type = vol.type = 'range'; avance.min = vol.min = 0; vol.max = 100; avance.max = 1; avance.value = 0; avance.setAttribute('aria-label', 'Avance'); vol.setAttribute('aria-label', 'Volumen'); t1.style.textAlign = 'right'; t2.style.textAlign = 'left';
    let arrastra = false; avance.oninput = () => { arrastra = true; t1.textContent = reloj(avance.value); llenar(avance); }; avance.onchange = () => { mando.irA(+avance.value); arrastra = false; };
    vol.value = 100; vol.oninput = () => { mando.volumen(+vol.value); llenar(vol); }; llenar(vol);
    const barra = el('footer', 'barra', ahora, el('div', '', el('div', 'mandos', redondo('ant', 'Anterior', () => mando.anterior(), 'ant'), play, redondo('sig', 'Siguiente', () => mando.siguiente())), el('div', 'linea', t1, avance, t2)),
      el('div', 'derecha', corazon(), icono('volumen'), vol));
    tapa = el('div', 'tapa'); cola = el('div', 'cola'); panel = el('section', 'grande', redondo('bajar', 'Cerrar', () => grande(false)), tapa, cola);
    app = el('div', 'app', lado, centro, panel, avisos, barra, telon); raiz.append(estilo, app);
    document.body.append(casa); ponerTema(tema, color, false); noche.onchange = () => ponerTema(tema, color, false); if (TV) controlTV();

    // Android pone sus controles (notificación, audífonos, pantalla de bloqueo) con lo que se le cuenta aquí. Solo se le avisa si algo cambió.
    const contarAndroid = d => {
      const suena = d.estado === 1 || d.estado === 3, t = Date.now(), va = dicho && dicho.suena && dicho.listo ? dicho.seg + (t - dicho.t) / 1000 : dicho?.seg, clave = [d.id, d.titulo, d.artista, d.caratula, suena, d.estado === 1, Math.round(d.dura)].join('|');
      if (dicho && dicho.clave === clave && Math.abs(va - d.seg) < 1.5) return; dicho = { clave, suena, listo: d.estado === 1, seg: d.seg, t };
      pedirApp('suena', { id: d.id || '', titulo: d.titulo || '', artista: d.artista || '', foto: /^https?:/.test(d.caratula) ? d.caratula : '', suena, avanza: d.estado === 1, seg: d.seg || 0, dura: isFinite(d.dura) ? d.dura || 0 : 0 });
    };
    let dicho = null; window.addEventListener('sm-aviso', e => mensaje(e.detail));
    let anterior = '', icon = '';
    window.addEventListener('nuestro-estado', ({ detail }) => { 
      // Lo descargado y la página nunca suenan a la vez. En la vista oficial gana lo que se tocó ahí.
      if (modo !== 'yt' && detail.estado === 1) { if (modo === 'local' && app.classList.contains('oficial')) { audio.pause(); modo = 'yt'; } else yt.pausar?.(); }
      if (modo !== 'yt') return;
      if (esperada) { // todavía manda datos de la canción anterior
        const e = esperada, va = detail.id && detail.id !== e.antes, lleva = Date.now() - e.t; if (va && detail.estado === 1 && detail.titulo && (detail.titulo !== e.titulo || lleva > 3000)) esperada = null;
        else if (va) { if (lleva < 15000) return; esperada = null; } else if (lleva < 6000 * e.veces) return; else if (e.veces < 2 && navigator.onLine) { e.veces++; yt.otraCancion?.(); return ir(e.endpoint); } else { esperada = null; mensaje('No pude abrir esa canción. Revisa tu internet e inténtalo otra vez.'); }
      } else posCola();
      if (!MOVIL && !TV && detail.vol >= 0) volumenActual = detail.vol; pintar(detail); // el volumen de la página también vale para lo descargado
    });
    pintar = d => {
      if (window.__ligera) contarAndroid(d);
      duraActual = d.dura || 0; const clave = d.id + d.titulo + d.caratula, suena = d.estado === 1 || d.estado === 3;
      if (!arrastra) { avance.max = Math.max(1, d.dura); avance.value = d.seg; llenar(avance); t1.textContent = reloj(d.seg); } t2.textContent = reloj(d.dura);
      if (d.vol >= 0 && raiz.activeElement !== vol) { vol.value = d.vol; llenar(vol); }
      app.classList.toggle('sonando', suena); if (icon !== (icon = suena ? 'pausa' : 'tocar')) play.replaceChildren(icono(icon));
      if (panel.classList.contains('abierta') && pestana === 'cola' && enCola().length !== largoCola) pintarCola();
      if (!SIMPLY) pintarCorazon(); if (clave === anterior) return; anterior = clave; sonando = d.id; ahoraSuena = d.id && d.titulo ? { id: d.id, titulo: d.titulo, artista: d.artista, dura: d.dura ? reloj(d.dura) : '', foto: /^https:/.test(d.caratula) ? d.caratula : '' } : null; pintarCorazon();
      puente?.postMessage(JSON.stringify({ titulo: d.titulo ? d.titulo + ' · ' + d.artista : 'SimplyMusic', id: d.id || '' })); titulo.textContent = d.titulo || 'Elige una canción'; artista.textContent = d.artista; portada.replaceChildren(imagen(d.caratula));
      app.querySelectorAll('.fila[data-id]').forEach(f => f.classList.toggle('suena', f.dataset.id === sonando));
      if (panel.classList.contains('abierta')) pintarGrande();
      if (TV && ahoraSuena) { const n = +localStorage.getItem('nuestro-pista') || 0; if (n < 3) { localStorage.setItem('nuestro-pista', n + 1); mensaje('Para pausar, OK otra vez sobre la canción. Con Atrás llegas a los controles.'); } }
    };
    puente?.addEventListener('message', ({ data: m }) => {
      if (m.tipo === 'tema') { iconoApp = m.icono || iconoApp; if (m.tema !== tema || (m.color || 'neutro') !== color) ponerTema(m.tema, m.color || 'neutro', false); } // manda lo guardado por el programa
      else if (m.tipo === 'registro') {
        reg = m; MUSICA = m.base || MUSICA; app.querySelectorAll('.renglon').forEach(r => r.cancion && ponerMarca(r)); app.querySelectorAll('.descarga').forEach(b => b.pintar()); if (vistaLocal !== null && app.querySelector('.nav.activo')?.dataset.clave === 'local') alFondo(() => verLocal(vistaLocal));
        if (!listoReg) { listoReg = true; setTimeout(buscarCambios, 3000); setInterval(buscarCambios, 30 * 60000); }
      } else if (m.tipo === 'biblioteca') {
        try { bib = m.texto ? sanear(JSON.parse(m.texto)) : NUEVA(); bibLista = true; } catch (x) { console.warn('interfaz', x); bibLista = false; mensaje('No pude leer tus playlists de la app. No las voy a tocar para no perderlas.'); }
        pintarLado(); pintarCorazon(); if (SIMPLY && !LOCAL && ['biblioteca', 'gusta'].includes(marcada())) alFondo(marcada() === 'gusta' ? verGusta : verBiblioteca); else if (SIMPLY && bib.fijados.length && marcada() === 'explorar' && !generoActual) alFondo(verExplorar);
      } else if (m.tipo === 'importado') importar(m.texto); else if (m.tipo === 'avance') {
        bajando.classList.toggle('si', m.activo); app.classList.toggle('con-bajada', m.activo); if (m.activo) { bTexto.textContent = `Descargando ${m.numero} de ${m.total}: ${m.titulo}`; bBarra.value = m.por; }
      } else if (m.tipo === 'aparatos') { const antes = aparatos.length; aparatos = m.lista; if (!antes !== !aparatos.length) { if (panel.classList.contains('abierta')) pintarGrande(); else if (marcada() === 'local' && vistaLocal !== null) verLocal(vistaLocal); } }
      else if (m.tipo === 'seguir') seguirCon(m.id); else if (m.tipo === 'cast') recibirCast(m); else if (m.tipo === 'letra') { esperaLetra.get(m.id)?.(m.texto); esperaLetra.delete(m.id); } else if (m.tipo === 'mensaje') mensaje(m.texto); else if (m.tipo === 'atras') atras(); else if (m.tipo === 'pausar') mando.pausar(); else if (m.tipo === 'orden') ({ tocar: mando.tocar, pausa: mando.pausar, alternar: mando.alternar, sig: mando.siguiente, ant: mando.anterior })[m.orden]?.(); else if (m.tipo === 'irA') mando.irA(m.seg); else if (m.tipo === 'poca-memoria') yt.soltar?.();
    });
    // Al pasar de Wi-Fi a datos hay un corte de un momento: solo cuenta si dura.
    let corte; window.addEventListener('offline', () => { clearTimeout(corte); corte = setTimeout(() => { if (navigator.onLine) return; if (ultima) alFondo(ultima); mensaje(TV ? 'Te quedaste sin internet.' : 'Te quedaste sin internet. Local sigue disponible.'); }, 3000); });
    window.addEventListener('online', () => {
      clearTimeout(corte); if (!LOCAL) { if (ultima && caida) alFondo(ultima); buscarCambios(); } else if (audio.paused) pedirApp('reintentar');
      else aviso('volvio', 'Volvió el internet', el('div', '', 'Al conectar se detiene la canción que suena.'), ['Después'], ['Conectar', () => pedirApp('reintentar'), 'lleno']);
    });
    window.nuestro = { ...yt }; Object.assign(window.nuestro, { sigueSola: () => modo === 'yt', verBiblioteca, verGusta, verPropia, tocarPropia, opciones, opcionesLista, encolar, bienvenida, menu, biblioteca: () => bib, importar, verLista, verBusqueda, grande, oficial, ponerTema, verExplorar, verLocal, buscarCambios, comparar, mando, atras, audio, registro: () => reg, tecla, raiz });
    // Los botones de la notificación, los audífonos y el teclado hacen lo mismo que los de la barra.
    const sistema = navigator.mediaSession, asignar = sistema.setActionHandler.bind(sistema), nuestros = { previoustrack: () => mando.anterior(), nexttrack: () => mando.siguiente() };
    sistema.setActionHandler = (a, f) => asignar(a, nuestros[a] || f); for (const a in nuestros) asignar(a, nuestros[a]);
    if (PEDIDA) seguirCon(PEDIDA);
    window.quitarPortada?.(); if (LOCAL) verLocal(); else if (!MODO) { bienvenida(); revisarRed(); } else if (!SIMPLY && (ENTRAR || recuerdo('entrar')) && !haySesion()) { localStorage.removeItem('nuestro-entrar'); entrar(); } else { verExplorar(); leerLado(); revisarRed(); } pedirApp('registro');
  }
  const espera = setInterval(() => { if (document.body && (LOCAL || $('ytmusic-app')?.networkManager && window.ytcfg && window.nuestro)) { clearInterval(espera); try { armar(); } catch (x) { console.error('interfaz', x); } } }, 100);
})();
