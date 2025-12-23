const path = require("path");
require("dotenv").config();

const env = {
  port: process.env.PORT || 3000,
  sessionSecret: process.env.SESSION_SECRET || "dev_session_secret",
  usersFile: path.resolve(
    __dirname,
    "..",
    "..",
    process.env.USERS_FILE || "data/users.json"
  ),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
};

module.exports = { env };
