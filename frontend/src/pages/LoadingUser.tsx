// src/pages/LoadingUser.tsx
// Tela de loading que carrega dados do usuário após login Microsoft

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { msalApp } from "../auth/msal";
import { getUserNameFromEmail, getAllowedLocations, getUserGroupPermissions } from "../api/soap";
import { saveSession } from "../state/session";
import logo from "../assets/logo-azienda.png";


export default function LoadingUser() {
  const nav = useNavigate();

  useEffect(() => {
    loadUserData();
  }, []);


  async function loadUserData() {
    try {
      console.log("🚀 [LoadingUser] Iniciando carregamento...");

      // 1. Obter conta MSAL
      const accounts = msalApp.getAllAccounts();
      console.log("📧 [LoadingUser] Contas MSAL:", accounts);

      if (accounts.length === 0) {
        console.error("❌ [LoadingUser] Nenhuma conta MSAL encontrada");
        nav("/signin", { replace: true });
        return;
      }

      const account = accounts[0];
      const email = account.username;
      console.log("✅ [LoadingUser] Email do usuário:", email);

      // 2. Buscar informações do usuário no BC
      console.log("🔍 [LoadingUser] Chamando getUserNameFromEmail...");
      const userInfo = await getUserNameFromEmail(email);
      console.log("📦 [LoadingUser] UserInfo recebido:", userInfo);

      if (!userInfo.found) {
        console.error("❌ [LoadingUser] Usuário não encontrado no BC");
        nav("/error", { replace: true });
        return;
      }

      console.log("✅ [LoadingUser] Usuário encontrado:", userInfo.userName);

      // 3. Buscar locations permitidas
      console.log("🔍 [LoadingUser] Chamando getAllowedLocations...");
      const locations = await getAllowedLocations(
        userInfo.userName,
        userInfo.companyName
      );
      console.log("📦 [LoadingUser] Locations recebidas:", locations);

      // 4. Buscar permissões do usuário ⬅️ NOVO
      console.log("🔍 [LoadingUser] Chamando getUserGroupPermissions...");
      const permissions = await getUserGroupPermissions(
        userInfo.userName,
        userInfo.companyName
      );
      console.log("📦 [LoadingUser] Permissões recebidas:", permissions);

      // 5. Salvar na sessão
      const sessionData = {
        azienda: userInfo.companyName,
        userName: userInfo.userName,
        userEmail: email,
        allowedLocations: locations.map(l => l.location),
        permissions: permissions.map(p => p.option) // ⬅️ NOVO: Salva apenas os nomes
      };
      console.log("💾 [LoadingUser] Salvando sessão:", sessionData);
      saveSession(sessionData);

      // 6. Redirecionar para home
      console.log("✅ [LoadingUser] Redirecionando para /home");
      nav("/home", { replace: true });

    } catch (error: any) {
      console.error("❌ [LoadingUser] ERRO:", error);
      console.error("Stack trace:", error.stack);
      nav("/error", { replace: true });
    }
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "#f3f4f6" }}>
      {/* Header stile BC */}
      <header
        style={{
          height: 56,
          background: "#111827",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          boxShadow: "0 1px 0 rgba(0,0,0,.3)",
          gap: 10,
        }}
      >
        <img
          src={logo}
          alt="Logo aziendale"
          width={37}
          height={40}
          style={{ display: "block", objectFit: "contain", borderRadius: 6 }}
        />
        <strong style={{ letterSpacing: 0.2 }}>Dynamics 365 Business Central</strong>
      </header>

      {/* Spinner centrado */}
      <main style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}>
        <div style={{ textAlign: "center" }}>
          {/* Spinner animado */}
          <div style={{
            width: 48,
            height: 48,
            margin: "0 auto 16px",
            border: "4px solid #e5e7eb",
            borderTop: "4px solid #1f6feb",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }} />

          <p style={{ color: "#6b7280", fontSize: 15 }}>
            Caricamento dati utente in corso…
          </p>
        </div>
      </main>

      {/* CSS para animação do spinner */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}