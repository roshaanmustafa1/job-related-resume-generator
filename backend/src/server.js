const app = require("./app");
const env = require("./config/env");

const server = app.listen(env.port, env.host, () => {
  console.log(
    `AI Resume Tailor API running at http://${env.host}:${env.port}`
  );
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${env.port} is already in use. Set PORT to another value in backend/.env.`
    );
    process.exit(1);
  }

  if (error.code === "EACCES" || error.code === "EPERM") {
    console.error(
      `Cannot listen on ${env.host}:${env.port}. Check port permissions or use another PORT.`
    );
    process.exit(1);
  }

  throw error;
});
