// src/App.tsx
// Pagina iniziale minima con bottone "Accedi con Microsoft".
// Apre la finestra di login ufficiale Microsoft via MSAL popup.

import { loginPopupMs } from "./auth/msal";

export default function App() {
  return (
    <div style={{ padding: 24, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" }}>
      <h1>Gestione Magazzino</h1>
      <p>Accedi con il tuo account Microsoft per continuare.</p>
      <button onClick={() => loginPopupMs()} style={{ padding: "10px 16px", cursor: "pointer" }}>
        Accedi con Microsoft
      </button>
    </div>
  );
}
