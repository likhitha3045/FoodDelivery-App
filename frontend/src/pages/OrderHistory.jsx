import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/history").then((response) => setOrders(response.data.orders));
  }, []);

  return (
    <section className="page-grid">
      <article className="section-headline">
        <p className="label">History</p>
        <h2>Past deliveries</h2>
        <p>Completed and active orders appear here for review.</p>
      </article>

      <div className="history-list">
        {orders.map((order) => (
          <article className="card history-row" key={order.orderId}>
            <div>
              <h3>{order.itemName}</h3>
              <p>
                {order.restaurant} - {order.paid ? `Paid Rs ${order.amount}` : "Payment pending"}
              </p>
            </div>
            <span className="pill">{order.status}</span>
          </article>
        ))}
        {!orders.length && <article className="card">No order history yet.</article>}
      </div>
    </section>
  );
}
