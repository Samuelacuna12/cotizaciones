(() => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (id, focus) => {
    tabs.forEach(t => {
      const on = t.getAttribute('aria-controls') === id;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
    history.replaceState(null, '', id === 'agencia' ? '#agencia' : location.pathname + location.search);
    window.scrollTo({ top: 0 });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.getAttribute('aria-controls')));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      select(n.getAttribute('aria-controls'), true);
    });
  });
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => select(b.dataset.goto)));
  const agencyIds = ['agencia', 'mensual', 'comparar', 'tiktok', 'ahorro', 'inversion-agencia'];
  const h = location.hash.slice(1);
  if (agencyIds.includes(h)) {
    select('agencia');
    if (h !== 'agencia') requestAnimationFrame(() => document.getElementById(h).scrollIntoView());
  }

  const cop = n => '$' + Math.round(n).toLocaleString('es-CO') + ' COP';
  const usd = n => 'USD ' + Math.round(n).toLocaleString('es-CO');
  const num = (f, k) => Math.max(0, parseFloat(f.elements[k].value) || 0);

  const fu = document.getElementById('funnel');
  const funnel = () => {
    const v = num(fu, 'ventas'), a = num(fu, 'arriendos');
    const cv = num(fu, 'cVisita') / 100 || .01, cs = num(fu, 'cVenta') / 100 || .01, ca = num(fu, 'cArriendo') / 100 || .01;
    const visitas = Math.ceil(v / cs) + Math.ceil(a / ca);
    const contactos = Math.ceil(visitas / cv);
    const mes = v * num(fu, 'comVenta') + a * num(fu, 'comArriendo');
    document.getElementById('o-contactos').textContent = contactos.toLocaleString('es-CO');
    document.getElementById('o-visitas').textContent = visitas.toLocaleString('es-CO');
    document.getElementById('o-mes').textContent = cop(mes);
    document.getElementById('o-seis').textContent = cop(mes * 6);
  };
  fu.addEventListener('input', funnel); funnel();

  const tt = document.getElementById('ttcalc');
  const tiktok = () => {
    const cv = num(tt, 'costoVideo');
    document.getElementById('o-vid').textContent = cv;
    const vids = num(tt, 'videos') * cv, ventas = num(tt, 'ventas') * 5;
    document.getElementById('o-tv').textContent = usd(vids);
    document.getElementById('o-ts').textContent = usd(ventas);
    document.getElementById('o-tt').textContent = usd(vids + ventas);
  };
  tt.addEventListener('input', tiktok); tiktok();

  const sv = document.getElementById('ahorroCalc');
  const ahorro = () => {
    const m = num(sv, 'meses');
    document.getElementById('o-meses').textContent = m;
    let mensual = 0;
    if (sv.elements.br.checked) mensual += 1200;
    if (sv.elements.seg.checked) mensual += 1200;
    if (sv.elements.tt.checked) mensual += num(sv, 'videos') * 7 + num(sv, 'ventas') * 5;
    const ag = mensual * m, as = 5000, max = Math.max(ag, as) || 1;
    document.getElementById('o-ag').textContent = usd(ag);
    document.getElementById('b-ag').style.width = (ag / max * 100) + '%';
    document.getElementById('b-as').style.width = (as / max * 100) + '%';
    const d = ag - as;
    document.getElementById('o-sv').textContent = d > 0 ? usd(d) : 'USD 0';
  };
  sv.addEventListener('input', ahorro); ahorro();
})();
