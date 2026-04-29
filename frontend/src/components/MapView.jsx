export default function MapView({ location, tracking }) {
  const progress = tracking?.progress ?? 18;
  const riderLeft = `${Math.min(92, Math.max(8, progress))}%`;

  return (
    <article className="card map-card">
      <div className="split-row">
        <div>
          <p className="label">Live Map</p>
          <h3>{tracking?.distanceLabel || "Waiting for rider"}</h3>
        </div>
        <span className="pill teal">{tracking?.traffic || "Normal traffic"}</span>
      </div>
      <div className="map-canvas">
        <div className="map-grid" />
        <div className="route-line" />
        <div className="map-pin start">R</div>
        <div className="map-pin end">U</div>
        <div className="rider-dot" style={{ left: riderLeft }} />
      </div>
      <div className="metric-row">
        <span>Lat {location?.lat || "28.6139"}</span>
        <span>Lng {location?.lng || "77.2090"}</span>
      </div>
    </article>
  );
}
