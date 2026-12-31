{
  // Nahuel acompaña la página: cada sección tiene su video. Arranca sin sonido, con subtítulos.
  // Para cambiar o sumar uno: id de la sección, archivo en voz/ y [segundo, subtítulo].
  const TOMAS = {
    lema: ['1-regalate', [[0, 'Regalate ese placer de no cocinar.']]],
    servicios: ['2-mesa', [[0, 'En Don Camilo tenemos todo'], [1.5, 'para que tu mesa sea la gran protagonista.']]],
    menus: ['3-menus', [[0, 'Por eso en Don Camilo te ofrecemos'], [1.95, 'nuestra carne braseada, nuestra bondiola,'], [3.85, 'nuestros diferentes lunch'], [4.95, 'y nuestro increíble menú árabe.']]],
    cocinero: ['4-brindar', [[0, 'Se acerca el momento de brindar,'], [2.4, 'de festejarlo con las personas que más queremos.']]],
    preguntas: ['5-anticipacion', [[0, 'Hacé tu pedido con anticipación'], [2.4, 'y dejá que Don Camilo se encargue'], [3.98, 'de sorprender a tus invitados.']]],
    pedido: ['6-escribinos', [[0, 'Que nunca falten motivos para celebrar'], [2.66, 'y sabores por compartir.'], [4.7, 'Por eso, escribinos y hacé tu pedido.'], [7.7, 'Don Camilo, sabores que llegan.']]]
  };
  const $ = id => document.getElementById(id), caja = $('nahuel'), video = $('n-video'), CLAVE = 'doncamilo-nahuel';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const secciones = [...document.querySelectorAll('main > section')], vistas = new Set();
  const frase = document.querySelector('.lema .grande'), ALTO = innerWidth <= 480 ? 250 : 360;
  let actual = null, espera = 0, cerrado = false;
  try { cerrado = sessionStorage.getItem(CLAVE) === 'no'; } catch {}

  const arrancar = () => {
    caja.classList.add('habla'); subtitular();
    video.play().catch(() => { if (!video.muted) { video.muted = true; rotular(); video.play().catch(callar); } else callar(); });
  };
  const callar = () => caja.classList.remove('habla');
  const rotular = () => { $('n-sonido').textContent = video.muted ? 'Activar sonido' : 'Silenciar'; caja.classList.toggle('mudo', video.muted); };
  const subtitular = () => {
    if (!actual) return;
    const c = TOMAS[actual][1].filter(x => x[0] <= video.currentTime + .05).pop();
    if (c && $('n-texto').textContent !== c[1]) $('n-texto').textContent = c[1];
  };
  const ir = id => {
    if (id === actual) return;
    actual = id; video.pause(); callar();
    if (id) caja.classList.toggle('lema-n', id === 'lema');
    caja.classList.toggle('fuera', !id || cerrado);
    if (!id || cerrado) return;
    video.poster = `voz/${TOMAS[id][0]}.jpg`; video.src = `voz/${TOMAS[id][0]}.mp4`;
    if (!vistas.has(id) && !quieto) { vistas.add(id); arrancar(); }
  };
  const mirar = () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      const s = secciones.find(x => { const c = x.getBoundingClientRect(); return c.top <= innerHeight * .55 && c.bottom > innerHeight * .55; });
      // En pantallas angostas espera a que se lea la frase completa antes de aparecer.
      const tapa = s && s.id === 'lema' && innerWidth <= 900 && actual !== 'lema' && frase.getBoundingClientRect().bottom > innerHeight - ALTO;
      ir(s && TOMAS[s.id] && !tapa ? s.id : null);
    }, 180);
  };
  video.ontimeupdate = subtitular;
  video.onended = callar;
  $('n-sonido').onclick = () => { video.muted = !video.muted; rotular(); if (!video.muted) { video.currentTime = 0; arrancar(); } };
  $('n-cara').onclick = () => {
    if (caja.classList.contains('habla') && !video.muted) { video.pause(); callar(); return; }
    video.muted = false; rotular(); video.currentTime = 0; arrancar();
  };
  $('n-cerrar').onclick = () => { cerrado = true; video.pause(); callar(); caja.classList.add('fuera'); try { sessionStorage.setItem(CLAVE, 'no'); } catch {} };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { video.pause(); callar(); } });
  document.querySelectorAll('[data-vianda]').forEach(b => b.addEventListener('click', () => { video.pause(); callar(); }));
  addEventListener('scroll', mirar, { passive: true }); addEventListener('resize', mirar);
  rotular(); mirar();
}
