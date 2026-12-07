// Formulaire partagé par create.html et edit.html (data-mode sur <body>).
document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('incident-form');
  const messages = document.getElementById('messages');
  const submit = document.getElementById('submit');
  const editing = document.body.dataset.mode === 'edit';
  const id = editing ? location.pathname.split('/')[2] : null;
  const fields = ['title', 'description', 'incident_date', 'equipment_id', 'category', 'priority', 'status'];

  let opts;
  try { opts = await incidentOptions.load(); }
  catch (e) { form.classList.add('is-hidden'); return ui.notify(messages, 'is-danger', e.message); }

  incidentOptions.fill(form.elements.equipment_id, opts.equipment.map((e) => ({ code: e.id, label: `${e.name} (${e.type})` })), '— Choisir un équipement —');
  incidentOptions.fill(form.elements.category, opts.categories, '— Choisir une catégorie —');
  incidentOptions.fill(form.elements.priority, opts.priorities, '— Choisir une priorité —');
  incidentOptions.fill(form.elements.status, opts.statuses, null);

  if (editing) {
    const { ok, data } = await ui.api('GET', `/api/incidents/${id}`);
    if (!ok) { form.classList.add('is-hidden'); return ui.notify(messages, 'is-danger', data?.message || 'Incident introuvable.'); }
    if (data.archived_at) {
      form.classList.add('is-hidden');
      return ui.notify(messages, 'is-warning', 'Cet incident est archivé : il est en lecture seule. Restaurez-le depuis sa fiche pour le modifier.');
    }
    fields.forEach((f) => (form.elements[f].value = data[f]));
  } else {
    form.elements.incident_date.value = new Date().toISOString().slice(0, 10);
    form.elements.status.value = 'new';
  }

  function clearErrors() {
    form.querySelectorAll('.help.is-danger').forEach((p) => (p.textContent = ''));
    form.querySelectorAll('.input, .select, .textarea').forEach((i) => i.classList.remove('is-danger'));
  }
  function showErrors(errors) {
    for (const [field, msg] of Object.entries(errors)) {
      const input = form.elements[field];
      const help = form.querySelector(`[data-error="${field}"]`);
      if (input) (input.closest('.select') || input).classList.add('is-danger');
      if (help) help.textContent = msg;
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    const payload = Object.fromEntries(fields.map((f) => [f, form.elements[f].value]));
    submit.classList.add('is-loading');
    const { ok, status, data } = await ui.api(editing ? 'PUT' : 'POST', editing ? `/api/incidents/${id}` : '/api/incidents', payload);
    submit.classList.remove('is-loading');

    if (ok) {
      sessionStorage.setItem('flash', editing ? 'Incident modifié.' : 'Incident créé.');
      return (location.href = `/incidents/${data.id}`);
    }
    // Les valeurs saisies restent dans le formulaire : rien n'est perdu.
    if (status === 400 && data?.errors) { showErrors(data.errors); return ui.notify(messages, 'is-danger', data.message); }
    ui.notify(messages, status === 409 ? 'is-warning' : 'is-danger', data?.message || 'L’enregistrement a échoué.');
  });
});