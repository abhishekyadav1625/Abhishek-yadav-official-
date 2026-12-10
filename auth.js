
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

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

const status = document.getElementById("authStatus");

function showMessage(message) {
  if (status) status.textContent = message;
}

document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    await createUserWithEmailAndPassword(
      auth,
      document.getElementById("registerEmail").value.trim(),
      document.getElementById("registerPassword").value
    );
    showMessage("Account created! Please log in.");
  } catch (error) {
    showMessage(error.message);
  }
});

document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    await signInWithEmailAndPassword(
      auth,
      document.getElementById("loginEmail").value.trim(),
      document.getElementById("loginPassword").value
    );

    window.location.href = "dashboard.html";
  } catch (error) {
    showMessage("Login failed. Check your email and password.");
  }
});

document.getElementById("logoutButton")?.addEventListener("click", async () => {
  await signOut(auth);
  showMessage("Logged out successfully.");
});

