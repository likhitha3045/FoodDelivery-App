const mongoose = require("mongoose");
const Order = require("../models/Order");
const store = require("./store");

function usingMongo() {
  return mongoose.connection.readyState === 1;
}

function serialize(order) {
  if (!order) {
    return null;
  }

  const plain = typeof order.toObject === "function" ? order.toObject() : order;

  return {
    ...plain,
    orderId: plain.orderId,
    createdAt: plain.createdAt?.toISOString?.() || plain.createdAt,
    paidAt: plain.paidAt?.toISOString?.() || plain.paidAt,
    lastStatusAt: plain.lastStatusAt?.toISOString?.() || plain.lastStatusAt,
  };
}

exports.create = async (order) => {
  if (usingMongo()) {
    return serialize(await Order.create(order));
  }

  store.orders = [order, ...store.orders];
  return order;
};

exports.findLatest = async () => {
  if (usingMongo()) {
    return serialize(await Order.findOne().sort({ createdAt: -1 }));
  }

  return store.orders[0] || null;
};

exports.findByOrderId = async (orderId) => {
  if (usingMongo()) {
    return serialize(await Order.findOne({ orderId }));
  }

  return store.orders.find((order) => order.orderId === orderId) || null;
};

exports.updateByOrderId = async (orderId, updates) => {
  if (usingMongo()) {
    return serialize(await Order.findOneAndUpdate({ orderId }, updates, { new: true }));
  }

  const order = store.orders.find((entry) => entry.orderId === orderId);

  if (!order) {
    return null;
  }

  Object.assign(order, updates);
  return order;
};

exports.findAll = async () => {
  if (usingMongo()) {
    return (await Order.find().sort({ createdAt: -1 })).map(serialize);
  }

  return store.orders;
};
