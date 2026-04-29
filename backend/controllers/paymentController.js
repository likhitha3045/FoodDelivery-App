const store = require("../data/store");
const orders = require("../data/orderRepository");

exports.createPayment = async (req, res) => {
  if (!req.body.orderId) {
    res.status(400).json({ error: "Order ID is required for payment." });
    return;
  }

  const order = await orders.findByOrderId(req.body.orderId);

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (!process.env.STRIPE_SECRET) {
    const paidAt = new Date();
    const receiptId = `RCPT-${Math.floor(100000 + Math.random() * 900000)}`;
    const paidOrder = await orders.updateByOrderId(order.orderId, {
      paid: true,
      paidAt,
      lastStatusAt: paidAt,
      paymentMethod: "Mock card",
      receiptId,
    });

    res.json({
      mode: "mock",
      message: "Stripe key not configured. Mock payment completed.",
      receipt: {
        receiptId: paidOrder.receiptId,
        amountPaid: paidOrder.amount,
        amountPaidLabel: `Rs ${paidOrder.amount}`,
        paidAt: paidOrder.paidAt,
        paymentMethod: paidOrder.paymentMethod,
      },
      redirectUrl: `http://localhost:5173/track-order/${paidOrder.orderId}`,
    });
    return;
  }

  const stripe = require("stripe")(process.env.STRIPE_SECRET);
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "inr",
          product_data: { name: order.itemName },
          unit_amount: order.amount * 100,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    metadata: {
      orderId: order.orderId,
    },
    success_url: `http://localhost:5173/track-order/${order.orderId}`,
    cancel_url: `http://localhost:5173/payment?orderId=${order.orderId}`,
  });

  res.json({ id: session.id, url: session.url });
};

exports.handleWebhook = async (req, res) => {
  if (!process.env.STRIPE_SECRET || !process.env.STRIPE_WEBHOOK_SECRET) {
    res.json({ received: true, mode: "webhook-disabled" });
    return;
  }

  const stripe = require("stripe")(process.env.STRIPE_SECRET);
  const signature = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    res.status(400).json({ error: `Webhook verification failed: ${error.message}` });
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (orderId) {
      await orders.updateByOrderId(orderId, {
        paid: true,
        paidAt: new Date(),
        lastStatusAt: new Date(),
        paymentMethod: "Stripe",
        receiptId: session.payment_intent || session.id,
      });
    }
  }

  res.json({ received: true });
};
