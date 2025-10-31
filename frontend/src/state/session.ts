// src/state/session.ts
// Gestione della "sessione applicativa" usando sessionStorage.

export type SessionData = {
  azienda?: string;              // Nome da empresa (ex: "CRONUS IT")
  userName?: string;             // Username BC (ex: "KLEBER.SANTOS")
  userEmail?: string;            // Email Microsoft (para referência)
  allowedLocations?: string[];   // Locations permitidas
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

// Verifica se a sessão está completa
export function isSessionComplete(): boolean {
  const s = loadSession();
  return Boolean(s.azienda && s.userName && s.userEmail);
}