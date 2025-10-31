import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { loadSession } from "../state/session";
import { postReceipt } from "../api/soap.ts";
import logo from "../assets/logo-azienda.png";
import "../App.css";

export default function CarichiSuccess() {
  const nav = useNavigate();
  const location = useLocation();
  const session = useMemo(() => loadSession(), []);
  
  const receiptNo = location.state?.receiptNo as string;
  
  const [posting, setPosting] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function postReceiptToBC() {
      if (!receiptNo) {
        nav("/carichi");
        return;
      }

      try {
        console.log(`📤 [CarichiSuccess] Postando recebimento ${receiptNo}...`);
        setPosting(true);
        setError(null);

        if (!session.azienda) {
          throw new Error("Sessione non valida");
        }

        const result = await postReceipt(receiptNo, session.azienda);
        
        console.log(`✅ [CarichiSuccess] Recebimento postado:`, result);
        
        if (result.posted) {
          setSuccess(true);
        } else {
          throw new Error("Errore durante la registrazione");
        }
      } catch (err: any) {
        console.error("❌ [CarichiSuccess] Erro ao postar recebimento:", err);
        
        // ⬅️ NOVO: Se o erro for "does not exist", significa sucesso!
        // Isso acontece porque após postar, o recebimento é deletado
        const errorMsg = err.message || "";
        if (errorMsg.includes("does not exist") || errorMsg.includes("non esiste")) {
          console.log("✅ [CarichiSuccess] Recebimento postado com sucesso (documento não existe mais)");
          setSuccess(true);
        } else {
          setError(errorMsg || "Errore nella registrazione");
        }
      } finally {
        setPosting(false);
      }
    }

    postReceiptToBC();
  }, [receiptNo, session.azienda, nav]);

  const handleBack = () => {
    nav("/carichi");
  };

  return (
    <div className="home-shell">
      <div className="home-header-card">
        <header className="bc-header">
          <img src={logo} alt="Logo" className="bc-logo" />
          <strong className="bc-title">Dynamics 365 Business Central</strong>
        </header>
      </div>

      <main className="home-main">
        <div className="home-context">
          <span>Azienda: <b>{session.azienda}</b></span>
          <span>Operatore: <b>{session.userName}</b></span>
        </div>

        {posting && (
          <div className="loading-message">
            <div className="spinner" />
            <p>Registrazione in corso...</p>
          </div>
        )}

        {success && !posting && (
          <div className="success-container">
            <div className="success-icon">✅</div>
            <h1 className="success-title">Successo!</h1>
            <p className="success-message">
              Ricevimento <strong>{receiptNo}</strong> confermato con successo
            </p>
            <button
              onClick={handleBack}
              className="btn-large btn-primary"
              style={{ marginTop: '32px' }}
            >
              Torna alla lista
            </button>
          </div>
        )}

        {error && !posting && (
          <div className="error-container">
            <div className="error-icon">❌</div>
            <h1 className="error-title">Errore</h1>
            <p className="error-message">
              {error}
            </p>
            <p className="error-hint">
              Per favore, contattare l'amministratore di sistema.
            </p>
            <button
              onClick={handleBack}
              className="btn-outline"
              style={{ marginTop: '32px' }}
            >
              Torna alla lista
            </button>
          </div>
        )}
      </main>
    </div>
  );
}