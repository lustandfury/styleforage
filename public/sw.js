// Service Worker for Style Forage PWA
//
// It only installs and claims its pages, so lookbooks can be added to the home screen. There is deliberately no
// fetch handler: browsers no longer need one to offer install, and a pass-through handler only slows every request
// (the worker has to start before each navigation) and turned failed requests into fake 500 errors.

self.addEventListener('install', () => {
  // Skip waiting to activate immediately
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Claim clients immediately
  event.waitUntil(clients.claim());
});
