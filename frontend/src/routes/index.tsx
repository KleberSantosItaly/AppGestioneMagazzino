// src/routes/index.tsx
import { Routes, Route, Navigate } from "react-router-dom";
import Protected from "../components/Protected";
import Home from "../pages/Home";
import SignIn from "../pages/SignIn";
import AuthCallback from "../AuthCallback";
import SpedizioniList from "../pages/SpedizioniList";
import SpedizioniScan from "../pages/SpedizioniScan";

export default function AppRoutes() {
  return (
    <Routes>
      {/* pubblico */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* protette */}
      <Route
        path="/"
        element={
          <Protected>
            <Home />
          </Protected>
        }
      />
      <Route
        path="/spedizioni"
        element={
          <Protected>
            <SpedizioniList />
          </Protected>
        }
      />
      <Route
        path="/spedizioni/scan"
        element={
          <Protected>
            <SpedizioniScan />
          </Protected>
        }
      />

      {/* fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
