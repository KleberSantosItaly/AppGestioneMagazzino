// src/auth/msal.ts
// Gestione MSAL (OAuth 2.0 / OIDC) lato SPA con PKCE.
// Esportiamo: isSignedIn, loginPopupMs, handleAuthRedirect, getToken.

import { PublicClientApplication, type AccountInfo } from "@azure/msal-browser";

const msalConfig = {
  auth: {
    clientId: import.meta.env.VITE_MSAL_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${import.meta.env.VITE_MSAL_TENANT_ID}`,
    redirectUri: import.meta.env.VITE_MSAL_REDIRECT_URI,
  },
  cache: { cacheLocation: "sessionStorage" }, // niente secret sul client
};

export const msalApp = new PublicClientApplication(msalConfig);
export const bcScopes = ["https://api.businesscentral.dynamics.com/user_impersonation"];

// Verifica se esiste già una sessione MSAL
export function isSignedIn() {
  return msalApp.getAllAccounts().length > 0;
}

// Apertura della finestra UFFICIALE di login Microsoft (popup)
export async function loginPopupMs() {
  await msalApp.initialize();
  const accounts = msalApp.getAllAccounts();
  if (accounts.length > 0) return accounts[0];
  const res = await msalApp.loginPopup({ scopes: bcScopes, prompt: "select_account" });
  return res.account!;
}

// Gestione del redirect OIDC (se usato)
export async function handleAuthRedirect() {
  await msalApp.initialize();
  await msalApp.handleRedirectPromise();
}

// Recupero (o rinnovo) del token per chiamare BC
export async function getToken(account?: AccountInfo) {
  await msalApp.initialize();
  const acc = account || msalApp.getAllAccounts()[0];
  if (!acc) throw new Error("Sessione MSAL non trovata. Effettua l’accesso.");
  try {
    const res = await msalApp.acquireTokenSilent({ account: acc, scopes: bcScopes });
    return res.accessToken;
  } catch {
    // fallback a popup se il silent fallisce (scadenza/consenso)
    const r = await msalApp.acquireTokenPopup({ account: acc, scopes: bcScopes, prompt: "select_account" });
    return r.accessToken;
  }
}

// Forza la scelta account, ignorando eventuali account già in cache.
// Mostra SEMPRE il selettore Microsoft.
export async function switchAccountPopup() {
  await msalApp.initialize();
  const res = await msalApp.loginPopup({
    scopes: bcScopes,
    prompt: "select_account", // <-- forza il picker
  });
  return res.account!;
}

