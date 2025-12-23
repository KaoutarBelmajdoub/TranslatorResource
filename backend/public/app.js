import { TTS } from "./utils/tts.util.js";
import { STT } from "./utils/stt.util.js";

const API_BASE_URL = "/api/v1";

const englishInput = document.getElementById("englishInput");
const translateBtn = document.getElementById("translateBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");
const resultsSection = document.getElementById("resultsSection");
const originalText = document.getElementById("originalText");
const translationText = document.getElementById("translationText");
const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");
const logoutBtn = document.getElementById("logoutBtn");
const btnReadAloud = document.getElementById("btnReadAloud");
const btnStopRead = document.getElementById("btnStopRead");
const ttsFeedback = document.getElementById("ttsFeedback");
const btnSpeak = document.getElementById("btnSpeak");
const sttFeedback = document.getElementById("sttFeedback");
const btnStopSpeak = document.getElementById("btnStopSpeak");
const btnVoiceToVoice = document.getElementById("btnVoiceToVoice");
const v2vFeedback = document.getElementById("v2vFeedback");

function showLoading() {
    loadingIndicator.classList.remove("hidden");
    errorMessage.classList.add("hidden");
    resultsSection.classList.add("hidden");
    translateBtn.disabled = true;
}

function hideLoading() {
    loadingIndicator.classList.add("hidden");
    translateBtn.disabled = false;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
    resultsSection.classList.add("hidden");
}

function showResults(data) {
    originalText.textContent = data.input;
    translationText.textContent = data.translation;
    sourceLanguage.textContent = data.sourceLanguage;
    targetLanguage.textContent = data.targetLanguage;

    errorMessage.classList.add("hidden");
    resultsSection.classList.remove("hidden");
}

async function translateText() {
    const textToTranslate = englishInput.value.trim();

    if (textToTranslate === "") {
        showError("Please enter some text to translate.");
        return;
    }

    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/translate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({ text: textToTranslate }),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `Server error: ${response.status}`);
        }

        if (result.success) {
            showResults(result.data);
        } else {
            showError(result.message || "Translation failed. Please try again.");
        }
    } catch (error) {
        console.error("Translation error:", error);
        if (error.message.includes("Failed to fetch")) {
            showError("Cannot connect to the server. Make sure your backend is running.");
        } else {
            showError(`Error: ${error.message}`);
        }
    } finally {
        hideLoading();
    }
}

translateBtn.addEventListener("click", translateText);

englishInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        translateText();
    }
});

const setTtsFeedback = (message, type = "success") => {
    if (!ttsFeedback) return;
    ttsFeedback.textContent = message;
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
        englishInput.value = transcript;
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
        englishInput.value = transcript;

        setV2vFeedback("Translating...");
        const translationResponse = await translateViaApi(transcript);
        showResults(translationResponse.data);

        const translatedText = translationResponse.data?.translation ?? "";
        if (!translatedText) {
            setV2vFeedback("No translation returned.", "error");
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
    const stoppedListening = STT.stop();
    TTS.stopSpeaking();

    btnSpeak.disabled = false;
    if (btnVoiceToVoice) {
        btnVoiceToVoice.disabled = false;
    }

    setSttFeedback("", "info");
    setV2vFeedback("", "info");
    if (stoppedListening) {
        // no visible message; just clear
    }
    // do not show stop text for TTS
});

btnReadAloud?.addEventListener("click", () => {
    try {
        if (!TTS.isTtsSupported()) {
            setTtsFeedback("Text-to-Speech is not supported in this browser.", "error");
            return;
        }

        const textToSpeak = translationText?.textContent ?? "";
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

logoutBtn?.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    try {
        await fetch("/api/v1/auth/logout", {
            method: "POST",
            credentials: "include",
        });
    } catch (err) {
        console.error("Logout error:", err);
    } finally {
        window.location.href = "/login.html";
    }
});

console.log("TranslatorResource app initialized successfully!");
console.log("Backend URL:", API_BASE_URL);
