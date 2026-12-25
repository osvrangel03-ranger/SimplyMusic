// Antes que la página: puente con la app y modo celular.
(() => {
  if (window.top !== window) return;
  const oyentes = [];
  window.__puente = { postMessage: t => document.dispatchEvent(new CustomEvent('sm-envia', { detail: t })), addEventListener: (_, f) => oyentes.push(f) };
  document.addEventListener('sm-recibe', e => { const data = JSON.parse(e.detail); oyentes.forEach(f => f({ data })); });
  window.__movil = true;
  window.__tema = new URLSearchParams(location.search).get('tema') || localStorage.getItem('nuestro-tema') || 'sistema';
  // La música sigue con la pantalla apagada: la página nunca se entera de que quedó en segundo plano.
  Object.defineProperty(Document.prototype, 'hidden', { get: () => false, configurable: true });
  Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'visible', configurable: true });
  window.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);
})();
