// src/state/session.ts
// Gestione della "sessione applicativa" (azienda + idOperatore) usando sessionStorage.
// Non riguarda l'autenticazione Microsoft (MSAL), ma l'identità operativa del magazzino.

export type SessionData = {
  azienda?: string;      // nome visibile (es.: "CRONUS IT")
  idOperatore?: string;  // badge / ID operatore
};

const KEY = "agm.session";

// Legge la sessione dal sessionStorage
export function loadSession(): SessionData {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// Salva/aggiorna parte dei dati di sessione
export function saveSession(partial: Partial<SessionData>) {
  const current = loadSession();
  const next = { ...current, ...partial };
  sessionStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

// Cancella completamente la sessione applicativa
export function clearSession() {
  sessionStorage.removeItem(KEY);
}
