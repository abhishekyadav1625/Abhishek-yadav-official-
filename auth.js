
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
  appId: "1:946560964126:web:789fe9466a59f17c75400f",
  measurementId: "G-XEG1MLXTJS"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const status = document.getElementById("authStatus");

function showMessage(message) {
  if (status) status.textContent = message;
}

document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    showMessage("Account created successfully!");
  } catch (error) {
    showMessage(error.message);
  }
});

document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showMessage("Login successful!");
  } catch (error) {
    showMessage("Login failed. Please check your details.");
  }
});

document.getElementById("logoutButton")?.addEventListener("click", async () => {
  await signOut(auth);
  showMessage("You have logged out.");
});

onAuthStateChanged(auth, (user) => {
  const logout = document.getElementById("logoutButton");
  if (logout) logout.hidden = !user;
  if (user) showMessage("Logged in: " + user.email);
});
