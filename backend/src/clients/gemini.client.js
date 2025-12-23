const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing in environment variables");
}

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_MODEL = "models/gemini-2.5-flash";

/**
 * Calls Gemini API to translate English text into Moroccan Arabic (Darija)
 * using Arabic script only.
 *
 * @param {string} englishText
 * @returns {Promise<string>} Darija translation (Arabic script)
 */
async function generateDarijaTranslation(englishText) {
  if (!englishText || typeof englishText !== "string") {
    throw new Error("Invalid input text for translation");
  }

  const prompt = `
You are an assistant that translates English into Moroccan Arabic dialect (Darija) using ARABIC script only.

Rules:
- Translate into natural, everyday Darija.
- Use Arabic script only (no Latin characters).
- Preserve meaning, tone and politeness.
- Do NOT add explanations, comments, labels or repetitions.
- Return ONLY the translation.

English text:
"${englishText}"
`.trim();

  const url = `${GEMINI_BASE_URL}/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Gemini API error:", errorText);
    throw new Error(`Gemini API returned status ${response.status}`);
  }

  const data = await response.json();

  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];

  const translation = parts
    .map((p) => p.text || "")
    .join("\n")
    .trim();

  if (!translation) {
    throw new Error("No translation returned by Gemini API");
  }

  return translation;
}

module.exports = {
  generateDarijaTranslation,
};
