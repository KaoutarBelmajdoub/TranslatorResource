require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const session = require("express-session");

const { env } = require("./src/config/env");
const authRoutes = require("./src/routes/auth.routes");
const translationRoutes = require("./src/routes/translation.routes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(
  session({
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // set true behind HTTPS
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

// Serve the frontend (public folder)
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1", translationRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "UP",
    service: "TranslatorResource",
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = env.port;
app.listen(PORT, () => {
  console.log(`TranslatorResource backend running on http://localhost:${PORT}`);
});
