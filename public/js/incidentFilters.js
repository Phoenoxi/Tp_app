// Page liste des incidents : filtres combinables + actions.
document.addEventListener('DOMContentLoaded', async () => {
  const body = document.getElementById('rows');
  const status = document.getElementById('status');
  const messages = document.getElementById('messages');
  const filters = {
    q: document.getElementById('f-q'),
    status: document.getElementById('f-status'),
    priority: document.getElementById('f-priority'),
    category: document.getElementById('f-category'),
    equipment_id: document.getElementById('f-equipment'),
    archived: document.getElementById('f-archived')
  };

  let opts;
  try { opts = await incidentOptions.load(); }
  catch (e) { return ui.notify(messages, 'is-danger', e.message); }

  incidentOptions.fill(filters.status, opts.statuses, 'Tous les statuts');
  incidentOptions.fill(filters.priority, opts.priorities, 'Toutes les priorités');
  incidentOptions.fill(filters.category, opts.categories, 'Toutes les catégories');
  incidentOptions.fill(filters.equipment_id, opts.equipment.map((e) => ({ code: e.id, label: e.name })), 'Tous les équipements');
  incidentOptions.flash(messages);

  const cell = (content) => {
    const td = document.createElement('td');
    if (content instanceof Node) td.append(content); else td.textContent = content;
    return td;
  };
  const showStatus = (text) => { status.textContent = text; status.classList.toggle('is-hidden', !text); };

  async function load() {
    showStatus('Chargement…');
    body.replaceChildren();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, el]) => { if (el.value) params.set(k, el.value); });
    const { ok, data } = await ui.api('GET', `/api/incidents?${params}`);
    if (!ok) { showStatus(''); return ui.notify(messages, 'is-danger', data?.message || 'Impossible de charger les incidents.'); }
    if (data.length === 0) return showStatus('Aucun incident ne correspond aux filtres choisis.');
    showStatus('');
    document.getElementById('count').textContent = `${data.length} incident(s)`;
    data.forEach((i) => body.append(row(i)));
  }

  function button(text, cls, onClick) {
    const b = document.createElement('button');
    b.className = `button is-small ${cls}`;
    b.textContent = text;
    b.addEventListener('click', () => onClick(b));
    return b;
  }
  function link(text, cls, href) {
    const a = document.createElement('a');
    a.className = `button is-small ${cls}`;
    a.href = href;
    a.textContent = text;
    return a;
  }

  function row(i) {
    const tr = document.createElement('tr');
    const title = document.createElement('a');
    title.href = `/incidents/${i.id}`;
    title.textContent = i.title;
    const titleCell = cell(title);
    if (i.archived_at) {
      const t = document.createElement('span');
      t.className = 'tag is-dark ml-2';
      t.textContent = 'Archivé';
      titleCell.append(t);
    }
    tr.append(
      cell(i.incident_date), titleCell, cell(i.equipment_name),
      cell(incidentOptions.label(opts.categories, i.category)),
      cell(incidentOptions.tag('priority', i.priority, incidentOptions.label(opts.priorities, i.priority))),
      cell(incidentOptions.tag('status', i.status, incidentOptions.label(opts.statuses, i.status))),
      cell(i.analysis_count)
    );

    const actions = document.createElement('div');
    actions.className = 'buttons are-small';
    actions.append(link('Voir', 'is-link is-light', `/incidents/${i.id}`));
    if (i.archived_at) {
      actions.append(button('Restaurer', 'is-success', (b) => restore(i, b)));
    } else {
      actions.append(link('Modifier', 'is-info', `/incidents/${i.id}/edit`));
      actions.append(button(i.analysis_count > 0 ? 'Archiver' : 'Supprimer', 'is-danger', (b) => remove(i, b)));
    }
    tr.append(cell(actions));
    return tr;
  }

  async function remove(i, b) {
    const text = i.analysis_count > 0
      ? `L’incident « ${i.title} » possède ${i.analysis_count} analyse(s) : il sera archivé (lecture seule), pas supprimé. Continuer ?`
      : `Supprimer définitivement l’incident « ${i.title} » ?`;
    if (!confirm(text)) return;
    b.classList.add('is-loading');
    const { ok, status: code, data } = await ui.api('DELETE', `/api/incidents/${i.id}`);
    b.classList.remove('is-loading');
    ui.notify(messages, ok ? 'is-success' : (code === 409 ? 'is-warning' : 'is-danger'), data?.message || 'L’opération a échoué.');
    if (ok) load();
  }

  async function restore(i, b) {
    b.classList.add('is-loading');
    const { ok, data } = await ui.api('POST', `/api/incidents/${i.id}/restore`);
    b.classList.remove('is-loading');
    ui.notify(messages, ok ? 'is-success' : 'is-danger', ok ? `L’incident « ${i.title} » a été restauré.` : (data?.message || 'La restauration a échoué.'));
    if (ok) load();
  }

  let timer;
  filters.q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 250); });
  Object.values(filters).filter((el) => el !== filters.q).forEach((el) => el.addEventListener('change', load));
  document.getElementById('reset').addEventListener('click', () => {
    Object.entries(filters).forEach(([k, el]) => { el.value = k === 'archived' ? 'active' : ''; });
    load();
  });

  load();
});