import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Overview" },
  { to: "/place-order", label: "Place Order" },
  { to: "/track-order", label: "Track Order" },
  { to: "/payment", label: "Payment" },
  { to: "/history", label: "History" },
  { to: "/metrics", label: "Metrics" },
  { to: "/rider", label: "Rider Panel" },
  { to: "/login", label: "Login" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">S</span>
        <div>
          <p>SwiftBite</p>
          <h1>Delivery Ops</h1>
        </div>
      </div>

      <nav className="nav-list">
        {links.map((link) => (
          <NavLink
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            end={link.to === "/"}
            key={link.to}
            to={link.to}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <section className="sidebar-card">
        <p className="label">USP</p>
        <h2>Realtime tracking plus product metrics.</h2>
        <p>
          Dynamic ETA, delay prediction, notifications, payment, and rider location simulation in one full-stack flow.
        </p>
      </section>
    </aside>
  );
}
