import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function PlaceOrder() {
  const navigate = useNavigate();
  const [menu, setMenu] = useState([]);
  const [selectedItem, setSelectedItem] = useState("");
  const [form, setForm] = useState({
    customerName: JSON.parse(localStorage.getItem("swiftbite_user") || "null")?.name || "Aarav",
    deliveryAddress:
      JSON.parse(localStorage.getItem("swiftbite_user") || "null")?.address || "221B Maple Residency, Shanghai Road",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/orders/menu")
      .then((response) => {
        setMenu(response.data.menu);
        setSelectedItem(response.data.menu[0]?.id || "");
      })
      .catch(() => setError("Unable to load menu items. Please check the backend server."))
      .finally(() => setLoading(false));
  }, []);

  const createOrder = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await api.post("/orders/create", { ...form, itemId: selectedItem });
      navigate(`/payment?orderId=${response.data.order.orderId}`);
    } catch (apiError) {
      setError(apiError.response?.data?.error || "Could not create order. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <section className="page-grid">
      <article className="section-headline">
        <p className="label">Place Order</p>
        <h2>Create the customer journey</h2>
        <p>Choose food, add delivery details, then move into checkout and live tracking.</p>
      </article>

      <div className="order-layout">
        <div className="menu-grid">
          {loading && <article className="card">Loading menu...</article>}
          {menu.map((item) => (
            <button
              className={`menu-card ${selectedItem === item.id ? "selected" : ""}`}
              key={item.id}
              onClick={() => setSelectedItem(item.id)}
              type="button"
            >
              <h3>{item.name}</h3>
              <p>{item.restaurant}</p>
              <div className="metric-row">
                <span>{item.eta}</span>
                <strong>Rs {item.price}</strong>
              </div>
            </button>
          ))}
        </div>

        <form className="card form-card" onSubmit={createOrder}>
          <p className="label">Checkout Details</p>
          {error && <p className="error-text">{error}</p>}
          <label>
            Name
            <input
              value={form.customerName}
              onChange={(event) => setForm({ ...form, customerName: event.target.value })}
            />
          </label>
          <label>
            Delivery address
            <textarea
              value={form.deliveryAddress}
              onChange={(event) => setForm({ ...form, deliveryAddress: event.target.value })}
            />
          </label>
          <button className="btn primary full" disabled={submitting || loading} type="submit">
            {submitting ? "Creating order..." : "Checkout"}
          </button>
        </form>
      </div>
    </section>
  );
}
