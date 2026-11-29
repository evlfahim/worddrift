// WordDrift entry point — UI wiring lands in later steps.
const app = document.getElementById('app');
if (app) {
  const status = document.getElementById('status');
  if (status) status.textContent = 'WordDrift core is ready.';
}
