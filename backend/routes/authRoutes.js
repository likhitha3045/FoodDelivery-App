const express = require("express");
const authController = require("../controllers/authController");

const router = express.Router();

router.post("/demo-login", authController.demoLogin);

module.exports = router;
