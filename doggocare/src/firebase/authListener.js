// src/firebase/authListener.js
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./initFirebase";

let unsub = null;
export function startAuthListener(cb) {
  if (unsub) unsub();
  unsub = onAuthStateChanged(auth, user => {
    window.__DOGGO_USER__ = user || null;
    if (typeof cb === "function") cb(user || null);
  });
  return () => { if (unsub) unsub(); };
}
