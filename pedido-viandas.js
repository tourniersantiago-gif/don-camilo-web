{
  // Carta de viandas y ventana para armar el pedido semanal (individual o de empresa).
  // Se cargan totales por semana y el sistema los reparte entre los días elegidos.
  const $ = id => document.getElementById(id);
  const nodo = (tipo, texto, clase) => { const e = document.createElement(tipo); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };
  const wa = DATOS.whatsapp.replace(/\D/g, ''), CLAVE = 'doncamilo-viandas-3', ULTIMO = 'doncamilo-ultimo-pedido';
  const campos = ['v-empresa', 'v-nombre', 'v-direccion', 'v-nota'];
  const ventana = $('ventana');

  // Carta en la página
  Object.entries(VIANDAS).forEach(([grupo, lista], i) => {
    const ul = nodo('ul');
    lista.forEach(([p, detalle]) => { const li = nodo('li'), d = nodo('div'); d.append(nodo('b', p)); if (detalle) d.append(nodo('span', detalle)); li.append(d); ul.append(li); });
    $(i ? 'col2' : 'col1').append(nodo('h4', grupo), ul);
  });
  if (DATOS.descuentoEmpresas) $('promo').textContent = `Cargá la semana de todo tu equipo de una sola vez. Las empresas tienen ${DATOS.descuentoEmpresas}.`;
  $('v-promo').textContent = DATOS.descuentoEmpresas ? `Las empresas tienen ${DATOS.descuentoEmpresas}.` : 'Las empresas tienen descuento. Nahuel te lo confirma con el pedido.';

  // Fechas
  const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
  const ENTREGA = DATOS.diasViandas || [1, 2, 3, 4, 5];
  const mas = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n);
  const iso = f => [f.getFullYear(), f.getMonth() + 1, f.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const hoy = mas(new Date(), 0), lunes = mas(hoy, -((hoy.getDay() + 6) % 7));
  const dia = (s, d) => mas(SEMANAS[s], d - 1), corta = f => `${f.getDate()}/${f.getMonth() + 1}`;
  const SEMANAS = {};
  [0, 1, 2, 3].forEach(n => { const l = mas(lunes, n * 7); if (mas(l, ENTREGA.at(-1) - 1) >= hoy) SEMANAS[iso(l)] = l; });
  const rango = s => {
    const a = dia(s, ENTREGA[0]), b = dia(s, ENTREGA.at(-1)), igual = a.getMonth() === b.getMonth();
    return `${a.getDate()}${igual ? '' : ' de ' + MESES[a.getMonth()]} al ${b.getDate()} de ${MESES[b.getMonth()]}`;
  };
  const cuantas = n => `${n} ${n === 1 ? 'vianda' : 'viandas'}`;
  const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);
  const claro = o => JSON.parse(JSON.stringify(o));

  // Estado. Cada plan es { modo, mano, c: { "plato|opción": { día: cantidad } } }.
  const CLAVES = Object.values(VIANDAS).flat().flatMap(([p, , o]) => o ? o.map(x => p + '|' + x) : [p]);
  const nuevoPlan = () => ({ modo: 'parejo', mano: false, c: {} });
  const siguiente = iso(mas(lunes, 7));
  const inicial = () => ({ semanas: [siguiente], dias: [...ENTREGA], iguales: true, planes: { base: nuevoPlan() } });
  let e = inicial(), paso = 0, viendo = siguiente;

  const diasDe = s => e.dias.filter(d => dia(s, d) >= hoy);
  const cortada = () => e.semanas.some(s => diasDe(s).length < e.dias.length);
  const repite = () => e.semanas.length < 2 || (e.iguales && !cortada());
  const idPlan = s => repite() ? 'base' : s;
  const planDe = s => e.planes[idPlan(s)];
  const diasPlan = id => id === 'base' ? diasDe(e.semanas[0]) : diasDe(id);
  const suma = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const totalPlan = p => Object.values(p.c).reduce((a, c) => a + suma(c), 0);
  const totalDia = (p, d) => Object.values(p.c).reduce((a, c) => a + (c[d] || 0), 0);
  const total = () => e.semanas.reduce((a, s) => a + totalPlan(planDe(s)), 0);
  const orden = p => CLAVES.filter(k => suma(p.c[k]) > 0);
  const nombre = k => k.replace('|', ' ');

  // Reparto: suma o quita de a una, siempre buscando que los días queden parejos.
  const poner = (p, k, n, dias) => {
    const c = p.c[k] = p.c[k] || {};
    for (; n > 0; n--) { const d = [...dias].sort((a, b) => (c[a] || 0) - (c[b] || 0) || totalDia(p, a) - totalDia(p, b) || a - b)[0]; c[d] = (c[d] || 0) + 1; }
    for (; n < 0; n++) { const d = dias.filter(x => c[x]).sort((a, b) => c[b] - c[a] || totalDia(p, b) - totalDia(p, a) || b - a)[0]; if (!d) break; c[d]--; }
  };
  const repartir = (p, dias) => {
    const t = orden(p).map(k => [k, suma(p.c[k])]);
    p.c = {}; p.mano = false;
    if (!dias.length) return;
    if (p.modo === 'parejo') t.forEach(([k, n]) => poner(p, k, n, dias));
    else t.sort((a, b) => b[1] - a[1]).forEach(([k, n]) => { const d = [...dias].sort((a, b) => totalDia(p, a) - totalDia(p, b) || a - b)[0]; p.c[k] = { [d]: n }; });
  };
  // Acomoda los planes cuando cambian las semanas o los días.
  const acomodar = () => {
    e.semanas.sort(); e.dias.sort((a, b) => a - b);
    if (!e.semanas.includes(viendo)) viendo = e.semanas[0];
    if (!e.semanas.length || e.semanas.some(s => !diasDe(s).length)) return;
    const base = e.planes.base || e.planes[e.semanas[0]] || Object.values(e.planes)[0] || nuevoPlan(), nuevos = {};
    if (repite()) nuevos.base = e.planes.base || claro(e.planes[e.semanas[0]] || base);
    else e.semanas.forEach(s => nuevos[s] = e.planes[s] || claro(base));
    e.planes = nuevos;
    Object.entries(e.planes).forEach(([id, p]) => {
      const dias = diasPlan(id), usados = [...new Set(Object.values(p.c).flatMap(c => Object.keys(c).filter(d => c[d]).map(Number)))];
      if (!p.mano) repartir(p, dias);
      else usados.filter(d => !dias.includes(d)).forEach(d => Object.keys(p.c).forEach(k => { const n = p.c[k][d]; if (n) { delete p.c[k][d]; poner(p, k, n, dias); } }));
    });
  };
  const fijar = (k, n) => {
    const p = planDe(viendo), dias = diasDe(viendo);
    poner(p, k, Math.min(999, Math.max(0, n || 0)) - suma(p.c[k]), dias);
    if (!p.mano) repartir(p, dias);
    pintar();
  };

  // Paso 1: semana y días
  const marca = (tipo, texto, chico, alCambiar) => {
    const l = nodo('label'), i = nodo('input'), s = nodo('span', texto);
    i.type = tipo; if (chico) s.append(nodo('small', chico)); i.onchange = () => alCambiar(i.checked); l.append(i, s); return [l, i];
  };
  const alternar = (l, x, si) => si ? [...new Set([...l, x])] : l.filter(y => y !== x);
  const cajaSemana = {}, cajaDia = {};
  Object.keys(SEMANAS).forEach(s => {
    const n = Math.round((SEMANAS[s] - lunes) / 6048e5), [l, i] = marca('checkbox', ['Esta semana', 'La semana que viene', 'En dos semanas', 'En tres semanas'][n], rango(s), si => { e.semanas = alternar(e.semanas, s, si); acomodar(); pintar(); });
    cajaSemana[s] = i; $('v-semanas').append(l);
  });
  ENTREGA.forEach(d => {
    const [l, i] = marca('checkbox', DIAS[d].slice(0, 3), '', si => { e.dias = alternar(e.dias, d, si); acomodar(); pintar(); });
    i.setAttribute('aria-label', DIAS[d]); cajaDia[d] = i; $('v-dias').append(l);
  });
  ['i-si', 'i-no'].forEach(i => $(i).onchange = () => { e.iguales = $('i-si').checked; acomodar(); pintar(); });

  // Paso 2: total de cada plato
  const numero = (rotulo, alCambiar) => {
    const i = nodo('input'); i.type = 'number'; i.min = 0; i.max = 999; i.inputMode = 'numeric'; i.placeholder = '0';
    i.setAttribute('aria-label', rotulo); i.onfocus = () => i.select(); i.oninput = () => alCambiar(Math.floor(+i.value));
    return i;
  };
  const escribir = (i, n) => { if (document.activeElement !== i || +i.value !== n) i.value = n || ''; };
  const filas = {};
  const contador = k => {
    const cant = nodo('div', '', 'cant'), menos = nodo('button', '−'), suba = nodo('button', '+'), i = numero('Cantidad: ' + nombre(k), n => fijar(k, n));
    menos.type = suba.type = 'button';
    menos.setAttribute('aria-label', 'Quitar ' + nombre(k)); suba.setAttribute('aria-label', 'Agregar ' + nombre(k));
    menos.onclick = () => fijar(k, suma(planDe(viendo).c[k]) - 1); suba.onclick = () => fijar(k, suma(planDe(viendo).c[k]) + 1);
    cant.append(menos, i, suba); filas[k] = { i, menos }; return cant;
  };
  Object.entries(VIANDAS).forEach(([grupo, platos]) => {
    const ul = nodo('ul');
    platos.forEach(([plato, detalle, opciones]) => {
      const li = nodo('li'), d = nodo('div'); d.append(nodo('b', plato));
      if (opciones) {
        li.className = 'con-opciones'; li.append(d);
        opciones.forEach(o => { const r = nodo('div', '', 'opcion'); r.append(nodo('span', o[0].toUpperCase() + o.slice(1)), contador(plato + '|' + o)); li.append(r); });
      } else { if (detalle) d.append(nodo('span', detalle)); li.append(d, contador(plato)); }
      ul.append(li);
    });
    $('v-platos').append(nodo('h4', grupo), ul);
  });

  // Paso 3: tabla por día
  let celdas = [];
  const armarTabla = () => {
    const p = planDe(viendo), dias = diasDe(viendo), caja = $('v-reparto'); caja.textContent = ''; celdas = [];
    caja.style.setProperty('--n', dias.length);
    const fila = clase => { const f = nodo('div', '', 'r-fila ' + clase); caja.append(f); return f; };
    const h = fila('r-cabeza'); h.append(nodo('span', 'Plato', 'r-plato'));
    dias.forEach(d => { const c = nodo('span', DIAS[d].slice(0, 3)); if (e.semanas.length < 2 || !repite()) c.append(nodo('small', corta(dia(viendo, d)))); h.append(c); });
    h.append(nodo('span', 'Total'));
    orden(p).forEach(k => {
      const f = fila(''), t = nodo('strong'); f.append(nodo('span', nombre(k), 'r-plato'));
      dias.forEach(d => {
        const i = numero(`${nombre(k)}, ${DIAS[d].toLowerCase()}`, n => { p.c[k][d] = Math.min(999, Math.max(0, n || 0)); p.mano = true; pintar(); });
        celdas.push(() => escribir(i, p.c[k][d] || 0)); f.append(i);
      });
      celdas.push(() => t.textContent = suma(p.c[k])); f.append(t);
    });
    const z = fila('r-pie'); z.append(nodo('span', 'Por día', 'r-plato'));
    dias.forEach(d => { const c = nodo('strong'); z.append(c); celdas.push(() => c.textContent = totalDia(p, d)); });
    const t = nodo('strong'); z.append(t); celdas.push(() => t.textContent = totalPlan(p));
  };
  document.querySelectorAll('[name=modo]').forEach(r => r.onclick = () => { const p = planDe(viendo); p.modo = r.value; repartir(p, diasDe(viendo)); armarTabla(); pintar(); });

  // Mensaje para Nahuel: junta los días iguales y cierra con el total de cada plato.
  const esEmpresa = () => $('t-empresa').checked;
  const bloques = () => repite() ? [[e.semanas, planDe(e.semanas[0])]] : e.semanas.map(s => [[s], planDe(s)]);
  const porDia = (ss, p) => {
    const grupos = new Map();
    diasDe(ss[0]).filter(d => totalDia(p, d)).forEach(d => {
      const t = orden(p).filter(k => p.c[k][d]).map(k => `${p.c[k][d]} × ${nombre(k)}`).join('\n');
      grupos.set(t, [...(grupos.get(t) || []), d]);
    });
    return [...grupos].map(([texto, ds]) => ({ texto, titulo: lista(ds.map(d => `${DIAS[d].toLowerCase()} ${lista(ss.map(s => corta(dia(s, d))))}`)).replace(/^./, c => c.toUpperCase()), n: totalDia(p, ds[0]), varios: ds.length > 1 || ss.length > 1 }));
  };
  const porPlato = (ss, p) => orden(p).map(k => `${suma(p.c[k])} × ${nombre(k)} (${diasDe(ss[0]).filter(d => p.c[k][d]).map(d => `${DIAS[d].slice(0, 3).toLowerCase()} ${p.c[k][d]}`).join(', ')})`).join('\n');
  function mensaje(corto) {
    const v = c => $(c).value.trim(), partes = [];
    partes.push([
      esEmpresa() ? '*Pedido de viandas para empresa*' : '*Pedido de viandas*',
      esEmpresa() && `Empresa: ${v('v-empresa')}`,
      `${esEmpresa() ? 'Contacto' : 'Nombre'}: ${v('v-nombre')}`,
      `Entrega: ${v('v-direccion')}`
    ].filter(Boolean).join('\n'));
    bloques().forEach(([ss, p]) => {
      if (!totalPlan(p)) return;
      const cada = ss.length > 1 ? ' por semana' : '';
      partes.push(ss.length > 1 ? `*MISMO PEDIDO PARA ${ss.length} SEMANAS*\n${ss.map(s => 'Del ' + rango(s)).join('\n')}` : `*SEMANA DEL ${rango(ss[0]).toUpperCase()}*`);
      const g = porDia(ss, p);
      if (!corto) g.forEach(x => partes.push(`*${x.titulo}* (${cuantas(x.n)}${x.varios ? ' cada día' : ''})\n${x.texto}`));
      if (corto || g.length > 1 || g[0].varios) partes.push(`*Total de cada plato${cada}*\n${porPlato(ss, p)}`);
      if (e.semanas.length > 1) partes.push(`Total${cada || ' de la semana'}: ${cuantas(totalPlan(p))}`);
    });
    partes.push(`*TOTAL: ${cuantas(total())}*`);
    if (v('v-nota')) partes.push(`Aclaraciones: ${v('v-nota')}`);
    if (esEmpresa()) partes.push(`Corresponde ${DATOS.descuentoEmpresas || 'el descuento para empresas'}.`);
    return partes.join('\n\n');
  }
  // WhatsApp corta los links muy largos: en ese caso va la versión ordenada por plato.
  const enlace = () => { const u = c => `https://wa.me/${wa}?text=${encodeURIComponent(mensaje(c))}`, largo = u(false); return largo.length < 6000 ? largo : u(true); };

  const resumir = () => {
    const caja = $('v-resumen'); caja.textContent = '';
    bloques().forEach(([ss, p]) => {
      if (!totalPlan(p)) return;
      caja.append(nodo('h4', (ss.length > 1 ? 'Semanas del ' : 'Semana del ') + lista(ss.map(rango))));
      porDia(ss, p).forEach(x => { const d = nodo('div'); d.append(nodo('b', `${x.titulo}: ${cuantas(x.n)}${x.varios ? ' cada día' : ''}`), nodo('p', x.texto.replace(/\n/g, ', '))); caja.append(d); });
    });
  };

  // Pantalla
  const pasos = [...document.querySelectorAll('.v-cuerpo > section')];
  pasos.forEach((s, i) => { const li = nodo('li'), b = nodo('button', s.dataset.paso); b.type = 'button'; b.onclick = () => ir(i); li.append(b); $('v-pasos').append(li); });
  const falta = n => {
    if (n === 0) {
      if (!e.semanas.length) return ['Marcá al menos una semana.', Object.values(cajaSemana)[0]];
      if (!e.dias.length) return ['Marcá al menos un día.', cajaDia[ENTREGA[0]]];
      if (e.semanas.some(s => !diasDe(s).length)) return ['Para esta semana ya no quedan los días que marcaste.', cajaDia[ENTREGA.at(-1)]];
    }
    if (n === 1 || n === 2) {
      const s = e.semanas.find(s => !totalPlan(planDe(s)));
      if (s) { if (viendo !== s) { viendo = s; armarTabla(); } return [repite() ? 'Sumá al menos una vianda.' : `Falta cargar la semana del ${rango(s)}.`, Object.values(filas)[0].i, 1]; }
    }
    if (n === 3) {
      const c = campos.map($).find(x => x.required && !x.value.trim());
      if (c) return ['Falta completar: ' + c.parentElement.textContent.trim().toLowerCase() + '.', c];
    }
    return null;
  };
  const ir = n => {
    let error = null;
    for (let i = 0; i < n && !error; i++) { error = falta(i); if (error) n = error[2] ?? i; }
    const cambia = paso !== n; paso = n;
    if (n === 2 && !error) armarTabla();
    pintar();
    if (cambia) { document.querySelector('.v-cuerpo').scrollTo(0, 0); const h = pasos[n].querySelector('h3[tabindex]') || pasos[n].querySelector('input:checked'); if (h) h.focus({ preventScroll: true }); }
    if (error) { $('v-error').textContent = error[0]; error[1].focus(); error[1].scrollIntoView({ block: 'center' }); }
  };
  const guardar = () => ({ e, emp: esEmpresa(), c: Object.fromEntries(campos.map(c => [c, $(c).value])) });
  function pintar() {
    const emp = esEmpresa(), listo = !falta(0), t = listo ? total() : 0;
    pasos.forEach((s, i) => { s.hidden = i !== paso; const b = $('v-pasos').children[i].firstChild; if (i === paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    $('v-atras').hidden = !paso; $('v-seguir').hidden = paso === 3; $('v-enviar').hidden = paso !== 3;
    document.querySelectorAll('[data-empresa]').forEach(x => x.hidden = !emp);
    $('v-empresa').required = emp; $('v-promo').hidden = !emp;
    $('v-rotulo-nombre').textContent = emp ? 'Persona de contacto' : 'Tu nombre';
    Object.entries(cajaSemana).forEach(([s, i]) => i.checked = e.semanas.includes(s));
    Object.entries(cajaDia).forEach(([d, i]) => i.checked = e.dias.includes(+d));
    $('v-iguales').hidden = e.semanas.length < 2 || !listo || cortada(); $(e.iguales ? 'i-si' : 'i-no').checked = true;
    if (listo) {
      const p = planDe(viendo);
      Object.entries(filas).forEach(([k, f]) => { const n = suma(p.c[k]); escribir(f.i, n); f.menos.disabled = !n; f.i.closest('.opcion,li').classList.toggle('si', n > 0); });
      celdas.forEach(f => f());
      document.querySelectorAll('[name=modo]').forEach(r => r.checked = !p.mano && r.value === p.modo);
      $('v-modo').hidden = diasDe(viendo).length < 2;
      document.querySelectorAll('.v-cual').forEach(c => {
        c.textContent = ''; c.hidden = e.semanas.length < 2;
        if (repite()) { c.append(nodo('p', `Este pedido se repite las ${e.semanas.length} semanas.`)); return; }
        e.semanas.forEach(s => { const b = nodo('button', 'Del ' + rango(s)); b.type = 'button'; b.append(nodo('small', cuantas(totalPlan(planDe(s))))); b.setAttribute('aria-pressed', s === viendo); b.onclick = () => { viendo = s; armarTabla(); pintar(); }; c.append(b); });
      });
      if (paso === 3) { resumir(); $('v-enviar').href = enlace(); }
    }
    $('v-total').textContent = t ? cuantas(t) : 'Pedido semanal';
    if (t && e.semanas.length > 1) $('v-total').append(nodo('small', `en ${e.semanas.length} semanas`));
    $('v-error').textContent = '';
    try { sessionStorage.setItem(CLAVE, JSON.stringify(guardar())); } catch {}
  }

  // Recupera lo que se estaba cargando y ofrece repetir el último pedido enviado.
  const limpiar = p => { const n = nuevoPlan(); if (p.modo === 'plato') n.modo = 'plato'; n.mano = !!p.mano; CLAVES.forEach(k => { if (p.c && p.c[k]) Object.entries(p.c[k]).forEach(([d, c]) => { if (ENTREGA.includes(+d) && c > 0) (n.c[k] = n.c[k] || {})[d] = Math.min(999, Math.floor(c)); }); }); return n; };
  const cargar = (g, conSemanas) => {
    const s = conSemanas ? g.e.semanas.filter(x => SEMANAS[x]) : [], viejos = Object.keys(g.e.planes).sort();
    e = inicial(); e.dias = g.e.dias.filter(d => ENTREGA.includes(d)); if (!e.dias.length) e.dias = [...ENTREGA];
    if (s.length) { e.semanas = s; e.iguales = !!g.e.iguales; e.planes = {}; viejos.forEach(k => e.planes[k] = limpiar(g.e.planes[k])); }
    else e.planes = { base: limpiar(g.e.planes[viejos[0]]) };
    campos.forEach(c => $(c).value = c === 'v-nota' && !conSemanas ? '' : g.c[c] || ''); $(g.emp ? 't-empresa' : 't-individual').checked = true;
    viendo = e.semanas[0]; acomodar();
  };
  const leer = (donde, clave) => { try { return JSON.parse(donde().getItem(clave)); } catch { return null; } };
  const ofrecer = () => {
    const g = leer(() => localStorage, ULTIMO); $('v-ultimo').hidden = !g || total() > 0;
    if (g) { $('v-ultimo').textContent = 'Repetir mi último pedido'; $('v-ultimo').append(nodo('small', 'Cargamos los mismos platos y datos. Después cambiás lo que quieras.')); }
  };
  $('v-ultimo').onclick = () => { try { cargar(leer(() => localStorage, ULTIMO)); } catch { e = inicial(); } $('v-ultimo').hidden = true; pintar(); $('v-seguir').focus(); };
  try { const g = leer(() => sessionStorage, CLAVE); if (g) cargar(g, true); } catch { e = inicial(); viendo = siguiente; }
  pintar();

  $('v-form').addEventListener('change', () => $('v-listo').hidden = true);
  ['t-individual', 't-empresa', ...campos].forEach(c => $(c).addEventListener('input', () => { $('v-listo').hidden = true; pintar(); }));
  $('v-form').onsubmit = x => x.preventDefault();
  $('v-seguir').onclick = () => ir(paso + 1);
  $('v-atras').onclick = () => ir(paso - 1);
  $('v-enviar').onclick = x => {
    const f = falta(3);
    if (f) { x.preventDefault(); $('v-error').textContent = f[0]; f[1].focus(); f[1].scrollIntoView({ block: 'center' }); return; }
    try { localStorage.setItem(ULTIMO, JSON.stringify(guardar())); } catch {}
    $('v-listo').hidden = false; $('v-aviso').textContent = '';
    setTimeout(() => $('v-listo').scrollIntoView({ block: 'end' }), 60);
  };
  $('v-copiar').onclick = () => navigator.clipboard.writeText(mensaje()).then(() => $('v-aviso').textContent = 'Pedido copiado.').catch(() => $('v-aviso').textContent = `No se pudo copiar. Escribile al ${DATOS.whatsappVisible}.`);
  $('v-vaciar').onclick = () => { e = inicial(); viendo = siguiente; $('v-nota').value = ''; $('v-listo').hidden = true; ir(0); ofrecer(); };

  document.querySelectorAll('[data-vianda]').forEach(b => b.onclick = () => {
    $(b.dataset.vianda === 'empresa' ? 't-empresa' : 't-individual').checked = true;
    $('v-listo').hidden = true; paso = 0; pintar(); ofrecer(); ventana.showModal(); document.documentElement.classList.add('con-ventana');
    document.querySelector('.v-cuerpo').scrollTo(0, 0);
  });
  ventana.onclose = () => document.documentElement.classList.remove('con-ventana');
  $('v-cerrar').onclick = () => ventana.close();
  ventana.onclick = x => { if (x.target === ventana) ventana.close(); };
}
