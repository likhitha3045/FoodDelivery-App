const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: String,
    userId: String,
    customerName: String,
    deliveryAddress: String,
    itemName: String,
    restaurant: String,
    amount: Number,
    status: String,
    paid: { type: Boolean, default: false },
    paidAt: Date,
    lastStatusAt: Date,
    paymentMethod: String,
    receiptId: String,
  },
  { timestamps: true }
);

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
