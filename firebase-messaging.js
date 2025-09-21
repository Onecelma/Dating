import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-app.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyCn55poT-Cwqc0pf3yq7ENJaFxe5LPiY1c",
  authDomain: "celma-one.firebaseapp.com",
  projectId: "celma-one",
  storageBucket: "celma-one.firebasestorage.app",
  messagingSenderId: "175778538918",
  appId: "1:175778538918:web:a2311dd94035fb8d391b67",
  measurementId: "G-L3GF1L5E82"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// Register service worker (call this once when your app loads)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/firebase-messaging-sw.js')
    .then(registration => {
      console.log('Service Worker registered:', registration);
    })
    .catch(err => console.error('Service Worker registration failed:', err));
}

// Function to request permission and get FCM token
async function requestNotificationPermission() {
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    const registration = await navigator.serviceWorker.ready;
    const token = await getToken(messaging, {
      vapidKey: 'BA9E30AoZ0WZmElrKiHkJW_TMOWJtO6ECFeawmau3SypBwN5aRIw4WF-Y8LhF55GVypr_JRrnteoxIFLbT_tqhI',
      serviceWorkerRegistration: registration,
    });
    console.log('FCM Token:', token);
    // Send this token to your server to send notifications to this user
  } else {
    console.log('Notification permission denied');
  }
}

// Call this function somewhere in your app, e.g., after user logs in
requestNotificationPermission();

// Handle incoming foreground messages
onMessage(messaging, (payload) => {
  console.log('Foreground message received:', payload);
  // Show notification UI or update app state here
});
