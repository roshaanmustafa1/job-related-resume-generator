const { PDFParse } = require("pdf-parse");

async function extractTextFromPdf(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    const error = new Error("Valid PDF buffer is required.");
    error.statusCode = 400;
    throw error;
  }

  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    const text = result.text ? result.text.trim() : "";

    if (!text) {
      const error = new Error("Could not extract text from the uploaded PDF.");
      error.statusCode = 400;
      throw error;
    }

    return text;
  } finally {
    await parser.destroy();
  }
}

module.exports = {
  extractTextFromPdf,
};
