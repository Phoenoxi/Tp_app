// Utilitaires partagés : navigation, appels API, messages.
(function () {
  async function loadNavbar() {
    const holder = document.getElementById('navbar');
    if (!holder) return;
    try {
      const res = await fetch('/partials/navbar');
      holder.innerHTML = await res.text();
      holder.querySelectorAll('[data-nav]').forEach((a) => {
        if (location.pathname.startsWith(a.dataset.nav)) a.classList.add('is-active');
      });
      // Le bandeau du haut reprend le nom de la section active.
      const active = holder.querySelector('[data-nav].is-active');
      const label = holder.querySelector('#topbar-section');
      if (active && label) label.textContent = active.textContent.trim();
    } catch (e) { /* la navigation est facultative pour le reste de la page */ }
  }

  async function api(method, url, body) {
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined
      });
      const data = res.status === 204 ? null : await res.json().catch(() => null);
      return { ok: res.ok, status: res.status, data };
    } catch (e) {
      return { ok: false, status: 0, data: { message: 'Le serveur est injoignable. Réessayez plus tard.' } };
    }
  }

  // type : is-success | is-danger | is-warning | is-info
  function notify(container, type, message) {
    container.replaceChildren();
    const box = document.createElement('div');
    box.className = `notification ${type}`;
    const close = document.createElement('button');
    close.className = 'delete';
    close.addEventListener('click', () => box.remove());
    box.append(close, document.createTextNode(message));
    container.append(box);
  }

  window.ui = { api, notify };
  document.addEventListener('DOMContentLoaded', loadNavbar);
})();