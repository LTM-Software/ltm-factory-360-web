(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const alto = matchMedia('(max-width:820px)');

/* ---------- Dibujo de la planta en perspectiva ---------- */
const S = 44, P = (x, y, z = 0) => [(x - y) * .866 * S, (x + y) * .5 * S - z * S];
const pts = a => a.map(p => P(...p).map(n => n.toFixed(1)).join()).join(' ');
const poli = (c, ...a) => `<polygon class="${c}" points="${pts(a)}"/>`;
const caja = (x, y, z, w, d, h) =>
  poli('fl', [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]) +
  poli('fr', [x + w, y + d, z], [x + w, y, z], [x + w, y, z + h], [x + w, y + d, z + h]) +
  poli('ft', [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]);
const cil = (x, y, r, z, h) => {
  const [cx, cy] = P(x, y, z), rx = r * 1.2247 * S, ry = r * .7071 * S, t = cy - h * S;
  return `<path class="fl" d="M${cx - rx} ${t}V${cy}A${rx} ${ry} 0 0 0 ${cx} ${cy + ry}V${t + ry}z"/><path class="fr" d="M${cx + rx} ${t}V${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}V${t + ry}z"/><ellipse class="ft" cx="${cx}" cy="${t}" rx="${rx}" ry="${ry}"/>`;
};
const g = (c, s) => `<g class="${c}">${s}</g>`, est = (n, s) => `<g data-st="${n}">${s}</g>`;
const RUTA = [[3.4, 11], [3.4, 3.4], [12.6, 3.4]], L1 = 7.6, L2 = 9.2, LT = L1 + L2;
const enRuta = d => d <= L1 ? [3.4, 11 - d] : [3.4 + d - L1, 3.4];
const PARADAS = [0, 1.2, 7.4, 10.1, 13, LT];
const bulto = g('caja', caja(-.42, -.42, .12, .84, .84, .62)) + '';

function dibujar(svg) {
  let r = '';
  r += poli('piso', [0, 0], [13, 0], [13, 11.6], [0, 11.6]);
  for (let i = 1; i < 13; i++) { const [a, b] = P(i, 0), [c, d] = P(i, 11.6); r += `<line class="reja" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; }
  for (let i = 1; i < 12; i++) { const [a, b] = P(0, i), [c, d] = P(13, i); r += `<line class="reja" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; }
  r += `<polyline class="guia" points="${pts(RUTA)}"/>`;
  // máquina, en el fondo
  r += est('maquina', caja(.3, .3, 0, 2.6, 2.6, 1.1) + caja(.5, .5, 1.1, .5, 2.2, 2) + `<g class="prensa">${g('osc', caja(1.1, .8, 2.1, 1.2, 1.6, .5))}</g>` + caja(.5, .5, 3.1, 2.2, 2.2, .4) + g('caja', caja(2.4, .4, 3.5, .2, .2, .5)));
  // control de calidad
  r += est('calidad', caja(4.2, .7, 0, 2, 1.4, 1) + g('osc', caja(4.5, .8, 1, .9, .2, .9)) + cil(5.7, 1.4, .24, 1, .4) + g('caja', caja(4.7, 1.4, 1, .4, .4, .3)));
  // estanterías
  let e = '';
  for (let n = 0; n < 3; n++) {
    e += caja(7.2, .4, n * 1.25, 3.2, 1.5, .12);
    for (let i = 0; i < 3; i++) if ((n * 3 + i) % 4 !== 3) e += (n + i) % 2 ? g('caja', caja(7.35 + i * 1.04, .65, n * 1.25 + .12, .8, 1, .75)) : caja(7.35 + i * 1.04, .65, n * 1.25 + .12, .8, 1, .75);
  }
  r += est('deposito', e + caja(7.2, 1.78, 0, .12, .12, 3.7) + caja(10.28, 1.78, 0, .12, .12, 3.7));
  // materia prima
  r += est('entrada', cil(1.4, 4.6, .75, 0, 2.7) + cil(1.4, 6.6, .75, 0, 2.1) + g('caja', caja(.5, 8.2, 0, .8, .8, .7) + caja(.5, 9.2, 0, .8, .8, .7) + caja(.5, 8.7, .7, .8, .8, .7)));
  // planificación
  r += est('plan', caja(6.6, 6.6, 0, 3.4, 1.7, .75) + g('osc', caja(6.9, 6.8, .75, 1.3, .15, .95) + caja(8.4, 6.8, .75, 1.3, .15, .95)) + g('caja', caja(7.1, 7.6, .75, .5, .4, .06)));
  // camión
  r += est('salida', g('osc', caja(12.9, .5, 0, .5, 2.2, .3) + caja(15.2, .5, 0, .5, 2.2, .3)) + caja(12.7, .4, .3, 3, 2.4, 2.1) + caja(15.9, .6, .3, 1.1, 2, 1.5) + g('osc', caja(16.6, .8, 1.05, .42, 1.6, .55)));
  svg.innerHTML = r + '<g class="moviles"></g>';
  const cont = $('.moviles', svg);
  return {
    svg, prensa: $('.prensa', svg),
    bulto() { const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.innerHTML = bulto; cont.append(n); return n; },
    poner(n, d) { const [x, y] = P(...enRuta(d)); n.setAttribute('transform', `translate(${x} ${y})`); },
    ordenar() { [...cont.children].sort((a, b) => a.getCTM().f - b.getCTM().f).forEach(n => cont.append(n)); }
  };
}

/* portada: flujo continuo */
const A = dibujar($('#escena-portada')), N = 6, bs = Array.from({ length: N }, () => A.bulto());
const cuadro = t => {
  bs.forEach((b, i) => { const d = (t / 1000 * .95 + i * LT / N) % LT; A.poner(b, d); b.style.opacity = Math.min(1, d / .6, (LT - d) / .6); });
  const f = Math.max(0, Math.sin(t / 420)); A.prensa.setAttribute('transform', `translate(0 ${(f * f * 30).toFixed(1)})`);
};
cuadro(900);
if (!quieto) { let v = false, id; const vuelta = t => { cuadro(t); if (v) id = requestAnimationFrame(vuelta); };
  new IntersectionObserver(([e]) => { const antes = v; v = e.isIntersecting; if (v && !antes) id = requestAnimationFrame(vuelta); if (!v) cancelAnimationFrame(id); }).observe(A.svg); }

/* ---------- Recorrido por rubro ---------- */
const RUBROS = {
  'Plástico': ['Pedido de 1.200 tapas para el jueves', 'Entran 500 kg de resina, lote R-412', 'Salen 1.260 tapas de la inyectora 3', 'Peso 4,98 g, dentro del límite', '3 cajas guardadas en B-02-1', 'Salen 1.200 tapas del lote T-118'],
  'Alimentos': ['Pedido de 300 quesos para el lunes', 'Entran 3.000 litros de leche, vencen en 2 días', 'Salen 310 quesos, 1.240 kg en total', 'pH 5,2, dentro del límite', 'A cámara 2, con vencimiento', 'Sale primero lo que vence antes'],
  'Metalúrgica': ['Pedido de un eje a medida, plano E-77', 'Entra una barra con su número de colada', 'Eje 41 torneado y fresado', 'Diámetro 49,98 mm, dentro del límite', 'El retazo de 40 cm vuelve al depósito', 'Sale el eje 41 con su colada'],
  'Farma': ['Orden de 20.000 comprimidos', 'Entra el principio activo, retenido', 'Una persona pesa y otra verifica', 'Dureza medida, falta la firma', 'Lote 204 firmado, liberado y guardado', 'Sale el lote 204 con su certificado'],
  'Laboratorio': ['Pedido de análisis de 4 muestras de agua', 'Entran 4 muestras refrigeradas', 'Ensayo hecho con instrumento calibrado', 'Una repetición no coincide: se repite', 'Contramuestra guardada hasta marzo', 'Sale el informe para el cliente'],
  'Agro': ['Pedido de 40 novillos', 'Entran 40 animales, 320 kg promedio', '90 días de alimentación en el corral 7', 'Tiempo de espera sanitaria cumplido', '40 animales en el corral de salida', 'Salen con peso e historia de cada uno']
};
const HORAS = ['08:05', '08:40', '10:15', '10:20', '11:00', '14:30'], ESTS = ['plan', 'entrada', 'maquina', 'calidad', 'deposito', 'salida'];
let rubro = 'Plástico', paso = -1, pos = 0, anim;
const B = dibujar($('#escena-historia')), lote = B.bulto(); lote.style.opacity = 0; B.poner(lote, 0);
const libro = $('#libro'), pasos = $$('.pasos li');
const escribir = nuevo => { libro.innerHTML = RUBROS[rubro].slice(0, paso + 1)
  .map((t, i) => `<li class="${nuevo && i === paso ? 'nuevo' : ''}"><span>${HORAS[i]}</span><span>${t}</span></li>`).slice(alto.matches ? -2 : -4).join(''); };
function ir(n) {
  if (n === paso) return; const adelante = n > paso; paso = n;
  pasos.forEach((p, i) => p.classList.toggle('on', i === n));
  $$('[data-st]', B.svg).forEach(e => e.classList.toggle('on', e.dataset.st === ESTS[n]));
  lote.style.transition = 'opacity .4s'; lote.style.opacity = n ? 1 : 0; escribir(adelante);
  const de = pos, a = PARADAS[n], t0 = performance.now(); cancelAnimationFrame(anim);
  if (quieto) { pos = a; B.poner(lote, a); return; }
  const mover = t => { const k = Math.min(1, (t - t0) / 1300), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; pos = de + (a - de) * e; B.poner(lote, pos); if (k < 1) anim = requestAnimationFrame(mover); };
  anim = requestAnimationFrame(mover);
}
ir(0);
const elegir = () => { const m = innerHeight * (alto.matches ? .8 : .55); let n = 0; pasos.forEach((p, i) => { const r = p.getBoundingClientRect(); if (r.top + (alto.matches ? r.height * .35 : 0) < m) n = i; }); ir(n); };
let pend; addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; elegir(); }); }, { passive: true });
elegir();
const caj = $('.rubros');
Object.keys(RUBROS).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.setAttribute('role', 'radio'); caj.append(b); b.onclick = () => { rubro = k; marcar(); escribir(true); }; });
const marcar = () => $$('button', caj).forEach(b => { const s = b.textContent === rubro; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; });
marcar();
caj.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = $$('button', caj), n = b[(b.indexOf(document.activeElement) + d + b.length) % b.length]; n.click(); n.focus(); });

/* ---------- Módulos ---------- */
const MODS = [
  ['Productos', 'Podés empezar por uno solo.', [
    ['Producción', 36, 'Recetas, órdenes, planificación, paros y OEE.', 1],
    ['Calidad', 41, 'Controles, muestras, desvíos, instrumentos y certificados.', 1],
    ['Logística', 31, 'Recepción, guardado, preparación, carga, muelles y conteos.', 1]]],
  ['Complementos', 'Se suman cuando hacen falta.', [
    ['Ventas', 34, 'De la cotización a la factura, el cobro y las devoluciones.'],
    ['Compras', 27, 'Pedidos a proveedores, trabajo tercerizado, facturas y pagos.'],
    ['Portal de socios', 9, 'Clientes y proveedores resuelven solos turnos, certificados y pedidos.'],
    ['Mantenimiento y pañol', 37, 'Equipos, preventivo, repuestos y entrega de herramientas.'],
    ['Seguridad y ambiente', 19, 'Incidentes, permisos de trabajo, inspecciones y residuos.'],
    ['Costos', 21, 'Cuánto costó cada orden y por qué cambió.'],
    ['Contabilidad e impuestos', 22, 'Comprobantes, asientos, bancos, cierres y balances.'],
    ['Pronóstico', 21, 'Qué va a faltar, cuándo, y qué conviene hacer.'],
    ['Conectores', 41, 'Conexión con tu ERP. El primero es SAP Business One.']]],
  ['Base común', 'Viene siempre incluida.', [
    ['Empresa y personas', 48, 'Plantas, usuarios, permisos, configuración, etiquetas y avisos.', 2],
    ['Artículos', 28, 'Códigos nuevos y viejos, unidades y presentaciones.', 2],
    ['Stock y lugares', 29, 'Qué hay, cuánto, dónde, de quién y si se puede usar.', 2],
    ['Integraciones', 12, 'API pública, avisos a otros sistemas e integraciones propias.', 2]]]
];
const lm = $('#lista-modulos'), bm = $('#barra-mod');
lm.innerHTML = MODS.map(([t, s, m]) => `<div class="grupo"><h3>${t}<small>${s}</small></h3><div>${m.map(([n, c, d, e]) => `<label class="mod"><strong>${n}</strong><span>${d}</span><input type="checkbox" role="switch" aria-label="${n}" data-n="${n}" data-c="${c}" ${e ? 'checked' : ''} ${e === 2 ? 'disabled' : ''}></label>`).join('')}</div></div>`).join('');
const ins = $$('input', lm); ins.sort((a, b) => b.disabled - a.disabled).forEach(i => { const s = document.createElement('i'); if (i.disabled) s.className = 'base'; bm.append(s); i._b = s; });
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^[iI]/.test(a.at(-1)) ? ' e ' : ' y ') + a.at(-1);
const resumir = () => {
  const on = ins.filter(i => i.checked), el = on.filter(i => !i.disabled), t = on.reduce((s, i) => s + +i.dataset.c, 0);
  ins.forEach(i => { i._b.style.flexGrow = i.checked ? i.dataset.c : 0; i._b.style.opacity = i.checked ? 1 : 0; });
  $('#resumen').textContent = `Base común${el.length ? (el.length > 4 ? ` y ${el.length} módulos más` : ' + ' + lista(el.map(i => i.dataset.n))) : ' sola'}: ${t} de 456 funciones.`;
};
lm.addEventListener('change', resumir); resumir();

/* ---------- Corte de internet ---------- */
const red = $('#red'), bot = $('#cortar'), est2 = $('#red-estado'), cola = $('#cola');
let corte = false, enCola = 0, hechos = 0, nube = 0, visto = false, drenando = false;
const pinta = () => { $('#n-tablet').textContent = hechos; $('#n-cola').textContent = enCola; $('#n-nube').textContent = nube; while (cola.children.length > Math.min(enCola, 14)) cola.lastChild.remove(); while (cola.children.length < Math.min(enCola, 14)) cola.append(document.createElement('i')); };
const viaja = async (c, ms) => { if (quieto) return; const p = document.createElement('i'), v = alto.matches; c.append(p); const l = v ? c.offsetHeight : c.offsetWidth; const T = d => v ? `translateY(${d}px)` : `translateX(${d}px)`; await p.animate([{ transform: T(-9) }, { transform: T(l - 9) }], { duration: ms, easing: 'ease-in-out' }).finished; p.remove(); };
const aNube = async ms => { await viaja($('#cable-2'), ms); nube++; pinta(); };
const decir = () => { est2.textContent = corte ? `Sin internet: ${enCola === 1 ? '1 registro espera' : enCola + ' registros esperan'} en la planta. Nadie dejó de trabajar.` : drenando ? 'Volvió internet: se envía lo pendiente, con la hora en que pasó.' : 'Con conexión: cada registro llega a la nube en el momento.'; };
async function registrar() { hechos++; pinta(); await viaja($('#cable-1'), 700); if (corte || drenando) { enCola++; pinta(); decir(); } else aNube(700); }
async function drenar() { drenando = true; decir(); while (enCola && !corte) { enCola--; pinta(); aNube(420); await new Promise(r => setTimeout(r, 200)); } drenando = false; decir(); }
bot.onclick = () => { corte = !corte; red.classList.toggle('cortada', corte); bot.textContent = corte ? 'Volver a conectar' : 'Cortar internet'; decir(); if (!corte && !drenando) drenar(); };
new IntersectionObserver(([e]) => visto = e.isIntersecting).observe(red);
setInterval(() => { if (visto && !document.hidden && !(corte && enCola >= 14)) registrar(); }, 1500);

/* ---------- Operario ---------- */
let buenas = 842; const num = $('#op-num'), bar = $('#op-barra'); let opv = false;
new IntersectionObserver(([e]) => opv = e.isIntersecting).observe(num);
if (!quieto) setInterval(() => { if (!opv) return; buenas = buenas >= 1200 ? 842 : Math.min(1200, buenas + 6); num.textContent = buenas.toLocaleString('es-AR', { useGrouping: 'always' }); bar.style.transform = `scaleX(${buenas / 1200})`; }, 1200);

/* ---------- Reglas ---------- */
const R = {
  peso: { ev: 'Se mide un peso de 5,31 g.', si: { 'sale de rango': 'El límite es 5,20 g: se cumple.', 'sale de rango dos veces seguidas': 'La medición anterior también salió: se cumple.' }, ha: { 'retener el lote y avisar a Calidad': 'El lote T-118 quedaría retenido y Calidad recibiría el aviso.', 'pedir otra medición': 'El operario recibiría la tarea de volver a medir.' } },
  vence: { ev: 'Al lote L-90 le quedan 12 días.', si: { 'todavía hay stock': 'Quedan 40 cajas: se cumple.', 'no está reservado': 'Nadie lo reservó: se cumple.' }, ha: { 'avisar a Ventas': 'Ventas recibiría el aviso con las 40 cajas.', 'ponerlo primero en la preparación': 'El próximo pedido saldría de ese lote.' } },
  paro: { ev: 'La línea 2 se detiene a las 10:40.', si: { 'pasan 10 minutos': 'Sigue parada a las 10:50: se cumple.', 'es la tercera vez en el turno': 'Hubo dos paros antes: se cumple.' }, ha: { 'crear una orden de mantenimiento': 'Se crearía una orden para la línea 2.', 'avisar al supervisor': 'El supervisor del turno recibiría el aviso.' } }
};
const cu = $('#r-cuando'), si = $('#r-si'), ha = $('#r-hacer'), sim = $('#sim');
const op = o => Object.keys(o).map(k => `<option>${k}</option>`).join('');
const limpiar = () => { sim.className = 'sim'; sim.textContent = 'Todavía no simulaste esta regla.'; };
const llenar = () => { si.innerHTML = op(R[cu.value].si); ha.innerHTML = op(R[cu.value].ha); };
llenar(); cu.onchange = () => { llenar(); limpiar(); }; si.onchange = ha.onchange = limpiar;
$('#frase').onsubmit = e => { e.preventDefault(); const r = R[cu.value]; sim.className = 'sim'; void sim.offsetWidth; sim.innerHTML = [r.ev, r.si[si.value], r.ha[ha.value] + ' Es una simulación: no cambió nada.'].map(t => `<span>${t}</span>`).join(''); sim.classList.add('ok'); };
})();
