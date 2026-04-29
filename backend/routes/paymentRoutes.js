const express = require("express");
const paymentController = require("../controllers/paymentController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.post("/create-session", asyncHandler(paymentController.createPayment));

module.exports = router;
