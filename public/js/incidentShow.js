// Fiche détaillée d'un incident.
document.addEventListener('DOMContentLoaded', async () => {
  const messages = document.getElementById('messages');
  const card = document.getElementById('details');
  const actions = document.getElementById('actions');
  const id = location.pathname.split('/')[2];

  let opts;
  try { opts = await incidentOptions.load(); }
  catch (e) { return ui.notify(messages, 'is-danger', e.message); }
  incidentOptions.flash(messages);

  const { ok, data: i } = await ui.api('GET', `/api/incidents/${id}`);
  if (!ok) return ui.notify(messages, 'is-danger', i?.message || 'Incident introuvable.');

  document.getElementById('title').textContent = i.title;
  if (i.archived_at) {
    const note = document.createElement('div');
    note.className = 'notification is-dark';
    note.textContent = `Incident archivé le ${i.archived_at.slice(0, 10)} : lecture seule, historique conservé.`;
    messages.append(note);
  }

  const rows = [
    ['Date', i.incident_date],
    ['Équipement', `${i.equipment_name} (${i.equipment_type}, ${i.equipment_ip_address})`],
    ['Catégorie', incidentOptions.label(opts.categories, i.category)],
    ['Priorité', incidentOptions.tag('priority', i.priority, incidentOptions.label(opts.priorities, i.priority))],
    ['Statut', incidentOptions.tag('status', i.status, incidentOptions.label(opts.statuses, i.status))],
    ['Analyses enregistrées', String(i.analysis_count)],
    ['Description', i.description]
  ];
  rows.forEach(([name, value]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = name;
    const td = document.createElement('td');
    if (value instanceof Node) td.append(value); else td.textContent = value;
    if (name === 'Description') td.style.whiteSpace = 'pre-wrap';
    tr.append(th, td);
    card.append(tr);
  });

  function add(el) { actions.append(el); }
  const btn = (text, cls, fn) => { const b = document.createElement('button'); b.className = `button ${cls}`; b.textContent = text; b.addEventListener('click', () => fn(b)); return b; };
  const link = (text, cls, href) => { const a = document.createElement('a'); a.className = `button ${cls}`; a.href = href; a.textContent = text; return a; };

  add(link('Retour à la liste', 'is-light', '/incidents'));
  if (i.archived_at) {
    add(btn('Restaurer', 'is-success', async (b) => {
      b.classList.add('is-loading');
      const r = await ui.api('POST', `/api/incidents/${i.id}/restore`);
      if (r.ok) { sessionStorage.setItem('flash', 'Incident restauré.'); return location.reload(); }
      b.classList.remove('is-loading');
      ui.notify(messages, 'is-danger', r.data?.message || 'La restauration a échoué.');
    }));
  } else {
    add(link('Modifier', 'is-info', `/incidents/${i.id}/edit`));
    add(btn(i.analysis_count > 0 ? 'Archiver' : 'Supprimer', 'is-danger', async (b) => {
      const text = i.analysis_count > 0
        ? `Cet incident possède ${i.analysis_count} analyse(s) : il sera archivé (lecture seule), pas supprimé. Continuer ?`
        : 'Supprimer définitivement cet incident ?';
      if (!confirm(text)) return;
      b.classList.add('is-loading');
      const r = await ui.api('DELETE', `/api/incidents/${i.id}`);
      if (r.ok) { sessionStorage.setItem('flash', r.data.message); return (location.href = '/incidents'); }
      b.classList.remove('is-loading');
      ui.notify(messages, 'is-danger', r.data?.message || 'L’opération a échoué.');
    }));
  }
});