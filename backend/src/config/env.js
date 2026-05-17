const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

const env = {
  port: process.env.PORT || 5001,
  host: process.env.HOST || "127.0.0.1",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  openRouterApiKey: process.env.OPENROUTER_API_KEY,
  openRouterBaseUrl:
    process.env.OPENROUTER_BASE_URL ||
    "https://openrouter.ai/api/v1/chat/completions",
  openRouterModel: process.env.OPENROUTER_MODEL || "openrouter/free",
  openRouterHttpReferer: process.env.OPENROUTER_HTTP_REFERER,
  openRouterAppTitle: process.env.OPENROUTER_APP_TITLE || "AI Resume Tailor",
};

module.exports = env;
