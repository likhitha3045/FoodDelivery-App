const menu = [
  {
    id: "chicken-rice-bowl",
    name: "Chicken Rice Bowl",
    restaurant: "Wok & Bowl Kitchen",
    price: 249,
    eta: "20-25 min",
  },
  {
    id: "veg-burger-combo",
    name: "Veg Burger Combo",
    restaurant: "Burger Junction",
    price: 189,
    eta: "18-22 min",
  },
  {
    id: "paneer-wrap",
    name: "Paneer Tikka Wrap",
    restaurant: "Wrap House",
    price: 199,
    eta: "17-21 min",
  },
];

const states = [
  {
    id: "placed",
    status: "Order placed",
    etaMinutes: 23,
    distanceKm: 3.8,
    progress: 18,
    activeStep: 1,
    confidence: 82,
    anxietyScore: 42,
    agentLocation: { lat: 28.6139, lng: 77.209 },
    statusText: "Your order is confirmed and the restaurant has started preparing it.",
  },
  {
    id: "preparing",
    status: "Preparing",
    etaMinutes: 16,
    distanceKm: 2.9,
    progress: 42,
    activeStep: 2,
    confidence: 88,
    anxietyScore: 31,
    agentLocation: { lat: 28.6162, lng: 77.2141 },
    statusText: "Your food is being prepared and packed for pickup.",
  },
  {
    id: "out-for-delivery",
    status: "Out for delivery",
    etaMinutes: 9,
    distanceKm: 1.4,
    progress: 74,
    activeStep: 3,
    confidence: 92,
    anxietyScore: 22,
    agentLocation: { lat: 28.6208, lng: 77.2197 },
    statusText: "Your rider picked up the order and is heading to you.",
  },
  {
    id: "delivered",
    status: "Delivered",
    etaMinutes: 0,
    distanceKm: 0,
    progress: 100,
    activeStep: 4,
    confidence: 100,
    anxietyScore: 8,
    agentLocation: { lat: 28.6251, lng: 77.2245 },
    statusText: "Delivered. Enjoy your meal.",
  },
];

const store = {
  menu,
  states,
  users: [],
  orders: [],
  notifications: [],
  scenario: "normal",
};

module.exports = store;
