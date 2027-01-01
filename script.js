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

  // 1. Entrada: la palabra, el color y la pantalla cambian juntos
  const ent = document.querySelector('.entrada');
  if (ent) {
    const imgs = $$('.vitrina img', ent), bs = $$('.paradas button:not(.pausa)', ent), rul = ent.querySelector('.ruleta__in');
    const pausa = ent.querySelector('.pausa'), aviso = ent.querySelector('.ruleta');
    let n = 0;
    const ir = (k) => {
      n = (k + bs.length) % bs.length;
      ent.dataset.rol = n; rul.style.setProperty('--n', n);
      imgs.forEach((m, i) => m.classList.toggle('ya', i === n));
      bs.forEach((b, i) => { b.classList.remove('va'); b.classList.toggle('ya', i < n); b.toggleAttribute('aria-current', i === n); });
      void bs[n].offsetWidth; bs[n].classList.add(quieto ? 'ya' : 'va');
    };
    const parar = (p) => { ent.classList.toggle('quieta', p); pausa.setAttribute('aria-label', p ? 'Reanudar la animación' : 'Pausar la animación'); };
    bs.forEach((b, i) => { b.onclick = () => ir(i); b.addEventListener('animationend', () => ir(n + 1)); });
    pausa.onclick = () => parar(!ent.classList.contains('quieta'));
    if (quieto) pausa.hidden = true;
    ir(0);
  }

  // 2. Billetera: solo un proyecto abierto a la vez
  const cartas = $$('.carta');
  const abrir = (c, si) => cartas.forEach((o) => {
    const on = o === c ? si : false;
    o.classList.toggle('abierta', on); o.querySelector('button').setAttribute('aria-expanded', on);
  });
  cartas.forEach((c) => { c.querySelector('button').onclick = () => { const si = !c.classList.contains('abierta'); abrir(c, si); if (si) llevar(c); }; });
  const llevar = (c) => setTimeout(() => scrollTo({ top: c.getBoundingClientRect().top + scrollY - Math.max(20, (innerHeight - c.offsetHeight) / 2), behavior: quieto ? 'auto' : 'smooth' }), 780);
  const porHash = () => { const c = cartas.find((x) => '#' + x.id === location.hash); if (c) { abrir(c, true); llevar(c); } };
  if (cartas.length) { abrir(cartas[0], true); addEventListener('hashchange', porHash); porHash(); }
  $$('a[href^="#p-"]').forEach((a) => a.addEventListener('click', () => { if (a.hash === location.hash) porHash(); }));

  // 3. Línea de tiempo: el año corre y el tramo se llena con el scroll
  const exp = document.querySelector('.experiencia'), hs = $$('.hito'), rs = $$('.regla button');
  const anio = document.querySelector('.anio');
  if (exp && !quieto) exp.classList.add('vivo');
  rs.forEach((b, i) => { b.onclick = () => { const r = exp.getBoundingClientRect(), t = exp.offsetHeight - innerHeight; scrollTo({ top: r.top + scrollY + t * (i + 0.55) / hs.length, behavior: 'smooth' }); }; });

  const fin = document.querySelector('.cierre-n');
  const billes = $$('.billetera').map((b) => [b, $$('.carta', b)]);
  const pintar = () => {
    const vh = innerHeight;
    if (fin) document.body.classList.toggle('noche', fin.getBoundingClientRect().top < vh * 0.62);
    if (quieto) return;
    billes.forEach(([b, cs]) => { const p = entre((vh - b.getBoundingClientRect().top) / (vh * 0.75)); cs.forEach((c, i) => c.style.setProperty('--y', ((1 - p) * (i + 1) * 46).toFixed(1))); });
    if (exp) {
      const t = exp.offsetHeight - vh, p = entre(-exp.getBoundingClientRect().top / t) * hs.length;
      const k = Math.min(hs.length - 1, Math.floor(p)), d = entre((p - k) * 1.35);
      hs.forEach((h, i) => { h.classList.toggle('ahora', i === k); h.classList.toggle('antes', i < k); });
      rs.forEach((b, i) => { b.classList.toggle('ahora', i === k); b.querySelector('i').style.setProperty('--ll', i < k ? 1 : i === k ? Math.max(d, 0.04).toFixed(3) : 0); });
      const a = +hs[k].dataset.de, z = +hs[k].dataset.a;
      anio.textContent = Math.round(a + (z - a) * d);
    }
  };
  let pedido = 0;
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; pintar(); }); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
  pintar();
})();
