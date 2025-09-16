import { useEffect } from "react";
import { handleAuthRedirect } from "../auth/msal.ts";
import { useNavigate } from "react-router-dom";

export function AuthCallback() {
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      await handleAuthRedirect();
      nav("/"); // volta para a home após concluir login
    })();
  }, [nav]);

  return <p style={{ padding: 24 }}>Concludendo l’accesso…</p>;
}
