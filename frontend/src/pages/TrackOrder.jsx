import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import MapView from "../components/MapView.jsx";
import StatusTimeline from "../components/StatusTimeline.jsx";

const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function TrackOrder() {
  const { id } = useParams();
  const [payload, setPayload] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    api
      .get(id ? `/orders/${id}` : "/orders/latest")
      .then((response) => {
        setPayload(response.data);
        setLocation(response.data.tracking?.agentLocation);
      })
      .catch(() => setError("Unable to load tracking details for this order."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const socket = io(socketUrl);

    if (id) {
      socket.emit("joinOrder", id);
    }

    socket.on("orderLocation", (data) => {
      if (data.orderId && id && data.orderId !== id) {
        return;
      }

      setLocation(data.location);
      setPayload((current) =>
        current
          ? {
              ...current,
              tracking: { ...current.tracking, ...data.tracking },
              notifications: data.notifications || current.notifications,
            }
          : current
      );
    });

    return () => socket.disconnect();
  }, []);

  const triggerScenario = async (mode) => {
    try {
      const response = await api.post("/orders/simulate", { mode, orderId: payload?.order?.orderId });
      setPayload(response.data);
    } catch {
      setError("Could not update the simulation right now.");
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const downloadReceipt = () => {
    if (!order?.receipt) {
      return;
    }

    const receiptText = [
      "SwiftBite Receipt",
      `Receipt ID: ${order.receipt.receiptId}`,
      `Order ID: ${order.orderId}`,
      `Item: ${order.itemName}`,
      `Restaurant: ${order.restaurant}`,
      `Amount paid: ${order.receipt.amountPaidLabel}`,
      `Payment method: ${order.receipt.paymentMethod}`,
      `Paid at: ${order.receipt.paidAt}`,
    ].join("\n");
    const blob = new Blob([receiptText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${order.receipt.receiptId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const order = payload?.order;
  const tracking = payload?.tracking;

  return (
    <section className="page-grid">
      <article className="section-headline">
        <p className="label">Track Order</p>
        <h2>{order ? order.itemName : "No active order"}</h2>
        <p>{tracking?.status || "Create an order to start realtime tracking."}</p>
      </article>

      {loading && <article className="card">Loading live tracking...</article>}
      {error && <article className="card error-text">{error}</article>}
      {!loading && !order && (
        <article className="card empty-card">
          <p className="label">No Active Order</p>
          <h3>Place an order to start tracking.</h3>
          <p>The live map, rider details, payment receipt, and notifications appear after checkout.</p>
          <Link className="btn primary" to="/place-order">
            Place Order
          </Link>
        </article>
      )}

      {order && (
        <>
          <div className="stat-grid four">
            <article className="card">
              <p className="label">ETA</p>
              <h3>{tracking.etaLabel}</h3>
            </article>
            <article className="card">
              <p className="label">Distance</p>
              <h3>{tracking.distanceLabel}</h3>
            </article>
            <article className="card">
              <p className="label">Confidence</p>
              <h3>{tracking.confidence}%</h3>
            </article>
            <article className="card">
              <p className="label">Anxiety Score</p>
              <h3>{tracking.anxietyScore}/100</h3>
            </article>
          </div>

          <div className="tracking-grid">
            <div className="tracking-main">
              <MapView location={location} tracking={tracking} />
              <StatusTimeline activeStep={tracking.activeStep} progress={tracking.progress} />
            </div>

            <aside className="tracking-side">
              {order.receipt && (
                <article className="card receipt-card">
                  <p className="label">Payment Receipt</p>
                  <h3>{order.receipt.amountPaidLabel} paid</h3>
                  <div className="receipt-line">
                    <span>Receipt ID</span>
                    <strong>{order.receipt.receiptId}</strong>
                  </div>
                  <div className="receipt-line">
                    <span>Ordered item</span>
                    <strong>{order.itemName}</strong>
                  </div>
                  <div className="receipt-line">
                    <span>Payment method</span>
                    <strong>{order.receipt.paymentMethod}</strong>
                  </div>
                  <div className="button-row">
                    <button className="btn secondary" onClick={printReceipt} type="button">
                      Print
                    </button>
                    <button className="btn secondary" onClick={downloadReceipt} type="button">
                      Download
                    </button>
                  </div>
                </article>
              )}

              <article className="card">
                <p className="label">Rider Details</p>
                <h3>{order.riderName}</h3>
                <p>{order.vehicle} - Rating {order.riderRating}</p>
                <p>{order.riderPhone}</p>
              </article>

              <article className="card">
                <div className="split-row">
                  <p className="label">Simulation</p>
                  <span className="pill teal">Demo</span>
                </div>
                <div className="button-row vertical">
                  <button className="btn secondary" onClick={() => triggerScenario("normal")} type="button">
                    Normal
                  </button>
                  <button className="btn secondary" onClick={() => triggerScenario("delay")} type="button">
                    Fake Delay
                  </button>
                  <button className="btn secondary" onClick={() => triggerScenario("nearby")} type="button">
                    Rider Near
                  </button>
                </div>
              </article>

              <article className="card">
                <p className="label">Notifications</p>
                <div className="feed">
                  {(payload.notifications || []).map((item) => (
                    <p key={item.id}>{item.copy}</p>
                  ))}
                </div>
              </article>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
