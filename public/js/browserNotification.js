const browserNotification = (() => {
  function getApi() {
    return typeof Notification === 'undefined' ? null : Notification;
  }

  async function requestPermission() {
    const api = getApi();
    if (!api) return false;
    if (api.permission === 'granted') return true;
    if (api.permission !== 'default') return false;

    try {
      return (await api.requestPermission()) === 'granted';
    } catch (error) {
      console.warn('Impossible de demander la permission de notification.', error);
      return false;
    }
  }

  function show(response, incidentTitle) {
    const api = getApi();
    if (!api || api.permission !== 'granted' || response?.source !== 'ollama') return false;

    try {
      const notification = new api('Réponse Ollama reçue', {
        body: `L’analyse de « ${incidentTitle} » est disponible.`,
        tag: `ollama-analysis-${response.id}`
      });
      notification.onclick = () => {
        if (typeof window !== 'undefined') window.focus();
        notification.close();
      };
      return true;
    } catch (error) {
      console.warn('Impossible d’afficher la notification Ollama.', error);
      return false;
    }
  }

  return { requestPermission, show };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = browserNotification;
} else if (typeof window !== 'undefined') {
  window.browserNotification = browserNotification;
}
