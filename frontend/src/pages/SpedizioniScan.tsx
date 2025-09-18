import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
type ScanLocationState = { selectedNos?: string[] };
import { parseBarcode } from "../utils/barcode";
import { BrowserMultiFormatReader } from "@zxing/browser";
import type { IScannerControls } from "@zxing/browser";
/**
 * Schermata: "Leggi il codice ARTICOLO/EAN"
 * - Consente scansione via camera (ZXing) o input manuale
 * - Effettua parsing del codice (ordine, articolo, quantità)
 * - Bottoni: Indietro / Conferma
 *
 * NOTE:
 * - Se arrivi da lista spedizioni, puoi passare le selezioni via router state:
 *   navigate('/spedizioni/scan', { state: { selectedNos: ['IS000001','IS000002'] } })
 */
export default function SpedizioniScan() {
  const nav = useNavigate();
  const location = useLocation() as ReturnType<typeof useLocation> & { state?: ScanLocationState };
  const selectedNos = location.state?.selectedNos ?? [];

  // Stato UI
  const [raw, setRaw] = useState<string>("");
  const [scanning, setScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string>("");

  // Risultato parsing
  const [orderNo, setOrderNo] = useState<string>("");
  const [itemNo, setItemNo] = useState<string>("");
  const [quantity, setQuantity] = useState<number | null>(null);

  // ZXing refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);


  // Avvia/ferma scanner
  useEffect(() => {
    if (!scanning) {
      // Stop se attivo
      controlsRef.current?.stop();
      controlsRef.current = null;
      return;
    }

  const start = async () => {
    try {
      const codeReader = new BrowserMultiFormatReader();
      const video = videoRef.current!;
      // 1) subito dopo listVideoInputDevices()
      const devices = await BrowserMultiFormatReader.listVideoInputDevices();
      if (!devices || devices.length === 0) {
        setScanError("Nessuna fotocamera disponibile o permessi negati.");
        setScanning(false);
        return;
      }
      const preferred = devices.find(d => /back|rear|environment/i.test(d.label)) ?? devices[0];

      // 3) cleanup nel return del useEffect
      return () => {
        try { controlsRef.current?.stop(); } finally { controlsRef.current = null; }
        const el = videoRef.current;
        const stream = el?.srcObject as MediaStream | null;
        stream?.getTracks().forEach(t => t.stop());
        if (el) el.srcObject = null;
      };

      // Atenção: 1º parâmetro agora vai "string | undefined" (NÃO null)
      const controls = await codeReader.decodeFromVideoDevice(
        preferred?.deviceId?? ({ facingMode: "environment" } as any),
        video,
        (result, err, controls) => {
          if (result) {
            const text = result.getText();

            // Parar imediatamente via 'controls' do callback (o mais seguro)
            controls?.stop();

            setRaw(text);
            setScanning(false);
            controlsRef.current = null;

            // Tentar parse immediato
            handleParse(text);
          }
          // erros de frame são comuns; não logamos para não “spammare”
        }
      );

      // Guardar o handle de controle (para stop no cleanup)
      controlsRef.current = controls;
      setScanError("");
    } catch (e: any) {
      setScanError(e?.message || "Impossibile avviare la fotocamera.");
      setScanning(false);
    }
  };

    if (videoRef.current) start();

    return () => {
      try { controlsRef.current?.stop(); } finally { controlsRef.current = null; }
      const el = videoRef.current;
      const stream = el?.srcObject as MediaStream | null;
      stream?.getTracks().forEach(t => t.stop());
      if (el) el.srcObject = null;
    };
  }, [scanning]);

  // Parsing manuale (Enter)
  const onManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleParse(raw);
  };

  // Logica di parsing + validazioni basilari
  function handleParse(input: string) {
    const parsed = parseBarcode(input);
    if (!parsed) {
      setOrderNo(""); setItemNo(""); setQuantity(null);
      alert("Codice non riconosciuto. Formato di prova: IS000001|1896-S|12");
      return;
    }
    setOrderNo(parsed.orderNo);
    setItemNo(parsed.itemNo);
    setQuantity(parsed.quantity);

    // Validazione soft: se arrivo con selezioni, verifico appartenenza
    if (selectedNos.length && !selectedNos.includes(parsed.orderNo)) {
      alert(`Attenzione: l'ordine ${parsed.orderNo} non è tra quelli selezionati.`);
    }
  }

  // Conferma: qui in futuro andrà la navigazione al dettaglio riga/scanner successivo
  const onConfirm = () => {
    if (!orderNo || !itemNo || !quantity) {
      alert("Prima scansiona o inserisci un codice valido.");
      return;
    }
    // TODO: persist in sessione o passare allo step successivo:
    // nav('/spedizioni/dettaglio', { state: { orderNo, itemNo, quantity, selectedNos } })
    alert(`OK!\nOrdine: ${orderNo}\nArticolo: ${itemNo}\nQuantità: ${quantity}\n(qui andremo allo step successivo)`);
    // Reset per la prossima riga
    setRaw("");
    setOrderNo(""); setItemNo(""); setQuantity(null);
    // Riavvio scanner per la prossima lettura
    setScanning(true);
  };

  return (
    <div style={{ minHeight: "100dvh", background: "#f3f4f6" }}>
      {/* Header stile BC (riuso del pattern che já usamos) */}
      <header
        style={{
          height: 56, background: "#111827", color: "#fff",
          display: "flex", alignItems: "center", padding: "0 16px", boxShadow: "0 1px 0 rgba(0,0,0,.3)", gap: 10,
          fontFamily: '"Segoe UI","Segoe WP",Segoe,device-segoe,Tahoma,Helvetica,Arial,sans-serif'
        }}
      >
        <strong style={{ letterSpacing: .2 }}>Dynamics 365 Business Central</strong>
      </header>

      {/* Contesto (Azienda/Operatore) mini, come nelle altre schermate */}
      <div className="login-miniheader" style={{ fontFamily: '"Segoe UI","Segoe WP",Segoe,device-segoe,Tahoma,Helvetica,Arial,sans-serif' }}>
        <div>Azienda: <strong>CRONUS IT</strong></div>
        <div>Operatore: <strong>••••</strong></div>
      </div>

      {/* Card centrale */}
      <main style={{ display: "flex", justifyContent: "center", padding: "24px" }}>
        <div style={{
          width: "min(860px, 96%)", background: "#fff", border: "1px solid #e5e7eb",
          borderRadius: 12, boxShadow: "0 10px 25px rgba(0,0,0,.06)", padding: 20
        }}>
          <h2 style={{
            fontSize: 26, margin: "6px 0 18px",
            fontFamily: '"Segoe UI","Segoe WP",Segoe,device-segoe,Tahoma,Helvetica,Arial,sans-serif'
          }}>
            <div style={{ color: "#111827", fontWeight: 700, lineHeight: 1.1 }}>Leggi il codice</div>
            <div style={{ color: "#111827", fontWeight: 700, lineHeight: 1.1 }}>ARTICOLO/EAN</div>
          </h2>

          {/* Sezione camera */}
          <section style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
              <button
                onClick={() => setScanning(s => !s)}
                style={{
                  padding: "10px 14px", borderRadius: 8, border: "1px solid #d1d5db",
                  background: scanning ? "#fee2e2" : "#e5e7eb", cursor: "pointer"
                }}
                title={scanning ? "Ferma scanner" : "Avvia scanner"}
              >
                {scanning ? "🛑 Ferma scanner" : "📷 Avvia scanner"}
              </button>
              {scanError && <span style={{ color: "#b91c1c", fontSize: 13 }}>{scanError}</span>}
            </div>
            <div style={{
              border: "1px dashed #d1d5db", borderRadius: 12, padding: 8,
              display: scanning ? "block" : "none", background: "#fafafa"
            }}>
              <video ref={videoRef} style={{ width: "100%", borderRadius: 8 }} muted autoPlay playsInline />
            </div>
          </section>

          {/* Input manuale */}
          <form onSubmit={onManualSubmit}>
            <input
              autoFocus
              value={raw}
              onChange={e => setRaw(e.target.value)}
              placeholder="Scansiona o digita e premi Invio…  (es.: IS000001|1896-S|12)"
              className="login-input"
              style={{ width: "100%", height: 48, marginBottom: 12 }}
            />
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
              <small style={{ color: "#6b7280" }}>
                Formati di prova accettati: <code>IS000001|1896-S|12</code> oppure <code>ORD:IS000001 ITEM:1896-S Q:12</code>.
              </small>
              <button
                type="submit"
                style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #d1d5db", background: "#e5e7eb", cursor: "pointer" }}
              >
                Parsifica
              </button>
            </div>
          </form>

          {/* Risultato parsing */}
          <div style={{
            border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, background: "#f9fafb",
            fontFamily: '"Segoe UI","Segoe WP",Segoe,device-segoe,Tahoma,Helvetica,Arial,sans-serif'
          }}>
            <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", rowGap: 6, columnGap: 10, fontSize: 15 }}>
              <div style={{ color: "#6b7280" }}>Ordine</div>
              <div><strong>{orderNo || "-"}</strong></div>
              <div style={{ color: "#6b7280" }}>Articolo</div>
              <div><strong>{itemNo || "-"}</strong></div>
              <div style={{ color: "#6b7280" }}>Quantità</div>
              <div><strong>{quantity ?? "-"}</strong></div>
            </div>
          </div>

          {/* Footer azioni */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
            <button
              onClick={() => nav(-1)}
              className="bc-btn"
              style={{ padding: "10px 16px", border: "1px solid #d1d5db", background: "#fff", borderRadius: 10 }}
            >
              ← Indietro
            </button>
            <button
              onClick={onConfirm}
              className="bc-btn-primary"
              style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #0e7490", background: "#0ea5e9", color: "#fff" }}
            >
              Conferma
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
