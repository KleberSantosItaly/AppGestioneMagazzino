// src/pages/SpedizioniList.tsx - CORRIGIDO PARA FICAR EXATAMENTE IGUAL

import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { loadSession } from "../state/session";
import { getShipments, type WarehouseShipment } from "../api/soap";
import logo from "../assets/logo-azienda.png";
import "../App.css";

export default function SpedizioniList() {
  const nav = useNavigate();
  const session = useMemo(() => loadSession(), []);
  
  const [shipments, setShipments] = useState<WarehouseShipment[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadShipments() {
      try {
        console.log("📦 [SpedizioniList] Carregando expedições...");
        setLoading(true);
        setError(null);

        if (!session.userName || !session.azienda) {
          throw new Error("Sessione non valida");
        }

        const result = await getShipments(session.userName, session.azienda);
        
        console.log(`✅ [SpedizioniList] ${result.length} expedições carregadas`);
        setShipments(result);
      } catch (err: any) {
        console.error("❌ [SpedizioniList] Erro ao carregar expedições:", err);
        setError(err.message || "Errore nel caricamento dei dati");
      } finally {
        setLoading(false);
      }
    }

    loadShipments();
  }, [session.userName, session.azienda]);

  // Toggle de seleção individual
  const toggleSelect = (no: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(no)) {
        next.delete(no);
      } else {
        next.add(no);
      }
      return next;
    });
  };

  // Handlers dos botões
  const handleAnnulla = () => {
    nav("/home");
  };

  const handleProssimo = () => {
    if (selectedIds.size === 0) {
      alert("Seleziona almeno una spedizione per continuare");
      return;
    }
    
    // Navega para próxima tela passando as expedições selecionadas
    const selected = shipments.filter(s => selectedIds.has(s.no));
    nav("/spedizioni-scan", { state: { selectedShipments: selected } });
  };

  return (
    <div className="home-shell">
      {/* Header dentro de um card (igual à Home) */}
      <div className="home-header-card">
        <header className="bc-header">
          <img src={logo} alt="Logo" className="bc-logo" />
          <strong className="bc-title">Dynamics 365 Business Central</strong>
        </header>
      </div>

      {/* Container principal (igual à Home) */}
      <main className="home-main">
        {/* Info da empresa e usuário */}
        <div className="home-context">
          <span>Azienda: <b>{session.azienda}</b></span>
          <span>Operatore: <b>{session.userName}</b></span>
        </div>

        {/* Título da página */}
        <h1 className="page-title">Spedizioni</h1>

        {loading && (
          <div className="loading-message">
            <div className="spinner" />
            <p>Caricamento in corso...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
            <button onClick={() => nav("/home")} className="btn-outline">
              Torna al menu
            </button>
          </div>
        )}

        {!loading && !error && shipments.length === 0 && (
          <div className="empty-message">
            <p>Nessuna spedizione pendente trovata</p>
          </div>
        )}

        {!loading && !error && shipments.length > 0 && (
          <>
            {/* Tabela de expedições */}
            <table className="receipts-table">
              <thead>
                <tr>
                  <th style={{ width: '30%', textAlign: 'center' }}>Nr.</th>
                  <th style={{ width: '60%', textAlign: 'center' }}>Warehouse</th>
                  <th style={{ width: '10%', textAlign: "center" }}></th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => {
                  const isSelected = selectedIds.has(shipment.no);
                  return (
                    <tr
                      key={shipment.no}
                      className={isSelected ? "row-selected" : ""}
                      onClick={() => toggleSelect(shipment.no)}
                      style={{ cursor: "pointer" }}
                    >
                      <td style={{ width: '30%' }}>{shipment.no}</td>
                      <td style={{ width: '60%' }}>Spedizione {shipment.location}</td>
                      <td style={{ width: '10%', textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(shipment.no)}
                          onClick={(e) => e.stopPropagation()}
                          className="receipt-checkbox"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="home-footer" style={{ justifyContent: 'space-between' }}>
              <button
                onClick={handleAnnulla}
                className="btn-outline"
                style={{ minWidth: '120px' }}
              >
                Annulla
              </button>
              <button
                onClick={handleProssimo}
                className="btn-outline"
                disabled={selectedIds.size === 0}
                style={{
                  minWidth: '120px',
                  background: selectedIds.size === 0 ? '#93c5c6' : '#0f8a8a',
                  color: '#fff',
                  borderColor: selectedIds.size === 0 ? '#93c5c6' : '#0f8a8a'
                }}
              >
                Prossimo
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}