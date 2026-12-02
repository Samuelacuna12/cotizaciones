(() => {
  const form = document.getElementById('escala');
  if (!form) return;
  const el = id => document.getElementById(id);
  const currency = new Intl.NumberFormat('es-CO', {style:'currency', currency:'COP', maximumFractionDigits:0});
  const number = new Intl.NumberFormat('es-CO', {maximumFractionDigits:1});
  const pesos = n => currency.format(n);
  const metrics = ['total','extra','ads','neto'];
  function recalculate() {
    const fields = Array.from(form.querySelectorAll('input'));
    const v = Object.fromEntries(fields.map(f => [f.id, f.valueAsNumber]));
    const invalid = fields.some(f => !f.checkValidity()) || v.meta < v.base;
    const body = el('sim-body');
    body.replaceChildren();
    el('sim-status').textContent = invalid ? 'Revisa los campos. La meta de escala debe ser igual o superior al volumen actual y los porcentajes deben estar dentro del rango indicado.' : '';
    if (invalid) {
      metrics.forEach(k => el('out-'+k).textContent = '—');
      ['net-explain','out-stock','out-fecha','out-compra'].forEach(k => el(k).textContent='');
      return;
    }
    const program = 5000 * v.cambio;
    let total = 0, extra = 0, ads = 0, result = 0, breakEven = 0, dispatched = 0;
    let costs = 0, fees = 0;
    const demand = [];
    for (let m=0; m<6; m++) {
      const orders = Math.round(v.base + (v.meta-v.base)*m/5);
      const added = orders - v.base;
      const revenue = orders*v.ticket;
      const advertising = added*v.pagos/100*v.cpa;
      const variable = added*(v.pares*v.costo+v.otros);
      const commission = 4000*(added*v.equipo/100+v.base*v.equipoBase/100+v.otrosCierres);
      const units = Math.ceil(orders*v.pares*100/v.efectivos);
      const monthResult = added*v.ticket-variable-advertising-commission-v.fijos-(m===0 ? program : 0);
      total+=revenue; extra+=added*v.ticket; ads+=advertising; result+=monthResult; dispatched+=units; costs+=variable; fees+=commission;
      demand.push(units/30);
      if (result>=0 && !breakEven) breakEven=m+1;
      const row=document.createElement('tr');
      [m+1,orders,pesos(revenue),units,pesos(advertising),pesos(monthResult)].forEach(value=>{
        const cell=document.createElement('td');cell.textContent=value;row.appendChild(cell);
      });
      body.appendChild(row);
    }
    [total,extra,ads,result].forEach((value,i)=>el('out-'+metrics[i]).textContent=pesos(value));
    const perOrder=v.ticket-v.pares*v.costo-v.otros-v.pagos/100*v.cpa-v.equipo/100*4000;
    const fixedNew=program+6*(v.fijos+(v.base*v.equipoBase/100+v.otrosCierres)*4000);
    const threshold=perOrder>0?' Con este margen, el punto de equilibrio exige '+number.format(Math.ceil(fixedNew/perOrder))+' pedidos adicionales cobrados en los seis meses.':' Con estos costos, cada pedido adicional deja una contribución nula o negativa.';
    const recovery=breakEven ? 'El acumulado recupera la inversión en el mes '+breakEven+'.' : 'Con estos supuestos, el acumulado sigue por debajo del punto de recuperación al mes seis.';
    el('net-explain').textContent='De la facturación adicional salen '+pesos(costs)+' de producto y operación variable, '+pesos(ads)+' de pauta, '+pesos(fees)+' de tarifa por ventas del sistema, '+pesos(6*v.fijos)+' de gastos nuevos y '+pesos(program)+' del programa. '+recovery+threshold;
    // Project each 30-day month at its own rate, then hold the month-six pace.
    function cumulative(day) {
      let sum=0;
      for(let m=0;m<6;m++) sum+=Math.max(0,Math.min(30,day-m*30))*demand[m];
      return sum+Math.max(0,day-180)*demand[5];
    }
    const horizon=v.plazo+v.colchon;
    let reorder=-1;
    for(let day=0;day<180;day++) {
      if(cumulative(day+horizon)>0 && v.stock<=Math.ceil(cumulative(day+horizon))) {reorder=day;break;}
    }
    const startMin=Math.ceil(cumulative(horizon));
    const peakMin=Math.ceil(horizon*demand[5]);
    const month1Need=Math.max(0,Math.ceil(cumulative(30+v.colchon))-v.stock);
    el('out-stock').textContent='En los seis meses prepararías '+number.format(dispatched)+' pares para despacho. Al ritmo del mes seis, la cobertura de '+horizon+' días requiere '+number.format(peakMin)+' pares para cubrir reposición y seguridad.';
    el('out-fecha').textContent=reorder===-1 ? 'Con el stock indicado, la primera orden de reposición queda fuera de los seis meses simulados.' : (reorder===0 ? 'Con tu stock actual, pide reposición al iniciar.' : 'Con tu stock actual y sin entradas confirmadas, programa la primera orden hacia el día '+(reorder+1)+' del plan.')+' Al inicio, el umbral de reposición es de '+number.format(startMin)+' pares.';
    el('out-compra').textContent='Para cubrir el primer mes y '+v.colchon+' días de seguridad, además de tus '+number.format(v.stock)+' pares vendibles, faltarían '+number.format(month1Need)+' pares. A tu costo por par, esa compra requeriría '+pesos(month1Need*v.costo)+'. Reparte esas unidades con la rotación real por talla.';
  }
  form.addEventListener('click',event=>{
    const button=event.target.closest('button[data-multiple]');
    if (!button || !el('base').checkValidity()) return;
    el('meta').value=el('base').valueAsNumber*Number(button.dataset.multiple);
    recalculate();
  });
  form.addEventListener('input',recalculate);
  form.addEventListener('reset',()=>setTimeout(recalculate,0));
  form.addEventListener('submit',e=>e.preventDefault());
  recalculate();
})();
