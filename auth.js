import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDolF__Pg5hKMUk8bqkilt37OWocEuyD2g",
  authDomain: "abhishek-yadav-platform.firebaseapp.com",
  projectId: "abhishek-yadav-platform",
  storageBucket: "abhishek-yadav-platform.firebasestorage.app",
  messagingSenderId: "946560964126",
  appId: "1:946560964126:web:789fe9466a59f17c75400f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const status = document.getElementById("authStatus");

function showMessage(message) {
  if (status) status.textContent = message;
}

// Automatically create profile if it does not exist
async function ensureUserProfile(user) {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return;
  }

  const emailName = (user.email || "member")
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  const username =
    (emailName || "member") + "_" + user.uid.slice(-5);

  await setDoc(userRef, {
    uid: user.uid,
    name: user.displayName || emailName || "AY Media Member",
    email: user.email || "",
    username: username,
    bio: "Welcome to my AY Media universe!",
    photoURL: "",
    music: "",
    gaming: "",
    travel: "",
    interests: [],
    achievements: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

// Registration
document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    showMessage("Creating your AY Media account...");

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      document.getElementById("registerEmail").value.trim(),
      document.getElementById("registerPassword").value
    );

    await ensureUserProfile(userCredential.user);

    showMessage("Account and Profile created successfully!");

    window.location.href = "dashboard.html";

  } catch (error) {
    showMessage(error.message);
  }
});

// Login
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    showMessage("Logging in...");

    const userCredential = await signInWithEmailAndPassword(
      auth,
      document.getElementById("loginEmail").value.trim(),
      document.getElementById("loginPassword").value
    );

    await ensureUserProfile(userCredential.user);

    showMessage("Welcome to AY Media!");

    window.location.href = "dashboard.html";

  } catch (error) {
    showMessage("Login failed: " + error.message);
  }
});

// Logout
document.getElementById("logoutButton")?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (error) {
    showMessage(error.message);
  }
});
