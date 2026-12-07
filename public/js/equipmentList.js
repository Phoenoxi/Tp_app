document.addEventListener('DOMContentLoaded', () => {
  const body = document.getElementById('rows');
  const status = document.getElementById('status');
  const messages = document.getElementById('messages');
  const search = document.getElementById('search');
  const typeSelect = document.getElementById('type');

  const cell = (text) => { const td = document.createElement('td'); td.textContent = text; return td; };

  function showStatus(text) { status.textContent = text; status.classList.toggle('is-hidden', !text); }

  async function loadTypes() {
    const { ok, data } = await ui.api('GET', '/api/equipment/types');
    if (!ok) return;
    const current = typeSelect.value;
    typeSelect.replaceChildren(new Option('Tous les types', ''));
    data.forEach((t) => typeSelect.append(new Option(t, t)));
    typeSelect.value = current;
  }

  async function load() {
    showStatus('Chargement…');
    body.replaceChildren();
    const params = new URLSearchParams({ q: search.value, type: typeSelect.value });
    const { ok, data } = await ui.api('GET', `/api/equipment?${params}`);
    if (!ok) { showStatus(''); return ui.notify(messages, 'is-danger', data?.message || 'Impossible de charger les équipements.'); }
    if (data.length === 0) return showStatus('Aucun équipement ne correspond à votre recherche.');
    showStatus('');
    data.forEach((eq) => body.append(row(eq)));
  }

  function row(eq) {
    const tr = document.createElement('tr');
    tr.append(cell(eq.name), cell(eq.type), cell(eq.ip_address), cell(eq.operating_system), cell(eq.location), cell(eq.incident_count));
    const actions = document.createElement('td');
    const edit = document.createElement('a');
    edit.className = 'button is-small is-info mr-2';
    edit.href = `/equipment/${eq.id}/edit`;
    edit.textContent = 'Modifier';
    const del = document.createElement('button');
    del.className = 'button is-small is-danger';
    del.textContent = 'Supprimer';
    del.addEventListener('click', () => remove(eq, del));
    actions.append(edit, del);
    tr.append(actions);
    return tr;
  }

  async function remove(eq, button) {
    if (!confirm(`Supprimer l’équipement « ${eq.name} » ?`)) return;
    button.classList.add('is-loading');
    const { ok, status: code, data } = await ui.api('DELETE', `/api/equipment/${eq.id}`);
    button.classList.remove('is-loading');
    if (ok) {
      ui.notify(messages, 'is-success', `L’équipement « ${eq.name} » a été supprimé.`);
      await loadTypes();
      return load();
    }
    // 409 = suppression bloquée (incidents associés)
    ui.notify(messages, code === 409 ? 'is-warning' : 'is-danger', data?.message || 'La suppression a échoué.');
  }

  let timer;
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 250); });
  typeSelect.addEventListener('change', load);

  const flash = sessionStorage.getItem('flash');
  if (flash) { ui.notify(messages, 'is-success', flash); sessionStorage.removeItem('flash'); }

  loadTypes().then(load);
});