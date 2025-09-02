// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Config copy dari Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCwc-kocYWC11CW2BSVj1--ZrofV8XQG6c",
  authDomain: "stock-opname-alat.firebaseapp.com",
  projectId: "stock-opname-alat",
  storageBucket: "stock-opname-alat.firebasestorage.app",
  messagingSenderId: "447242676286",
  appId: "1:447242676286:web:ae9ff24a2784596d2c896f",
  measurementId: "G-EPP5HGMLVS"
};

// Init Firebase
const app = initializeApp(firebaseConfig);

// Export service supaya bisa dipakai di seluruh app
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
