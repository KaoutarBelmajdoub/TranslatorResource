const DEFAULT_OPTIONS = {
  lang: "ar-MA",
  rate: 1,
  pitch: 1,
  volume: 1,
};

const isTtsSupported = () =>
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  "SpeechSynthesisUtterance" in window;

const speak = (text, options = {}) => {
  if (!isTtsSupported()) {
    throw new Error("TTS_NOT_SUPPORTED");
  }

  const cleanText = String(text ?? "").trim();
  if (!cleanText) {
    throw new Error("EMPTY_TEXT");
  }

  const { lang, rate, pitch, volume } = { ...DEFAULT_OPTIONS, ...options };

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = lang;
  utterance.rate = typeof rate === "number" ? rate : DEFAULT_OPTIONS.rate;
  utterance.pitch = typeof pitch === "number" ? pitch : DEFAULT_OPTIONS.pitch;
  utterance.volume = typeof volume === "number" ? volume : DEFAULT_OPTIONS.volume;

  window.speechSynthesis.speak(utterance);
};

const stopSpeaking = () => {
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
};

export const TTS = {
  isTtsSupported,
  speak,
  stopSpeaking,
};
