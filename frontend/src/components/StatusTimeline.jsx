const steps = ["Order placed", "Preparing", "Out for delivery", "Delivered"];

export default function StatusTimeline({ activeStep = 1, progress = 18 }) {
  return (
    <article className="card">
      <div className="split-row">
        <div>
          <p className="label">Status Timeline</p>
          <h3>Order progress</h3>
        </div>
        <span className="pill">{progress}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="timeline">
        {steps.map((step, index) => (
          <span className={index < activeStep ? "done" : ""} key={step}>
            {step}
          </span>
        ))}
      </div>
    </article>
  );
}
