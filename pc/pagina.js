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
  // El icono: un cassette visto de frente. ICONO son sus tres capas y SELLO, el mismo de una sola tinta. Los trazos los pone pc/icono.py.
  const svg = (n, a, ...h) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); e.append(...h); return e; };
  const ICONO = {'tinta': 'M904 500L902.7 519.6L898.9 538.8L892.6 557.4L883.9 575L873 591.3L860.1 606.1L845.3 619L829 629.9L811.4 638.6L792.8 644.9L773.6 648.7L754 650L270 650L250.4 648.7L231.2 644.9L212.6 638.6L195 629.9L178.7 619L163.9 606.1L151 591.3L140.1 575L131.4 557.4L125.1 538.8L121.3 519.6L120 500L120 500L121.3 480.4L125.1 461.2L131.4 442.6L140.1 425L151 408.7L163.9 393.9L178.7 381L195 370.1L212.6 361.4L231.2 355.1L250.4 351.3L270 350L754 350L773.6 351.3L792.8 355.1L811.4 361.4L829 370.1L845.3 381L860.1 393.9L873 408.7L883.9 425L892.6 442.6L898.9 461.2L902.7 480.4L904 500ZM365.2 487.5L362.7 475.2L358.7 463.3L353.1 452L346.2 441.6L337.9 432.1L328.4 423.8L318 416.9L306.7 411.3L294.8 407.3L282.5 404.8L270 404L257.5 404.8L245.2 407.3L233.3 411.3L222 416.9L211.6 423.8L202.1 432.1L193.8 441.6L186.9 452L181.3 463.3L177.3 475.2L174.8 487.5L174 500L174.8 512.5L177.3 524.8L181.3 536.7L186.9 548L193.8 558.4L202.1 567.9L211.6 576.2L222 583.1L233.3 588.7L245.2 592.7L257.5 595.2L270 596L282.5 595.2L294.8 592.7L306.7 588.7L318 583.1L328.4 576.2L337.9 567.9L346.2 558.4L353.1 548L358.7 536.7L362.7 524.8L365.2 512.5L366 500ZM288.2 594.3L282.2 595.2L276.1 595.8L270 596L263.9 595.8L257.8 595.2L251.8 594.3L255.6 553.8L284.4 553.8ZM197.5 562.9L193.6 558.2L190.1 553.2L186.9 548L184 542.6L181.4 537L179.3 531.3L216.2 514.4L230.6 539.4ZM179.3 468.7L181.4 463L184 457.4L186.9 452L190.1 446.8L193.6 441.8L197.5 437.1L230.6 460.6L216.2 485.6ZM251.8 405.7L257.8 404.8L263.9 404.2L270 404L276.1 404.2L282.2 404.8L288.2 405.7L284.4 446.2L255.6 446.2ZM342.5 437.1L346.4 441.8L349.9 446.8L353.1 452L356 457.4L358.6 463L360.7 468.7L323.8 485.6L309.4 460.6ZM360.7 531.3L358.6 537L356 542.6L353.1 548L349.9 553.2L346.4 558.2L342.5 562.9L309.4 539.4L323.8 514.4ZM849.2 487.5L846.7 475.2L842.7 463.3L837.1 452L830.2 441.6L821.9 432.1L812.4 423.8L802 416.9L790.7 411.3L778.8 407.3L766.5 404.8L754 404L741.5 404.8L729.2 407.3L717.3 411.3L706 416.9L695.6 423.8L686.1 432.1L677.8 441.6L670.9 452L665.3 463.3L661.3 475.2L658.8 487.5L658 500L658.8 512.5L661.3 524.8L665.3 536.7L670.9 548L677.8 558.4L686.1 567.9L695.6 576.2L706 583.1L717.3 588.7L729.2 592.7L741.5 595.2L754 596L766.5 595.2L778.8 592.7L790.7 588.7L802 583.1L812.4 576.2L821.9 567.9L830.2 558.4L837.1 548L842.7 536.7L846.7 524.8L849.2 512.5L850 500ZM772.2 594.3L766.2 595.2L760.1 595.8L754 596L747.9 595.8L741.8 595.2L735.8 594.3L739.6 553.8L768.4 553.8ZM681.5 562.9L677.6 558.2L674.1 553.2L670.9 548L668 542.6L665.4 537L663.3 531.3L700.2 514.4L714.6 539.4ZM663.3 468.7L665.4 463L668 457.4L670.9 452L674.1 446.8L677.6 441.8L681.5 437.1L714.6 460.6L700.2 485.6ZM735.8 405.7L741.8 404.8L747.9 404.2L754 404L760.1 404.2L766.2 404.8L772.2 405.7L768.4 446.2L739.6 446.2ZM826.5 437.1L830.4 441.8L833.9 446.8L837.1 452L840 457.4L842.6 463L844.7 468.7L807.8 485.6L793.4 460.6ZM844.7 531.3L842.6 537L840 542.6L837.1 548L833.9 553.2L830.4 558.2L826.5 562.9L793.4 539.4L807.8 514.4ZM624 449L623.8 446.7L623.4 444.3L622.6 442.1L621.6 440L620.3 438L618.7 436.3L617 434.7L615 433.4L612.9 432.4L610.7 431.6L608.3 431.2L606 431L418 431L415.7 431.2L413.3 431.6L411.1 432.4L409 433.4L407 434.7L405.3 436.3L403.7 438L402.4 440L401.4 442.1L400.6 444.3L400.2 446.7L400 449L400 551L400.2 553.3L400.6 555.7L401.4 557.9L402.4 560L403.7 562L405.3 563.7L407 565.3L409 566.6L411.1 567.6L413.3 568.4L415.7 568.8L418 569L606 569L608.3 568.8L610.7 568.4L612.9 567.6L615 566.6L617 565.3L618.7 563.7L620.3 562L621.6 560L622.6 557.9L623.4 555.7L623.8 553.3L624 551ZM211 1344L306 748L718 748L813 1344ZM407.7 834.1L407 830.2L405.7 826.5L404 823L401.8 819.7L399.2 816.8L396.3 814.2L393 812L389.5 810.3L385.8 809L381.9 808.3L378 808L374.1 808.3L370.2 809L366.5 810.3L363 812L359.7 814.2L356.8 816.8L354.2 819.7L352 823L350.3 826.5L349 830.2L348.3 834.1L348 838L348.3 841.9L349 845.8L350.3 849.5L352 853L354.2 856.3L356.8 859.2L359.7 861.8L363 864L366.5 865.7L370.2 867L374.1 867.7L378 868L381.9 867.7L385.8 867L389.5 865.7L393 864L396.3 861.8L399.2 859.2L401.8 856.3L404 853L405.7 849.5L407 845.8L407.7 841.9L408 838ZM675.7 834.1L675 830.2L673.7 826.5L672 823L669.8 819.7L667.2 816.8L664.3 814.2L661 812L657.5 810.3L653.8 809L649.9 808.3L646 808L642.1 808.3L638.2 809L634.5 810.3L631 812L627.7 814.2L624.8 816.8L622.2 819.7L620 823L618.3 826.5L617 830.2L616.3 834.1L616 838L616.3 841.9L617 845.8L618.3 849.5L620 853L622.2 856.3L624.8 859.2L627.7 861.8L631 864L634.5 865.7L638.2 867L642.1 867.7L646 868L649.9 867.7L653.8 867L657.5 865.7L661 864L664.3 861.8L667.2 859.2L669.8 856.3L672 853L673.7 849.5L675 845.8L675.7 841.9L676 838ZM489.8 859.4L489.3 856.8L488.5 854.3L487.3 852L485.9 849.8L484.1 847.9L482.2 846.1L480 844.7L477.7 843.5L475.2 842.7L472.6 842.2L470 842L467.4 842.2L464.8 842.7L462.3 843.5L460 844.7L457.8 846.1L455.9 847.9L454.1 849.8L452.7 852L451.5 854.3L450.7 856.8L450.2 859.4L450 862L450.2 864.6L450.7 867.2L451.5 869.7L452.7 872L454.1 874.2L455.9 876.1L457.8 877.9L460 879.3L462.3 880.5L464.8 881.3L467.4 881.8L470 882L472.6 881.8L475.2 881.3L477.7 880.5L480 879.3L482.2 877.9L484.1 876.1L485.9 874.2L487.3 872L488.5 869.7L489.3 867.2L489.8 864.6L490 862ZM573.8 859.4L573.3 856.8L572.5 854.3L571.3 852L569.9 849.8L568.1 847.9L566.2 846.1L564 844.7L561.7 843.5L559.2 842.7L556.6 842.2L554 842L551.4 842.2L548.8 842.7L546.3 843.5L544 844.7L541.8 846.1L539.9 847.9L538.1 849.8L536.7 852L535.5 854.3L534.7 856.8L534.2 859.4L534 862L534.2 864.6L534.7 867.2L535.5 869.7L536.7 872L538.1 874.2L539.9 876.1L541.8 877.9L544 879.3L546.3 880.5L548.8 881.3L551.4 881.8L554 882L556.6 881.8L559.2 881.3L561.7 880.5L564 879.3L566.2 877.9L568.1 876.1L569.9 874.2L571.3 872L572.5 869.7L573.3 867.2L573.8 864.6L574 862Z', 'detalle': 'M774 208L773.9 209.6L773.6 211.1L773.1 212.6L772.4 214L771.5 215.3L770.5 216.5L769.3 217.5L768 218.4L766.6 219.1L765.1 219.6L763.6 219.9L762 220L262 220L260.4 219.9L258.9 219.6L257.4 219.1L256 218.4L254.7 217.5L253.5 216.5L252.5 215.3L251.6 214L250.9 212.6L250.4 211.1L250.1 209.6L250 208L250 208L250.1 206.4L250.4 204.9L250.9 203.4L251.6 202L252.5 200.7L253.5 199.5L254.7 198.5L256 197.6L257.4 196.9L258.9 196.4L260.4 196.1L262 196L762 196L763.6 196.1L765.1 196.4L766.6 196.9L768 197.6L769.3 198.5L770.5 199.5L771.5 200.7L772.4 202L773.1 203.4L773.6 204.9L773.9 206.4L774 208ZM624 260L623.9 261.6L623.6 263.1L623.1 264.6L622.4 266L621.5 267.3L620.5 268.5L619.3 269.5L618 270.4L616.6 271.1L615.1 271.6L613.6 271.9L612 272L262 272L260.4 271.9L258.9 271.6L257.4 271.1L256 270.4L254.7 269.5L253.5 268.5L252.5 267.3L251.6 266L250.9 264.6L250.4 263.1L250.1 261.6L250 260L250 260L250.1 258.4L250.4 256.9L250.9 255.4L251.6 254L252.5 252.7L253.5 251.5L254.7 250.5L256 249.6L257.4 248.9L258.9 248.4L260.4 248.1L262 248L612 248L613.6 248.1L615.1 248.4L616.6 248.9L618 249.6L619.3 250.5L620.5 251.5L621.5 252.7L622.4 254L623.1 255.4L623.6 256.9L623.9 258.4L624 260ZM178 222L177.8 225.7L177 229.2L175.9 232.7L174.2 236L172.2 239L169.8 241.8L167 244.2L164 246.2L160.7 247.9L157.2 249L153.7 249.8L150 250L146.3 249.8L142.8 249L139.3 247.9L136 246.2L133 244.2L130.2 241.8L127.8 239L125.8 236L124.1 232.7L123 229.2L122.2 225.7L122 222L122.2 218.3L123 214.8L124.1 211.3L125.8 208L127.8 205L130.2 202.2L133 199.8L136 197.8L139.3 196.1L142.8 195L146.3 194.2L150 194L153.7 194.2L157.2 195L160.7 196.1L164 197.8L167 199.8L169.8 202.2L172.2 205L174.2 208L175.9 211.3L177 214.8L177.8 218.3ZM133.5 215.4L162.1 235L166.5 228.6L137.9 209ZM902 222L901.8 225.7L901 229.2L899.9 232.7L898.2 236L896.2 239L893.8 241.8L891 244.2L888 246.2L884.7 247.9L881.2 249L877.7 249.8L874 250L870.3 249.8L866.8 249L863.3 247.9L860 246.2L857 244.2L854.2 241.8L851.8 239L849.8 236L848.1 232.7L847 229.2L846.2 225.7L846 222L846.2 218.3L847 214.8L848.1 211.3L849.8 208L851.8 205L854.2 202.2L857 199.8L860 197.8L863.3 196.1L866.8 195L870.3 194.2L874 194L877.7 194.2L881.2 195L884.7 196.1L888 197.8L891 199.8L893.8 202.2L896.2 205L898.2 208L899.9 211.3L901 214.8L901.8 218.3ZM881 205.7L860.6 233.7L867 238.3L887.4 210.3ZM178 800L177.8 803.7L177 807.2L175.9 810.7L174.2 814L172.2 817L169.8 819.8L167 822.2L164 824.2L160.7 825.9L157.2 827L153.7 827.8L150 828L146.3 827.8L142.8 827L139.3 825.9L136 824.2L133 822.2L130.2 819.8L127.8 817L125.8 814L124.1 810.7L123 807.2L122.2 803.7L122 800L122.2 796.3L123 792.8L124.1 789.3L125.8 786L127.8 783L130.2 780.2L133 777.8L136 775.8L139.3 774.1L142.8 773L146.3 772.2L150 772L153.7 772.2L157.2 773L160.7 774.1L164 775.8L167 777.8L169.8 780.2L172.2 783L174.2 786L175.9 789.3L177 792.8L177.8 796.3ZM138.6 786.3L154.4 817.2L161.4 813.7L145.6 782.8ZM902 800L901.8 803.7L901 807.2L899.9 810.7L898.2 814L896.2 817L893.8 819.8L891 822.2L888 824.2L884.7 825.9L881.2 827L877.7 827.8L874 828L870.3 827.8L866.8 827L863.3 825.9L860 824.2L857 822.2L854.2 819.8L851.8 817L849.8 814L848.1 810.7L847 807.2L846.2 803.7L846 800L846.2 796.3L847 792.8L848.1 789.3L849.8 786L851.8 783L854.2 780.2L857 777.8L860 775.8L863.3 774.1L866.8 773L870.3 772.2L874 772L877.7 772.2L881.2 773L884.7 774.1L888 775.8L891 777.8L893.8 780.2L896.2 783L898.2 786L899.9 789.3L901 792.8L901.8 796.3ZM856.2 800.4L890.2 807.3L891.8 799.6L857.8 792.7Z', 'cinta': 'M418 569L415.7 568.8L413.3 568.4L411.1 567.6L409 566.6L407 565.3L405.3 563.7L403.7 562L402.4 560L401.4 557.9L400.6 555.7L400.2 553.3L400 551L400 449L400.2 446.7L400.6 444.3L401.4 442.1L402.4 440L403.7 438L405.3 436.3L407 434.7L409 433.4L411.1 432.4L413.3 431.6L415.7 431.2L418 431L519.4 431L521.9 440.7L524 450.4L525.7 460.2L527.1 470.1L528 480.1L528.6 490L528.8 500L528.6 510L528 519.9L527.1 529.9L525.7 539.8L524 549.6L521.9 559.3L519.4 569Z'}; const SELLO = 'M1024 799L1022.1 828.4L1016.3 857.2L1006.9 885.1L993.9 911.5L977.5 936L958.1 958.1L936 977.5L911.5 993.9L885.1 1006.9L857.2 1016.3L828.4 1022.1L799 1024L225 1024L195.6 1022.1L166.8 1016.3L138.9 1006.9L112.5 993.9L88 977.5L65.9 958.1L46.5 936L30.1 911.5L17.1 885.1L7.7 857.2L1.9 828.4L0 799L0 225L1.9 195.6L7.7 166.8L17.1 138.9L30.1 112.5L46.5 88L65.9 65.9L88 46.5L112.5 30.1L138.9 17.1L166.8 7.7L195.6 1.9L225 0L799 0L828.4 1.9L857.2 7.7L885.1 17.1L911.5 30.1L936 46.5L958.1 65.9L977.5 88L993.9 112.5L1006.9 138.9L1016.3 166.8L1022.1 195.6L1024 225ZM904 500L902.7 480.4L898.9 461.2L892.6 442.6L883.9 425L873 408.7L860.1 393.9L845.3 381L829 370.1L811.4 361.4L792.8 355.1L773.6 351.3L754 350L270 350L250.4 351.3L231.2 355.1L212.6 361.4L195 370.1L178.7 381L163.9 393.9L151 408.7L140.1 425L131.4 442.6L125.1 461.2L121.3 480.4L120 500L120 500L121.3 519.6L125.1 538.8L131.4 557.4L140.1 575L151 591.3L163.9 606.1L178.7 619L195 629.9L212.6 638.6L231.2 644.9L250.4 648.7L270 650L754 650L773.6 648.7L792.8 644.9L811.4 638.6L829 629.9L845.3 619L860.1 606.1L873 591.3L883.9 575L892.6 557.4L898.9 538.8L902.7 519.6L904 500ZM366 500L365.2 512.5L362.7 524.8L358.7 536.7L353.1 548L346.2 558.4L337.9 567.9L328.4 576.2L318 583.1L306.7 588.7L294.8 592.7L282.5 595.2L270 596L257.5 595.2L245.2 592.7L233.3 588.7L222 583.1L211.6 576.2L202.1 567.9L193.8 558.4L186.9 548L181.3 536.7L177.3 524.8L174.8 512.5L174 500L174.8 487.5L177.3 475.2L181.3 463.3L186.9 452L193.8 441.6L202.1 432.1L211.6 423.8L222 416.9L233.3 411.3L245.2 407.3L257.5 404.8L270 404L282.5 404.8L294.8 407.3L306.7 411.3L318 416.9L328.4 423.8L337.9 432.1L346.2 441.6L353.1 452L358.7 463.3L362.7 475.2L365.2 487.5ZM284.4 553.8L255.6 553.8L251.8 594.3L257.8 595.2L263.9 595.8L270 596L276.1 595.8L282.2 595.2L288.2 594.3ZM230.6 539.4L216.2 514.4L179.3 531.3L181.4 537L184 542.6L186.9 548L190.1 553.2L193.6 558.2L197.5 562.9ZM216.2 485.6L230.6 460.6L197.5 437.1L193.6 441.8L190.1 446.8L186.9 452L184 457.4L181.4 463L179.3 468.7ZM255.6 446.2L284.4 446.2L288.2 405.7L282.2 404.8L276.1 404.2L270 404L263.9 404.2L257.8 404.8L251.8 405.7ZM309.4 460.6L323.8 485.6L360.7 468.7L358.6 463L356 457.4L353.1 452L349.9 446.8L346.4 441.8L342.5 437.1ZM323.8 514.4L309.4 539.4L342.5 562.9L346.4 558.2L349.9 553.2L353.1 548L356 542.6L358.6 537L360.7 531.3ZM850 500L849.2 512.5L846.7 524.8L842.7 536.7L837.1 548L830.2 558.4L821.9 567.9L812.4 576.2L802 583.1L790.7 588.7L778.8 592.7L766.5 595.2L754 596L741.5 595.2L729.2 592.7L717.3 588.7L706 583.1L695.6 576.2L686.1 567.9L677.8 558.4L670.9 548L665.3 536.7L661.3 524.8L658.8 512.5L658 500L658.8 487.5L661.3 475.2L665.3 463.3L670.9 452L677.8 441.6L686.1 432.1L695.6 423.8L706 416.9L717.3 411.3L729.2 407.3L741.5 404.8L754 404L766.5 404.8L778.8 407.3L790.7 411.3L802 416.9L812.4 423.8L821.9 432.1L830.2 441.6L837.1 452L842.7 463.3L846.7 475.2L849.2 487.5ZM768.4 553.8L739.6 553.8L735.8 594.3L741.8 595.2L747.9 595.8L754 596L760.1 595.8L766.2 595.2L772.2 594.3ZM714.6 539.4L700.2 514.4L663.3 531.3L665.4 537L668 542.6L670.9 548L674.1 553.2L677.6 558.2L681.5 562.9ZM700.2 485.6L714.6 460.6L681.5 437.1L677.6 441.8L674.1 446.8L670.9 452L668 457.4L665.4 463L663.3 468.7ZM739.6 446.2L768.4 446.2L772.2 405.7L766.2 404.8L760.1 404.2L754 404L747.9 404.2L741.8 404.8L735.8 405.7ZM793.4 460.6L807.8 485.6L844.7 468.7L842.6 463L840 457.4L837.1 452L833.9 446.8L830.4 441.8L826.5 437.1ZM807.8 514.4L793.4 539.4L826.5 562.9L830.4 558.2L833.9 553.2L837.1 548L840 542.6L842.6 537L844.7 531.3ZM624 551L623.8 553.3L623.4 555.7L622.6 557.9L621.6 560L620.3 562L618.7 563.7L617 565.3L615 566.6L612.9 567.6L610.7 568.4L608.3 568.8L606 569L418 569L415.7 568.8L413.3 568.4L411.1 567.6L409 566.6L407 565.3L405.3 563.7L403.7 562L402.4 560L401.4 557.9L400.6 555.7L400.2 553.3L400 551L400 449L400.2 446.7L400.6 444.3L401.4 442.1L402.4 440L403.7 438L405.3 436.3L407 434.7L409 433.4L411.1 432.4L413.3 431.6L415.7 431.2L418 431L606 431L608.3 431.2L610.7 431.6L612.9 432.4L615 433.4L617 434.7L618.7 436.3L620.3 438L621.6 440L622.6 442.1L623.4 444.3L623.8 446.7L624 449ZM408 838L407.7 841.9L407 845.8L405.7 849.5L404 853L401.8 856.3L399.2 859.2L396.3 861.8L393 864L389.5 865.7L385.8 867L381.9 867.7L378 868L374.1 867.7L370.2 867L366.5 865.7L363 864L359.7 861.8L356.8 859.2L354.2 856.3L352 853L350.3 849.5L349 845.8L348.3 841.9L348 838L348.3 834.1L349 830.2L350.3 826.5L352 823L354.2 819.7L356.8 816.8L359.7 814.2L363 812L366.5 810.3L370.2 809L374.1 808.3L378 808L381.9 808.3L385.8 809L389.5 810.3L393 812L396.3 814.2L399.2 816.8L401.8 819.7L404 823L405.7 826.5L407 830.2L407.7 834.1ZM676 838L675.7 841.9L675 845.8L673.7 849.5L672 853L669.8 856.3L667.2 859.2L664.3 861.8L661 864L657.5 865.7L653.8 867L649.9 867.7L646 868L642.1 867.7L638.2 867L634.5 865.7L631 864L627.7 861.8L624.8 859.2L622.2 856.3L620 853L618.3 849.5L617 845.8L616.3 841.9L616 838L616.3 834.1L617 830.2L618.3 826.5L620 823L622.2 819.7L624.8 816.8L627.7 814.2L631 812L634.5 810.3L638.2 809L642.1 808.3L646 808L649.9 808.3L653.8 809L657.5 810.3L661 812L664.3 814.2L667.2 816.8L669.8 819.7L672 823L673.7 826.5L675 830.2L675.7 834.1ZM490 862L489.8 864.6L489.3 867.2L488.5 869.7L487.3 872L485.9 874.2L484.1 876.1L482.2 877.9L480 879.3L477.7 880.5L475.2 881.3L472.6 881.8L470 882L467.4 881.8L464.8 881.3L462.3 880.5L460 879.3L457.8 877.9L455.9 876.1L454.1 874.2L452.7 872L451.5 869.7L450.7 867.2L450.2 864.6L450 862L450.2 859.4L450.7 856.8L451.5 854.3L452.7 852L454.1 849.8L455.9 847.9L457.8 846.1L460 844.7L462.3 843.5L464.8 842.7L467.4 842.2L470 842L472.6 842.2L475.2 842.7L477.7 843.5L480 844.7L482.2 846.1L484.1 847.9L485.9 849.8L487.3 852L488.5 854.3L489.3 856.8L489.8 859.4ZM574 862L573.8 864.6L573.3 867.2L572.5 869.7L571.3 872L569.9 874.2L568.1 876.1L566.2 877.9L564 879.3L561.7 880.5L559.2 881.3L556.6 881.8L554 882L551.4 881.8L548.8 881.3L546.3 880.5L544 879.3L541.8 877.9L539.9 876.1L538.1 874.2L536.7 872L535.5 869.7L534.7 867.2L534.2 864.6L534 862L534.2 859.4L534.7 856.8L535.5 854.3L536.7 852L538.1 849.8L539.9 847.9L541.8 846.1L544 844.7L546.3 843.5L548.8 842.7L551.4 842.2L554 842L556.6 842.2L559.2 842.7L561.7 843.5L564 844.7L566.2 846.1L568.1 847.9L569.9 849.8L571.3 852L572.5 854.3L573.3 856.8L573.8 859.4ZM762 1030L718 748L306 748L262 1030Z'; window.__icono = ICONO;
  const dibujo = svg('svg', { viewBox: '0 0 1024 1024', width: 124 }, svg('path', { fill: oscuro ? '#fff' : '#0e0e10', d: SELLO }));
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
