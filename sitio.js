{
  const $ = id => document.getElementById(id);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Portada: la ventana ovalada se abre hasta ocupar la pantalla
  const portada = $('inicio'), barra = $('barra');
  const mover = () => {
    const y = scrollY, tramo = portada.offsetHeight - innerHeight;
    if (!quieto) portada.style.setProperty('--p', tramo > 0 ? Math.min(1, Math.max(0, y / (tramo * .85))) : 0);
    barra.classList.toggle('solida', y > portada.offsetHeight - 90);
  };
  addEventListener('scroll', mover, { passive: true });
  addEventListener('resize', mover);
  mover();

  // Frase: la primera oración se resalta y el resto se va encendiendo al bajar
  const sigue = $('sigue');
  if (!quieto) {
    sigue.innerHTML = '';
    'Nahuel prepara todo casero y abundante en Rosario, y vos disfrutás con tus invitados.'.split(' ').forEach((p, i) => { const e = document.createElement('i'); e.textContent = p; sigue.append(i ? ' ' : '', e); });
    const encender = () => {
      const c = $('frase').parentElement.getBoundingClientRect(), v = (innerHeight * .8 - c.top) / (innerHeight * .5), ps = sigue.children;
      $('frase').classList.toggle('marcada', v > .05);
      for (let i = 0; i < ps.length; i++) ps[i].style.opacity = Math.min(1, Math.max(.16, (v - .3) * 1.6 * ps.length - i));
    };
    addEventListener('scroll', encender, { passive: true }); addEventListener('resize', encender); encender();
  } else $('frase').classList.add('marcada');

  // Menú en el celular
  const abrir = $('abrir');
  const menu = si => {
    barra.classList.toggle('abierta', si);
    abrir.setAttribute('aria-expanded', si);
    abrir.textContent = si ? 'Cerrar' : 'Menú';
  };
  abrir.onclick = () => menu(!barra.classList.contains('abierta'));
  $('menu').onclick = e => { if (e.target.closest('a')) menu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  // Galerías
  const paso = (tira, n) => tira.scrollBy({ left: n * (tira.firstElementChild.offsetWidth + 16), behavior: quieto ? 'auto' : 'smooth' });
  document.querySelectorAll('[data-tira]').forEach(b => b.onclick = () => paso($(b.dataset.tira), +b.dataset.paso));
  document.querySelectorAll('.tira').forEach(t => t.onkeydown = e => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (n) { e.preventDefault(); paso(t, n); }
  });

  // Videos: sólo andan mientras se ven; un toque los pausa o los arranca
  const ver = new IntersectionObserver(xs => xs.forEach(x => {
    if (x.isIntersecting && !quieto) x.target.play().catch(() => {}); else x.target.pause();
  }), { threshold: .4 });
  document.querySelectorAll('#clips video').forEach(v => {
    ver.observe(v);
    v.onclick = () => v.paused ? v.play().catch(() => {}) : v.pause();
  });

  // Contacto
  const wa = DATOS.whatsapp.replace(/\D/g, ''), ig = DATOS.instagram.replace(/^@/, '');
  [['WhatsApp', DATOS.whatsappVisible || (wa && '+' + wa), 'https://wa.me/' + wa],
   ['Instagram', ig && '@' + ig, 'https://www.instagram.com/' + ig],
   ['Email', DATOS.email, 'mailto:' + DATOS.email],
   ['Zona de entrega', DATOS.zona]].forEach(([n, v, link]) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = n;
    if (v && link) { const a = document.createElement('a'); a.href = link; a.textContent = v; dd.append(a); }
    else if (v) dd.textContent = v;
    else return;
    $('contacto').append(dt, dd);
  });

  if (wa) { $('flota').href = `https://wa.me/${wa}?text=${encodeURIComponent('Hola Nahuel, quiero consultar por un catering.')}`; $('flota').hidden = false; }
  // El botón flotante se esconde en la portada y en el formulario
  const tapado = new Set([portada]);
  const mira = new IntersectionObserver(xs => { xs.forEach(x => tapado[x.isIntersecting ? 'add' : 'delete'](x.target)); $('flota').classList.toggle('fuera', tapado.size > 0); });
  [portada, $('pedido'), document.querySelector('footer')].forEach(x => mira.observe(x));

  // Menús: la foto fija cambia con el menú que se está leyendo
  const fotos = [...$('fotos').children];
  const lee = new IntersectionObserver(xs => xs.forEach(x => {
    if (x.isIntersecting) fotos.forEach((f, i) => f.classList.toggle('on', i === +x.target.dataset.n));
  }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.lista article').forEach(a => lee.observe(a));

  // Pedido: arma el mensaje, no envía nada por su cuenta
  const campos = ['nombre', 'que', 'fecha', 'cuantos', 'nota'], CLAVE = 'doncamilo-pedido';
  const hoy = new Date(), dos = n => String(n).padStart(2, '0');
  $('fecha').min = `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
  try { const g = JSON.parse(sessionStorage.getItem(CLAVE)); if (g) campos.forEach(c => { if (g[c]) $(c).value = g[c]; }); } catch {}
  const guardar = () => { try { sessionStorage.setItem(CLAVE, JSON.stringify(Object.fromEntries(campos.map(c => [c, $(c).value])))); } catch {} };
  // Las empanadas se piden por cantidad; los menús, por personas
  const porCantidad = () => $('que').value === 'Empanadas congeladas';
  const rotular = () => {
    $('rotulo-fecha').textContent = porCantidad() ? 'Para cuándo' : 'Fecha del evento';
    $('rotulo-cuantos').textContent = porCantidad() ? 'Qué cantidad' : 'Cuántos son';
  };
  const cambio = () => { rotular(); guardar(); $('listo').hidden = true; };
  rotular();
  $('form').addEventListener('input', cambio);
  document.querySelectorAll('[data-menu]').forEach(a => a.addEventListener('click', () => { $('que').value = a.dataset.menu; cambio(); }));

  $('form').onsubmit = e => {
    e.preventDefault();
    const [a, m, d] = $('fecha').value.split('-'), n = +$('cuantos').value, q = $('que').value, nota = $('nota').value.trim();
    const t = `Hola Nahuel, soy ${$('nombre').value.trim()}. ` +
      (porCantidad()
        ? `Quiero pedir ${n} ${n === 1 ? 'empanada congelada' : 'empanadas congeladas'} para el ${d}/${m}/${a}.`
        : (q === 'Todavía no sé' ? 'Quiero hacer un pedido y todavía no elegí el menú' : `Me interesa: ${q}`) + `. Es para el ${d}/${m}/${a} y somos ${n}.`) +
      (nota ? ` ${nota}` : '');
    $('texto').textContent = t;
    $('wa').hidden = !wa;
    if (wa) $('wa').href = `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
    $('aviso').textContent = '';
    $('listo').hidden = false;
  };
  $('copiar').onclick = () => navigator.clipboard.writeText($('texto').textContent)
    .then(() => $('aviso').textContent = 'Mensaje copiado.')
    .catch(() => $('aviso').textContent = 'No se pudo copiar. Seleccioná el texto y copialo a mano.');
}
