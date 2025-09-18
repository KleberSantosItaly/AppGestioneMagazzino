
import type { ReactNode } from "react";           // <-- import "type" per i soli tipi
import { Navigate } from "react-router-dom";
import { loadSession } from "../state/session";    // <-- niente ".ts" nel path
import { isSignedIn } from "../auth/msal"; // o il tuo helper

export default function Protected({ children }: { children: ReactNode }) {
  // identità AAD + sessione operativa
  const aadOk = isSignedIn();
  const session = loadSession();
  const sessionOk = !!session?.azienda && !!session?.idOperatore;

  if (!aadOk) return <Navigate to="/signin" replace />;
  if (!sessionOk) return <Navigate to="/signin" replace />; // o a /login operatore

  return <>{children}</>;
}