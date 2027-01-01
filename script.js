// Interacciones del portafolio. Si este archivo falla, todo el contenido se sigue viendo.
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const entre = (n) => Math.min(1, Math.max(0, n));

  // 1. Lo que lleva data-sube aparece una vez al entrar en pantalla
  if (quieto || !('IntersectionObserver' in window)) $$('[data-sube]').forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-sube]').forEach((e) => io.observe(e));
  }

  // 2. En la página de caso, la pantalla del teléfono cambia con cada pregunta
  const cuento = document.querySelector('.cuento');
  const pasos = $$('.paso');
  const capas = $$('.escena img');
  const marcar = () => {
    if (!cuento) return;
    let n = 0;
    pasos.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * 0.5) n = i; });
    cuento.dataset.paso = n;
    capas.forEach((c, i) => c.classList.toggle('ya', i <= n));
  };

  // 3. Frases que se encienden palabra por palabra
  const frases = quieto ? [] : $$('[data-palabras]').map((f) => {
    const t = f.textContent.trim().split(/\s+/);
    f.textContent = '';
    t.forEach((p, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s, i < t.length - 1 ? ' ' : ''); });
    return f;
  });

  // 4. Los casos se apilan: el de abajo retrocede y el teléfono nuevo sube
  const casos = $$('.caso');
  const medir = () => casos.forEach((c) => c.style.setProperty('--h', c.offsetHeight + 'px'));

  const pintar = () => {
    const vh = innerHeight;
    marcar();
    if (quieto) return;
    casos.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const tel = c.querySelector('.tel');
      tel.style.setProperty('--sub', ((1 - entre((vh - r.top) / (vh * 0.9))) * 160).toFixed(1));
      const sig = casos[i + 1];
      if (sig) c.style.setProperty('--s', (1 - 0.06 * entre((vh - sig.getBoundingClientRect().top) / vh)).toFixed(4));
    });
    frases.forEach((f) => {
      const r = f.getBoundingClientRect();
      const p = entre((vh * 0.88 - r.top) / (vh * 0.5));
      const ws = f.children;
      for (let i = 0; i < ws.length; i++) ws[i].style.setProperty('--o', (0.22 + 0.78 * entre(p * ws.length - i)).toFixed(2));
    });
  };

  let pedido = 0;
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; pintar(); }); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { medir(); pedir(); });
  addEventListener('load', () => { medir(); pedir(); });
  medir(); pintar();
})();

// v3
// Portada: entrada animada, billetera de proyectos y línea de tiempo
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const entre = (n) => Math.min(1, Math.max(0, n));

  // 1. Recientes: todo sigue al scroll con inercia, sin saltos
  const rec = document.querySelector('.rec');
  if (rec && !quieto) {
    const bento = rec.querySelector('.trio'), cajas = $$('.caja', rec);
    const ve = [0, 0, 0, 0, 0, 0, 0, 0, 0]; let va = false;
    const meta = () => {
      const y = bento.getBoundingClientRect().top, v = innerHeight, r = [];
      cajas.forEach((c, i) => { const t = (v - y - c.offsetTop - c.offsetLeft / innerWidth * 90) / v; r.push(entre(t / (i === 3 ? .07 : .36)), entre(t / .75)); });
      r.push(entre((v - y) / (v * .95))); return r;
    };
    const pinta = () => {
      cajas.forEach((c, i) => { c.style.setProperty('--a', ve[i * 2].toFixed(4)); c.style.setProperty('--b', ve[i * 2 + 1].toFixed(4)); });
      rec.style.setProperty('--h', ve[8].toFixed(4));
    };
    const sigue = () => {
      let falta = false; const m = meta();
      m.forEach((x, i) => { ve[i] += (x - ve[i]) * .11; if (Math.abs(x - ve[i]) > .001) falta = true; else ve[i] = x; });
      pinta(); va = falta; if (falta) requestAnimationFrame(sigue);
    };
    const pedirR = () => { if (!va) { va = true; requestAnimationFrame(sigue); } };
    addEventListener('scroll', pedirR, { passive: true }); addEventListener('resize', pedirR);
    meta().forEach((x, i) => { ve[i] = x; }); pinta();
  }

  // 2. Billetera: solo un proyecto abierto a la vez
  const cartas = $$('.carta');
  const abrir = (c, si) => cartas.forEach((o) => {
    const on = o === c ? si : false;
    o.classList.toggle('abierta', on); o.querySelector('button').setAttribute('aria-expanded', on);
  });
  cartas.forEach((c) => { c.querySelector('button').onclick = () => { const si = !c.classList.contains('abierta'); abrir(c, si); if (si) llevar(c); }; });
  const llevar = (c) => setTimeout(() => scrollTo({ top: c.getBoundingClientRect().top + scrollY - Math.max(20, (innerHeight - c.offsetHeight) / 2), behavior: quieto ? 'auto' : 'smooth' }), 780);
  const porHash = () => { const c = cartas.find((x) => '#' + x.id === location.hash); if (c) { if (c.hidden) filtrar(null); abrir(c, true); llevar(c); } };
  if (cartas.length) { abrir(cartas[0], true); addEventListener('hashchange', porHash); porHash(); }
  $$('a[href^="#p-"]').forEach((a) => a.addEventListener('click', () => { if (a.hash === location.hash) porHash(); }));

  // 3. Temas: filtran los proyectos y abren el primero
  const temas = document.querySelector('.temas'), chips = $$('.temas button'), cuenta = document.querySelector('.cuenta');
  const filtrar = (t) => {
    const aplica = () => {
      let n = 0, primera = null;
      cartas.forEach((c) => { const va = !t || c.dataset.temas.split(' ').includes(t); c.hidden = !va; if (va) { n++; primera = primera || c; } });
      $$('.grupo').forEach((g) => { g.hidden = !g.querySelector('.carta:not([hidden])'); });
      chips.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tema === t));
      temas.classList.toggle('elige', !!t);
      if (t && primera) abrir(primera, true);
      cuenta.textContent = t ? `${n} ${n === 1 ? 'proyecto' : 'proyectos'} de ${t}. Toca el tema otra vez para verlos todos.` : cuenta.dataset.todos;
    };
    if (quieto || !document.startViewTransition) return aplica();
    cartas.forEach((c) => { c.style.viewTransitionName = c.id; });
    document.startViewTransition(aplica).finished.finally(() => cartas.forEach((c) => { c.style.viewTransitionName = ''; }));
  };
  chips.forEach((b) => { b.onclick = () => filtrar(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.tema); });
  if (temas) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { temas.classList.add('ya'); setTimeout(() => temas.classList.add('lista'), 1200); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }).observe(temas);

  // 4. Cómo trabajo: el hilo se desenreda y cada paso aparece cuando le toca
  const modo = document.querySelector('.modo'), pasos = $$('.tramo');
  if (quieto) pasos.forEach((p) => p.classList.add('ya'));

  // 5. Experiencia: el hilo de luz baja con el scroll y enciende cada etapa
  const exp = document.querySelector('.experiencia'), cam = document.querySelector('.camino'), hs = $$('.hito');
  const anio = document.querySelector('.anio'), luz = document.querySelector('.luz');
  let tabla = [], largo = 0, ys = [];
  const trazar = () => {
    const H = cam.offsetHeight, chico = innerWidth < 900, cx = chico ? 20 : 48, am = chico ? 9 : 30;
    ys = hs.map((h) => h.offsetTop + h.offsetParent.offsetTop * (h.offsetParent !== cam) + h.querySelector('.nudo').offsetTop + 11);
    const pts = [[cx, 0]];
    hs.forEach((h, i) => { const px = cx + (i % 2 ? am : -am); h.querySelector('.nudo').style.setProperty('--nx', px + 'px'); pts.push([px, ys[i]]); });
    pts.push([cx, H]);
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], m = (y - b) / 2; d += `C${a} ${b + m} ${x} ${y - m} ${x} ${y}`; }
    const [pb, pl] = $$('.hebra path'); pb.setAttribute('d', d); pl.setAttribute('d', d);
    largo = pl.getTotalLength(); pl.style.strokeDasharray = largo;
    tabla = Array.from({ length: 241 }, (_, i) => { const l = largo * i / 240, q = pl.getPointAtLength(l); return [l, q.x, q.y]; });
    const g = document.getElementById('tinte'); g.setAttribute('y2', H);
    g.innerHTML = hs.map((h, i) => `<stop offset="${ys[i] / H}" stop-color="${getComputedStyle(h).getPropertyValue('--tono')}"/>`).join('');
  };
  if (exp) {
    hs.forEach((h) => $$('.mini', h).forEach((m, i) => m.style.setProperty('--k', i % 3)));
    if (!quieto) exp.classList.add('vivo'); else hs.forEach((h) => h.classList.add('on'));
    trazar(); new ResizeObserver(() => { trazar(); pintar(); }).observe(cam);
  }

  const billes = $$('.billetera').map((b) => [b, $$('.carta', b)]);
  const pintar = () => {
    const vh = innerHeight;
    if (exp) document.body.classList.toggle('noche', exp.getBoundingClientRect().top < vh * 0.55);
    if (quieto) return;
    billes.forEach(([b, cs]) => { const p = entre((vh - b.getBoundingClientRect().top) / (vh * 0.75)); cs.forEach((c, i) => c.style.setProperty('--y', ((1 - p) * (i + 1) * 46).toFixed(1))); });
    if (modo) {
      const lista = modo.querySelector('.tramos'), chico = innerWidth < 900, r = lista.getBoundingClientRect();
      const p = chico ? entre((vh * 0.72 - r.top) / r.height) ** 0.5 : entre((vh * 1.02 - r.top) / (vh * 0.3));
      modo.style.setProperty('--p', p.toFixed(4));
      pasos.forEach((s, i) => s.classList.toggle('ya', chico ? s.getBoundingClientRect().top < vh * 0.82 : p > 0.1 + i * 0.22));
    }
    if (exp) {
      const meta = vh * 0.55 - cam.getBoundingClientRect().top, H = cam.offsetHeight;
      const y = Math.min(H, Math.max(0, meta));
      let i = tabla.findIndex((q) => q[2] >= y); if (i < 1) i = y <= 0 ? 1 : tabla.length - 1;
      const [l0, x0, y0] = tabla[i - 1], [l1, x1, y1] = tabla[i], f = entre((y - y0) / (y1 - y0 || 1)), l = l0 + (l1 - l0) * f;
      $$('.hebra__l')[0].style.strokeDashoffset = largo - l;
      luz.style.transform = `translate(${x0 + (x1 - x0) * f}px,${y}px)`; luz.classList.toggle('on', meta > 0 && meta < H);
      let k = 0; hs.forEach((h, n) => { const on = y >= ys[n] - 6; h.classList.toggle('on', on); if (on) k = n; });
      exp.style.setProperty('--luz', getComputedStyle(hs[k]).getPropertyValue('--tono'));
      const a = +hs[k].dataset.a, z = hs[k + 1] ? +hs[k + 1].dataset.a : +hs[k].dataset.de, fin = ys[k + 1] || H;
      anio.textContent = Math.round(a + (z - a) * entre((y - ys[k]) / (fin - ys[k])));
    }
  };
  let pedido = 0;
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; pintar(); }); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
  pintar();
})();
