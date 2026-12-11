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

  const analysisForm = document.getElementById('analysis-form');
  const analysisHistory = document.getElementById('analysis-history');
  const analyseButton = document.getElementById('analyse-button');

  incidentOptions.fill(analysisForm.elements.initial_category, opts.categories, '— Choisir une catégorie —');
  incidentOptions.fill(analysisForm.elements.initial_priority, opts.priorities, '— Choisir une priorité —');
  analysisForm.elements.initial_category.value = i.category;
  analysisForm.elements.initial_priority.value = i.priority;

  if (i.archived_at) {
    analysisForm.classList.add('is-hidden');
  }

  function formatAnalysis(a) {
    const box = document.createElement('div');
    box.className = 'box';
    const heading = document.createElement('h3');
    heading.className = 'title is-6';
    heading.textContent = `${new Date(a.performed_at).toLocaleString('fr-CA')} — ${a.ai_status === 'succeeded' ? 'Réussie' : a.ai_status === 'failed' ? 'Échouée' : 'En attente'}`;
    box.append(heading);

    const initial = document.createElement('p');
    initial.textContent = `Choix initial : ${incidentOptions.label(opts.categories, a.initial_category)} / ${incidentOptions.label(opts.priorities, a.initial_priority)}. ${a.initial_justification}`;
    box.append(initial);

    if (a.ai_status === 'succeeded') {
      const suggestion = document.createElement('p');
      suggestion.textContent = `Suggestion IA : ${incidentOptions.label(opts.categories, a.ai_category)} / ${incidentOptions.label(opts.priorities, a.ai_priority)}. ${a.ai_justification}`;
      box.append(suggestion);

      const comparison = document.createElement('table');
      comparison.className = 'table is-fullwidth is-narrow';
      comparison.innerHTML = '<thead><tr><th>Élément</th><th>Choix initial</th><th>Suggestion IA</th><th>Comparaison</th></tr></thead><tbody></tbody>';
      const comparisonBody = comparison.querySelector('tbody');
      [
        ['Catégorie', incidentOptions.label(opts.categories, a.initial_category), incidentOptions.label(opts.categories, a.ai_category), a.category_agreement ? 'Identique' : 'Différente'],
        ['Priorité', incidentOptions.label(opts.priorities, a.initial_priority), incidentOptions.label(opts.priorities, a.ai_priority), a.priority_agreement ? 'Identique' : 'Différente']
      ].forEach(([element, initial, suggestionText, agreement]) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${element}</td><td>${initial}</td><td>${suggestionText}</td><td>${agreement}</td>`;
        comparisonBody.append(tr);
      });
      box.append(comparison);

      if (a.ai_causes?.length) {
        const causes = document.createElement('p');
        causes.textContent = `Causes possibles : ${a.ai_causes.join(' • ')}`;
        box.append(causes);
      }
      if (a.ai_checks?.length) {
        const checks = document.createElement('p');
        checks.textContent = `Vérifications : ${a.ai_checks.join(' • ')}`;
        box.append(checks);
      }

      if (a.context_snapshot) {
        const context = document.createElement('p');
        context.className = 'is-size-7';
        context.textContent = `Contexte historique : ${a.context_snapshot.incident?.title || i.title} — ${a.context_snapshot.incident?.description || i.description}`;
        box.append(context);
      }

      if (a.final_category && a.final_priority && a.final_justification) {
        const final = document.createElement('p');
        final.className = 'has-text-weight-semibold';
        final.textContent = `Décision finale : ${incidentOptions.label(opts.categories, a.final_category)} / ${incidentOptions.label(opts.priorities, a.final_priority)}. ${a.final_justification}`;
        box.append(final);
      } else if (!i.archived_at) {
        const finalForm = document.createElement('form');
        finalForm.className = 'box has-background-grey-lighter has-text-dark';
        finalForm.innerHTML = `
          <h4 class="title is-6 has-text-dark">Décision finale indépendante</h4>
          <div class="columns">
            <div class="column">
              <label class="label has-text-dark" for="final-category-${a.id}">Catégorie finale</label>
              <div class="control"><div class="select is-fullwidth"><select class="has-text-dark" id="final-category-${a.id}" name="final_category"></select></div></div>
            </div>
            <div class="column">
              <label class="label has-text-dark" for="final-priority-${a.id}">Priorité finale de l’incident</label>
              <div class="control"><div class="select is-fullwidth"><select class="has-text-dark" id="final-priority-${a.id}" name="final_priority"></select></div></div>
            </div>
          </div>
          <div class="field">
            <label class="label has-text-dark" for="incident-status-${a.id}">Statut de l’incident</label>
            <div class="control"><div class="select is-fullwidth"><select class="has-text-dark" id="incident-status-${a.id}" name="incident_status"></select></div></div>
          </div>
          <div class="field">
            <label class="label has-text-dark" for="final-review-${a.id}">Cas de revue (optionnel)</label>
            <div class="control"><div class="select is-fullwidth"><select class="has-text-dark" id="final-review-${a.id}" name="review_case">
              <option value="">Aucun</option>
              <option value="accepted">Recommandation acceptée</option>
              <option value="corrected">Recommandation corrigée ou rejetée</option>
              <option value="uncertain">Incertitude</option>
            </select></div></div>
          </div>
          <div class="field">
            <label class="label has-text-dark" for="final-justification-${a.id}">Justification finale</label>
            <div class="control"><textarea class="textarea has-text-dark" id="final-justification-${a.id}" name="final_justification" rows="3" maxlength="2000"></textarea></div>
          </div>
          <p class="help is-danger" data-final-error></p>
          <button class="button is-link" type="submit">Enregistrer la décision finale</button>
        `;
        incidentOptions.fill(finalForm.elements.final_category, opts.categories);
        incidentOptions.fill(finalForm.elements.final_priority, opts.priorities);
        incidentOptions.fill(finalForm.elements.incident_status, opts.statuses);
        finalForm.elements.final_category.value = a.initial_category;
        finalForm.elements.final_priority.value = a.initial_priority;
        finalForm.elements.incident_status.value = 'resolved';

        const keepButton = document.createElement('button');
        keepButton.type = 'button';
        keepButton.className = 'button is-light mr-2';
        keepButton.textContent = 'Conserver les choix initiaux';
        keepButton.addEventListener('click', () => {
          finalForm.elements.final_category.value = a.initial_category;
          finalForm.elements.final_priority.value = a.initial_priority;
        });
        const acceptButton = document.createElement('button');
        acceptButton.type = 'button';
        acceptButton.className = 'button is-success mr-2';
        acceptButton.textContent = 'Accepter la suggestion IA';
        acceptButton.addEventListener('click', () => {
          finalForm.elements.final_category.value = a.ai_category;
          finalForm.elements.final_priority.value = a.ai_priority;
        });
        finalForm.insertBefore(keepButton, finalForm.querySelector('[data-final-error]'));
        finalForm.insertBefore(acceptButton, finalForm.querySelector('[data-final-error]'));

        finalForm.addEventListener('submit', async (event) => {
          event.preventDefault();
          const submit = finalForm.querySelector('button[type="submit"]');
          submit.classList.add('is-loading');
          const payload = {
            final_category: finalForm.elements.final_category.value,
            final_priority: finalForm.elements.final_priority.value,
            incident_status: finalForm.elements.incident_status.value,
            final_justification: finalForm.elements.final_justification.value,
            review_case: finalForm.elements.review_case.value
          };
          const r = await ui.api('PUT', `/api/incidents/${i.id}/analyses/${a.id}/final`, payload);
          submit.classList.remove('is-loading');
          if (r.ok) {
            sessionStorage.setItem('flash', 'Décision finale et incident mis à jour.');
            location.reload();
          } else {
            finalForm.querySelector('[data-final-error]').textContent =
              r.data?.errors?.final_justification || r.data?.errors?.final_category || r.data?.errors?.final_priority || r.data?.errors?.incident_status || r.data?.message || 'Décision finale refusée.';
          }
        });
        box.append(finalForm);
      }
    } else if (a.ai_status === 'failed') {
      const fallback = a.ai_response?.source === 'demo-fallback';
      const warning = document.createElement('p');
      warning.textContent = fallback
        ? 'Appel Ollama indisponible. Réponse de démonstration enregistrée dans cette analyse.'
        : 'Appel Ollama échoué. Les données initiales ont été conservées.';
      box.append(warning);
    }
    return box;
  }

  async function loadHistory() {
    const r = await ui.api('GET', `/api/incidents/${i.id}/analyses`);
    if (!r.ok) return ui.notify(messages, 'is-danger', r.data?.message || 'Impossible de charger l’historique.');
    analysisHistory.replaceChildren();
    if (!r.data.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Aucune analyse enregistrée.';
      analysisHistory.append(empty);
      return;
    }
    r.data.forEach((a) => analysisHistory.append(formatAnalysis(a)));
  }

  analysisForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    analysisForm.querySelectorAll('[data-analysis-error]').forEach((p) => { p.textContent = ''; });
    analyseButton.classList.add('is-loading');
    const payload = {
      initial_category: analysisForm.elements.initial_category.value,
      initial_priority: analysisForm.elements.initial_priority.value,
      initial_justification: analysisForm.elements.initial_justification.value
    };
    const notificationPermission = await browserNotification.requestPermission();
    const r = await ui.api('POST', `/api/incidents/${i.id}/analyses`, payload);
    analyseButton.classList.remove('is-loading');

    if (r.ok) {
      ui.notify(messages, 'is-success', 'Analyse IA enregistrée avec succès.');
      if (notificationPermission) browserNotification.show(r.data, i.title);
      i.analysis_count = String(Number(i.analysis_count) + 1);
      await loadHistory();
      return;
    }
    if (r.status === 400 && r.data?.errors) {
      for (const [field, message] of Object.entries(r.data.errors)) {
        const help = analysisForm.querySelector(`[data-analysis-error="${field}"]`);
        if (help) help.textContent = message;
      }
      return;
    }
    ui.notify(messages, 'is-warning', r.data?.message || 'L’analyse IA a échoué.');
    if (r.data?.analysis) await loadHistory();
  });

  loadHistory();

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