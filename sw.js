const CACHE_NAME = 'workout-app-v1';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  // Exercise images from the original app
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/PmwFWhECYpljpnyn.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/vEhODViBnepajgDk.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/oWNWuZfoXQXRRIKY.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/pazDHKsvJdKmQlDq.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/TqiVOOEUVftXmIdM.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/HazwWRdyuyfylyQC.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/ztdUSCOoktOyJTcG.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/iTPoHNSeqInZpTgX.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/TGybVsrjrghnipno.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/GTEbVpLwNDPCSJGc.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/memYYDArNoYAfybM.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/qxUelTSeSBCsFCqH.jpg',
  'https://files.manuscdn.com/user_upload_by_module/session_file/310519663167349794/rPifoIKUqNrZAOhc.jpg',
  'https://via.placeholder.com/192x192/667eea/ffffff?text=💪',
  'https://via.placeholder.com/512x512/667eea/ffffff?text=💪'
];

// Install event - cache resources
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  console.log('Service Worker: Fetching', event.request.url);
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        if (response) {
          console.log('Service Worker: Found in cache', event.request.url);
          return response;
        }
        
        console.log('Service Worker: Fetching from network', event.request.url);
        return fetch(event.request).then(response => {
          // Don't cache invalid responses
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Clone the response for caching
          const responseToCache = response.clone();
          
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        });
      })
      .catch(() => {
        // Fallback for HTML pages when offline
        if (event.request.destination === 'document') {
          return caches.match('./index.html');
        }
      })
  );
});

// Background sync for future offline data sync
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    console.log('Service Worker: Background sync');
    // Handle background sync for workout progress
  }
});

// Handle push notifications (for future features)
self.addEventListener('push', event => {
  console.log('Service Worker: Push notification received');
  
  const options = {
    body: 'เวลาออกกำลังกายแล้ว! 💪',
    icon: 'https://via.placeholder.com/192x192/667eea/ffffff?text=💪',
    badge: 'https://via.placeholder.com/96x96/667eea/ffffff?text=💪',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'start-workout',
        title: 'เริ่มออกกำลังกาย',
        icon: 'https://via.placeholder.com/96x96/4CAF50/ffffff?text=▶'
      },
      {
        action: 'remind-later',
        title: 'เตือนภายหลัง',
        icon: 'https://via.placeholder.com/96x96/FFC107/ffffff?text=⏰'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('ตารางออกกำลังกาย 7 วัน', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
  console.log('Service Worker: Notification click', event);
  
  event.notification.close();
  
  if (event.action === 'start-workout') {
    event.waitUntil(
      clients.openWindow('/?action=start')
    );
  } else if (event.action === 'remind-later') {
    // Schedule reminder for later
    console.log('Service Worker: Reminder scheduled');
  } else {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});