// js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBb4H1uI0cxGlwQRPfXNTBigTKpcXXQIGk",
  authDomain: "aurelia-events.firebaseapp.com",
  projectId: "aurelia-events",
  storageBucket: "aurelia-events.firebasestorage.app",
  messagingSenderId: "464561066047",
  appId: "1:464561066047:web:782e2b3cf4732cfc0de88a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);