// Lista Spedizioni con grid stile Business Central + colonna finale di selezione (checkbox)
// Note:
// - Selezione multipla (Set dei documenti selezionati)
// - Header checkbox "seleziona tutto" con stato indeterminate


import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchWarehouseShipments,type WhShipmentHeader,} from "../api-bc";
import { loadSession } from "../state/session";
import logo from "../assets/logo-azienda.png";


export default function SpedizioniList() {
  const nav = useNavigate();
  const session = useMemo(() => loadSession(), []);

  const [rows, setRows] = useState<WhShipmentHeader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Checkbox header (indeterminate)
  const masterRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await fetchWarehouseShipments();
        setRows(data);
      } catch (e: any) {
        setError(e?.message || "Errore inatteso");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Filtriamo per ricerca (Nr. documento). Il filtro per operatore non si applica
  // perché l'OData corrente non espone Assigned_User_ID.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(r => (q ? r.no.toLowerCase().includes(q) : true));
  }, [rows, query]);

  // Aggiorna stato "indeterminate" del checkbox master
  useEffect(() => {
    const total = visible.length;
    const selCount = visible.filter(r => selected.has(r.no)).length;
    if (masterRef.current) {
      masterRef.current.indeterminate = selCount > 0 && selCount < total;
      masterRef.current.checked = total > 0 && selCount === total;
    }
  }, [visible, selected]);

  // Toggle singola riga
  function toggleRow(docNo: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(docNo)) next.delete(docNo);
      else next.add(docNo);
      return next;
    });
  }

  // Seleziona/deseleziona tutte le righe visibili
  function toggleAll() {
    const total = visible.length;
    const selCount = visible.filter(r => selected.has(r.no)).length;
    const selectAll = selCount < total;
    setSelected(prev => {
      const next = new Set(prev);
      if (selectAll) visible.forEach(r => next.add(r.no));
      else visible.forEach(r => next.delete(r.no));
      return next;
    });
  }

  // Helpers UI
  function pillForStatus(st?: string) {
    const s = (st || "").toLowerCase();
    const cls = s === "released" ? "bc-pill bc-pill--released" : "bc-pill bc-pill--open";
    const label = st || "Open";
    return <span className={cls}>{label}</span>;
  }

  return (
    <div className="login-shell login-shell--top">
      <div className="login-card" style={{ width: "min(720px, 96vw)" }}>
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
    
       {/* Info pequena: Azienda / Operatore */}
       <div className="home-context">
         <span>Azienda: <b>{session.azienda}</b></span>
         <span>Operatore: <b>{session.idOperatore}</b></span>
       </div>

        {/* Toolbar sopra la grid: Operatore, ricerca, Indietro */}
        <div className="bc-toolbar bc-toolbar--sticky">

          <input
            className="bc-input"
            placeholder="Cerca per Nr. documento…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: "1 1 260px" }}
          />
          <button className="btn-outline" onClick={() => nav(-1)}>← Indietro</button>
        </div>

        {loading && <div className="login-panel">Caricamento…</div>}
        {error && <div className="login-panel" style={{ color: "crimson" }}>{error}</div>}

        {!loading && !error && (
          <div className="bc-grid">
            <div className="bc-grid-body">
              <table className="bc-table" role="grid" aria-label="Elenco spedizioni di magazzino">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th className="bc-col-status">Stato</th>
                    <th>Data registr.</th>
                    <th>Ubicazione</th>
                    <th>Doc. esterno</th>
                    <th className="bc-col-select" style={{ width: 64 }}>
                      <input
                        ref={masterRef}
                        type="checkbox"
                        className="bc-check"
                        aria-label="Seleziona tutte le righe visibili"
                        onChange={toggleAll}
                      />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ padding: 16, color: "#6b7280" }}>
                        Nessuna spedizione trovata con i filtri correnti.
                      </td>
                    </tr>
                  )}

                {visible.map((r) => {
                  const isSel = selected.has(r.no);
                  return (
                    <tr
                      key={r.no}
                      className={isSel ? "bc-row--selected" : undefined}
                      onClick={() => toggleRow(r.no)}       // clic sulla riga seleziona/deseleziona
                      style={{ cursor: "pointer" }}
                      aria-selected={isSel}
                    >
                      <td>
                        <a className="bc-doclink" title={`Apri ${r.no}`}>
                          {r.no}
                        </a>
                      </td>
                      <td className="bc-col-status">{pillForStatus(r.status)}</td>
                      <td>{r.postingDate || r.documentDate || "—"}</td>
                      <td>{r.location || "—"}</td>
                      <td>{r.externalDocNo || "—"}</td>
                      <td className="bc-col-select" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="bc-check"
                          aria-label={`Seleziona ${r.no}`}
                          checked={isSel}
                          onChange={() => toggleRow(r.no)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
           </div>
          </div>
        )}

        {/* Footer opzionale: conteggio selezionati (utile per passare alla prossima schermata/scansione) */}
        <div className="login-panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 13, color: "#4b5563" }}>
            Selezionati: <b>{[...selected].length}</b>
          </div>
          {/* Placeholder: azione prossima schermata (scanner) */}
            <button
              className="btn-tile"
              style={{ height: 40, borderRadius: 8, padding: "0 14px", fontSize: 16 }}
              disabled={[...selected].length === 0}
              onClick={() =>
                nav("/spedizioni/scan", {
                  state: {
                    selectedNos: [...selected],          // Array com os Nrs selecionados
                    azienda: session.azienda,
                    idOperatore: session.idOperatore,
                  },
                })
              }
            >
              Continua
            </button>

        </div>
      </div>
    </div>
  );
}
