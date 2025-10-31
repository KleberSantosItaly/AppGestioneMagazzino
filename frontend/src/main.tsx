import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthCallback } from "./routes/AuthCallback";
import Gate from "./routes/Gate";
import SignIn from "./pages/SignIn";
import LoadingUser from "./pages/LoadingUser";
import Error from "./pages/Error";
import Home from "./pages/Home";
import SpedizioniScan from "./pages/SpedizioniScan";
import CarichiList from "./pages/CarichiList";
import CarichiScan from "./pages/CarichiScan";  // ⬅️ ADICIONAR IMPORT
import "./index.css";
import CarichiItemsScan from "./pages/CarichiItemsScan";
import CarichiSuccess from "./pages/CarichiSuccess";
import SpedizioniList from "./pages/SpedizioniList";
import SpedizioniItemsScan from "./pages/SpedizioniItemsScan";
import SpedizioniSuccess from "./pages/SpedizioniSuccess";


const router = createBrowserRouter([
  // Porta d'ingresso: decide dove andare
  { path: "/", element: <Gate /> },

  // Flusso di autenticazione
  { path: "/signin", element: <SignIn /> },
  { path: "/auth/callback", element: <AuthCallback /> },

  // Carregamento automático de dados do usuário
  { path: "/loading-user", element: <LoadingUser /> },

  // Tela de erro (sem autorização)
  { path: "/error", element: <Error /> },

  // Aree protette (richiedono sessione completa)
  { path: "/home", element: <Home /> },
  { path: "/spedizioni", element: <SpedizioniList /> },
  { path: "/spedizioni/scan", element: <SpedizioniScan /> },
  { path: "/carichi", element: <CarichiList /> },
  { path: "/carichi-scan", element: <CarichiScan /> },  
  { path: "/carichi-items-scan", element: <CarichiItemsScan /> },
  { path: "/carichi-success", element: <CarichiSuccess /> },

  { path: "/spedizioni", element: <SpedizioniList /> },
  { path: "/spedizioni-scan", element: <SpedizioniScan /> },
  { path: "/spedizioni-items-scan", element: <SpedizioniItemsScan /> },
  { path: "/spedizioni-success", element: <SpedizioniSuccess /> },  
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

