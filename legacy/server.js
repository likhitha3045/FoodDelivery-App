const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const trackingStates = [
  {
    id: "confirmed",
    label: "Order placed",
    etaMinutes: 21,
    baseEtaMinutes: 21,
    progress: 18,
    activeStep: 1,
    distanceKm: 3.8,
    riderPosition: 12,
    agentLocation: { lat: 28.6139, lng: 77.209 },
    confidence: 82,
    anxietyScore: 42,
    delayMinutes: 0,
    status: "Your order has been confirmed and sent to the restaurant.",
    pushTitle: "Your order is placed",
    notification:
      "We will notify you if prep is delayed or if the ETA changes significantly.",
    event: "Order confirmed. The kitchen accepted your request and prep has started.",
  },
  {
    id: "preparing",
    label: "Preparing",
    etaMinutes: 16,
    baseEtaMinutes: 16,
    progress: 42,
    activeStep: 2,
    distanceKm: 2.9,
    riderPosition: 32,
    agentLocation: { lat: 28.6162, lng: 77.2141 },
    confidence: 88,
    anxietyScore: 31,
    delayMinutes: 0,
    status: "The kitchen is packing your meal and preparing it for pickup.",
    pushTitle: "Your food is being prepared",
    notification:
      "No alert sent. The order is moving as expected, so we keep notifications quiet.",
    event: "Packing in progress. We skipped a push alert because everything is on time.",
  },
  {
    id: "picked-up",
    label: "Out for delivery",
    etaMinutes: 9,
    baseEtaMinutes: 9,
    progress: 74,
    activeStep: 3,
    distanceKm: 1.4,
    riderPosition: 63,
    agentLocation: { lat: 28.6208, lng: 77.2197 },
    confidence: 92,
    anxietyScore: 22,
    delayMinutes: 0,
    status: "Your rider picked up the order and is now heading toward your location.",
    pushTitle: "Rider is on the way",
    notification: "Contextual alert sent: rider on the way with an updated ETA.",
    event: "Pickup completed. The rider is moving and the ETA was refreshed automatically.",
  },
  {
    id: "arriving",
    label: "Rider nearby",
    etaMinutes: 3,
    baseEtaMinutes: 3,
    progress: 96,
    activeStep: 3,
    distanceKm: 0.3,
    riderPosition: 86,
    agentLocation: { lat: 28.6238, lng: 77.2231 },
    confidence: 96,
    anxietyScore: 14,
    delayMinutes: 0,
    status: "Your rider is nearby. Please keep your phone available for drop-off.",
    pushTitle: "Rider is 5 mins away",
    notification: "Contextual alert sent: rider arriving soon with final approach guidance.",
    event: "Final approach. A nearby alert was triggered because action may be needed soon.",
  },
  {
    id: "delivered",
    label: "Delivered",
    etaMinutes: 0,
    baseEtaMinutes: 0,
    progress: 100,
    activeStep: 4,
    distanceKm: 0,
    riderPosition: 92,
    agentLocation: { lat: 28.6251, lng: 77.2245 },
    confidence: 100,
    anxietyScore: 8,
    delayMinutes: 0,
    status: "Delivered. Enjoy your meal and rate the delivery when you are ready.",
    pushTitle: "Delivered",
    notification: "Delivery complete. Your receipt and rating prompt are now available.",
    event: "Delivered successfully. The order journey has ended with confirmation and follow-up actions.",
  },
];

const menu = [
  {
    id: "chicken-rice-bowl",
    name: "Chicken Rice Bowl",
    restaurant: "Wok & Bowl Kitchen",
    price: 249,
    cuisine: "Asian Comfort",
    eta: "20-25 min",
  },
  {
    id: "veg-burger-combo",
    name: "Veg Burger Combo",
    restaurant: "Burger Junction",
    price: 189,
    cuisine: "Fast Food",
    eta: "18-22 min",
  },
  {
    id: "paneer-wrap",
    name: "Paneer Tikka Wrap",
    restaurant: "Wrap House",
    price: 199,
    cuisine: "North Indian",
    eta: "17-21 min",
  },
];

const deliveryMeta = {
  appName: "SwiftBite",
  riderName: "Maya S.",
  riderRating: 4.9,
  riderPhone: "+91 98765 43210",
  vehicle: "Electric scooter",
  supportEta: "Under 2 min",
  chips: ["15% off desserts", "2 min food trivia", "Reorder favorite drink"],
  steps: ["Order placed", "Preparing", "Out for delivery", "Delivered"],
};

let activeOrder = null;
let activeStateIndex = 0;
let recentEvents = [];
let notificationQueue = [];
let orderHistory = [];
let lastUpdatedAt = new Date();
let simulationMode = "normal";
const clients = new Set();

function createEvent(state) {
  return {
    id: `${state.id}-${Date.now()}`,
    time: new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    copy: state.event,
  };
}

function createNotification(state, type = "status") {
  const copy =
    type === "delay"
      ? "Delay alert: traffic added more than 10 mins, so we updated the ETA and support context."
      : `${state.pushTitle}. ${state.notification}`;

  return {
    id: `${type}-${state.id}-${Date.now()}`,
    type,
    title: state.pushTitle,
    copy,
    createdAt: new Date().toISOString(),
  };
}

function getScenarioAdjustments() {
  if (simulationMode === "delay" && activeStateIndex > 0 && activeStateIndex < trackingStates.length - 1) {
    return {
      etaDelta: 12,
      confidenceDelta: -18,
      anxietyDelta: 24,
      delayMinutes: 12,
      liveLabel: "Delay simulation active",
    };
  }

  if (simulationMode === "nearby" && activeStateIndex >= 2 && activeStateIndex < trackingStates.length - 1) {
    return {
      etaDelta: -3,
      confidenceDelta: 4,
      anxietyDelta: -8,
      delayMinutes: 0,
      liveLabel: "Near-rider trigger active",
    };
  }

  return {
    etaDelta: 0,
    confidenceDelta: 0,
    anxietyDelta: 0,
    delayMinutes: 0,
    liveLabel: activeStateIndex === trackingStates.length - 1 ? "Order complete" : "Live backend updates",
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function buildOrderPayload() {
  if (!activeOrder) {
    return {
      hasActiveOrder: false,
      order: null,
      tracking: null,
      feed: [],
      notifications: notificationQueue,
      history: orderHistory,
      analytics: buildAnalytics(),
      menu,
    };
  }

  const current = trackingStates[activeStateIndex];
  const adjustment = getScenarioAdjustments();
  const etaMinutes = Math.max(0, current.etaMinutes + adjustment.etaDelta);
  const confidence = clamp(current.confidence + adjustment.confidenceDelta, 0, 100);
  const anxietyScore = clamp(current.anxietyScore + adjustment.anxietyDelta, 0, 100);
  const distanceKm = simulationMode === "nearby" && activeStateIndex >= 2 ? 0.2 : current.distanceKm;

  return {
    hasActiveOrder: true,
    order: {
      ...deliveryMeta,
      ...activeOrder,
    },
    tracking: {
      ...current,
      etaMinutes,
      dynamicEtaLabel: etaMinutes > 0 ? `${etaMinutes} mins` : "Delivered",
      etaLabel: etaMinutes > 0 ? `ETA ${etaMinutes} mins` : "Delivered",
      distanceLabel:
        distanceKm > 0 ? `${distanceKm.toFixed(1)} km away` : "Delivered",
      distanceKm,
      riderPosition: `${current.riderPosition}%`,
      confidence,
      anxietyScore,
      delayMinutes: adjustment.delayMinutes,
      userLocation: { lat: 28.6251, lng: 77.2245 },
      route: {
        origin: "Restaurant",
        destination: activeOrder.deliveryAddress,
        traffic: adjustment.delayMinutes > 10 ? "Heavy traffic" : "Normal traffic",
      },
      lastUpdatedAt: lastUpdatedAt.toISOString(),
      liveLabel: adjustment.liveLabel,
    },
    feed: recentEvents,
    notifications: notificationQueue,
    history: orderHistory,
    analytics: buildAnalytics(),
    menu,
  };
}

function broadcast() {
  const payload = `data: ${JSON.stringify(buildOrderPayload())}\n\n`;

  for (const client of clients) {
    client.write(payload);
  }
}

function advanceTrackingState() {
  if (!activeOrder || activeStateIndex >= trackingStates.length - 1) {
    return;
  }

  activeStateIndex += 1;
  lastUpdatedAt = new Date();
  recentEvents = [createEvent(trackingStates[activeStateIndex]), ...recentEvents].slice(0, 5);
  notificationQueue = [createNotification(trackingStates[activeStateIndex]), ...notificationQueue].slice(0, 6);

  if (activeStateIndex === trackingStates.length - 1) {
    activeOrder.completedAt = new Date().toISOString();
    orderHistory = [{ ...activeOrder, status: "Delivered" }, ...orderHistory].slice(0, 5);
  }

  broadcast();
}

setInterval(advanceTrackingState, 7000);

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

function serveFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || "application/octet-stream";

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1e6) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", reject);
  });
}

function createOrder(data) {
  const customItemName = data.customItemName?.trim();
  const customRestaurantName = data.customRestaurantName?.trim();
  const menuItem = menu.find((item) => item.id === data.itemId) || menu[0];
  const isCustomOrder = Boolean(customItemName);
  const orderName = isCustomOrder ? customItemName : menuItem.name;
  const restaurantName = isCustomOrder
    ? customRestaurantName || "Custom Kitchen"
    : menuItem.restaurant;
  const cuisine = isCustomOrder ? "Custom Order" : menuItem.cuisine;
  const itemPrice = isCustomOrder ? 229 : menuItem.price;

  activeOrder = {
    orderId: `FD-${Math.floor(10000 + Math.random() * 90000)}`,
    customerName: data.customerName?.trim() || "Guest User",
    deliveryAddress: data.deliveryAddress?.trim() || "221B Maple Residency",
    restaurant: restaurantName,
    itemName: orderName,
    itemPrice,
    cuisine,
    createdAt: new Date().toISOString(),
  };

  activeStateIndex = 0;
  simulationMode = "normal";
  lastUpdatedAt = new Date();
  recentEvents = [createEvent(trackingStates[0])];
  notificationQueue = [createNotification(trackingStates[0])];
}

function updateStatus(statusId) {
  const nextIndex = trackingStates.findIndex((state) => state.id === statusId);

  if (nextIndex === -1 || !activeOrder) {
    return false;
  }

  activeStateIndex = nextIndex;
  lastUpdatedAt = new Date();
  recentEvents = [createEvent(trackingStates[activeStateIndex]), ...recentEvents].slice(0, 5);
  notificationQueue = [createNotification(trackingStates[activeStateIndex]), ...notificationQueue].slice(0, 6);
  broadcast();
  return true;
}

function buildAnalytics() {
  const deliveredOrders = orderHistory.length;
  const current = activeOrder ? trackingStates[activeStateIndex] : null;

  return {
    avgDeliveryTime: deliveredOrders > 0 ? "22 mins" : "Projected 23 mins",
    dropOffRate: activeOrder ? "8%" : "12%",
    engagementRate: activeOrder ? "64%" : "41%",
    activeUsers: activeOrder ? 1 : 0,
    confidence: current ? buildOrderPayloadSafeConfidence(current) : 0,
  };
}

function buildOrderPayloadSafeConfidence(state) {
  const adjustment = getScenarioAdjustments();
  return clamp(state.confidence + adjustment.confidenceDelta, 0, 100);
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && requestUrl.pathname === "/api/order") {
    sendJson(res, 200, buildOrderPayload());
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/menu") {
    sendJson(res, 200, { menu });
    return;
  }

  if (req.method === "POST" && ["/api/order", "/create-order"].includes(requestUrl.pathname)) {
    try {
      const body = await readJsonBody(req);
      createOrder(body);
      broadcast();
      sendJson(res, 201, buildOrderPayload());
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/track-order") {
    sendJson(res, 200, buildOrderPayload());
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/update-status") {
    try {
      const body = await readJsonBody(req);
      const updated = updateStatus(body.statusId);
      sendJson(res, updated ? 200 : 400, updated ? buildOrderPayload() : { error: "Invalid status or no active order" });
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/notifications") {
    sendJson(res, 200, { notifications: notificationQueue });
    return;
  }

  if (req.method === "POST" && requestUrl.pathname === "/api/simulation") {
    try {
      const body = await readJsonBody(req);
      simulationMode = ["normal", "delay", "nearby"].includes(body.mode) ? body.mode : "normal";
      if (simulationMode === "delay" && activeOrder) {
        notificationQueue = [createNotification(trackingStates[activeStateIndex], "delay"), ...notificationQueue].slice(0, 6);
      }
      lastUpdatedAt = new Date();
      broadcast();
      sendJson(res, 200, buildOrderPayload());
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/health") {
    sendJson(res, 200, {
      status: "ok",
      updatedAt: new Date().toISOString(),
      hasActiveOrder: Boolean(activeOrder),
    });
    return;
  }

  if (req.method === "GET" && requestUrl.pathname === "/api/stream") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    });

    res.write(`data: ${JSON.stringify(buildOrderPayload())}\n\n`);
    clients.add(res);

    req.on("close", () => {
      clients.delete(res);
    });
    return;
  }

  const isDashboardRoute =
    requestUrl.pathname === "/" ||
    requestUrl.pathname === "/dashboard" ||
    requestUrl.pathname.startsWith("/dashboard/");
  const requestedPath = isDashboardRoute ? "/index.html" : requestUrl.pathname;
  const safePath = path.normalize(path.join(ROOT, requestedPath));

  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  serveFile(safePath, res);
});

server.listen(PORT, () => {
  console.log(`Food delivery app running at http://localhost:${PORT}`);
});
