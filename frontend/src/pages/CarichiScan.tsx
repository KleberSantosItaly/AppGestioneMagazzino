import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { loadSession } from "../state/session";
import { getReceiptDetails, type WarehouseReceipt } from "../api/soap";
import logo from "../assets/logo-azienda.png";
import "../App.css";

export default function CarichiScan() {
  const nav = useNavigate();
  const location = useLocation();
  const session = useMemo(() => loadSession(), []);
  
  const selectedReceipts = location.state?.selectedReceipts as WarehouseReceipt[] || [];
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [receiptDetails, setReceiptDetails] = useState<WarehouseReceipt | null>(null);
  const [totalQuantity, setTotalQuantity] = useState<string>("");
  const [originalQuantity, setOriginalQuantity] = useState<number>(0); // ⬅️ NOVO: Guarda quantidade original
  const [showConfirmModal, setShowConfirmModal] = useState(false); // ⬅️ NOVO: Controla modal
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentReceipt = selectedReceipts[currentIndex];
  const totalReceipts = selectedReceipts.length;

  useEffect(() => {
    async function loadReceiptDetails() {
      if (!currentReceipt) {
        nav("/carichi");
        return;
      }

      try {
        console.log(`📦 [CarichiScan] Carregando detalhes do recebimento ${currentReceipt.no}...`);
        setLoading(true);
        setError(null);

        if (!session.azienda) {
          throw new Error("Sessione non valida");
        }

        const details = await getReceiptDetails(currentReceipt.no, session.azienda);
        
        console.log(`✅ [CarichiScan] Detalhes carregados:`, details);
        setReceiptDetails(details);
        setTotalQuantity(String(details.totalQuantity));
        setOriginalQuantity(details.totalQuantity); // ⬅️ NOVO: Salva quantidade original
      } catch (err: any) {
        console.error("❌ [CarichiScan] Erro ao carregar detalhes:", err);
        setError(err.message || "Errore nel caricamento dei dati");
      } finally {
        setLoading(false);
      }
    }

    loadReceiptDetails();
  }, [currentIndex, currentReceipt, session.azienda, nav]);

  const handleAnnulla = () => {
    nav("/carichi");
  };

  // ⬅️ NOVO: Verifica se quantidade foi alterada
  const handleConfirm = () => {
    const qty = parseInt(totalQuantity) || 0;
    
    // Se a quantidade for diferente da original, mostra modal
    if (qty !== originalQuantity) {
      setShowConfirmModal(true);
    } else {
      // Quantidade igual, continua direto
      proceedToNextStep();
    }
  };


    const proceedToNextStep = () => {
    const qty = parseInt(totalQuantity) || 0;
    console.log("✅ Quantidade confirmada:", qty);
    setShowConfirmModal(false);
    
    // Navega para tela de scan de itens
    nav("/carichi-items-scan", {
        state: {
        receiptNo: receiptDetails?.no,
        confirmedQuantity: qty
        }
    });
    };

  // ⬅️ NOVO: Cancela e volta para quantidade original
  const handleModalNo = () => {
    setTotalQuantity(String(originalQuantity));
    setShowConfirmModal(false);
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

        {loading && (
          <div className="loading-message">
            <div className="spinner" />
            <p>Caricamento in corso...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
            <button onClick={() => nav("/carichi")} className="btn-outline">
              Torna alla lista
            </button>
          </div>
        )}

        {!loading && !error && receiptDetails && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px' }}>
              <h1 style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: 600, margin: 0 }}>
                Ricevuta {receiptDetails.no}
              </h1>
              <span style={{ fontSize: '18px', fontWeight: 600 }}>
                {currentIndex + 1}/{totalReceipts}
              </span>
            </div>

            <div className="receipt-info">
              <div className="receipt-info-row">
                <span className="receipt-info-label">Location Code</span>
                <span className="receipt-info-value">{receiptDetails.location}</span>
              </div>
              
              <div className="receipt-info-row">
                <span className="receipt-info-label">Zone Code</span>
                <span className="receipt-info-value">{receiptDetails.zonecode || '-'}</span>
              </div>
              
              <div className="receipt-info-row">
                <span className="receipt-info-label">Bin Code</span>
                <span className="receipt-info-value">{receiptDetails.binCode}</span>
              </div>
              
              <div className="receipt-info-row">
                <span className="receipt-info-label">Vendor shipment Number</span>
                <span className="receipt-info-value">{receiptDetails.vendorShipmentNo || '-'}</span>
              </div>
            </div>

            <div style={{ marginTop: '32px', marginBottom: '32px' }}>
              <h2 style={{ textAlign: 'center', fontSize: '20px', fontWeight: 600, marginBottom: '16px' }}>
                Total Quantity
              </h2>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <input
                  type="number"
                  value={totalQuantity}
                  onChange={(e) => setTotalQuantity(e.target.value)}
                  className="quantity-input"
                  min="0"
                  step="1"
                />
              </div>
            </div>

            <div className="home-footer" style={{ justifyContent: 'space-between' }}>
              <button
                onClick={handleAnnulla}
                className="btn-outline"
                style={{ minWidth: '120px' }}
              >
                Annulla
              </button>
              <button
                onClick={handleConfirm}
                className="btn-outline"
                style={{
                  minWidth: '160px',
                  background: '#0f8a8a',
                  color: '#fff',
                  borderColor: '#0f8a8a'
                }}
              >
                Conferma Quantità
              </button>
            </div>
          </>
        )}
      </main>

      {/* ⬅️ NOVO: Modal de confirmação */}
      {showConfirmModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">⚠️ Attenzione</h3>
            <p className="modal-message">
              La quantità informata è diversa dalla quantità dell'ordine di ricevimento. Desideri continuare?
            </p>
            <div className="modal-buttons">
              <button
                onClick={handleModalNo}
                className="btn-outline"
                style={{ minWidth: '100px' }}
              >
                No
              </button>
              <button
                onClick={proceedToNextStep}
                className="btn-outline"
                style={{
                  minWidth: '100px',
                  background: '#0f8a8a',
                  color: '#fff',
                  borderColor: '#0f8a8a'
                }}
              >
                Sì
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}