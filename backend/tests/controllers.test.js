const assert = require("node:assert/strict");
const test = require("node:test");
const orderController = require("../controllers/orderController");
const paymentController = require("../controllers/paymentController");
const store = require("../data/store");

function resetStore() {
  store.orders = [];
  store.notifications = [];
  store.users = [];
  store.scenario = "normal";
}

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function mockRequest({ body = {}, params = {}, user = null } = {}) {
  return {
    body,
    params,
    user,
    app: {
      get() {
        return null;
      },
    },
  };
}

test("create order rejects invalid menu item", async () => {
  resetStore();
  const res = mockResponse();

  await orderController.createOrder(
    mockRequest({
      body: {
        itemId: "invalid",
        customerName: "A",
        deliveryAddress: "short",
      },
    }),
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, "Choose a valid menu item.");
});

test("create order stores a user-scoped order", async () => {
  resetStore();
  const res = mockResponse();

  await orderController.createOrder(
    mockRequest({
      user: { id: "USR-aarav", name: "Aarav" },
      body: {
        itemId: "chicken-rice-bowl",
        customerName: "Aarav",
        deliveryAddress: "221B Maple Residency",
      },
    }),
    res
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.order.userId, "USR-aarav");
  assert.equal(res.body.order.status, "Order placed");
});

test("mock payment creates receipt", async () => {
  resetStore();
  const createRes = mockResponse();

  await orderController.createOrder(
    mockRequest({
      body: {
        itemId: "veg-burger-combo",
        customerName: "Aarav",
        deliveryAddress: "221B Maple Residency",
      },
    }),
    createRes
  );

  const paymentRes = mockResponse();
  await paymentController.createPayment(mockRequest({ body: { orderId: createRes.body.order.orderId } }), paymentRes);

  assert.equal(paymentRes.statusCode, 200);
  assert.match(paymentRes.body.receipt.receiptId, /^RCPT-/);
  assert.equal(paymentRes.body.receipt.amountPaidLabel, "Rs 189");
});

test("update status moves order to preparing", async () => {
  resetStore();
  const createRes = mockResponse();

  await orderController.createOrder(
    mockRequest({
      body: {
        itemId: "paneer-wrap",
        customerName: "Aarav",
        deliveryAddress: "221B Maple Residency",
      },
    }),
    createRes
  );

  const updateRes = mockResponse();
  await orderController.updateStatus(
    mockRequest({
      body: {
        orderId: createRes.body.order.orderId,
        status: "Preparing",
      },
    }),
    updateRes
  );

  assert.equal(updateRes.statusCode, 200);
  assert.equal(updateRes.body.order.status, "Preparing");
  assert.equal(updateRes.body.tracking.id, "preparing");
});
