// Listes de valeurs (catégories, priorités, statuts, équipements) chargées depuis le serveur.
(function () {
  let cache;

  async function load() {
    if (cache) return cache;
    const { ok, data } = await ui.api('GET', '/api/incidents/options');
    if (!ok) throw new Error(data?.message || 'Impossible de charger les listes de valeurs.');
    cache = data;
    return data;
  }

  function label(list, code) {
    const found = list.find((x) => x.code === code);
    return found ? found.label : code;
  }

  // items : [{ code, label }]; placeholder null = pas d'option vide
  function fill(select, items, placeholder) {
    select.replaceChildren();
    if (placeholder !== null) select.append(new Option(placeholder, ''));
    items.forEach((i) => select.append(new Option(i.label, i.code)));
  }

  const COLORS = {
    priority: { low: 'is-success', medium: 'is-warning', high: 'is-danger' },
    status: { new: 'is-info', investigating: 'is-warning', resolved: 'is-success' }
  };
  function tag(kind, code, text) {
    const span = document.createElement('span');
    span.className = `tag ${(COLORS[kind] && COLORS[kind][code]) || 'is-light'}`;
    span.textContent = text;
    return span;
  }

  function flash(container) {
    const msg = sessionStorage.getItem('flash');
    if (msg) { ui.notify(container, 'is-success', msg); sessionStorage.removeItem('flash'); }
  }

  window.incidentOptions = { load, label, fill, tag, flash };
})();