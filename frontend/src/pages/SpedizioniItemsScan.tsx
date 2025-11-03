// src/pages/SpedizioniItemsScan.tsx
import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { loadSession } from "../state/session";
import { getShipmentLinesWithTracking, type ShipmentLine, type TrackingInfo } from "../api/soap";
import logo from "../assets/logo-azienda.png";
import "../App.css";

type ScanState = "idle" | "success" | "error";

export default function SpedizioniItemsScan() {
  const nav = useNavigate();
  const location = useLocation();
  const session = useMemo(() => loadSession(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const shipmentNo = location.state?.shipmentNo as string;
  const confirmedQuantity = location.state?.confirmedQuantity as number;
  
  const [lines, setLines] = useState<ShipmentLine[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [scannedCodes, setScannedCodes] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const currentLine = lines[currentLineIndex];
  const totalLines = lines.length;
  const scannedCount = scannedCodes.length;
  const expectedCount = currentLine?.tracking.length || 0;
  const progressPercent = expectedCount > 0 ? (scannedCount / expectedCount) * 100 : 0;

  useEffect(() => {
    async function loadLines() {
      if (!shipmentNo) {
        nav("/spedizioni-scan");
        return;
      }

      try {
        console.log(`📦 [SpedizioniItemsScan] Carregando linhas da expedição ${shipmentNo}...`);
        setLoading(true);
        setError(null);

        if (!session.azienda) {
          throw new Error("Sessione non valida");
        }

        const result = await getShipmentLinesWithTracking(shipmentNo, session.azienda);
        
        console.log(`✅ [SpedizioniItemsScan] Linhas carregadas:`, result);
        setLines(result);
      } catch (err: any) {
        console.error("❌ [SpedizioniItemsScan] Erro ao carregar linhas:", err);
        setError(err.message || "Errore nel caricamento dei dati");
      } finally {
        setLoading(false);
      }
    }

    loadLines();
  }, [shipmentNo, session.azienda, nav]);

  useEffect(() => {
    if (!loading && !error && scanState !== "error") {
      inputRef.current?.focus();
    }
  }, [loading, error, scanState, scannedCodes.length]);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    
    const code = inputValue.trim().toUpperCase();
    if (!code || !currentLine) return;

    console.log(`🔍 [Scan] Validando código: "${code}"`);
    console.log(`📋 [Scan] Tracking disponível:`, currentLine.tracking);
    console.log(`📋 [Scan] Tracking RAW JSON:`, JSON.stringify(currentLine.tracking, null, 2));

    if (scannedCodes.some(sc => sc.trim().toUpperCase() === code)) {
      console.log(`⚠️ [Scan] Código já escaneado`);
      setErrorMessage(`Codice già scansionato!`);
      setShowErrorModal(true);
      setScanState("error");
      return;
    }

    const matchingTrack = currentLine.tracking.find((t: TrackingInfo) => {
      const serial = (t.serialNo || "").trim().toUpperCase();
      const lot = (t.lotNo || "").trim().toUpperCase();
      
      console.log(`🔍 [Scan] Comparando com serial: "${serial}", lot: "${lot}"`);
      console.log(`🔍 [Scan] Objeto tracking completo:`, t);
      
      return serial === code || lot === code;
    });

    if (!matchingTrack) {
      console.log(`❌ [Scan] Código EAN não encontrado no tracking`);
      setErrorMessage(`Codice EAN non trovato!`);
      setShowErrorModal(true);
      setScanState("error");
      return;
    }

    console.log(`✅ [Scan] Código válido! Match:`, matchingTrack);
    setScannedCodes(prev => [...prev, code]);
    setScanState("success");
    setInputValue("");

    setTimeout(() => {
      setScanState("idle");
    }, 800);

    if (scannedCount + 1 >= expectedCount) {
      setTimeout(() => {
        handleLineComplete();
      }, 1000);
    }
  };

  const handleLineComplete = () => {
    console.log(`✅ [SpedizioniItemsScan] Linha ${currentLineIndex + 1} completada`);
    
    if (currentLineIndex + 1 < totalLines) {
      setCurrentLineIndex(prev => prev + 1);
      setScannedCodes([]);
      setScanState("idle");
      setInputValue("");
    } else {
      console.log(`🎉 [SpedizioniItemsScan] Todas as linhas completadas!`);
      nav("/spedizioni-success", {
        state: { shipmentNo }
      });
    }
  };

  const handleAnnulla = () => {
    nav("/spedizioni");
  };

  const handleCloseErrorModal = () => {
    setShowErrorModal(false);
    setScanState("idle");
    setInputValue("");
  };

  const getInputBorderColor = () => {
    if (scanState === "success") return "#10b981";
    if (scanState === "error") return "#ef4444";
    return "#e1dfdd";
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
            <button onClick={() => nav("/spedizioni-scan")} className="btn-outline">
              Torna indietro
            </button>
          </div>
        )}

        {!loading && !error && currentLine && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px' }}>
              <h1 style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: 600, margin: 0 }}>
                Spedizione {shipmentNo}
              </h1>
              <span style={{ fontSize: '18px', fontWeight: 600, color: '#0f8a8a' }}>
                Linea {currentLineIndex + 1}/{totalLines}
              </span>
            </div>

            <div className="receipt-info">
              <div className="receipt-info-row">
                <span className="receipt-info-label">Line Number</span>
                <span className="receipt-info-value">{currentLine.lineNo}</span>
              </div>
              
              <div className="receipt-info-row">
                <span className="receipt-info-label">Item</span>
                <span className="receipt-info-value">{currentLine.item}</span>
              </div>
              
              <div className="receipt-info-row">
                <span className="receipt-info-label">Description</span>
                <span className="receipt-info-value">{currentLine.description}</span>
              </div>
              
              <div className="receipt-info-row">
                <span className="receipt-info-label">Quantity To Ship</span>
                <span className="receipt-info-value">{currentLine.qtyToShip} {currentLine.uom}</span>
              </div>
            </div>

            <div style={{ marginTop: '32px', marginBottom: '24px' }}>
              <h2 style={{ 
                textAlign: 'center', 
                fontSize: '20px', 
                fontWeight: 600, 
                marginBottom: '16px',
                color: '#323130'
              }}>
                Leggere Lotte/Serial
              </h2>
              
              <form onSubmit={handleScan} style={{ display: 'flex', justifyContent: 'center' }}>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="scan-input"
                  placeholder="Scansiona o digita..."
                  autoComplete="off"
                  style={{
                    borderColor: getInputBorderColor(),
                    boxShadow: scanState === "success" 
                      ? '0 0 0 3px rgba(16, 185, 129, 0.1)' 
                      : scanState === "error"
                      ? '0 0 0 3px rgba(239, 68, 68, 0.1)'
                      : undefined
                  }}
                />
              </form>
            </div>

            <div className="progress-container">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="progress-label">
                {scannedCount}/{expectedCount} scansionati
              </div>
            </div>

            <div className="home-footer" style={{ justifyContent: 'center', marginTop: '40px' }}>
              <button
                onClick={handleAnnulla}
                className="btn-outline"
                style={{ minWidth: '140px' }}
              >
                Annulla
              </button>
            </div>
          </>
        )}
      </main>

      {showErrorModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">❌ Errore</h3>
            <p className="modal-message">{errorMessage}</p>
            <div className="modal-buttons">
              <button
                onClick={handleCloseErrorModal}
                className="btn-outline"
                style={{
                  minWidth: '120px',
                  background: '#0f8a8a',
                  color: '#fff',
                  borderColor: '#0f8a8a'
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}