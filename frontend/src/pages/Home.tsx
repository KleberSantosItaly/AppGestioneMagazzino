import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { loadSession, clearSession } from "../state/session";
import logo from "../assets/logo-azienda.png";

export default function Home() {
  const nav = useNavigate();
  const session = useMemo(() => loadSession(), []);

  const tiles = [
    { key: "spedizioni", label: "Spedizioni", enabled: true, onClick: () => nav("/spedizioni") },
    { key: "carichi", label: "Carichi", enabled: true, onClick: () => nav("/carichi") },
    { key: "ricerca", label: "Ricerca documento", enabled: false },
    { key: "scanner", label: "Scanner libero", enabled: false },
    { key: "config", label: "Configurazioni", enabled: false },
    { key: "sync", label: "Sincronizzazione", enabled: false },
  ];

  return (
    <div className="home-shell">
      {/* Header da Home IGUAL ao miniheader do Login, dentro de um card */}
      <div className="home-header-card">
        <div className="login-card"style={{ width: "min(720px, 96vw)", overflow: "hidden" }}>     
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
                <strong style={{ letterSpacing: 0.2 }}>
                  Dynamics 365 Business Central
                </strong>
              </header>
          </div>
       </div>

      <main className="home-main">
        {/* Info pequena: Azienda / Operatore */}
        <div className="home-context">
          <span>Azienda: <b>{session.azienda}</b></span>
          <span>Operatore: <b>{session.idOperatore}</b></span>
        </div>

        <h1 className="home-title">Menu</h1>

        <div className="home-tiles">
          {tiles.map(t => (
            <button
              key={t.key}
              className="btn-tile"
              disabled={!t.enabled}
              onClick={t.enabled ? t.onClick : undefined}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="home-footer">
          <button
            className="btn-outline"
            onClick={() => {
              clearSession();
              location.href = "/login";
            }}
          >
            Annulla
          </button>
        </div>
      </main>
    </div>
  );
}
