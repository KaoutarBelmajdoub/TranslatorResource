const { translateTextService } = require("../services/translation.service");
const { sendSuccess, sendError } = require("../utils/response.util");

/**
 * POST /api/v1/translate
 * Body: { text }
 * Protected route (auth.middleware)
 */
async function translateTextController(req, res) {
  try {
    const { text } = req.body;

    // Validation d'entrée
    if (!text || typeof text !== "string" || text.trim() === "") {
      return sendError(res, "Text is required for translation", 400);
    }

    // (Optionnel mais pro) utilisateur connecté
    // const user = req.session.user;

    const result = await translateTextService(text.trim());

    return sendSuccess(res, result, "Translation successful", 200);
  } catch (error) {
    console.error("Translation controller error:", error);

    return sendError(
      res,
      "Unable to translate text right now",
      500
    );
  }
}

module.exports = {
  translateTextController,
};
