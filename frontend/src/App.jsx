import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";

// ===============================
// DONOR
// ===============================

import DonorAuth from "./pages/DonorAuth";
import DonorDashboard from "./pages/DonorDashboard";

// ===============================
// NGO
// ===============================

import NGOAuth from "./pages/NGOAuth";
import NGODashboard from "./pages/NGODashboard";

// ===============================
// DELIVERY AGENT
// ===============================

import DeliveryAgentAuth from "./pages/DeliveryAgentAuth";
import DeliveryAgentDashboard from "./pages/DeliveryAgentDashboard";

// ===============================
// ADMIN
// ===============================

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

function App() {

  return (

    <Routes>

      {/* ================= HOME ================= */}

      <Route
        path="/"
        element={<Home />}
      />



      {/* ================= DONOR ================= */}

      <Route
        path="/donor-auth"
        element={<DonorAuth />}
      />

      <Route
        path="/donor-dashboard"
        element={<DonorDashboard />}
      />



      {/* ================= NGO ================= */}

      <Route
        path="/ngo-auth"
        element={<NGOAuth />}
      />

      <Route
        path="/ngo-dashboard"
        element={<NGODashboard />}
      />



      {/* ================= DELIVERY AGENT ================= */}

      <Route
        path="/agent-auth"
        element={<DeliveryAgentAuth />}
      />

      <Route
        path="/agent-dashboard"
        element={<DeliveryAgentDashboard />}
      />



      {/* ================= ADMIN ================= */}

      <Route
        path="/admin-login"
        element={<AdminLogin />}
      />

      <Route
        path="/admin-dashboard"
        element={<AdminDashboard />}
      />



      {/* ================= FALLBACK ================= */}

      <Route
        path="*"
        element={<Home />}
      />

    </Routes>

  );

}

export default App;