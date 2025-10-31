// src/pages/SpedizioniSuccess.tsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { loadSession } from "../state/session";
import { postShipment } from "../api/soap";
import logo from "../assets/logo-azienda.png";
import "../App.css";

export default function SpedizioniSuccess() {
  const nav = useNavigate();
  const location = useLocation();
  const session = useMemo(() => loadSession(), []);
  
  const shipmentNo = location.state?.shipmentNo as string;
  
  const [posting, setPosting] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function postShipmentNow() {
      if (!shipmentNo) {
        nav("/spedizioni");
        return;
      }

      try {
        console.log(`📤 [SpedizioniSuccess] Postando expedição ${shipmentNo}...`);
        setPosting(true);
        
        if (!session.azienda) {
          throw new Error("Sessione non valida");
        }

        await postShipment(shipmentNo, session.azienda);
        
        console.log(`✅ [SpedizioniSuccess] Expedição postada com sucesso!`);
        setSuccess(true);
      } catch (err: any) {
        console.error(`❌ [SpedizioniSuccess] Erro ao postar:`, err);
        
        const errorMsg = err.message || "";
        
        // Se o erro for "Warehouse Shipment Header does not exist", considera como sucesso
        // (BC deleta o documento após postar)
        if (errorMsg.includes("Warehouse Shipment Header does not exist")) {
          console.log(`✅ [SpedizioniSuccess] Documento já foi postado e deletado pelo BC`);
          setSuccess(true);
        } else {
          // Qualquer outro erro é mostrado ao usuário
          setError(errorMsg);
        }
      } finally {
        setPosting(false);
      }
    }

    postShipmentNow();
  }, [shipmentNo, session.azienda, nav]);

  const handleVoltar = () => {
    nav("/spedizioni");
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
        {posting && (
          <div className="loading-message">
            <div className="spinner" />
            <p>Registrazione in corso...</p>
          </div>
        )}

        {!posting && success && (
          <div className="success-message">
            <div className="success-icon">✅</div>
            <h2>Spedizione Registrata!</h2>
            <p>La spedizione <strong>{shipmentNo}</strong> è stata registrata con successo.</p>
            <button
              onClick={handleVoltar}
              className="btn-outline"
              style={{
                marginTop: '24px',
                minWidth: '160px',
                background: '#0f8a8a',
                color: '#fff',
                borderColor: '#0f8a8a'
              }}
            >
              Torna alla Lista
            </button>
          </div>
        )}

        {!posting && error && (
          <div className="error-message">
            <div className="error-icon">❌</div>
            <h2>Errore nella Registrazione</h2>
            <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{error}</p>
            <button
              onClick={handleVoltar}
              className="btn-outline"
              style={{ marginTop: '24px', minWidth: '160px' }}
            >
              Torna alla Lista
            </button>
          </div>
        )}
      </main>
    </div>
  );
}