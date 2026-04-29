require("dotenv").config();

const cors = require("cors");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const authRoutes = require("./routes/authRoutes");
const store = require("./data/store");
const orders = require("./data/orderRepository");
const { buildPayload, createNotification } = require("./controllers/orderController");
const paymentController = require("./controllers/paymentController");
const { authMiddleware } = require("./utils/auth");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT"],
  },
});

const PORT = process.env.PORT || 5000;

app.set("io", io);

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.post("/api/payment/webhook", express.raw({ type: "application/json" }), paymentController.handleWebhook);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "food-delivery-tracking-backend" });
});

app.use("/api/auth", authRoutes);
app.use(authMiddleware);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

io.on("connection", (socket) => {
  socket.on("joinOrder", (orderId) => {
    socket.join(orderId);
  });

  socket.emit("orderLocation", {
    orderId: buildPayload().order?.orderId,
    location: buildPayload().tracking?.agentLocation,
    tracking: buildPayload().tracking,
    notifications: buildPayload().notifications,
  });

  socket.on("locationUpdate", (data) => {
    if (data.orderId) {
      io.to(data.orderId).emit("orderLocation", data);
      return;
    }

    io.emit("orderLocation", data);
  });
});

setInterval(async () => {
  try {
    const order = await orders.findLatest();

    if (!order || !order.paid) {
      return;
    }

    const statusAge = Date.now() - new Date(order.lastStatusAt || order.createdAt).getTime();

    if (statusAge < 15000) {
      return;
    }

    const currentIndex = store.states.findIndex((state) => state.status === order.status);
    const nextIndex = Math.min(Math.max(currentIndex, 0) + 1, store.states.length - 1);

    if (currentIndex === nextIndex) {
      return;
    }

    const updatedOrder = await orders.updateByOrderId(order.orderId, {
      status: store.states[nextIndex].status,
      lastStatusAt: new Date(),
    });

    createNotification(`Live update: ${updatedOrder.status}`);

    io.to(order.orderId).emit("orderLocation", {
      orderId: order.orderId,
      location: store.states[nextIndex].agentLocation,
      tracking: buildPayload(updatedOrder).tracking,
      notifications: buildPayload(updatedOrder).notifications,
    });
  } catch (error) {
    console.error("Tracking simulation failed", error);
  }
}, 15000);

async function start() {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } else {
    console.log("MONGO_URI not set. Using in-memory demo store.");
  }

  server.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
