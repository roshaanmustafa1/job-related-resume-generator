const axios = require("axios");

const env = require("../config/env");

async function generateTailoredResume(prompt) {
  if (!env.openRouterApiKey) {
    const error = new Error("OpenRouter API key is missing.");
    error.statusCode = 500;
    throw error;
  }

  try {
    const response = await axios.post(
      env.openRouterBaseUrl,
      {
        model: env.openRouterModel,
        messages: [
          {
            role: "system",
            content:
              "You create accurate, concise, ATS-friendly software engineering resumes without inventing facts. Return valid JSON only with no markdown, no tables, no HTML, and no explanation.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.35,
        max_tokens: 3000,
      },
      {
        headers: buildHeaders(),
      }
    );

    const generatedText = response.data.choices?.[0]?.message?.content;

    if (!generatedText) {
      const error = new Error("OpenRouter returned an empty response.");
      error.statusCode = 502;
      throw error;
    }

    return generatedText.trim();
  } catch (requestError) {
    const error = new Error(
      requestError.response?.data?.error?.message ||
        requestError.message ||
        "OpenRouter failed to generate the resume."
    );
    error.statusCode = requestError.response?.status || 502;
    throw error;
  }
}

function buildHeaders() {
  const headers = {
    Authorization: `Bearer ${env.openRouterApiKey}`,
    "Content-Type": "application/json",
  };

  if (env.openRouterHttpReferer) {
    headers["HTTP-Referer"] = env.openRouterHttpReferer;
  }

  if (env.openRouterAppTitle) {
    headers["X-Title"] = env.openRouterAppTitle;
  }

  return headers;
}

module.exports = {
  generateTailoredResume,
};
