const express = require("express");

const { generateResume } = require("../controllers/resumeController");
const { uploadCurrentResume } = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post(
  "/generate",
  function logGenerateRouteHit(req, res, next) {
    console.log("[Route] POST /api/resume/generate hit");
    next();
  },
  uploadCurrentResume,
  generateResume
);

module.exports = router;
