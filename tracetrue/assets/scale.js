// Works out the print scale that corrects a stencil printed at the wrong size.
const form = document.getElementById('scale');
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('input', () => {
  const [want, got] = ['want', 'got'].map((id) => parseFloat(document.getElementById(id).value.replace(',', '.')));
  const out = document.getElementById('scale-out');
  if (!(want > 0 && got > 0)) { out.textContent = 'Enter both sizes, in the same unit.'; return; }
  const pct = Math.round((want / got) * 1000) / 10;
  out.textContent = pct === 100 ? 'The size is right. Keep your settings.' : `Set the scale to ${pct}% if this print was made at 100%.`;
});
