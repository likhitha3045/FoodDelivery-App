const store = require("../data/store");
const orders = require("../data/orderRepository");

function createNotification(copy, type = "status") {
  const notification = {
    id: `${type}-${Date.now()}`,
    type,
    copy,
    createdAt: new Date().toISOString(),
  };

  store.notifications = [notification, ...store.notifications].slice(0, 8);
  return notification;
}

function getStateForOrder(order) {
  const index = Math.max(0, store.states.findIndex((state) => state.status === order.status));
  const state = store.states[index] || store.states[0];
  const delay = store.scenario === "delay" && state.id !== "delivered";
  const nearby = store.scenario === "nearby" && state.id === "out-for-delivery";
  const etaMinutes = Math.max(0, state.etaMinutes + (delay ? 10 : nearby ? -4 : 0));
  const distanceKm = nearby ? 0.2 : state.distanceKm;

  return {
    ...state,
    etaMinutes,
    etaLabel: etaMinutes ? `ETA ${etaMinutes} mins` : "Delivered",
    distanceKm,
    distanceLabel: distanceKm ? `${distanceKm.toFixed(1)} km away` : "Delivered",
    traffic: delay ? "Heavy traffic" : "Normal traffic",
    confidence: Math.max(0, Math.min(100, state.confidence + (delay ? -18 : nearby ? 4 : 0))),
    anxietyScore: Math.max(0, Math.min(100, state.anxietyScore + (delay ? 24 : nearby ? -8 : 0))),
    status: state.statusText,
  };
}

function buildPayload(order = store.orders[0]) {
  if (!order) {
    return { order: null, tracking: null, notifications: store.notifications };
  }

  return {
    order: {
      ...order,
      totalLabel: `Rs ${order.amount}`,
      receipt: order.paid
        ? {
            receiptId: order.receiptId,
            paidAt: order.paidAt,
            paymentMethod: order.paymentMethod || "Card",
            amountPaid: order.amount,
            amountPaidLabel: `Rs ${order.amount}`,
          }
        : null,
      riderName: "Maya S.",
      riderRating: 4.9,
      riderPhone: "+91 98765 43210",
      vehicle: "Electric scooter",
    },
    tracking: getStateForOrder(order),
    notifications: store.notifications,
  };
}

exports.getMenu = (req, res) => {
  res.json({ menu: store.menu });
};

function validateOrderInput(body) {
  if (!body.itemId || !store.menu.some((entry) => entry.id === body.itemId)) {
    return "Choose a valid menu item.";
  }

  if (!body.customerName || body.customerName.trim().length < 2) {
    return "Customer name must be at least 2 characters.";
  }

  if (!body.deliveryAddress || body.deliveryAddress.trim().length < 8) {
    return "Delivery address must be at least 8 characters.";
  }

  return null;
}

function validateStatus(status) {
  return store.states.some((state) => state.status === status);
}

exports.createOrder = async (req, res) => {
  const validationError = validateOrderInput(req.body);

  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const item = store.menu.find((entry) => entry.id === req.body.itemId) || store.menu[0];
  const order = {
    orderId: `FD-${Math.floor(10000 + Math.random() * 90000)}`,
    userId: req.user?.id || req.body.userId || "guest",
    customerName: req.body.customerName.trim(),
    deliveryAddress: req.body.deliveryAddress.trim(),
    itemName: item.name,
    restaurant: item.restaurant,
    amount: item.price,
    status: "Order placed",
    paid: false,
    lastStatusAt: new Date(),
  };

  const savedOrder = await orders.create(order);
  store.scenario = "normal";
  createNotification("Your order is placed. The restaurant is preparing it.");
  res.status(201).json(buildPayload(savedOrder));
};

exports.getLatestOrder = async (req, res) => {
  res.json(buildPayload(await orders.findLatest()));
};

exports.getOrderById = async (req, res) => {
  const order = await orders.findByOrderId(req.params.id);
  res.status(order ? 200 : 404).json(order ? buildPayload(order) : { error: "Order not found" });
};

exports.updateStatus = async (req, res) => {
  if (!req.body.status || !validateStatus(req.body.status)) {
    res.status(400).json({ error: "Choose a valid order status." });
    return;
  }

  const existingOrder = req.body.orderId ? await orders.findByOrderId(req.body.orderId) : await orders.findLatest();

  if (!existingOrder) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const order = await orders.updateByOrderId(existingOrder.orderId, {
    status: req.body.status,
    lastStatusAt: new Date(),
  });

  createNotification(`Status updated: ${order.status}`);
  const payload = buildPayload(order);
  const io = req.app.get("io");

  if (io) {
    io.to(order.orderId).emit("orderLocation", {
      orderId: order.orderId,
      location: payload.tracking.agentLocation,
      tracking: payload.tracking,
      notifications: payload.notifications,
    });
  }

  res.json(payload);
};

exports.simulateOrder = async (req, res) => {
  store.scenario = ["normal", "delay", "nearby"].includes(req.body.mode) ? req.body.mode : "normal";

  if (store.scenario === "delay") {
    createNotification("Delay prediction: traffic added around 10 minutes to this delivery.", "delay");
  }

  if (store.scenario === "nearby") {
    createNotification("Rider is nearby. Keep your phone available for drop-off.", "nearby");
  }

  const order = req.body.orderId ? await orders.findByOrderId(req.body.orderId) : await orders.findLatest();
  res.json(buildPayload(order));
};

exports.getHistory = async (req, res) => {
  const allOrders = await orders.findAll();
  const scopedOrders = req.user ? allOrders.filter((order) => order.userId === req.user.id) : allOrders;
  res.json({ orders: scopedOrders });
};

exports.getMetrics = async (req, res) => {
  const allOrders = await orders.findAll();

  res.json({
    metrics: {
      avgDeliveryTime: allOrders.length ? "22 mins" : "23 mins",
      dropOffRate: allOrders.length ? "8%" : "12%",
      engagementRate: allOrders.length ? "64%" : "41%",
    },
  });
};

exports.buildPayload = buildPayload;
exports.createNotification = createNotification;
