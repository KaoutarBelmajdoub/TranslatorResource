// src/routes/auth.routes.js
const express = require("express");
const router = express.Router();

const {
  login,
  me,
  logout
} = require("../controllers/auth.controller");

// POST /api/v1/auth/login
router.post("/login", login);

// GET /api/v1/auth/me
router.get("/me", me);
router.get("/profile", me); // alias for existing frontend call

// POST /api/v1/auth/logout
router.post("/logout", logout);

module.exports = router;
