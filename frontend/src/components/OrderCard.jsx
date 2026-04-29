export default function OrderCard({ order }) {
  if (!order) {
    return (
      <article className="card empty-card">
        <p className="label">Active Order</p>
        <h3>No active order yet</h3>
        <p>Create an order to unlock payment, tracking, rider details, and live notifications.</p>
      </article>
    );
  }

  return (
    <article className="card order-card">
      <p className="label">Active Order</p>
      <div className="split-row">
        <div>
          <h3>{order.itemName}</h3>
          <p>{order.restaurant}</p>
        </div>
        <span className="pill">{order.status}</span>
      </div>
      <div className="metric-row">
        <span>{order.orderId}</span>
        <span>{order.totalLabel}</span>
      </div>
    </article>
  );
}
