const { generateDarijaTranslation } = require("../clients/gemini.client");

/**
 * Service métier :
 * - reçoit du texte en anglais
 * - appelle l’API Gemini pour obtenir la traduction en Darija (alphabet arabe)
 * - renvoie un objet structuré pour le contrôleur et le frontend
 *
 * @param {string} englishText
 * @returns {Promise<{
 *   input: string,
 *   translation: string,
 *   sourceLanguage: string,
 *   targetLanguage: string
 * }>}
 */
async function translateTextService(englishText) {
  if (!englishText || typeof englishText !== "string") {
    throw new Error("Invalid input text");
  }

  const translation = await generateDarijaTranslation(englishText);

  return {
    input: englishText,
    translation,
    sourceLanguage: "English",
    targetLanguage: "Darija (Moroccan Arabic dialect)",
  };
}

module.exports = {
  translateTextService,
};
