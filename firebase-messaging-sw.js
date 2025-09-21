// firebase-messaging-sw.js

// Import Firebase scripts needed for messaging in service worker
importScripts('https://www.gstatic.com/firebasejs/10.5.2/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/10.5.2/firebase-messaging.js');

// Initialize Firebase app in the service worker with your config
firebase.initializeApp({
  apiKey: "AIzaSyCn55poT-Cwqc0pf3yq7ENJaFxe5LPiY1c",
  authDomain: "celma-one.firebaseapp.com",
  projectId: "celma-one",
  storageBucket: "celma-one.firebasestorage.app",
  messagingSenderId: "175778538918",
  appId: "1:175778538918:web:a2311dd94035fb8d391b67",
  measurementId: "G-L3GF1L5E82"
});

// Retrieve an instance of Firebase Messaging to handle background messages
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/firebase-logo.png' // optional - replace with your own icon path or remove this line
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
