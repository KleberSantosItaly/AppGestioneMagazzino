import { useEffect } from "react";
import { handleAuthRedirect } from "../auth/msal";
import { useNavigate } from "react-router-dom";

export function AuthCallback() {
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        console.log("🔄 [AuthCallback] Processando redirect...");
        const account = await handleAuthRedirect();
        
        if (account) {
          console.log("✅ [AuthCallback] Login bem-sucedido:", account.username);
          nav("/loading-user", { replace: true });
        } else {
          console.log("⚠️ [AuthCallback] Nenhum redirect detectado, indo para Gate");
          nav("/", { replace: true });
        }
      } catch (error) {
        console.error("❌ [AuthCallback] Erro:", error);
        nav("/signin", { replace: true });
      }
    })();
  }, [nav]);

  return (
    <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ padding: 24, color: "#6b7280" }}>Concludendo l'accesso…</p>
    </div>
  );
}