// Pagina di "login applicativo" dopo il sign-in Microsoft.
// Stile Business Central: card bianco con mini-header scuro, tipografia Segoe UI.
// Logica invariata (carica aziende, salva sessione).

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCompanies } from "../api-bc";
import { loadSession, saveSession } from "../state/session";
import { isSignedIn, loginPopupMs, switchAccountPopup } from "../auth/msal";
import logo from "../assets/logo-azienda.png"; // 37x40

export default function Login() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>([]);

  // Valori preesistenti in sessione
  const session = useMemo(() => loadSession(), []);
  const [azienda, setAzienda] = useState(session.azienda || "");
  const [idOperatore, setIdOperatore] = useState(session.idOperatore || "");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // Garantiamo che l'utente sia autenticato AAD (popup ufficiale se serve)
        if (!isSignedIn()) await loginPopupMs();

        const list = await fetchCompanies();
        setCompanies(list);

        // Pre-selezione da .env se non c'è ancora una scelta
        if (!azienda) {
          const pre = list.find(c => c.name === import.meta.env.VITE_BC_COMPANY);
          if (pre) setAzienda(pre.name);
        }
      } catch (err) {
        console.error(err);
        alert("Errore durante il caricamento delle aziende. Riprova.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleConfirm() {
    if (!azienda) return alert("Seleziona l'azienda.");
    if (!idOperatore?.trim()) return alert("Inserisci l'ID Operatore (o scansiona il badge).");
    saveSession({ azienda, idOperatore: idOperatore.trim() });
    nav("/home");
  }

  return (
    <div className="login-shell">
      {/* Card bianco stile BC */}
      <div className="login-card">
        {/* Mini-header scuro interno */}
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

        {/* Corpo del card */}
        <div className="login-panel">
          <h1 className="login-title">Gestione Magazzino</h1>
          <p className="login-desc">
            Seleziona l’azienda e inserisci l’ID operatore (badge) per continuare.
          </p>

          {loading ? (
            <p>Caricamento…</p>
          ) : (
            <div className="login-form">
              <label className="login-label">
                <span>Azienda</span>
                <select
                  value={azienda}
                  onChange={(e) => setAzienda(e.target.value)}
                  className="login-input"
                >
                  <option value="">— seleziona —</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label className="login-label">
                <span>ID Operatore (badge)</span>
                <input
                  autoFocus
                  value={idOperatore}
                  onChange={(e) => setIdOperatore(e.target.value)}
                  placeholder="Scansiona o digita e premi Invio…"
                  className="login-input"
                  onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
                />
              </label>

              <div className="login-actions">
                <button onClick={handleSwitchAccount} className="btn ghost">
                Cambia account Microsoft
                </button>
                <button onClick={handleConfirm} className="btn primary">
                  Continua
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

    // Cambia l'account Microsoft (popup ufficiale)
async function handleSwitchAccount() {
  try {
    setLoading(true);
    await switchAccountPopup();         // <-- abre o seletor SEMPRE
    const list = await fetchCompanies(); // recarrega aziende para o novo utente
    setCompanies(list);

    // se não houver seleção ainda, pré-seleciona a da .env se existir
    if (!azienda) {
      const pre = list.find(c => c.name === import.meta.env.VITE_BC_COMPANY);
      if (pre) setAzienda(pre.name);
    }

    // opcional: limpa o ID operatore para evitar mismatch entre utente AAD e badge
    setIdOperatore("");
  } catch (e: any) {
    alert(`Errore nel cambio account: ${e?.message || e}`);
  } finally {
    setLoading(false);
  }
}

}
