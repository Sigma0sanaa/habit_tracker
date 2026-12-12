// Imported into the generated service worker (see vite.config.ts): shows the pet's reminders.
async function petIcon() {
  try {
    const hit = await (await caches.open('pet')).match('pet-icon');
    if (!hit) throw 0;
    const bytes = new Uint8Array(await hit.arrayBuffer());
    let s = '';
    for (const b of bytes) s += String.fromCharCode(b);
    return 'data:image/png;base64,' + btoa(s);
  } catch {
    return 'icon.svg';
  }
}

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data.json().data || {}; } catch { /* still show something: browsers require it */ }
  event.waitUntil(petIcon().then(icon => self.registration.showNotification(data.title || 'Habit Tracker', {
    body: data.body || '',
    icon,
    tag: 'reminder', // a newer reminder replaces the older one
    renotify: true,
  })));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = open.find(c => c.url.startsWith(self.registration.scope));
    return app ? app.focus() : self.clients.openWindow(self.registration.scope);
  })());
});
