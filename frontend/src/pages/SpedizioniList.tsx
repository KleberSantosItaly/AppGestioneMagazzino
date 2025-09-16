// Lista "Spedizioni di magazzino" (MVP)
// - Legge via OData i WS pubblicati (testate).
// - Mostra: Nr., Cliente esterno (se c'è), Data, Ubicazione, Operatore assegnato.
// - Filtra client-side per Operatore (idOperatore in sessione).
// - Clic su una riga → (prossimo step) pagina Dettaglio.

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchWarehouseShipments, type WhShipmentHeader } from "../api-bc";
import { loadSession } from "../state/session";

export default function SpedizioniList() {
  const nav = useNavigate();
  const session = useMemo(() => loadSession(), []);
  const [rows, setRows] = useState<WhShipmentHeader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(""); // ricerca per codice documento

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

  // Filtro per operatore + ricerca
  const visible = useMemo(() => {
    const op = (session.idOperatore || "").trim().toLowerCase();
    const q = query.trim().toLowerCase();
    return rows.filter(r => {
      const byOp = op ? (r.assignedUser || "").toLowerCase().includes(op) : true;
      const byQ = q ? r.no.toLowerCase().includes(q) : true;
      return byOp && byQ;
    });
  }, [rows, session.idOperatore, query]);

  return (
    <div className="login-shell" /* riuso contenitore centrato e sobrio */>
      <div className="login-card" style={{ width: "min(720px, 96vw)" }}>
        <div className="login-miniheader">
          <strong>Spedizioni di magazzino</strong>
        </div>
        <div className="login-panel">
          {/* Filtro rapidissimo */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 13, color: "#4b5563" }}>
              Operatore: <b>{session.idOperatore || "—"}</b>
            </div>
            <input
              className="login-input"
              placeholder="Cerca per Nr. documento…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ flex: "1 1 240px", maxWidth: 360 }}
            />
            <button className="btn-outline" onClick={() => nav(-1)}>← Indietro</button>
          </div>

          {/* Stato caricamento / errore */}
          {loading && <p>Caricamento…</p>}
          {error && <p style={{ color: "crimson" }}>{error}</p>}

          {/* Lista */}
          {!loading && !error && (
            <div style={{ display: "grid", gap: 8 }}>
              {visible.length === 0 && (
                <div style={{ padding: 16, border: "1px solid #e5e7eb", borderRadius: 6, color: "#6b7280" }}>
                  Nessuna spedizione trovata con i filtri correnti.
                </div>
              )}

              {visible.map((r) => (
                <button
                  key={r.no}
                  className="btn-outline"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    alignItems: "center",
                    textAlign: "left",
                    padding: "10px 12px",
                  }}
                  onClick={() => alert(`Apri dettaglio ${r.no} (prossimo step)`)}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.no}</div>
                    <div style={{ fontSize: 13, color: "#4b5563" }}>
                      Ubicazione: <b>{r.location || "—"}</b>
                      {" · "}Data: <b>{r.documentDate || "—"}</b>
                      {r.assignedUser ? <>{" · "}Operatore: <b>{r.assignedUser}</b></> : null}
                      {r.externalDocNo ? <>{" · "}Doc. esterno: <b>{r.externalDocNo}</b></> : null}
                    </div>
                  </div>
                  <div style={{ opacity: .6 }}>Apri ▸</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
