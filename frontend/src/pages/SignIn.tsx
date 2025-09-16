// Pagina di sign-in allineata al prototipo:
// - Barra superiore "Dynamics 365 Business Central" con il logo aziendale
// - Card Microsoft perfettamente centrata nell'area visibile (sotto l'header)
// - Comportamento responsivo (mobile/desktop)

import { useEffect } from "react";
import { isSignedIn, loginPopupMs } from "../auth/msal";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo-azienda.png"; // 37x40 salvato in src/assets/

export default function SignIn() {
  const nav = useNavigate();

  // Se l’utente è già autenticato AAD → vai direttamente alla selezione azienda/operatore
  useEffect(() => {
    if (isSignedIn()) nav("/login", { replace: true });
  }, [nav]);

  // Apre la finestra UFFICIALE Microsoft (popup MSAL)
  const onSignIn = async () => {
    try {
      await loginPopupMs();
      nav("/login", { replace: true });
    } catch (e: any) {
      alert(`Errore nell’accesso: ${e?.message || e}`);
    }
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

      {/* Area contenuto: centrata con Flexbox, altezza = viewport - header */}
      <main className="signin-main">
        {/* Card Microsoft */}
        <div
          style={{
            width: "min(420px, 92vw)", // responsivo: max 420px, altrimenti 92% viewport
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            boxShadow: "0 12px 36px rgba(0,0,0,.08)",
            padding: 24,
          }}
        >
          {/* Marchio Microsoft (4 quadranti) */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 22, height: 22, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <span style={{ background: "#f25022" }} />
              <span style={{ background: "#7fba00" }} />
              <span style={{ background: "#00a4ef" }} />
              <span style={{ background: "#ffb900" }} />
            </div>
            <span style={{ fontWeight: 600 }}>Microsoft</span>
          </div>

          <h2 style={{ margin: "6px 0 14px 0", fontWeight: 600 }}>Sign in</h2>
          <p style={{ color: "#6b7280", marginTop: 0, marginBottom: 16 }}>
            Accedi con il tuo account Microsoft per continuare.
          </p>

          <button
            onClick={onSignIn}
            aria-label="Accedi con Microsoft"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              borderRadius: 8,
              border: "1px solid #d1d5db",
              background: "#ffffff",
              padding: "12px 14px",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: 700,
              boxShadow: "0 1px 0 rgba(0,0,0,.04)",
            }}
          >
            <span style={{ width: 18, height: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
              <span style={{ background: "#f25022" }} />
              <span style={{ background: "#7fba00" }} />
              <span style={{ background: "#00a4ef" }} />
              <span style={{ background: "#ffb900" }} />
            </span>
            Accedi con Microsoft
          </button>

          <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", color: "#2563eb", fontSize: 14 }}>
            <a onClick={onSignIn} href="#" style={{ textDecoration: "none" }}>Sign-in options</a>
            <a onClick={onSignIn} href="#" style={{ textDecoration: "none" }}>Create one!</a>
          </div>

          <div style={{ marginTop: 22, fontSize: 12, color: "#6b7280", display: "flex", gap: 12 }}>
            <a onClick={onSignIn} href="#" style={{ color: "#6b7280", textDecoration: "none" }}>Terms of use</a>
            <a onClick={onSignIn} href="#" style={{ color: "#6b7280", textDecoration: "none" }}>Privacy & cookies</a>
          </div>
        </div>
      </main>
    </div>
  );
}
