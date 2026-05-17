const { generateTailoredResume } = require("../services/openRouterService");
const { extractTextFromPdf } = require("../services/pdfService");
const { buildResumePrompt } = require("../utils/resumePrompt");

async function generateResume(req, res, next) {
  try {
    console.log("[Controller] req.body:", req.body);
    console.log("[Controller] req.file:", formatUploadedFile(req.file));

    const body = req.body || {};
    const jobDescription = normalizeText(body.jobDescription);
    const currentCvText = normalizeText(body.currentCvText);
    const resumeFile = req.file;

    validateRequest({
      jobDescription,
      currentCvText,
      resumeFile,
    });

    const uploadedResumeText = resumeFile
      ? await extractTextFromPdf(resumeFile.buffer)
      : "";

    const resumeSourceText = [currentCvText, uploadedResumeText]
      .filter(Boolean)
      .join("\n\n");

    const prompt = buildResumePrompt({
      jobDescription,
      currentCvText: resumeSourceText,
    });

    const tailoredResume = await generateTailoredResume(prompt);

    res.status(200).json({
      success: true,
      data: {
        tailoredResume,
      },
    });

  } catch (error) {
    console.error("[Controller Error]", {
      message: error.message,
      statusCode: error.statusCode,
    });
    next(error);
  }
}

function validateRequest({ jobDescription, currentCvText, resumeFile }) {
  if (!jobDescription) {
    throwValidationError("jobDescription is required.");
  }

  if (!currentCvText && !resumeFile) {
    throwValidationError(
      "Either currentCvText or currentResume PDF is required."
    );
  }
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function throwValidationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  throw error;
}

function formatUploadedFile(file) {
  if (!file) {
    return null;
  }

  return {
    fieldname: file.fieldname,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  };
}

module.exports = {
  generateResume,
};
