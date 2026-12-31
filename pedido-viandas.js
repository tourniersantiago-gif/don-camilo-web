{
  // Carta de viandas y ventana para armar el pedido (individual o de empresa).
  const $ = id => document.getElementById(id);
  const nodo = (tipo, texto, clase) => { const e = document.createElement(tipo); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };
  const wa = DATOS.whatsapp.replace(/\D/g, ''), CLAVE = 'doncamilo-viandas-2';
  const campos = ['v-empresa', 'v-nombre', 'v-fecha', 'v-direccion', 'v-nota'];
  const ventana = $('ventana'), filas = [];
  let carro = {};

  // Carta en la página
  Object.entries(VIANDAS).forEach(([grupo, lista], i) => {
    const ul = nodo('ul');
    lista.forEach(([p, detalle]) => { const li = nodo('li'), d = nodo('div'); d.append(nodo('b', p)); if (detalle) d.append(nodo('span', detalle)); li.append(d); ul.append(li); });
    $(i ? 'col2' : 'col1').append(nodo('h4', grupo), ul);
  });
  if (DATOS.descuentoEmpresas) $('promo').textContent = `Pedí para todo tu equipo en un solo mensaje. Las empresas tienen ${DATOS.descuentoEmpresas}.`;
  $('v-promo').textContent = DATOS.descuentoEmpresas ? `Las empresas tienen ${DATOS.descuentoEmpresas}.` : 'Las empresas tienen descuento. Nahuel te lo confirma con el pedido.';

  // Carta en la ventana. Cada renglón del carro es "plato|opción".
  const clave = f => f.plato + (f.opcion ? '|' + f.opcion.value : '');
  Object.entries(VIANDAS).forEach(([grupo, lista]) => {
    const ul = nodo('ul');
    lista.forEach(([plato, detalle, opciones]) => {
      const li = nodo('li'), d = nodo('div'), cant = nodo('div', '', 'cant');
      const menos = nodo('button', '−'), mas = nodo('button', '+'), num = nodo('output', '0'), f = { plato, li, num, menos };
      d.append(nodo('b', plato));
      if (opciones) {
        f.opcion = nodo('select');
        f.opcion.setAttribute('aria-label', 'Cómo querés: ' + plato);
        f.opcion.id = 'op-' + filas.length;
        opciones.forEach(o => { const e = nodo('option', o[0].toUpperCase() + o.slice(1)); e.value = o; f.opcion.append(e); });
        f.opcion.onchange = pintar;
        d.append(f.opcion);
      } else if (detalle) d.append(nodo('span', detalle));
      menos.type = mas.type = 'button';
      menos.setAttribute('aria-label', 'Quitar ' + plato); mas.setAttribute('aria-label', 'Agregar ' + plato);
      menos.onclick = () => sumar(f, -1); mas.onclick = () => sumar(f, 1);
      filas.push(f);
      f.varias = nodo('small'); d.append(f.varias);
      cant.append(menos, num, mas); li.append(d, cant); ul.append(li);
    });
    $('v-platos').append(nodo('h3', grupo), ul);
  });

  const esEmpresa = () => $('t-empresa').checked;
  const total = () => Object.values(carro).reduce((a, b) => a + b, 0);
  const renglon = ([k, n]) => `${n} × ${k.replace('|', ' ')}`;
  const orden = () => filas.flatMap(f => Object.entries(carro).filter(([k]) => k.split('|')[0] === f.plato));
  function sumar(f, n) {
    const k = clave(f), v = Math.max(0, (carro[k] || 0) + n);
    if (v) carro[k] = v; else delete carro[k];
    pintar();
  }
  function mensaje() {
    const [a, m, d] = $('v-fecha').value.split('-'), t = total(), v = c => $(c).value.trim();
    return [
      esEmpresa() ? '*Pedido de viandas para empresa*' : '*Pedido de viandas*',
      esEmpresa() && `Empresa: ${v('v-empresa')}`,
      `${esEmpresa() ? 'Contacto' : 'Nombre'}: ${v('v-nombre')}`,
      `Para el: ${d}/${m}/${a}`,
      `Entrega: ${v('v-direccion')}`,
      '',
      ...orden().map(renglon),
      '',
      `*Total: ${t} ${t === 1 ? 'vianda' : 'viandas'}*`,
      v('v-nota') && `Aclaraciones: ${v('v-nota')}`,
      esEmpresa() && `Corresponde ${DATOS.descuentoEmpresas || 'el descuento para empresas'}.`
    ].filter(x => x !== false).filter((x, i, l) => x || l[i + 1]).join('\n');
  }
  function pintar() {
    filas.forEach(f => {
      const n = carro[clave(f)] || 0, otras = Object.entries(carro).filter(([k]) => k.split('|')[0] === f.plato && k !== clave(f));
      f.num.textContent = n; f.menos.disabled = !n; f.li.classList.toggle('si', n > 0 || otras.length > 0);
      f.varias.textContent = otras.length ? 'También: ' + otras.map(([k, c]) => `${c} ${k.split('|')[1]}`).join(', ') : '';
    });
    const e = esEmpresa(), t = total();
    document.querySelectorAll('[data-empresa]').forEach(x => x.hidden = !e);
    $('v-empresa').required = e;
    $('v-rotulo-nombre').textContent = e ? 'Persona de contacto' : 'Tu nombre';
    $('v-promo').hidden = !e;
    $('v-total').textContent = t ? `${t} ${t === 1 ? 'vianda' : 'viandas'}` : 'Elegí tus platos';
    $('v-error').textContent = '';
    $('v-enviar').href = `https://wa.me/${wa}?text=${encodeURIComponent(mensaje())}`;
    try { sessionStorage.setItem(CLAVE, JSON.stringify({ carro, e, c: Object.fromEntries(campos.map(c => [c, $(c).value])) })); } catch {}
  }
  const falta = () => {
    if (!total()) return ['Sumá al menos una vianda.', $('v-platos').querySelector('button:enabled')];
    const c = campos.map($).find(x => x.required && !x.value.trim());
    if (c) return ['Falta completar: ' + c.parentElement.textContent.trim().toLowerCase() + '.', c];
    return $('v-fecha').validity.valid ? null : ['Elegí un día de hoy en adelante.', $('v-fecha')];
  };

  const hoy = new Date(), dos = n => String(n).padStart(2, '0');
  $('v-fecha').min = `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
  try {
    const g = JSON.parse(sessionStorage.getItem(CLAVE));
    if (g) {
      const validas = new Set(Object.values(VIANDAS).flat().flatMap(([p, , o]) => o ? o.map(x => p + '|' + x) : [p]));
      Object.entries(g.carro).forEach(([k, n]) => { if (validas.has(k) && n > 0) carro[k] = +n; });
      campos.forEach(c => $(c).value = g.c[c] || ''); $('t-empresa').checked = !!g.e;
    }
  } catch {}
  pintar();

  $('v-form').addEventListener('input', () => { $('v-listo').hidden = true; pintar(); });
  $('v-form').onsubmit = e => e.preventDefault();
  $('v-enviar').onclick = e => {
    const f = falta();
    if (f) { e.preventDefault(); $('v-error').textContent = f[0]; f[1].focus(); f[1].scrollIntoView({ block: 'center' }); return; }
    $('v-listo').hidden = false; $('v-aviso').textContent = '';
    setTimeout(() => $('v-listo').scrollIntoView({ block: 'end' }), 60);
  };
  $('v-copiar').onclick = () => navigator.clipboard.writeText(mensaje()).then(() => $('v-aviso').textContent = 'Pedido copiado.').catch(() => $('v-aviso').textContent = `No se pudo copiar. Escribile al ${DATOS.whatsappVisible}.`);
  $('v-vaciar').onclick = () => { carro = {}; $('v-nota').value = ''; $('v-listo').hidden = true; pintar(); document.querySelector('.v-cuerpo').scrollTo(0, 0); };

  document.querySelectorAll('[data-vianda]').forEach(b => b.onclick = () => {
    $(b.dataset.vianda === 'empresa' ? 't-empresa' : 't-individual').checked = true;
    $('v-listo').hidden = true; pintar(); ventana.showModal(); document.documentElement.classList.add('con-ventana');
    document.querySelector('.v-cuerpo').scrollTo(0, 0);
  });
  ventana.onclose = () => document.documentElement.classList.remove('con-ventana');
  $('v-cerrar').onclick = () => ventana.close();
  ventana.onclick = e => { if (e.target === ventana) ventana.close(); };
}
