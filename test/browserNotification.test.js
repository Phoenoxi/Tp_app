const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const browserNotification = require('../public/js/browserNotification');

const originalNotification = global.Notification;

afterEach(() => {
  if (originalNotification === undefined) delete global.Notification;
  else global.Notification = originalNotification;
});

test('demande la permission puis notifie une réponse Ollama, mais pas un résultat de secours', async () => {
  const notifications = [];
  class MockNotification {
    static permission = 'default';
    static async requestPermission() {
      MockNotification.permission = 'granted';
      return MockNotification.permission;
    }

    constructor(title, options) {
      this.title = title;
      this.options = options;
      notifications.push(this);
    }

    close() {}
  }
  global.Notification = MockNotification;

  assert.equal(await browserNotification.requestPermission(), true);
  assert.equal(browserNotification.show({ id: 8, source: 'ollama' }, 'Serveur indisponible'), true);
  assert.equal(notifications.length, 1);
  assert.equal(notifications[0].title, 'Réponse Ollama reçue');
  assert.match(notifications[0].options.body, /Serveur indisponible/);

  assert.equal(browserNotification.show({ id: 9, source: 'demo-fallback' }, 'Serveur indisponible'), false);
  assert.equal(notifications.length, 1);
});
