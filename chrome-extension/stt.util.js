let activeRecognizer = null;
let activeAborted = false;
let settled = false;

const getRecognizer = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SpeechRecognition ? new SpeechRecognition() : null;
};

export const STT = {
  isSupported() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  listenOnce({ lang = "en-US" } = {}) {
    return new Promise((resolve, reject) => {
      if (activeRecognizer) {
        activeAborted = true;
        activeRecognizer.abort();
      }

      const recognizer = getRecognizer();
      if (!recognizer) {
        reject(new Error("STT_NOT_SUPPORTED"));
        return;
      }

      activeRecognizer = recognizer;
      activeAborted = false;
      settled = false;

      recognizer.lang = lang;
      recognizer.interimResults = false;
      recognizer.maxAlternatives = 1;

      const cleanUp = () => {
        recognizer.onresult = null;
        recognizer.onnomatch = null;
        recognizer.onerror = null;
        recognizer.onend = null;
        activeRecognizer = null;
        activeAborted = false;
      };

      recognizer.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
        cleanUp();
        settled = true;
        if (transcript) {
          resolve(transcript);
        } else {
          reject(new Error("STT_NO_MATCH"));
        }
      };

      recognizer.onnomatch = () => {
        cleanUp();
        settled = true;
        reject(new Error("STT_NO_MATCH"));
      };

      recognizer.onerror = () => {
        cleanUp();
        settled = true;
        reject(new Error("STT_ERROR"));
      };

      recognizer.onend = () => {
        const wasAborted = activeAborted;
        cleanUp();
        if (!settled && wasAborted) {
          settled = true;
          reject(new Error("STT_ABORTED"));
        }
      };

      recognizer.start();
    });
  },

  stop() {
    if (!activeRecognizer) return false;
    activeAborted = true;
    activeRecognizer.abort();
    return true;
  },
};
