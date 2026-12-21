// js/auth.js
import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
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

function getFriendlyAuthError(error) {
  const code = error?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email or password.";
  }
  if (code === "auth/email-already-in-use") {
    return "This email address is already registered.";
  }
  if (code === "auth/weak-password") {
    return "Password should be at least 6 characters.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  return error?.message || "Authentication failed.";
}

// 1. Register Form Handler -> Saves user & redirects to login.html
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const statusMsg = document.getElementById("authMessage");

    try {
      if (submitBtn) submitBtn.disabled = true;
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

      await signOut(auth);

      statusMsg.textContent = "Registration successful! Redirecting to login...";
      statusMsg.style.color = "#4ade80";

      setTimeout(() => {
        window.location.href = "login.html";
      }, 900);
    } catch (error) {
      statusMsg.textContent = getFriendlyAuthError(error);
      statusMsg.style.color = "#f87171";
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// 2. Login Form Handler -> Admin goes to admin.html, User goes to dashboard.html
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const statusMsg = document.getElementById("authMessage");

    try {
      if (submitBtn) submitBtn.disabled = true;
      statusMsg.textContent = "Signing in...";
      statusMsg.style.color = "#d4af37";

      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;
      const userRef = doc(db, "users", uid);
      const userDoc = await getDoc(userRef);

      const fallbackRole = email === ADMIN_EMAIL ? "admin" : "user";
      let userData = {
        uid,
        email,
        role: fallbackRole,
        fullName: fallbackRole === "admin" ? "System Admin" : "Client User",
        phone: ""
      };

      if (userDoc.exists()) {
        const data = userDoc.data();
        userData = {
          ...userData,
          ...data,
          role: (data.role || fallbackRole).toLowerCase()
        };
      } else {
        await setDoc(userRef, {
          ...userData,
          createdAt: serverTimestamp()
        });
      }

      statusMsg.textContent = "Login successful! Opening portal...";
      statusMsg.style.color = "#4ade80";

      setTimeout(() => {
        window.location.href = userData.role === "admin" ? "admin.html" : "dashboard.html";
      }, 600);
    } catch (error) {
      statusMsg.textContent = getFriendlyAuthError(error);
      statusMsg.style.color = "#f87171";
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// 3. Route Protection Helper for dashboard.html & admin.html
export function protectPage(requiredRole, onReady) {
  let handled = false;

  onAuthStateChanged(auth, async (user) => {
    if (handled) return;

    if (!user) {
      handled = true;
      window.location.href = "login.html";
      return;
    }

    const email = (user.email || "").toLowerCase();
    const fallbackRole = email === ADMIN_EMAIL ? "admin" : "user";

    let userData = {
      uid: user.uid,
      email,
      role: fallbackRole,
      fullName: fallbackRole === "admin" ? "System Admin" : "Client User",
      phone: ""
    };

    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        userData = {
          ...userData,
          ...data,
          role: (data.role || fallbackRole).toLowerCase()
        };
      }
    } catch (err) {
      console.error("Failed to load user profile:", err);
    }

    if (requiredRole && userData.role !== requiredRole) {
      handled = true;
      window.location.href = userData.role === "admin" ? "admin.html" : "dashboard.html";
      return;
    }

    handled = true;
    if (onReady) onReady(user, userData);
  });
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function logoutUser() {
  await signOut(auth);
  window.location.href = "login.html";
}