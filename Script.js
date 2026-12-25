// AY Media - Main JavaScript

// 1. Mobile Navigation
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// 2. Hindi / English Language Toggle
const languageToggle = document.getElementById("languageToggle");
let currentLanguage = "en";

function changeLanguage(language) {
  currentLanguage = language;

  document.querySelectorAll("[data-en][data-hi]").forEach(element => {
    element.innerHTML =
      language === "hi"
        ? element.dataset.hi
        : element.dataset.en;
  });

  if (languageToggle) {
    languageToggle.textContent =
      language === "en" ? "हिन्दी" : "English";
  }

  document.documentElement.lang = language;
}

if (languageToggle) {
  languageToggle.addEventListener("click", () => {
    changeLanguage(currentLanguage === "en" ? "hi" : "en");
  });
}

// 3. Current Year
const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// 4. Ishi AI - Text and Voice Helpers
window.IshiAI = {
  speak(text, language = "hi-IN") {
    if (!("speechSynthesis" in window)) {
      alert("Speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  },

  stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
};

console.log("AY Media and Ishi AI interface ready.");
