import { TTS } from "./tts.util.js";
import { STT } from "./stt.util.js";

const API_BASE_URL = "http://localhost:3000/api/v1";

const inputText = document.getElementById("inputText");
const translateBtn = document.getElementById("translateBtn");
const errorDiv = document.getElementById("error");
const outputDiv = document.getElementById("output");

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const loginForm = document.getElementById("loginForm");
const loginInput = document.getElementById("login");
const passwordInput = document.getElementById("password");
const feedback = document.getElementById("feedback");
const logoutBtn = document.getElementById("logoutBtn");
const loginBtn = document.getElementById("loginBtn");
const btnReadAloud = document.getElementById("btnReadAloud");
const btnStopRead = document.getElementById("btnStopRead");
const ttsFeedback = document.getElementById("ttsFeedback");
const btnSpeak = document.getElementById("btnSpeak");
const btnStopSpeak = document.getElementById("btnStopSpeak");
const sttFeedback = document.getElementById("sttFeedback");
const btnVoiceToVoice = document.getElementById("btnVoiceToVoice");
const v2vFeedback = document.getElementById("v2vFeedback");

function showError(msg) {
  errorDiv.textContent = msg;
}

function clearError() {
  errorDiv.textContent = "";
}

function showResult(text) {
  outputDiv.textContent = text;
}

function setFeedback(message, type = "error") {
  if (!feedback) return;
  feedback.textContent = message || "";
  feedback.classList.toggle("success", type === "success");
  feedback.classList.toggle("error", type === "error");
}

const setTtsFeedback = (message, type = "success") => {
  if (!ttsFeedback) return;
  ttsFeedback.textContent = message || "";
  ttsFeedback.style.color = type === "error" ? "crimson" : "green";
  ttsFeedback.classList.remove("hidden");
};

const setSttFeedback = (message, type = "info") => {
  if (!sttFeedback) return;
  sttFeedback.textContent = message || "";
  if (type === "error") {
    sttFeedback.style.color = "crimson";
  } else if (type === "success") {
    sttFeedback.style.color = "green";
  } else {
    sttFeedback.style.color = "#4d5866";
  }
};

const setV2vFeedback = (message, type = "info") => {
  if (!v2vFeedback) return;
  v2vFeedback.textContent = message || "";
  if (type === "error") {
    v2vFeedback.style.color = "crimson";
  } else if (type === "success") {
    v2vFeedback.style.color = "green";
  } else {
    v2vFeedback.style.color = "#4d5866";
  }
};

function setLoginLoading(isLoading) {
  if (loginBtn) {
    loginBtn.disabled = isLoading;
    loginBtn.textContent = isLoading ? "Connexion..." : "Se connecter";
  }
}

function showAuth() {
  authSection?.classList.remove("hidden");
  appSection?.classList.add("hidden");
}

function showApp() {
  authSection?.classList.add("hidden");
  appSection?.classList.remove("hidden");
}

async function checkSession() {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      credentials: "include",
    });
    if (res.ok) {
      showApp();
    } else {
      showAuth();
    }
  } catch {
    showAuth();
  }
}

async function login(e) {
  e.preventDefault();
  const login = loginInput.value.trim();
  const password = passwordInput.value;

  if (!login || !password) {
    setFeedback("Veuillez saisir votre email et mot de passe.");
    return;
  }

  setLoginLoading(true);
  setFeedback("");
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ login, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data?.message || "Identifiants invalides.");
      setLoginLoading(false);
      return;
    }
    setFeedback("Connexion réussie.", "success");
    showApp();
  } catch (err) {
    console.error("Login error", err);
    setFeedback("Erreur réseau, réessayez.");
  } finally {
    setLoginLoading(false);
  }
}

async function logout() {
  logoutBtn.disabled = true;
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch (err) {
    console.error("Logout error", err);
  } finally {
    logoutBtn.disabled = false;
    showAuth();
  }
}

async function translate() {
  const text = inputText.value.trim();

  if (!text) {
    showError("Please enter some text to translate.");
    return;
  }

  clearError();
  showResult("Translating...");

  try {
    const response = await fetch(`${API_BASE_URL}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ text }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      const msg = result.message || `Server error: ${response.status}`;
      showError(msg);
      showResult("");
      return;
    }

    showResult(result.data.translation);
  } catch (error) {
    console.error("Error calling TranslatorResource API:", error);
    showError("Cannot reach backend. Is it running?");
    showResult("");
  }
}

translateBtn.addEventListener("click", translate);

inputText.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    translate();
  }
});

btnReadAloud?.addEventListener("click", () => {
  try {
    if (!TTS.isTtsSupported()) {
      setTtsFeedback("Text-to-Speech is not supported in this browser.", "error");
      return;
    }

    const textToSpeak = outputDiv?.textContent ?? "";
    TTS.speak(textToSpeak, { lang: "ar-MA" });
    setTtsFeedback("Reading translation aloud...");
  } catch (err) {
    if (err.message === "EMPTY_TEXT") {
      setTtsFeedback("No translation available to read.", "error");
    } else if (err.message === "TTS_NOT_SUPPORTED") {
      setTtsFeedback("Text-to-Speech is not supported in this browser.", "error");
    } else {
      setTtsFeedback("Unable to read the translation. Please try again.", "error");
    }
  }
});

btnStopRead?.addEventListener("click", () => {
  TTS.stopSpeaking();
  setTtsFeedback("Stopped reading.");
});

async function translateViaApi(text) {
  const response = await fetch(`${API_BASE_URL}/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ text }),
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || `Server error: ${response.status}`);
  }
  return result;
}

btnSpeak?.addEventListener("click", async () => {
  if (!STT.isSupported()) {
    setSttFeedback("Speech-to-Text is not supported in this browser.", "error");
    return;
  }

  setSttFeedback("Listening...");
  btnSpeak.disabled = true;

  try {
    const transcript = await STT.listenOnce({ lang: "en-US" });
    inputText.value = transcript;
    setSttFeedback("Captured from voice.", "success");
  } catch (err) {
    if (err.message === "STT_NOT_SUPPORTED") {
      setSttFeedback("Speech-to-Text is not supported in this browser.", "error");
    } else if (err.message === "STT_NO_MATCH") {
      setSttFeedback("No speech detected. Try again.", "error");
    } else if (err.message === "STT_ABORTED") {
      setSttFeedback("", "info");
    } else {
      setSttFeedback("Could not transcribe speech. Please try again.", "error");
    }
  } finally {
    btnSpeak.disabled = false;
  }
});

btnVoiceToVoice?.addEventListener("click", async () => {
  if (!STT.isSupported()) {
    setV2vFeedback("Speech-to-Text is not supported in this browser.", "error");
    return;
  }

  btnVoiceToVoice.disabled = true;
  setV2vFeedback("Listening...");

  try {
    const transcript = await STT.listenOnce({ lang: "en-US" });
    inputText.value = transcript;

    setV2vFeedback("Translating...");
    const translationResponse = await translateViaApi(transcript);
    showResult(translationResponse.data.translation);

    const translatedText = translationResponse.data?.translation ?? "";
    if (!translatedText) {
      setV2vFeedback("Please try again.", "error");
      return;
    }

    if (!TTS.isTtsSupported()) {
      setV2vFeedback("Text-to-Speech is not supported in this browser.", "error");
      return;
    }

    setV2vFeedback("Playing translation...");
    TTS.speak(translatedText, { lang: "ar-MA" });
    setV2vFeedback("Done.", "success");
  } catch (err) {
    if (err.message === "STT_NOT_SUPPORTED") {
      setV2vFeedback("Speech-to-Text is not supported in this browser.", "error");
    } else if (err.message === "STT_NO_MATCH") {
      setV2vFeedback("No speech detected. Try again.", "error");
    } else if (err.message === "STT_ABORTED") {
      setV2vFeedback("", "info");
    } else if (err.message === "STT_ERROR") {
      setV2vFeedback("Please try again.", "error");
    } else {
      setV2vFeedback("Please try again.", "error");
    }
  } finally {
    btnVoiceToVoice.disabled = false;
  }
});

btnStopSpeak?.addEventListener("click", () => {
  const stopped = STT.stop();
  TTS.stopSpeaking();
  btnSpeak.disabled = false;
  if (btnVoiceToVoice) {
    btnVoiceToVoice.disabled = false;
  }
  setSttFeedback("", "info");
  setV2vFeedback("", "info");
});

loginForm?.addEventListener("submit", login);
logoutBtn?.addEventListener("click", logout);

checkSession();
