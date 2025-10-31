// src/pages/Error.tsx
// Tela de erro quando usuário não tem autorização

import { useNavigate } from "react-router-dom";
import { msalApp } from "../auth/msal";
import { clearSession } from "../state/session";
import logo from "../assets/logo-azienda.png";

export default function Error() {
  const nav = useNavigate();

  const handleLogout = async () => {
    // Limpa sessão aplicativa
    clearSession();
    
    // Logout do MSAL
    const accounts = msalApp.getAllAccounts();
    if (accounts.length > 0) {
      await msalApp.logoutPopup({ account: accounts[0] });
    }
    
    // Redireciona para login
    nav("/signin", { replace: true });
  };

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#f3f4f6" }}>
      {/* Header stile BC */}
      <header
        style={{
          height: 56,
          background: "#111827",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          boxShadow: "0 1px 0 rgba(0,0,0,.3)",
          gap: 10,
        }}
      >
        <img
          src={logo}
          alt="Logo aziendale"
          width={37}
          height={40}
          style={{ display: "block", objectFit: "contain", borderRadius: 6 }}
        />
        <strong style={{ letterSpacing: 0.2 }}>Dynamics 365 Business Central</strong>
      </header>

      {/* Contenuto centrato */}
      <main style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(12px, 3vw, 24px)",
      }}>
        <div style={{
          width: "min(520px, 94vw)",
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          boxShadow: "0 12px 36px rgba(0,0,0,.08)",
          padding: 24,
          textAlign: "center",
        }}>
          {/* Ícone de erro */}
          <div style={{
            width: 64,
            height: 64,
            margin: "0 auto 16px",
            background: "#fee2e2",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
          }}>
            ⚠️
          </div>

          <h2 style={{ margin: "0 0 12px 0", fontSize: 24, fontWeight: 600, color: "#111827" }}>
            Accesso Negato
          </h2>

          <p style={{ color: "#6b7280", fontSize: 15, lineHeight: 1.6, margin: "0 0 24px 0" }}>
            Utente non autorizzato. Contatta l'amministratore di sistema.
          </p>

          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              height: 44,
              padding: "0 16px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              background: "#1f6feb",
              color: "#fff",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Torna al login
          </button>

          <p style={{ marginTop: 16, fontSize: 13, color: "#9ca3af" }}>
            Se ritieni che questo sia un errore, contatta il supporto tecnico.
          </p>
        </div>
      </main>
    </div>
  );
}