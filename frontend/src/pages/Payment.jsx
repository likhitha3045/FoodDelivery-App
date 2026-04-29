import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Payment() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  const [order, setOrder] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setError("No order selected for payment.");
      setLoading(false);
      return;
    }

    api
      .get(`/orders/${orderId}`)
      .then((response) => setOrder(response.data.order))
      .catch(() => setError("Unable to load this order. Please create a new order."))
      .finally(() => setLoading(false));
  }, [orderId]);

  const checkout = async () => {
    setError("");
    setPaying(true);

    try {
      const response = await api.post("/payment/create-session", { orderId });

      if (response.data.url) {
        window.location.href = response.data.url;
        return;
      }

      setReceipt(response.data.receipt);
      setTimeout(() => {
        window.location.href = response.data.redirectUrl || `/track-order/${orderId}`;
      }, 1200);
    } catch (apiError) {
      setError(apiError.response?.data?.error || "Payment failed. Please try again.");
      setPaying(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const downloadReceipt = () => {
    if (!receipt || !order) {
      return;
    }

    const receiptText = [
      "SwiftBite Receipt",
      `Receipt ID: ${receipt.receiptId}`,
      `Order ID: ${order.orderId}`,
      `Item: ${order.itemName}`,
      `Restaurant: ${order.restaurant}`,
      `Amount paid: ${receipt.amountPaidLabel}`,
      `Payment method: ${receipt.paymentMethod}`,
      `Paid at: ${receipt.paidAt}`,
    ].join("\n");
    const blob = new Blob([receiptText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${receipt.receiptId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="page-grid">
      <article className="hero-panel payment-panel">
        <p className="label">Payment</p>
        <h2>Stripe-ready checkout flow</h2>
        <p>
          In development mode, this can simulate success. Add `STRIPE_SECRET` to redirect users to a real Stripe
          Checkout session.
        </p>
      </article>

      <div className="payment-grid">
        <article className="card">
          <p className="label">Order Summary</p>
          {loading && <p>Loading order summary...</p>}
          {error && <p className="error-text">{error}</p>}
          <h3>{order?.itemName || "Selected food order"}</h3>
          <p>{order?.restaurant || "Restaurant details will appear here."}</p>
          <div className="receipt-line">
            <span>Order ID</span>
            <strong>{order?.orderId || orderId || "Pending"}</strong>
          </div>
          <div className="receipt-line">
            <span>Food total</span>
            <strong>{order?.totalLabel || "Rs 0"}</strong>
          </div>
          <div className="receipt-line">
            <span>Delivery fee</span>
            <strong>Rs 0</strong>
          </div>
          <div className="receipt-line total">
            <span>Amount to pay</span>
            <strong>{order?.totalLabel || "Rs 0"}</strong>
          </div>
          <button className="btn primary full" disabled={!order || paying} onClick={checkout} type="button">
            {paying ? "Processing..." : `Pay ${order?.totalLabel || ""}`}
          </button>
        </article>

        <article className="card receipt-card">
          <p className="label">Receipt</p>
          {receipt ? (
            <>
              <h3>Payment successful</h3>
              <div className="receipt-line">
                <span>Receipt ID</span>
                <strong>{receipt.receiptId}</strong>
              </div>
              <div className="receipt-line">
                <span>Amount paid</span>
                <strong>{receipt.amountPaidLabel}</strong>
              </div>
              <div className="receipt-line">
                <span>Payment method</span>
                <strong>{receipt.paymentMethod}</strong>
              </div>
              <div className="button-row">
                <button className="btn secondary" onClick={printReceipt} type="button">
                  Print
                </button>
                <button className="btn secondary" onClick={downloadReceipt} type="button">
                  Download
                </button>
              </div>
              <p>Opening live tracking...</p>
            </>
          ) : (
            <p>Your receipt will appear here immediately after payment.</p>
          )}
        </article>
      </div>
    </section>
  );
}
