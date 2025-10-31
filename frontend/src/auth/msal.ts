// src/auth/msal.ts
// Gestione MSAL (OAuth 2.0 / OIDC) lato SPA con PKCE.

import { PublicClientApplication, type AccountInfo } from "@azure/msal-browser";

const msalConfig = {
  auth: {
    clientId: import.meta.env.VITE_MSAL_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${import.meta.env.VITE_MSAL_TENANT_ID}`,
    redirectUri: import.meta.env.VITE_MSAL_REDIRECT_URI,
  },
  cache: { cacheLocation: "sessionStorage" },
};

export const msalApp = new PublicClientApplication(msalConfig);
export const bcScopes = ["https://api.businesscentral.dynamics.com/user_impersonation"];

// Promise para garantir inicialização única
let initPromise: Promise<void> | null = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = msalApp.initialize();
  }
  await initPromise;
}

// Flag para evitar processamento duplo de redirect
let redirectHandled = false;

// Verifica se esiste già una sessione MSAL
export function isSignedIn() {
  return msalApp.getAllAccounts().length > 0;
}

// Login via REDIRECT (mais estável que popup)
export async function loginRedirectMs() {
  await ensureInitialized();
  
  const accounts = msalApp.getAllAccounts();
  if (accounts.length > 0) {
    console.log("✅ [MSAL] Conta já existe:", accounts[0].username);
    return accounts[0];
  }

  console.log("🔐 [MSAL] Iniciando login redirect...");
  
  // Usa redirect em vez de popup
  await msalApp.loginRedirect({ 
    scopes: bcScopes,
    prompt: "select_account"
  });
  
  // Não retorna nada aqui - a página vai recarregar
}

// Gestione del redirect OIDC após o login
export async function handleAuthRedirect() {
  await ensureInitialized();
  
  // Evita processamento duplo
  if (redirectHandled) {
    console.log("⚠️ [MSAL] Redirect já foi processado, pulando...");
    return null;
  }
  
  try {
    console.log("🔄 [MSAL] Processando handleRedirectPromise...");
    const response = await msalApp.handleRedirectPromise();
    
    if (response) {
      console.log("✅ [MSAL] Redirect bem-sucedido:", response.account?.username);
      redirectHandled = true; // Marca como processado
      return response.account;
    }
    
    console.log("⚠️ [MSAL] Nenhum redirect detectado");
    return null;
  } catch (error) {
    console.error("❌ [MSAL] Erro no redirect:", error);
    throw error;
  }
}

// Recupero (o rinnovo) del token per chiamare BC
export async function getToken(account?: AccountInfo): Promise<string> {
  await ensureInitialized();
  
  const acc = account || msalApp.getAllAccounts()[0];
  
  if (!acc) {
    throw new Error("Sessione MSAL non trovata. Effettua l'accesso.");
  }

  console.log("🔑 [MSAL] Obtendo token para:", acc.username);

  try {
    const res = await msalApp.acquireTokenSilent({ 
      account: acc, 
      scopes: bcScopes 
    });
    console.log("✅ [MSAL] Token obtido via silent");
    return res.accessToken;
  } catch (error) {
    console.error("❌ [MSAL] Erro acquireTokenSilent:", error);
    
    // Se falhar, tenta redirect
    console.log("🔄 [MSAL] Tentando acquireTokenRedirect...");
    await msalApp.acquireTokenRedirect({ 
      account: acc, 
      scopes: bcScopes 
    });
    
    // Nunca chega aqui - a página recarrega
    throw new Error("Redirecionando para renovar token...");
  }
}

// Switch account via redirect
export async function switchAccountRedirect() {
  await ensureInitialized();
  
  await msalApp.loginRedirect({
    scopes: bcScopes,
    prompt: "select_account",
  });
}

// Logout completo via redirect
export async function logoutMs() {
  await ensureInitialized();
  
  const accounts = msalApp.getAllAccounts();
  if (accounts.length > 0) {
    await msalApp.logoutRedirect({ 
      account: accounts[0],
      postLogoutRedirectUri: window.location.origin + "/signin"
    });
  }
}

// Obtém o email do usuário logado
export function getCurrentUserEmail(): string | null {
  const accounts = msalApp.getAllAccounts();
  return accounts.length > 0 ? accounts[0].username : null;
}