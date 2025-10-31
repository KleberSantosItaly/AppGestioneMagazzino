import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { loadSession } from "../state/session";
import { getReceipts, type WarehouseReceipt } from "../api/soap";
import logo from "../assets/logo-azienda.png";
import "../App.css";

export default function CarichiList() {
  const nav = useNavigate();
  const session = useMemo(() => loadSession(), []);
  
  const [receipts, setReceipts] = useState<WarehouseReceipt[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carrega os recebimentos ao montar o componente
// Carrega os recebimentos ao montar o componente
useEffect(() => {
  async function loadReceipts() {
    try {
      console.log("📦 [CarichiList] Carregando recebimentos...");
      setLoading(true);
      setError(null);
      
      // Validação: verifica se userName e azienda existem
      if (!session.userName || !session.azienda) {
        throw new Error("Sessione non valida");
      }
      
      const data = await getReceipts(session.userName, session.azienda);
      
      // 🔍 LOG: Vamos ver TODOS os dados retornados
      console.log("📋 [CarichiList] TODOS os recebimentos:", data);
      console.log("📋 [CarichiList] Total de registros:", data.length);
      
      // 🔍 LOG: Vamos ver o valor de isPending de cada um
      data.forEach(r => {
        console.log(`  - ${r.no}: isPending =`, r.isPending, typeof r.isPending);
      });
      
      // ⚠️ TEMPORARIAMENTE: Remover o filtro para mostrar TODOS
      // const pending = data.filter(r => r.isPending === true);
      const pending = data; // ⬅️ MOSTRA TODOS (temporário para debug)
      
      console.log(`✅ [CarichiList] ${pending.length} recebimentos carregados`);
      setReceipts(pending);
    } catch (err: any) {
      console.error("❌ [CarichiList] Erro ao carregar recebimentos:", err);
      setError(err.message || "Errore nel caricamento dei dati");
    } finally {
      setLoading(false);
    }
  }

  loadReceipts();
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
      alert("Seleziona almeno un carico per continuare");
      return;
    }
    
    // Navega para próxima tela passando os IDs selecionados
    const selected = receipts.filter(r => selectedIds.has(r.no));
    nav("/carichi-scan", { state: { selectedReceipts: selected } });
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
      <h1 className="page-title">Carichi Magazzino</h1>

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

      {!loading && !error && receipts.length === 0 && (
        <div className="empty-message">
          <p>Nessun carico pendente trovato</p>
        </div>
      )}

      {!loading && !error && receipts.length > 0 && (
        <>
          {/* Tabela de recebimentos */}
          <table className="receipts-table">
            <thead>
              <tr>
                <th style={{ width: '30%', textAlign: 'center' }}>Nr.</th>
                <th style={{ width: '60%', textAlign: 'center' }}>Warehouse</th>
                <th style={{ width: '10%', textAlign: "center" }}></th>
              </tr>
            </thead>
            <tbody>
              {receipts.map((receipt) => {
                const isSelected = selectedIds.has(receipt.no);
                return (
                  <tr
                    key={receipt.no}
                    className={isSelected ? "row-selected" : ""}
                    onClick={() => toggleSelect(receipt.no)}
                    style={{ cursor: "pointer" }}
                  >
                    <td style={{ width: '30%' }}>{receipt.no}</td>
                    <td style={{ width: '60%' }}>Ricevuta {receipt.location}</td>
                    <td style={{ width: '10%', textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(receipt.no)}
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