// Gate di ingresso: instrada l'utente alla pagina giusta in base allo stato.

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { isSignedIn, msalApp, handleAuthRedirect } from "../auth/msal";

export default function Gate() {
  const [isLoading, setIsLoading] = useState(true);
  const [aadOk, setAadOk] = useState(false);
  const [sessionOk, setSessionOk] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        // 1. Aguarda inicialização do MSAL
        await msalApp.initialize();
        
        // 2. IMPORTANTE: Processa redirect PRIMEIRO
        console.log("🔄 [Gate] Processando redirect...");
        const redirectAccount = await handleAuthRedirect();
        
        if (redirectAccount) {
          console.log("✅ [Gate] Redirect processado, indo para loading-user");
          setAadOk(true);
          setSessionOk(false);
          setIsLoading(false);
          return;
        }
        
        // 3. Se não há redirect, verifica sessão normal
        const signedIn = isSignedIn();
        const sessionComplete = isSessionComplete();
        
        console.log("🚪 [Gate] AAD:", signedIn, "Session:", sessionComplete);
        
        setAadOk(signedIn);
        setSessionOk(sessionComplete);
        setIsLoading(false);
      } catch (error) {
        console.error("❌ [Gate] Erro:", error);
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return (
      <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#6b7280" }}>Caricamento...</p>
      </div>
    );
  }

  if (!aadOk) return <Navigate to="/signin" replace />;
  if (!sessionOk) return <Navigate to="/loading-user" replace />;
  return <Navigate to="/home" replace />;
}

export type SessionData = {
  userName: string;
  email: string;
  azienda: string;
  allowedLocations: string[];
  permissions: string[];
};

export function saveSession(data: SessionData): void {
  sessionStorage.setItem("session", JSON.stringify(data));
}

export function loadSession(): SessionData {
  const raw = sessionStorage.getItem("session");
  if (!raw) {
    return { 
      userName: "", 
      email: "",
      azienda: "",
      allowedLocations: [],
      permissions: []
    };
  }
  
  const parsed = JSON.parse(raw);
  return {
    userName: parsed.userName || "",
    email: parsed.email || "",
    azienda: parsed.azienda || "",
    allowedLocations: parsed.allowedLocations || [],
    permissions: parsed.permissions || []
  };
}

export function clearSession(): void {
  sessionStorage.removeItem("session");
}

// ⬅️ ADICIONAR ESTA FUNÇÃO
export function isSessionComplete(): boolean {
  const session = loadSession();
  return !!(session.userName && session.email && session.azienda);
}