const multer = require("multer");

function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error.";

  if (error instanceof multer.MulterError) {
    statusCode = 400;
    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "PDF file must be 5MB or smaller."
        : error.message;
  }

  console.error("[Error Middleware]", {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    message,
  });

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
