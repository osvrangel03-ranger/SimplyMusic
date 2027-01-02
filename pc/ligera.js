// Página ligera (Android). En vez de abrir YouTube Music completo detrás, solo existe lo que la interfaz usa: pedir datos, la cola y un reproductor.
// Se presenta con los mismos nombres que la página oficial, así interfaz.js es la misma en los dos lados. Sin esto, la página ocupaba más del doble de memoria.
(() => {
  if (!window.__ligera || location.hostname !== 'music.youtube.com' || window.top !== window) return;
  const puente = window.__puente, INICIO = 'https://music.youtube.com', VIDEO = 'https://www.youtube.com';
  if (!navigator.onLine) puente?.postMessage(JSON.stringify({ accion: 'sinRed' }));
  const buscar = (o, clave, r = []) => { if (o && typeof o === 'object') for (const k in o) { if (k === clave) r.push(o[k]); else buscar(o[k], clave, r); } return r; };
  const texto = t => t?.runs?.map(r => r.text).join('') || t?.simpleText || '';

  // 1. Datos. La configuración viene en la portada de YouTube Music: se lee como texto, sin abrirla, y se guarda unas horas para abrir más rápido.
  let cfg = null; const SIRVEN = ['INNERTUBE_CONTEXT', 'INNERTUBE_CLIENT_VERSION', 'LOGGED_IN', 'SESSION_INDEX', 'DELEGATED_SESSION_ID', 'HL', 'GL'], HORA = 3600000;
  const galleta = n => document.cookie.split('; ').find(c => c.startsWith(n + '='))?.slice(n.length + 1), firma = () => galleta('SAPISID') || galleta('__Secure-3PAPISID') || '';
  const objeto = (t, i) => { let n = 0, s = false; for (let k = i; k < t.length; k++) { const c = t[k]; if (s) { if (c === '\\') k++; else if (c === '"') s = false; } else if (c === '"') s = true; else if (c === '{') n++; else if (c === '}' && !--n) return JSON.parse(t.slice(i, k + 1)); } };
  const leerCfg = async () => {
    const r = await fetch('/', { cache: 'no-store' }), t = await r.text(), i = t.indexOf('ytcfg.set({"'); if (i < 0) throw Error('YouTube Music no mandó su configuración');
    const todo = objeto(t, i + 10), c = {}; for (const k of SIRVEN) if (k in todo) c[k] = todo[k]; if (!c.INNERTUBE_CONTEXT) throw Error('configuración incompleta');
    cfg = c; try { localStorage.setItem('sm-cfg', JSON.stringify({ t: Date.now(), con: !!firma(), c })); } catch { } return c;
  };
  const deAntes = () => { try { const g = JSON.parse(localStorage.getItem('sm-cfg')); if (g && g.con === !!firma() && (!g.con || g.c.LOGGED_IN) && Date.now() - g.t < 12 * HORA) { cfg = g.c; return Date.now() - g.t; } } catch { } return -1; };
  window.ytcfg = { get: k => cfg?.[k], data_: () => cfg };
  const autorizar = async h => {
    const s = firma(); if (!s || !cfg.LOGGED_IN) return h; const t = Math.floor(Date.now() / 1000), b = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(`${t} ${s} ${INICIO}`));
    h.authorization = `SAPISIDHASH ${t}_${[...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')}`; h['x-origin'] = INICIO; h['x-goog-authuser'] = String(cfg.SESSION_INDEX ?? 0); if (cfg.DELEGATED_SESSION_ID) h['x-goog-pageid'] = cfg.DELEGATED_SESSION_ID; return h;
  };
  const pedir = async (ruta, cuerpo, corte) => {
    const r = await fetch('/youtubei/v1/' + ruta.replace(/^\//, '') + '?prettyPrint=false', { method: 'POST', signal: corte, headers: await autorizar({ 'content-type': 'application/json', 'x-youtube-client-name': '67', 'x-youtube-client-version': cfg.INNERTUBE_CLIENT_VERSION, 'x-goog-visitor-id': cfg.INNERTUBE_CONTEXT.client.visitorData || '' }), body: JSON.stringify({ context: cfg.INNERTUBE_CONTEXT, ...cuerpo }) });
    if (!r.ok) throw Error('YouTube Music respondió ' + r.status); return r.json();
  };

  // 2. Reproductor: el oficial de YouTube para insertar en otras páginas, manejado con sus propios mensajes. Hace él solo sus comprobaciones.
  let marco = null, lista = false, pendiente = null, volumen = 100, fallas = 0, avisado = null, retomada = null, cargas = 0;
  const S = { id: '', estado: -1, seg: 0, cuando: 0, dura: 0, datos: null, sono: false };
  const manda = (func, ...args) => marco?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args, id: 1 }), VIDEO);
  const ahora = () => S.estado === 1 ? Math.min(S.dura || Infinity, S.seg + (performance.now() - S.cuando) / 1000) : S.seg;
  const abrirMarco = (id, desde = 0) => {
    soltar(); marco = document.createElement('iframe'); marco.allow = 'autoplay; encrypted-media'; marco.referrerPolicy = 'strict-origin-when-cross-origin'; marco.tabIndex = -1; marco.setAttribute('aria-hidden', 'true');
    marco.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:200px;border:0;opacity:.01;pointer-events:none;z-index:-1';
    marco.src = `${VIDEO}/embed/${real(id)}?` + new URLSearchParams({ autoplay: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, playsinline: 1, rel: 0, enablejsapi: 1, origin: INICIO, ...(desde > 1 && { start: Math.floor(desde) }) });
    const saluda = () => marco?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), VIDEO); marco.onload = () => { saluda(); let n = 0; const t = setInterval(() => { if (lista || ++n > 20) clearInterval(t); else saluda(); }, 250); };
    document.body.append(marco);
  };
  const soltar = () => { marco?.remove(); marco = null; lista = false; pendiente = null; cargas = 0; };
  const cargar = (id, desde = 0) => {
    Object.assign(S, { id, estado: 3, seg: desde, cuando: performance.now(), dura: 0, datos: null, sono: false }); presentar();
    if (marco && ++cargas > 40) soltar(); // el reproductor junta memoria con cada canción: se renueva de vez en cuando
    if (!marco) abrirMarco(id, desde); else if (lista) manda('loadVideoById', real(id), desde); else pendiente = [real(id), desde];
  };
  window.addEventListener('message', e => {
    if (!marco || e.source !== marco.contentWindow || e.origin !== VIDEO) return; let m; try { m = JSON.parse(e.data); } catch { return; }
    if (!lista && (m.event === 'onReady' || m.event === 'initialDelivery' || m.event === 'infoDelivery')) { lista = true; manda('addEventListener', 'onError'); manda('setVolume', volumen); if (pendiente) { manda('loadVideoById', ...pendiente); pendiente = null; } }
    if (m.event === 'onError') return fallo(m.info);
    if (m.event !== 'infoDelivery' && m.event !== 'initialDelivery') return; const i = m.info || {};
    if (i.videoData) { S.deCual = i.videoData.video_id; if (S.deCual === real(S.id)) S.datos = i.videoData; } if (S.deCual && S.deCual !== real(S.id)) return; // todavía habla de la canción anterior
    if (i.duration) S.dura = i.duration; if (typeof i.currentTime === 'number') { S.seg = i.currentTime; S.cuando = performance.now(); }
    if (typeof i.playerState === 'number') { const antes = S.estado; if (i.playerState !== antes) { S.seg = typeof i.currentTime === 'number' ? i.currentTime : S.estado === 1 ? ahora() : S.seg; S.cuando = performance.now(); } S.estado = i.playerState === -1 || i.playerState === 5 ? (S.sono ? 2 : 3) : i.playerState;
      if (S.estado === 1) { S.sono = true; fallas = 0; } if (S.estado === 0 && antes !== 0) { if (S.sono) acabo(); else S.estado = 3; } if (S.estado !== antes) contar(); }
    presentar();
  });
  // Algunas canciones están vetadas fuera de YouTube (error 101 o 150). Casi siempre hay otra copia en otro disco: mismo título y mismo artista, nunca una parecida.
  const otra = {}, real = id => otra[id] || id, llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const buscarOtra = async id => {
    let r; for (let n = 0; n < 20 && !r; n++) { r = q.items.map(renglon).find(x => x?.videoId === id); if (!r) await new Promise(s => setTimeout(s, 200)); } if (!r || S.id !== id) return '';
    const titulo = llano(texto(r.title)), artista = r.shortBylineText?.runs?.[0]?.text || ''; if (!titulo || !artista) return '';
    const s = await pedir('/search', { query: texto(r.title) + ' ' + artista, params: 'EgWKAQIIAWoKEAkQBRAKEAMQBA%3D%3D' }); // solo canciones
    const igual = buscar(s, 'musicResponsiveListItemRenderer').find(x => { const c = k => x.flexColumns?.[k]?.musicResponsiveListItemFlexColumnRenderer?.text, v = x.playlistItemData?.videoId; return v && v !== id && llano(texto(c(0))) === titulo && (c(1)?.runs || []).some(y => llano(y.text) === llano(artista)); });
    return igual?.playlistItemData.videoId || '';
  };
  const fallo = c => {
    const id = S.id; if ((c === 101 || c === 150) && !(id in otra)) { otra[id] = ''; S.estado = 3; return void buscarOtra(id).catch(() => '').then(o => { otra[id] = o; if (S.id !== id) return; if (!o) return fallo(c); console.warn('otra copia', id, o); cargar(id); }); }
    // Si ya sonaba, es un tropiezo: se abre de nuevo en el mismo segundo, una vez por canción.
    if (S.sono && S.id !== retomada) { retomada = S.id; const s = ahora(); console.warn('retomo', S.id, c, s); return void abrirMarco(S.id, s); }
    if (avisado === S.id) return; avisado = S.id; console.warn('reproductor', S.id, c); const t = navigator.mediaSession.metadata?.title;
    if (++fallas > 4) { S.estado = 2; return window.dispatchEvent(new CustomEvent('sm-aviso', { detail: 'YouTube no está dejando tocar canciones. Inténtalo en un rato.' })); }
    window.dispatchEvent(new CustomEvent('sm-aviso', { detail: (t ? '“' + t + '”' : 'Esa canción') + ' no se puede tocar aquí. Sigo con la siguiente.' })); setTimeout(() => avanzar(), 600);
  };

  // 3. Cola. Mismas órdenes que la de la página.
  const NADA = () => ({ items: [], automixItems: [], selectedItemIndex: 0, nextQueueItemId: 1, queueContextParams: '' });
  let q = NADA(), turno = 0, corte = new AbortController(), sigue = null, sigueItems = null, limpia = false, llenando = null, gusta = null;
  const renglon = x => x?.playlistPanelVideoRenderer || x?.playlistPanelVideoWrapperRenderer?.primaryRenderer?.playlistPanelVideoRenderer, idDe = x => renglon(x)?.videoId;
  const cambiar = c => { q = { ...q, ...c }; };
  const ponerIndice = k => { const id = idDe(q.items[k]); if (!id) return; const misma = limpia && id === S.id; limpia = false; cambiar({ selectedItemIndex: k }); if (!misma) cargar(id); else presentar(true); rellenar(); };
  const ordenes = {
    CLEAR: () => { cambiar({ items: [], automixItems: [], selectedItemIndex: 0 }); sigue = sigueItems = null; limpia = true; },
    ADD_ITEMS: ({ index, items }) => { const n = [...q.items], k = Math.max(0, Math.min(index ?? n.length, n.length)); n.splice(k, 0, ...items); cambiar({ items: n, selectedItemIndex: q.items.length && k <= q.selectedItemIndex ? q.selectedItemIndex + items.length : q.selectedItemIndex, nextQueueItemId: q.nextQueueItemId + items.length }); },
    SHIFT_AUTOPLAY_ITEMS: x => cambiar({ items: [...q.items, ...x], automixItems: q.automixItems.filter(y => !x.includes(y)) }),
    SET_INDEX: ponerIndice,
  };
  const almacen = { getState: () => ({ queue: q }), dispatch: a => { ordenes[a.type]?.(a.payload); return a; } };
  const panelDe = r => buscar(r, 'playlistPanelRenderer')[0] || buscar(r, 'playlistPanelContinuation')[0];
  const siguePanel = p => { const c = p?.continuations?.[0]; return (c?.nextContinuationData || c?.nextRadioContinuationData)?.continuation || null; };
  const next = (c, s) => pedir('/next', { enablePersistentPlaylistPanel: true, isAudioOnly: true, tunerSettingValue: 'AUTOMIX_SETTING_NORMAL', ...c }, s);
  const canciones = p => (p?.contents || []).filter(idDe);
  // Nunca se queda sin qué tocar: completa la playlist y, al final, agrega canciones parecidas.
  const rellenar = () => {
    if (llenando) return llenando; const t = turno, quedan = q.items.length - q.selectedItemIndex - 1, s = corte.signal;
    if (sigueItems && quedan < 20) llenando = next({ continuation: sigueItems }, s).then(r => { if (t !== turno) return; const p = panelDe(r); sigueItems = siguePanel(p); cambiar({ items: [...q.items, ...canciones(p)] }); });
    else if (sigue && quedan + q.automixItems.length < 10) llenando = next({ continuation: sigue }, s).then(r => { if (t !== turno) return; const p = panelDe(r), ya = new Set([...q.items, ...q.automixItems].map(idDe)); sigue = siguePanel(p); cambiar({ automixItems: [...q.automixItems, ...canciones(p).filter(x => !ya.has(idDe(x)))] }); });
    else if (!sigue && !sigueItems && quedan < 1 && !q.automixItems.length && q.items.length) { const id = idDe(q.items[q.items.length - 1]); llenando = next({ videoId: id, playlistId: 'RDAMVM' + id, params: 'wAEB' }, s).then(r => { if (t !== turno) return; const p = panelDe(r), ya = new Set(q.items.map(idDe)); sigue = siguePanel(p); cambiar({ automixItems: canciones(p).filter(x => !ya.has(idDe(x))) }); }); }
    else return Promise.resolve(); return llenando = llenando.catch(x => { if (x.name !== 'AbortError') console.warn('cola', x); }).finally(() => { llenando = null; });
  };
  const tocar = async (w, desde) => {
    corte.abort(); corte = new AbortController(); const t = ++turno, s = corte.signal; llenando = null; sigue = sigueItems = null; gusta = null; limpia = false; q = { ...NADA(), nextQueueItemId: q.nextQueueItemId }; history.replaceState(null, '', w.playlistId ? '/?list=' + encodeURIComponent(w.playlistId) : '/');
    if (w.videoId) cargar(w.videoId, desde);
    for (let n = 0; ; n++) try {
      const r = await next({ ...(w.videoId && { videoId: w.videoId }), ...(w.playlistId && { playlistId: w.playlistId }), ...(w.params && { params: w.params }), ...(w.index != null && { playlistIndex: w.index }) }, s); if (t !== turno) return;
      const p = panelDe(r), items = canciones(p), k = Math.max(0, w.videoId ? items.findIndex(x => idDe(x) === w.videoId) : items.findIndex(x => renglon(x).selected)); if (!items.length) throw Error('cola vacía');
      gusta = buscar(r, 'likeButtonRenderer')[0] || null; const radio = /^RD/.test(w.playlistId || ''), c = siguePanel(p); if (!q.items.length || !w.videoId || limpia) { cambiar(radio ? { items: items.slice(0, k + 1), automixItems: items.slice(k + 1), selectedItemIndex: k } : { items, selectedItemIndex: k }); if (radio) sigue = c; else sigueItems = c; }
      if (!w.videoId) cargar(idDe(items[k])); presentar(true); return rellenar();
    } catch (x) { if (t !== turno || x.name === 'AbortError') return; if (n >= 2) { console.warn('cola', x); if (!w.videoId) window.dispatchEvent(new CustomEvent('sm-aviso', { detail: 'No pude abrir esa playlist. Inténtalo otra vez.' })); return; } await new Promise(r => setTimeout(r, 1500 * (n + 1))); if (t !== turno) return; }
  };
  const avanzar = async () => {
    const t = turno; for (let n = 0; n < 2; n++) {
      if (q.selectedItemIndex + 1 < q.items.length) return ponerIndice(q.selectedItemIndex + 1); if (q.automixItems.length) { ordenes.SHIFT_AUTOPLAY_ITEMS([q.automixItems[0]]); return ponerIndice(q.items.length - 1); }
      if (!q.items.length) return; await rellenar(); if (t !== turno) return;
    }
  };
  const acabo = () => { if (window.nuestro?.sigueSola?.() !== false) avanzar(); };

  // 4. Lo que la interfaz busca en la página, con sus mismos nombres.
  const crear = (n, id) => { const e = document.createElement(n); if (id) e.id = id; e.style.display = 'none'; return e; };
  const paginaYT = crear('ytmusic-app'), colaYT = crear('div', 'queue'), rep = crear('div', 'movie_player'), barra = crear('ytmusic-player-bar'), meGusta = crear('ytmusic-like-button-renderer'); barra.append(meGusta);
  Object.defineProperty(meGusta, 'data', { get: () => gusta }); colaYT.queue = { store: { store: almacen } };
  paginaYT.addEventListener('yt-navigate', e => { const p = e.detail.endpoint, w = p.watchEndpoint || p.watchPlaylistEndpoint; if (w) tocar(w); });
  const alTocar = () => { if (!S.id) return; if (!marco) { const s = S.seg; S.estado = 3; return abrirMarco(S.id, s); } manda('playVideo'); }, alPausar = () => { if (marco && !lista) { const s = S.seg; soltar(); S.seg = s; S.estado = 2; return contar(); } manda('pauseVideo'); }; // si apenas está abriendo, no oiría la orden y empezaría solo
  // pausar nunca alterna
  Object.assign(rep, { getVideoData: () => ({ video_id: S.id, title: S.datos?.title, author: S.datos?.author }), getPlayerState: () => S.estado, getCurrentTime: ahora, getDuration: () => S.dura, getVolume: () => volumen, playVideo: alTocar, pauseVideo: alPausar, seekTo: s => irA(s) });
  const irA = s => { S.seg = Math.max(0, s); S.cuando = performance.now(); if (marco) manda('seekTo', S.seg, true); };
  window.nuestro = { alternar: () => S.estado === 1 || S.estado === 3 ? alPausar() : alTocar(), tocar: alTocar, pausar: alPausar, siguiente: avanzar, anterior: () => { }, irA, volumen: v => { volumen = v; manda('setVolume', v); }, otraCancion() { }, soltar: () => { if (S.estado === 1 || S.estado === 3 || !marco) return false; S.seg = ahora(); soltar(); return true; } };
  let puesto = '';
  function presentar() {
    if (window.nuestro?.sigueSola?.() === false) return; const r = renglon(q.items[q.selectedItemIndex]), mia = r?.videoId === S.id, titulo = mia ? texto(r.title) : S.datos?.title || '', artista = mia ? texto(r.shortBylineText) : (S.datos?.author || '').replace(/ - Topic$/, ''), clave = S.id + titulo + artista; if (!titulo || clave === puesto) return; puesto = clave;
    const f = mia && r.thumbnail?.thumbnails?.length ? r.thumbnail.thumbnails.at(-1).url : `https://i.ytimg.com/vi/${S.id}/mqdefault.jpg`; navigator.mediaSession.metadata = new MediaMetadata({ title: titulo, artist: artista, artwork: [{ src: f }] });
  }
  function contar() {
    const m = puesto.startsWith(S.id) ? navigator.mediaSession.metadata : null;
    window.dispatchEvent(new CustomEvent('nuestro-estado', { detail: { titulo: m?.title || '', artista: m?.artist || '', id: S.id, caratula: m?.artwork?.[0]?.src || '', vol: volumen, estado: S.estado, seg: ahora(), dura: S.dura, anuncio: false, ruta: '' } }));
  }
  setInterval(() => { if (S.id) contar(); }, 500);
  // En pausa mucho tiempo, el reproductor se cierra y devuelve su memoria. Al tocar, sigue en el mismo segundo.
  let quieto = 0; setInterval(() => { quieto = marco && S.estado === 2 ? quieto + 1 : 0; if (quieto >= 10) { quieto = 0; window.nuestro.soltar(); } }, 60000);

  const lista_ = async () => {
    const edad = deAntes(); if (edad < 0) for (let n = 0; ; n++) try { await leerCfg(); break; } catch (x) { console.warn('config', x); if (n >= 3 || !navigator.onLine) { puente?.postMessage(JSON.stringify({ accion: 'sinRed' })); return; } await new Promise(r => setTimeout(r, 1000 * (n + 1))); }
    else if (edad > HORA) setTimeout(() => leerCfg().catch(() => { }), 8000);
    paginaYT.networkManager = { fetch: (ruta, cuerpo) => pedir(ruta, cuerpo) };
  };
  const armar = () => { document.body.append(paginaYT, colaYT, rep, barra); lista_(); }; if (document.body) armar(); else document.addEventListener('DOMContentLoaded', armar);
})();
