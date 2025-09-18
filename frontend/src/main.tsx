import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthCallback } from "./routes/AuthCallback";
import Gate from "./routes/Gate";
//import { Protected } from "./components/Protected";
import SignIn from "./pages/SignIn";
import Login from "./pages/Login";
import Home from "./pages/Home";
import SpedizioniList from "./pages/SpedizioniList";
import SpedizioniScan from "./pages/SpedizioniScan"; // <-- IMPORTA O SCAN
import CarichiList from "./pages/CarichiList";
import "./index.css";

const router = createBrowserRouter([
  // Porta d'ingresso: decide dove andare
  { path: "/", element: <Gate /> },

  // Flusso di autenticazione
  { path: "/signin", element: <SignIn /> },
  { path: "/auth/callback", element: <AuthCallback /> },

  // Login applicativo (Azienda + ID Operatore)
  { path: "/login", element: <Login /> },

  // Aree protette (richiedono sessione applicativa)
  { path: "/home", element: <Home /> },
  { path: "/spedizioni", element: <SpedizioniList /> },
  { path: "/spedizioni/scan", element: <SpedizioniScan /> }, // <-- NOVA ROTA
  { path: "/carichi", element: <CarichiList /> },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
