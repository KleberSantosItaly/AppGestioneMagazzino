// Componente di protezione delle rotte.
// Verifica che la sessione applicativa (azienda + idOperatore) sia presente.
// Se manca, reindirizza a /login.

import { useMemo } from "react";
import type { ReactNode } from "react";           // <-- import "type" per i soli tipi
import { Navigate } from "react-router-dom";
import { loadSession } from "../state/session";    // <-- niente ".ts" nel path

export function Protected({ children }: { children: ReactNode }) {
  // Leggiamo i dati salvati in sessionStorage (azienda, idOperatore)
  const session = useMemo(() => loadSession(), []);
  const ok = Boolean(session.azienda && session.idOperatore);

  // Se non c'è sessione completa → torna al login applicativo
  if (!ok) return <Navigate to="/login" replace />;

  // Accesso consentito
  return <>{children}</>;
}
