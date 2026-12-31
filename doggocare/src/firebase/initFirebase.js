// src/firebase/initFirebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Read config from Vite env vars. Create a .env file with VITE_FIREBASE_* keys.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Minimal validation
const hasApiKey = typeof firebaseConfig.apiKey === 'string' && firebaseConfig.apiKey.length > 10 && !firebaseConfig.apiKey.includes('YOUR_');
if (!hasApiKey) {
  console.error('Firebase config appears missing or invalid. Set VITE_FIREBASE_API_KEY and other VITE_FIREBASE_* env vars in .env. For local dev you can set VITE_DEV_AUTH=true to bypass auth.');
}

let app = null;
let auth = null;
let db = null;
let storage = null;

if (hasApiKey) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
} else {
  // keep exports defined (null) so imports don't throw at module load time — runtime calls will fail clearly
}

export { app as default, auth, db, storage };
