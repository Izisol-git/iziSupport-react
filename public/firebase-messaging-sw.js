importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyAHtXsEJxhnswaSTQERqOzqOInsYmU3JDA",
  authDomain: "izisupport-backend.firebaseapp.com",
  projectId: "izisupport-backend",
  storageBucket: "izisupport-backend.firebasestorage.app",
  messagingSenderId: "823576976032",
  appId: "1:823576976032:web:d0a169d04f952c469c47c5",
  measurementId: "G-MV6ZPK8LL7"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  console.log('Received background message ', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/vite.svg'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});