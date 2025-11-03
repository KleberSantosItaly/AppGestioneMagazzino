import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { loadSession, clearSession } from "../state/session";
import { logoutMs } from "../auth/msal";
import logo from "../assets/logo-azienda.png";

export default function Home() {
  const nav = useNavigate();
  const session = useMemo(() => loadSession(), []);

  // Helper para verificar se usuário tem permissão
  const hasPermission = (option: string) => {
    return session.permissions.includes(option);
  };

  // Configuração dos botões com mapeamento de permissões
  const tiles = [
    { 
      key: "carichi", 
      label: "Carichi", 
      permission: "Receive",
      onClick: () => nav("/carichi") 
    },
    { 
      key: "spedizioni", 
      label: "Spedizioni", 
      permission: "Pick",
      onClick: () => nav("/spedizioni") 
    },
    { 
      key: "putaway", 
      label: "Put-Away", 
      permission: "PutAway",
      onClick: () => {} // Futuro
    },
    { 
      key: "move", 
      label: "Movimentazione", 
      permission: "Move",
      onClick: () => {} // Futuro
    },
    { 
      key: "count", 
      label: "Conteggio", 
      permission: "Count",
      onClick: () => {} // Futuro
    },
    { 
      key: "itemlookup", 
      label: "Ricerca articolo", 
      permission: "ItemLookup",
      onClick: () => {} // Futuro
    },
  ];

  const handleLogout = async () => {
    clearSession();
    await logoutMs();
    nav("/signin", { replace: true });
  };

  return (
    <div className="home-shell">
      {/* Header da Home IGUAL ao miniheader do Login, dentro de um card */}
      <div className="home-header-card">
        <div className="login-card" style={{ width: "min(720px, 96vw)", overflow: "hidden" }}>     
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
          <span>Operatore: <b>{session.userName}</b></span>
        </div>

        <h1 className="home-title">Menu</h1>

        <div className="home-tiles">
          {tiles.map(t => {
            const enabled = hasPermission(t.permission);
            return (
              <button
                key={t.key}
                className="btn-tile"
                disabled={!enabled}
                onClick={enabled ? t.onClick : undefined}
                style={{
                  opacity: enabled ? 1 : 0.5,
                  cursor: enabled ? 'pointer' : 'not-allowed'
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="home-footer">
          <button
            className="btn-outline"
            onClick={handleLogout}
          >
            Disconnetti
          </button>
        </div>
      </main>
    </div>
  );
}