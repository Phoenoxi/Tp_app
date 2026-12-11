// Le serveur calcule les statistiques (SQL); ce script ne fait que les présenter.
document.addEventListener('DOMContentLoaded', () => {
  const messages = document.getElementById('messages');
  const loading = document.getElementById('loading');
  const content = document.getElementById('content');
  const refresh = document.getElementById('refresh');

  const STATUS_COLORS = { new: '#3e8ed0', investigating: '#ffb70f', resolved: '#48c78e' };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Carte « chiffre + libellé » (colonne Bulma)
  function statCard(value, label, opts = {}) {
    const col = el('div', `column ${opts.size || 'is-3'}`);
    const box = el('div', 'box has-text-centered');
    box.append(el('p', `title is-2 ${opts.color || ''}`, String(value)), el('p', 'heading', label));
    if (opts.note) box.append(el('p', 'is-size-7 has-text-grey', opts.note));
    col.append(box);
    return col;
  }

  // Une ligne « libellé — barre de progression — nombre »
  function barRow(label, count, max, color) {
    const row = el('div', 'columns is-mobile is-vcentered is-gapless mb-2');
    const l = el('div', 'column is-5', label);
    const mid = el('div', 'column is-5 px-2');
    const progress = el('progress', `progress ${color} mb-0`, `${count}`);
    progress.value = count;
    progress.max = Math.max(max, 1);
    progress.setAttribute('aria-label', `${label} : ${count}`);
    mid.append(progress);
    const n = el('div', 'column is-2 has-text-right has-text-weight-bold', String(count));
    row.append(l, mid, n);
    return row;
  }

  function renderBars(container, items, color) {
    container.replaceChildren();
    const max = Math.max(...items.map((i) => i.count));
    items.forEach((i) => container.append(barRow(i.label, i.count, max, color)));
  }

  // Graphique en anneau en CSS pur (conic-gradient), construit avec le DOM.
  function renderDonut(statuses, total) {
    const donut = document.getElementById('donut');
    const legend = document.getElementById('donut-legend');
    donut.replaceChildren();
    legend.replaceChildren();
    donut.style.cssText = 'width:140px;height:140px;flex:none;border-radius:50%;position:relative;';

    if (total === 0) {
      donut.style.background = 'var(--bulma-border, #dbdbdb)';
    } else {
      let angle = 0;
      const stops = statuses.filter((s) => s.count > 0).map((s) => {
        const start = angle;
        angle += (s.count / total) * 360;
        return `${STATUS_COLORS[s.code]} ${start}deg ${angle}deg`;
      });
      donut.style.background = `conic-gradient(${stops.join(', ')})`;
    }
    const hole = el('div', 'is-flex is-flex-direction-column is-justify-content-center is-align-items-center');
    hole.style.cssText = 'position:absolute;inset:26px;border-radius:50%;background:var(--bulma-scheme-main, #fff);';
    hole.append(el('strong', 'is-size-4', String(total)), el('span', 'is-size-7 has-text-grey', 'actifs'));
    donut.append(hole);

    statuses.forEach((s) => {
      const li = el('li', 'mb-1');
      const dot = el('span', '');
      dot.style.cssText = `display:inline-block;width:.8rem;height:.8rem;border-radius:50%;margin-right:.5rem;background:${STATUS_COLORS[s.code]};`;
      li.append(dot, document.createTextNode(`${s.label} : ${s.count}`));
      legend.append(li);
    });
  }

  // Bloc d'un indicateur d'accord : taux, accords, désaccords
  function agreementBlock(title, data, size) {
    const col = el('div', `column ${size}`);
    const box = el('div', 'box');
    box.append(el('h3', 'title is-6', title));
    if (data.compared === 0) {
      box.append(el('p', 'has-text-grey', 'Aucune analyse réussie à comparer.'));
      col.append(box);
      return col;
    }
    box.append(el('p', 'title is-3 has-text-success', `${data.rate} %`));
    const progress = el('progress', 'progress is-success mb-3', `${data.rate}%`);
    progress.value = data.rate;
    progress.max = 100;
    progress.setAttribute('aria-label', `${title} : ${data.rate} %`);
    box.append(progress);
    const level = el('div', 'level is-mobile mb-0');
    const item = (heading, value, color) => {
      const wrap = el('div', 'level-item has-text-centered');
      const inner = el('div');
      inner.append(el('p', 'heading', heading), el('p', `title is-4 ${color}`, String(value)));
      wrap.append(inner);
      return wrap;
    };
    level.append(item('Accords', data.agree, 'has-text-success'), item('Désaccords', data.disagree, 'has-text-danger'));
    box.append(level);
    col.append(box);
    return col;
  }

  function render(stats) {
    const { incidents, analyses, agreement } = stats;
    const [nw, inv, res] = incidents.by_status;

    const cards = document.getElementById('status-cards');
    cards.replaceChildren(
      statCard(incidents.total, 'Incidents actifs', { note: `${incidents.archived} archivé(s) non compté(s)` }),
      statCard(nw.count, nw.label, { color: 'has-text-info' }),
      statCard(inv.count, inv.label, { color: 'has-text-warning-dark' }),
      statCard(res.count, res.label, { color: 'has-text-success' })
    );
    renderDonut(incidents.by_status, incidents.total);
    renderBars(document.getElementById('by-category'), incidents.by_category, 'is-link');
    renderBars(document.getElementById('by-priority'), incidents.by_priority, 'is-warning');

    document.getElementById('analysis-cards').replaceChildren(
      statCard(analyses.performed, 'Analyses IA effectuées', { size: 'is-4', color: 'has-text-link', note: 'analyses réussies et enregistrées' }),
      statCard(analyses.failed, 'Analyses échouées', { size: 'is-4', note: 'non comptées dans les accords' }),
      statCard(analyses.pending, 'Analyses en cours', { size: 'is-4', note: 'appel IA non terminé' })
    );

    document.getElementById('agreement').replaceChildren(
      agreementBlock('Accord sur la catégorie', agreement.category, 'is-4'),
      agreementBlock('Accord sur la priorité', agreement.priority, 'is-4'),
      agreementBlock('Accord complet (catégorie ET priorité)', agreement.full, 'is-4')
    );

    document.getElementById('updated').textContent = `Données lues dans la base à ${new Date(stats.generated_at).toLocaleTimeString('fr-CA')}`;
  }

  async function load() {
    refresh.classList.add('is-loading');
    const { ok, data } = await ui.api('GET', '/api/dashboard');
    refresh.classList.remove('is-loading');
    loading.classList.add('is-hidden');
    if (!ok) {
      content.classList.add('is-hidden');
      return ui.notify(messages, 'is-danger', data?.message || 'Impossible de charger les statistiques.');
    }
    messages.replaceChildren();
    render(data);
    content.classList.remove('is-hidden');
  }

  refresh.addEventListener('click', load);
  load();
});