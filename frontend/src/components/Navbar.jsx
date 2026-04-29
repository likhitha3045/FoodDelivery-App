import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <div>
        <p className="label">Food Delivery Tracking App</p>
        <h2>Live order visibility dashboard</h2>
      </div>
      <div className="nav-actions">
        <Link className="btn secondary" to="/place-order">
          New Order
        </Link>
        <Link className="btn primary" to="/track-order">
          Track Live
        </Link>
      </div>
    </header>
  );
}
