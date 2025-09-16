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
        <div className="login-miniheader">
          <img
            src={logo}
            alt="Logo aziendale"
            width={28}
            height={30}
            style={{ display: "block", objectFit: "contain", borderRadius: 4 }}
          />
          <strong>Dynamics 365 Business Central</strong>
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
