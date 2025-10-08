import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAHtXsEJxhnswaSTQERqOzqOInsYmU3JDA",
  authDomain: "izisupport-backend.firebaseapp.com",
  projectId: "izisupport-backend",
  storageBucket: "izisupport-backend.firebasestorage.app",
  messagingSenderId: "823576976032",
  appId: "1:823576976032:web:d0a169d04f952c469c47c5",
  measurementId: "G-MV6ZPK8LL7"
};

const app = initializeApp(firebaseConfig);

const messaging = getMessaging(app);

export { messaging, getToken, onMessage };