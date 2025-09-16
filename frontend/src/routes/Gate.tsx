// Gate di ingresso: instrada l'utente alla pagina giusta in base allo stato.
// - Se NON è firmato AAD → /signin
// - Se è firmato AAD ma manca la sessione app (azienda/idOperatore) → /login
// - Se è tutto ok → /home

import { Navigate } from "react-router-dom";
import { isSignedIn } from "../auth/msal";
import { loadSession } from "../state/session";

export default function Gate() {
  const aadOk = isSignedIn();
  const s = loadSession();
  const appOk = Boolean(s.azienda && s.idOperatore);

  if (!aadOk) return <Navigate to="/signin" replace />;
  if (!appOk) return <Navigate to="/login" replace />;
  return <Navigate to="/home" replace />;
}
