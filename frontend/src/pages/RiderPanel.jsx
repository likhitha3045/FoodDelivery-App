import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import { api } from "../api.js";

const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const statuses = ["Order placed", "Preparing", "Out for delivery", "Delivered"];
const routePoints = [
  { lat: 28.6139, lng: 77.209 },
  { lat: 28.6162, lng: 77.2141 },
  { lat: 28.6208, lng: 77.2197 },
  { lat: 28.6251, lng: 77.2245 },
];

export default function RiderPanel() {
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [status, setStatus] = useState("Order placed");
  const [locationIndex, setLocationIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const socket = useMemo(() => io(socketUrl), []);

  const selectedOrder = orders.find((order) => order.orderId === selectedOrderId);

  useEffect(() => {
    return () => socket.disconnect();
  }, [socket]);

  useEffect(() => {
    api
      .get("/orders/history")
      .then((response) => {
        setOrders(response.data.orders);
        const firstOrder = response.data.orders[0];

        if (firstOrder) {
          setSelectedOrderId(firstOrder.orderId);
          setStatus(firstOrder.status);
        }
      })
      .catch(() => setError("Unable to load rider orders."));
  }, []);

  useEffect(() => {
    if (selectedOrder) {
      setStatus(selectedOrder.status);
    }
  }, [selectedOrder]);

  const updateStatus = async (nextStatus = status) => {
    if (!selectedOrderId) {
      setError("Create an order first, then open the rider panel.");
      return;
    }

    setError("");
    const response = await api.put("/orders/update-status", {
      orderId: selectedOrderId,
      status: nextStatus,
    });

    setMessage(`Updated ${selectedOrderId} to ${nextStatus}`);
    setOrders((current) =>
      current.map((order) => (order.orderId === selectedOrderId ? response.data.order : order))
    );
  };

  const sendLocation = () => {
    if (!selectedOrderId) {
      setError("Select an order before sending location.");
      return;
    }

    const nextIndex = (locationIndex + 1) % routePoints.length;
    const location = routePoints[nextIndex];
    setLocationIndex(nextIndex);
    setMessage(`Sent rider location ${location.lat}, ${location.lng}`);

    socket.emit("locationUpdate", {
      orderId: selectedOrderId,
      location,
      tracking: {
        agentLocation: location,
        progress: Math.min(100, 18 + nextIndex * 26),
        distanceLabel: nextIndex === routePoints.length - 1 ? "Delivered" : `${(3.8 - nextIndex).toFixed(1)} km away`,
      },
    });
  };

  return (
    <section className="page-grid">
      <article className="section-headline">
        <p className="label">Rider Panel</p>
        <h2>Update delivery status and rider location live.</h2>
        <p>
          Use this screen as the delivery partner/admin view. Keep the customer tracking page open in another tab to see
          updates arrive through Socket.IO.
        </p>
      </article>

      <div className="rider-grid">
        <article className="card form-card">
          <p className="label">Assigned Order</p>
          {error && <p className="error-text">{error}</p>}
          {message && <p className="success-text">{message}</p>}

          <label>
            Order
            <select value={selectedOrderId} onChange={(event) => setSelectedOrderId(event.target.value)}>
              <option value="">Select order</option>
              {orders.map((order) => (
                <option key={order.orderId} value={order.orderId}>
                  {order.orderId} - {order.itemName}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {statuses.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </select>
          </label>

          <button className="btn primary full" onClick={() => updateStatus()} type="button">
            Update Status
          </button>
          <button className="btn secondary full" onClick={sendLocation} type="button">
            Send Location Ping
          </button>
        </article>

        <article className="card">
          <p className="label">Quick Actions</p>
          <div className="button-row vertical">
            {statuses.map((entry) => (
              <button className="btn secondary" key={entry} onClick={() => updateStatus(entry)} type="button">
                Mark {entry}
              </button>
            ))}
          </div>
        </article>

        <article className="card">
          <p className="label">Customer View</p>
          {selectedOrder ? (
            <>
              <h3>{selectedOrder.itemName}</h3>
              <p>{selectedOrder.restaurant}</p>
              <p>{selectedOrder.paid ? `Paid Rs ${selectedOrder.amount}` : "Payment pending"}</p>
              <Link className="btn primary" to={`/track-order/${selectedOrder.orderId}`}>
                Open Tracking
              </Link>
            </>
          ) : (
            <p>No order selected.</p>
          )}
        </article>
      </div>
    </section>
  );
}
