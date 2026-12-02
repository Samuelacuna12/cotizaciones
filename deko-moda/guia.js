const form = document.getElementById('margen');
const limit = document.getElementById('limite');
const message = document.getElementById('aviso');
const pesos = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, useGrouping: true });
function updateLimit() {
  const fields = [...form.querySelectorAll('input')];
  if (fields.some(field => !field.validity.valid || !Number.isSafeInteger(field.valueAsNumber))) {
    limit.textContent = '—';
    message.textContent = 'Completa los tres campos con pesos enteros, desde cero.';
    return;
  }
  const [income, costs, margin] = fields.map(field => field.valueAsNumber);
  const available = income - costs - margin;
  limit.textContent = '$' + pesos.format(Math.max(0, available)) + ' COP';
  message.textContent = available < 0
    ? 'Faltan $' + pesos.format(-available) + ' para conservar ese margen antes de invertir en pauta.'
    : 'Ingreso menos costos variables y margen deseado.';
}
form.addEventListener('input', updateLimit);
form.addEventListener('submit', event => event.preventDefault());
updateLimit();
