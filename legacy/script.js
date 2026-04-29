const etaPill = document.getElementById("eta-pill");
const statusMessage = document.getElementById("status-message");
const notificationMessage = document.getElementById("notification-message");
const timelineProgress = document.getElementById("timeline-progress");
const distanceAway = document.getElementById("distance-away");
const mapRider = document.getElementById("map-rider");
const updateFeed = document.getElementById("update-feed");
const feedCount = document.getElementById("feed-count");
const refreshButton = document.getElementById("refresh-button");
const reconnectButton = document.getElementById("reconnect-button");
const lastUpdated = document.getElementById("last-updated");
const liveLabel = document.getElementById("live-label");
const itemName = document.getElementById("item-name");
const orderId = document.getElementById("order-id");
const restaurantName = document.getElementById("restaurant-name");
const riderName = document.getElementById("rider-name");
const supportEta = document.getElementById("support-eta");
const dynamicEta = document.getElementById("dynamic-eta");
const distanceMetric = document.getElementById("distance-metric");
const confidenceScore = document.getElementById("confidence-score");
const anxietyScore = document.getElementById("anxiety-score");
const trafficState = document.getElementById("traffic-state");
const mapMode = document.getElementById("map-mode");
const vehicleDetail = document.getElementById("vehicle-detail");
const riderContact = document.getElementById("rider-contact");
const chipRow = document.getElementById("chip-row");
const trackingEmpty = document.getElementById("tracking-empty");
const trackingContent = document.getElementById("tracking-content");
const orderStateLabel = document.getElementById("order-state-label");
const menuGrid = document.getElementById("menu-grid");
const orderForm = document.getElementById("order-form");
const selectedItemInput = document.getElementById("selected-item");
const formFeedback = document.getElementById("form-feedback");
const customItemNameInput = document.getElementById("custom-item-name");
const customRestaurantNameInput = document.getElementById("custom-restaurant-name");
const notificationFeed = document.getElementById("notification-feed");
const notificationCount = document.getElementById("notification-count");
const historyList = document.getElementById("history-list");
const historyCount = document.getElementById("history-count");
const avgDeliveryTime = document.getElementById("avg-delivery-time");
const engagementRate = document.getElementById("engagement-rate");
const dropOffRate = document.getElementById("drop-off-rate");
const simulationButtons = Array.from(document.querySelectorAll("[data-sim-mode]"));
const routeLinks = Array.from(document.querySelectorAll("[data-route]"));
const dashboardPages = Array.from(document.querySelectorAll("[data-page]"));
const steps = Array.from(document.querySelectorAll(".step"));

let latestSnapshot = null;
let stream = null;
let selectedMenuItem = null;
let menuItems = [];
let trackingViews = Number(localStorage.getItem("trackingViews") || "0");

const routeMap = {
  "/dashboard": "overview",
  "/dashboard/overview": "overview",
  "/dashboard/place-order": "place-order",
  "/dashboard/track-order": "track-order",
  "/dashboard/order-history": "order-history",
  "/dashboard/metrics": "metrics",
};

function getCurrentRoute() {
  return routeMap[window.location.pathname] || "overview";
}

function navigateToRoute(route, shouldPush = true) {
  const path = `/dashboard/${route}`;
  const page = document.querySelector(`[data-page="${route}"]`);

  if (shouldPush && window.location.pathname !== path) {
    window.history.pushState({ route }, "", path);
  }

  routeLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.route === route);
  });

  dashboardPages.forEach((section) => {
    section.classList.toggle("route-focus", section.dataset.page === route);
  });

  if (page) {
    page.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function formatElapsed(dateString) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(dateString).getTime()) / 1000));

  if (seconds < 5 || Number.isNaN(seconds)) {
    return "just now";
  }

  return `${seconds}s ago`;
}

function renderFeed(feed) {
  updateFeed.innerHTML = "";

  feed.forEach((item) => {
    const feedItem = document.createElement("li");
    const time = document.createElement("span");
    const copy = document.createElement("p");

    time.className = "feed-time";
    time.textContent = item.time;
    copy.className = "feed-copy";
    copy.textContent = item.copy;

    feedItem.append(time, copy);
    updateFeed.append(feedItem);
  });

  feedCount.textContent = `${feed.length} events`;
}

function renderNotifications(notifications) {
  notificationFeed.innerHTML = "";

  notifications.forEach((item) => {
    const feedItem = document.createElement("li");
    const time = document.createElement("span");
    const copy = document.createElement("p");

    time.className = "feed-time";
    time.textContent = new Date(item.createdAt).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    copy.className = "feed-copy";
    copy.textContent = item.copy;

    feedItem.append(time, copy);
    notificationFeed.append(feedItem);
  });

  notificationCount.textContent = `${notifications.length} alerts`;
}

function renderHistory(history) {
  historyList.innerHTML = "";
  historyCount.textContent = `${history.length} orders`;

  if (!history.length) {
    const empty = document.createElement("p");
    empty.className = "notification-copy";
    empty.textContent = "Delivered orders will appear here after the simulation completes.";
    historyList.append(empty);
    return;
  }

  history.forEach((order) => {
    const row = document.createElement("article");
    const title = document.createElement("h4");
    const meta = document.createElement("p");

    row.className = "history-row";
    title.textContent = order.itemName;
    meta.className = "notification-copy";
    meta.textContent = `${order.orderId} - ${order.restaurant} - ${order.status}`;

    row.append(title, meta);
    historyList.append(row);
  });
}

function renderAnalytics(analytics) {
  if (!analytics) {
    return;
  }

  avgDeliveryTime.textContent = analytics.avgDeliveryTime;
  engagementRate.textContent = analytics.engagementRate;
  dropOffRate.textContent = analytics.dropOffRate;
}

function renderChips(chips) {
  chipRow.innerHTML = "";

  chips.forEach((chip) => {
    const node = document.createElement("span");
    node.className = "chip";
    node.textContent = chip;
    chipRow.append(node);
  });
}

function renderMenu(menu) {
  menuItems = menu;
  menuGrid.innerHTML = "";

  menu.forEach((item) => {
    const card = document.createElement("button");
    const name = document.createElement("h4");
    const meta = document.createElement("div");
    const cuisine = document.createElement("span");
    const eta = document.createElement("span");
    const footer = document.createElement("div");
    const restaurant = document.createElement("p");
    const price = document.createElement("span");

    card.type = "button";
    card.className = "menu-card";
    card.dataset.itemId = item.id;

    name.textContent = item.name;
    meta.className = "menu-meta";
    cuisine.textContent = item.cuisine;
    eta.textContent = item.eta;
    meta.append(cuisine, eta);

    footer.className = "menu-meta";
    restaurant.textContent = item.restaurant;
    restaurant.className = "notification-copy";
    price.className = "price-pill";
    price.textContent = `Rs ${item.price}`;
    footer.append(restaurant, price);

    card.append(name, meta, footer);
    card.addEventListener("click", () => selectMenuItem(item.id));
    menuGrid.append(card);
  });

  if (!selectedMenuItem && menu[0]) {
    selectMenuItem(menu[0].id);
  }
}

function selectMenuItem(itemId) {
  selectedMenuItem = menuItems.find((item) => item.id === itemId) || null;

  Array.from(menuGrid.children).forEach((card) => {
    card.classList.toggle("selected", card.dataset.itemId === itemId);
  });

  selectedItemInput.value = selectedMenuItem
    ? `${selectedMenuItem.name} - ${selectedMenuItem.restaurant}`
    : "Choose an item from the menu";
  syncOrderFeedback();
}

function toggleTrackingState(hasActiveOrder) {
  trackingEmpty.classList.toggle("hidden", hasActiveOrder);
  trackingContent.classList.toggle("hidden", !hasActiveOrder);
  orderStateLabel.textContent = hasActiveOrder ? "Active order created" : "Ready to order";

  if (hasActiveOrder && !trackingContent.dataset.viewCounted) {
    trackingViews += 1;
    trackingContent.dataset.viewCounted = "true";
    localStorage.setItem("trackingViews", String(trackingViews));
  }
}

function hasCustomOrderInput() {
  return Boolean(customItemNameInput.value.trim());
}

function syncOrderFeedback() {
  if (hasCustomOrderInput()) {
    selectedItemInput.value = "Custom order will be used";
    formFeedback.textContent = "Custom order details detected. Click Place And Track Order to continue.";
    return;
  }

  selectedItemInput.value = selectedMenuItem
    ? `${selectedMenuItem.name} - ${selectedMenuItem.restaurant}`
    : "Choose an item from the menu";
  formFeedback.textContent = selectedMenuItem
    ? "Order details are ready. Click Place And Track Order to continue."
    : "Select a menu item or enter your own order details.";
}

function renderSnapshot(payload) {
  latestSnapshot = payload;
  renderMenu(payload.menu || []);
  toggleTrackingState(payload.hasActiveOrder);
  renderNotifications(payload.notifications || []);
  renderHistory(payload.history || []);
  renderAnalytics(payload.analytics);

  if (!payload.hasActiveOrder) {
    liveLabel.textContent = "Waiting for order";
    return;
  }

  const { order, tracking, feed } = payload;

  itemName.textContent = order.itemName;
  orderId.textContent = order.orderId;
  restaurantName.textContent = order.restaurant;
  riderName.textContent = `${order.riderName} - ${order.riderRating}`;
  supportEta.textContent = order.supportEta;
  dynamicEta.textContent = tracking.dynamicEtaLabel;
  distanceMetric.textContent = tracking.distanceLabel;
  confidenceScore.textContent = `${tracking.confidence}%`;
  anxietyScore.textContent = `${tracking.anxietyScore}/100`;
  trafficState.textContent = tracking.route.traffic;
  vehicleDetail.textContent = order.vehicle;
  riderContact.textContent = `${order.riderName} - ${order.riderPhone}`;
  etaPill.textContent = tracking.etaLabel;
  statusMessage.textContent = tracking.status;
  notificationMessage.textContent = tracking.notification;
  timelineProgress.style.width = `${tracking.progress}%`;
  distanceAway.textContent = tracking.distanceLabel;
  mapRider.style.left = tracking.riderPosition;
  lastUpdated.textContent = formatElapsed(tracking.lastUpdatedAt);
  liveLabel.textContent = tracking.liveLabel;
  mapMode.textContent =
    trackingViews > 2
      ? "Frequent viewer: live map expanded"
      : "Inactive users would receive push alerts";

  steps.forEach((step, stepIndex) => {
    step.classList.toggle("active", stepIndex < tracking.activeStep);
  });

  renderFeed(feed);
  renderChips(order.chips);
}

async function fetchOrder() {
  liveLabel.textContent = "Loading from backend";

  const response = await fetch("/api/order", {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch order data");
  }

  const payload = await response.json();
  renderSnapshot(payload);
}

async function setSimulationMode(mode) {
  liveLabel.textContent = "Updating simulation";

  const response = await fetch("/api/simulation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ mode }),
  });

  if (!response.ok) {
    throw new Error("Simulation update failed");
  }

  const payload = await response.json();
  renderSnapshot(payload);
}

function connectStream() {
  if (stream) {
    stream.close();
  }

  liveLabel.textContent = "Connecting to backend";
  stream = new EventSource("/api/stream");

  stream.onmessage = (event) => {
    const payload = JSON.parse(event.data);
    renderSnapshot(payload);
  };

  stream.onerror = () => {
    liveLabel.textContent = "Live stream reconnecting";
  };
}

refreshButton.addEventListener("click", async () => {
  try {
    await fetchOrder();
  } catch (error) {
    liveLabel.textContent = "Refresh failed";
  }
});

reconnectButton.addEventListener("click", () => {
  connectStream();
});

routeLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigateToRoute(link.dataset.route);
  });
});

window.addEventListener("popstate", () => {
  navigateToRoute(getCurrentRoute(), false);
});

customItemNameInput.addEventListener("input", syncOrderFeedback);
customRestaurantNameInput.addEventListener("input", syncOrderFeedback);

simulationButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await setSimulationMode(button.dataset.simMode);
    } catch (error) {
      liveLabel.textContent = "Simulation failed";
    }
  });
});

orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const customItemName = customItemNameInput.value.trim();
  const customRestaurantName = customRestaurantNameInput.value.trim();
  const usingCustomOrder = Boolean(customItemName);

  if (!usingCustomOrder && !selectedMenuItem) {
    formFeedback.textContent = "Please select a menu item or enter your own item name first.";
    return;
  }

  const customerName = document.getElementById("customer-name").value.trim();
  const deliveryAddress = document.getElementById("delivery-address").value.trim();

  formFeedback.textContent = "Placing order...";
  orderStateLabel.textContent = "Creating order";

  try {
    const response = await fetch("/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        itemId: selectedMenuItem ? selectedMenuItem.id : null,
        customerName,
        deliveryAddress,
        customItemName,
        customRestaurantName,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to place order");
    }

    const payload = await response.json();
    renderSnapshot(payload);
    formFeedback.textContent = "Order placed. Opening the tracking dashboard.";
    navigateToRoute("track-order");
  } catch (error) {
    formFeedback.textContent = "Order placement failed. Please try again.";
    orderStateLabel.textContent = "Ready to order";
  }
});

setInterval(() => {
  if (latestSnapshot && latestSnapshot.tracking) {
    lastUpdated.textContent = formatElapsed(latestSnapshot.tracking.lastUpdatedAt);
  }
}, 1000);

fetchOrder()
  .then(() => {
    syncOrderFeedback();
    navigateToRoute(getCurrentRoute(), false);
    connectStream();
  })
  .catch(() => {
    liveLabel.textContent = "Backend unavailable";
  });
