// js/auth.js
import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

const ADMIN_EMAIL = "admin@gmail.com";

// 1. Register Form Handler -> Saves user & redirects to login.html
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const statusMsg = document.getElementById("authMessage");

    try {
      statusMsg.textContent = "Creating account...";
      statusMsg.style.color = "#d4af37";

      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCred.user;
      const role = email === ADMIN_EMAIL ? "admin" : "user";

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        fullName,
        phone,
        email,
        role,
        createdAt: serverTimestamp()
      });

      // Sign out so user logs in cleanly via login.html
      await signOut(auth);

      statusMsg.textContent = "Registration successful! Redirecting to login...";
      statusMsg.style.color = "#4ade80";

      setTimeout(() => {
        window.location.href = "login.html";
      }, 900);
    } catch (error) {
      statusMsg.textContent = error.message;
      statusMsg.style.color = "#f87171";
    }
  });
}

// 2. Login Form Handler -> Admin goes to admin.html, User goes to dashboard.html
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const statusMsg = document.getElementById("authMessage");

    try {
      statusMsg.textContent = "Signing in...";
      statusMsg.style.color = "#d4af37";

      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;
      const userRef = doc(db, "users", uid);
      const userDoc = await getDoc(userRef);

      let role = email === ADMIN_EMAIL ? "admin" : "user";
      let userData = {
        uid,
        email,
        role,
        fullName: email === ADMIN_EMAIL ? "System Admin" : "Client User",
        phone: ""
      };

      if (userDoc.exists()) {
        userData = { ...userData, ...userDoc.data() };
        role = userData.role || role;
      } else {
        // If admin@gmail.com was created directly in Firebase Auth, ensure Firestore doc exists
        await setDoc(userRef, {
          ...userData,
          createdAt: serverTimestamp()
        });
      }

      statusMsg.textContent = "Login successful! Opening dashboard...";
      statusMsg.style.color = "#4ade80";

      setTimeout(() => {
        window.location.href = role === "admin" ? "admin.html" : "dashboard.html";
      }, 600);
    } catch (error) {
      statusMsg.textContent = error.message;
      statusMsg.style.color = "#f87171";
    }
  });
}

// 3. Route Protection Helper for dashboard.html & admin.html
export function protectPage(requiredRole, onReady) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    const email = (user.email || "").toLowerCase();
    const fallbackRole = email === ADMIN_EMAIL ? "admin" : "user";
    const userDoc = await getDoc(doc(db, "users", user.uid));

    const userData = userDoc.exists()
      ? { role: fallbackRole, ...userDoc.data() }
      : {
          uid: user.uid,
          email,
          role: fallbackRole,
          fullName: fallbackRole === "admin" ? "System Admin" : "Client User",
          phone: ""
        };

    if (requiredRole && userData.role !== requiredRole) {
      window.location.href = userData.role === "admin" ? "admin.html" : "dashboard.html";
      return;
    }

    if (onReady) onReady(user, userData);
  });
}

export async function logoutUser() {
  await signOut(auth);
  window.location.href = "login.html";
}