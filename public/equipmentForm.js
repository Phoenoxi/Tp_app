// Formulaire partagé par create.html et edit.html (data-mode sur <body>).
document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('equipment-form');
  const messages = document.getElementById('messages');
  const submit = document.getElementById('submit');
  const editing = document.body.dataset.mode === 'edit';
  const id = editing ? location.pathname.split('/')[2] : null;
  const fields = ['name', 'type', 'ip_address', 'operating_system', 'location'];

  function clearErrors() {
    form.querySelectorAll('.help.is-danger').forEach((p) => (p.textContent = ''));
    form.querySelectorAll('.input').forEach((i) => i.classList.remove('is-danger'));
  }
  function showErrors(errors) {
    for (const [field, msg] of Object.entries(errors)) {
      const input = form.elements[field];
      const help = form.querySelector(`[data-error="${field}"]`);
      if (input) input.classList.add('is-danger');
      if (help) help.textContent = msg;
    }
  }

  if (editing) {
    const { ok, data } = await ui.api('GET', `/api/equipment/${id}`);
    if (!ok) { form.classList.add('is-hidden'); return ui.notify(messages, 'is-danger', data?.message || 'Équipement introuvable.'); }
    fields.forEach((f) => (form.elements[f].value = data[f]));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    const payload = Object.fromEntries(fields.map((f) => [f, form.elements[f].value]));
    submit.classList.add('is-loading');
    const { ok, status, data } = await ui.api(editing ? 'PUT' : 'POST', editing ? `/api/equipment/${id}` : '/api/equipment', payload);
    submit.classList.remove('is-loading');

    if (ok) {
      sessionStorage.setItem('flash', editing ? 'Équipement modifié.' : 'Équipement ajouté.');
      return (location.href = '/equipment');
    }
    if (status === 400 && data?.errors) { showErrors(data.errors); return ui.notify(messages, 'is-danger', data.message); }
    ui.notify(messages, 'is-danger', data?.message || 'L’enregistrement a échoué.');
  });
});