const costForm = document.getElementById('cost-form');
const results = document.getElementById('results');
const note = document.getElementById('calc-note');
const money = new Intl.NumberFormat('es-CO', {style:'currency',currency:'COP',maximumFractionDigits:0});

function updatePrice() {
  const value = name => costForm.elements.namedItem(name).valueAsNumber;
  const remaining = (100 - value('margin') - value('fee')) / 100;
  const valid = costForm.checkValidity() && remaining > 0;
  results.hidden = !valid;
  results.style.display = valid ? '' : 'none';
  if (!valid) {
    note.textContent = 'Completa los valores con números válidos. El precio debe ser positivo y la comisión más el margen deben sumar menos del 100 %.';
    return;
  }
  const teamFee = Number(costForm.dataset.tarifaVenta || 0);
  const base = value('product') + value('pack') + value('shipping') + value('loss') + teamFee;
  const price = value('price');
  const acquisition = value('cpa');
  const minimum = Math.ceil((base + acquisition) / remaining);
  const maximum = Math.floor(price * remaining - base + 1e-8);
  const net = price * (1 - value('fee') / 100) - base - acquisition;
  const amounts = {floor:minimum, maximum, net};
  for (const [key, amount] of Object.entries(amounts)) {
    results.querySelector('[data-out="' + key + '"]').textContent = money.format(amount);
  }
  note.textContent = maximum < 0 ? 'Con este precio, el pedido queda por debajo del margen objetivo incluso antes de invertir en adquisición.' : acquisition > maximum ? 'La adquisición prevista supera el máximo que permite el margen objetivo.' : 'La adquisición prevista cabe dentro de tu margen objetivo.';
}
costForm.addEventListener('input', updatePrice);
costForm.addEventListener('reset', () => requestAnimationFrame(updatePrice));
updatePrice();
