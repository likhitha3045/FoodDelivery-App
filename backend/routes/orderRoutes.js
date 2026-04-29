const express = require("express");
const orderController = require("../controllers/orderController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/menu", orderController.getMenu);
router.post("/create", asyncHandler(orderController.createOrder));
router.get("/latest", asyncHandler(orderController.getLatestOrder));
router.get("/history", asyncHandler(orderController.getHistory));
router.get("/metrics", asyncHandler(orderController.getMetrics));
router.get("/:id", asyncHandler(orderController.getOrderById));
router.put("/update-status", asyncHandler(orderController.updateStatus));
router.post("/simulate", asyncHandler(orderController.simulateOrder));

module.exports = router;
