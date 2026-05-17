require("dotenv").config();
const cors = require("cors");
const express = require("express");

const env = require("./config/env");
const resumeRoutes = require("./routes/resumeRoutes");
const {
  errorHandler,
  notFoundHandler,
} = require("./middlewares/errorMiddleware");

const app = express();

app.use(function requestLogger(req, res, next) {
  console.log(`[Request] ${req.method} ${req.originalUrl}`);
  next();
});

app.use(
  cors({
    origin: env.frontendOrigin,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).send("Backend is running");
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Resume Tailor API is running.",
  });
});

app.post("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Test route working",
  });
});

app.use("/api/resume", resumeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
