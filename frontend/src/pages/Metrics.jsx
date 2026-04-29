import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Metrics() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    api.get("/orders/metrics").then((response) => setMetrics(response.data.metrics));
  }, []);

  return (
    <section className="page-grid">
      <article className="section-headline">
        <p className="label">Metrics</p>
        <h2>Product impact dashboard</h2>
        <p>Measure whether tracking visibility reduces uncertainty and improves engagement.</p>
      </article>

      <div className="stat-grid">
        <article className="card">
          <p className="label">Avg Delivery Time</p>
          <h3>{metrics?.avgDeliveryTime || "23 mins"}</h3>
          <div className="bar"><span style={{ width: "72%" }} /></div>
        </article>
        <article className="card">
          <p className="label">Drop-off Rate</p>
          <h3>{metrics?.dropOffRate || "12%"}</h3>
          <div className="bar"><span style={{ width: "24%" }} /></div>
        </article>
        <article className="card">
          <p className="label">Tracking Engagement</p>
          <h3>{metrics?.engagementRate || "64%"}</h3>
          <div className="bar"><span style={{ width: "64%" }} /></div>
        </article>
      </div>
    </section>
  );
}
