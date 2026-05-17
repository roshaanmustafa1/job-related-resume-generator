const path = require("path");
const multer = require("multer");

const storage = multer.memoryStorage();

function pdfFileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  const isPdf =
    extension === ".pdf" && file.mimetype === "application/pdf";

  if (!isPdf) {
    const error = new Error("Only PDF files are allowed.");
    error.statusCode = 400;
    cb(error);
    return;
  }

  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const uploadSingleCurrentResume = upload.single("currentResume");

function uploadCurrentResume(req, res, next) {
  uploadSingleCurrentResume(req, res, function handleUpload(error) {
    if (error) {
      console.error("[Multer Error]", {
        message: error.message,
        code: error.code,
      });
      next(error);
      return;
    }

    console.log("[Multer] req.file:", formatUploadedFile(req.file));
    next();
  });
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
  uploadCurrentResume,
};
