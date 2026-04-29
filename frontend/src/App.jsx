import { Navigate, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import Overview from "./pages/Overview.jsx";
import PlaceOrder from "./pages/PlaceOrder.jsx";
import TrackOrder from "./pages/TrackOrder.jsx";
import OrderHistory from "./pages/OrderHistory.jsx";
import Payment from "./pages/Payment.jsx";
import Metrics from "./pages/Metrics.jsx";
import RiderPanel from "./pages/RiderPanel.jsx";
import Login from "./pages/Login.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="content-shell">
        <Navbar />
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/place-order" element={<PlaceOrder />} />
          <Route path="/track-order/:id" element={<TrackOrder />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/history" element={<OrderHistory />} />
          <Route path="/metrics" element={<Metrics />} />
          <Route path="/rider" element={<RiderPanel />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
