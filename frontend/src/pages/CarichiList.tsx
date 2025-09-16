// Placeholder lista Carichi (Warehouse/Purchase Receipt) — collegamento in arrivo
import { useNavigate } from "react-router-dom";

export default function CarichiList() {
  const nav = useNavigate();
  return (
    <div style={{ padding: 16 }}>
      <h2>Carichi</h2>
      <p>Qui mostreremo i documenti di ricezione da registrare.</p>
      <button onClick={() => nav(-1)} style={{ marginTop: 10 }}>← Indietro</button>
    </div>
  );
}
