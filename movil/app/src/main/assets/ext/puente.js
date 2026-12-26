// Pasa mensajes entre la página y la app de Android.
if (window.top === window) {
  const puerto = browser.runtime.connectNative('simplymusic');
  puerto.onMessage.addListener(m => m.tipo === 'modo' ? browser.runtime.sendMessage({ modo: m.modo }) : document.dispatchEvent(new CustomEvent('sm-recibe', { detail: JSON.stringify(m) })));
  document.addEventListener('sm-envia', e => { try { puerto.postMessage(JSON.parse(e.detail)); } catch { } });
}
