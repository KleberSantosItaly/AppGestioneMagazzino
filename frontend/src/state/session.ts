// src/state/session.ts
export type SessionData = {
  userName: string;
  userEmail: string;
  azienda: string;
  allowedLocations: string[];
  permissions: string[]; // ⬅️ NOVA PROPRIEDADE
};

export function saveSession(data: SessionData): void {
  sessionStorage.setItem("session", JSON.stringify(data));
}

export function loadSession(): SessionData {
  const raw = sessionStorage.getItem("session");
  if (!raw) {
    return { 
      userName: "", 
      userEmail: "",
      azienda: "",
      allowedLocations: [],
      permissions: [] // ⬅️ DEFAULT VAZIO
    };
  }
  
  const parsed = JSON.parse(raw);
  return {
    userName: parsed.userName || "",
    userEmail: parsed.userEmail || "",
    azienda: parsed.azienda || "",
    allowedLocations: parsed.allowedLocations || [],
    permissions: parsed.permissions || [] // ⬅️ DEFAULT VAZIO
  };
}

export function clearSession(): void {
  sessionStorage.removeItem("session");
}