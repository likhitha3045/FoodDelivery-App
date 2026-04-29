import { Link } from "react-router-dom";
import OrderCard from "../components/OrderCard.jsx";

export default function Overview() {
  return (
    <section className="page-grid">
      <article className="hero-panel">
        <p className="label">Overview</p>
        <h2>From checkout anxiety to live delivery confidence.</h2>
        <p>
          A full-stack tracking app with React, Express, Socket.IO, payment flow, smart notifications, and dynamic ETA
          simulation.
        </p>
        <div className="button-row">
          <Link className="btn primary" to="/place-order">
            Place Order
          </Link>
          <Link className="btn secondary" to="/metrics">
            View Metrics
          </Link>
        </div>
      </article>

      <OrderCard />

      <div className="stat-grid">
        <article className="card">
          <p className="label">Realtime</p>
          <h3>Socket.IO</h3>
          <p>Rider location and status updates stream without page refreshes.</p>
        </article>
        <article className="card">
          <p className="label">Payment</p>
          <h3>Stripe-ready</h3>
          <p>Checkout session endpoint is ready for real Stripe keys.</p>
        </article>
        <article className="card">
          <p className="label">Product UX</p>
          <h3>Delay prediction</h3>
          <p>ETA, confidence, and anxiety metrics respond to simulated delivery scenarios.</p>
        </article>
      </div>
    </section>
  );
}
