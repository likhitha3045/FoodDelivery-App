import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: JSON.parse(localStorage.getItem("swiftbite_user") || "null")?.name || "Aarav",
    phone: "+91 98765 43210",
    address: "221B Maple Residency, Shanghai Road",
  });
  const [error, setError] = useState("");

  const login = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await api.post("/auth/demo-login", form);
      localStorage.setItem("swiftbite_token", response.data.token);
      localStorage.setItem("swiftbite_user", JSON.stringify(response.data.user));
      navigate("/place-order");
    } catch {
      setError("Could not start demo session.");
    }
  };

  return (
    <section className="page-grid">
      <article className="section-headline">
        <p className="label">Login</p>
        <h2>Start a demo user session.</h2>
        <p>Orders created after login are tied to this user, so order history feels more realistic.</p>
      </article>

      <form className="card form-card auth-card" onSubmit={login}>
        <p className="label">Demo Auth</p>
        {error && <p className="error-text">{error}</p>}
        <label>
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        </label>
        <label>
          Address
          <textarea value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
        </label>
        <button className="btn primary full" type="submit">
          Continue
        </button>
      </form>
    </section>
  );
}
