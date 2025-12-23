const express = require("express");
const router = express.Router();

const { translateTextController } = require("../controllers/translation.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");


router.post("/translate", authMiddleware, translateTextController);

module.exports = router;
