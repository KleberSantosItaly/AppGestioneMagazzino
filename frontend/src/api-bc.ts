// src/api-bc.ts
// Chiamate "read-only" a Business Central (es.: elenco aziende) usando il token MSAL.

import { getToken } from "./auth/msal";

const TENANT = import.meta.env.VITE_MSAL_TENANT_ID;
const ENV = import.meta.env.VITE_BC_ENVIRONMENT;
const BC_API_BASE = import.meta.env.VITE_BC_API_BASE;

const BASE = `${BC_API_BASE}/${TENANT}/${ENV}`;

// Restituisce l'elenco delle aziende (companies) visibili all'utente autenticato
export async function fetchCompanies(): Promise<Array<{ id: string; name: string }>> {
  const token = await getToken();
  const url = `${BASE}/api/v2.0/companies`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });

  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Errore nel recupero aziende: ${res.status} ${msg}`);
  }
  const json = await res.json();
  const list = (json?.value ?? []) as Array<any>;
  return list.map(c => ({ id: String(c.id), name: String(c.name) }));
}

// === Spedizioni di magazzino (lettura OData) ===
// Nota: per semplicità, qui non applichiamo filtri server-side (Status/Operatore).
// Filtriamo lato client: è più tollerante alle differenze di naming OData.
// Quando vuoi ottimizzare, guardiamo il $metadata e aggiungiamo $filter.

import { loadSession } from "./state/session";

function pick<T=any>(o: any, keys: string[], def?: any): T {
  for (const k of keys) if (o && o[k] !== undefined && o[k] !== null) return o[k];
  return def as T;
}

export type WhShipmentHeader = {
  no: string;
  location?: string;
  documentDate?: string;
  externalDocNo?: string;
  assignedUser?: string;
  raw: any;            // oggetto grezzo per debug
};

export async function fetchWarehouseShipments(): Promise<WhShipmentHeader[]> {
  const token = await getToken();
  const company = (loadSession().azienda || import.meta.env.VITE_BC_COMPANY)!;

  const svcName = import.meta.env.VITE_WS_WHS_SHIPMENT || "WarehouseShipment";
  const url = `${BC_API_BASE}/${TENANT}/${ENV}/ODataV4/Company('${encodeURIComponent(company)}')/${encodeURIComponent(svcName)}`;

  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Errore OData Spedizioni: ${res.status} ${msg}`);
  }
  const json = await res.json();
  const rows = (json?.value ?? []) as any[];

  return rows.map((r) => ({
    no: pick<string>(r, ["No", "No_"]),
    location: pick<string>(r, ["Location_Code", "LocationCode", "Codice_ubicazione"]),
    documentDate: pick<string>(r, ["Document_Date", "Posting_Date", "Data_documento"]),
    externalDocNo: pick<string>(r, ["External_Document_No", "ExternalDocumentNo"]),
    assignedUser: pick<string>(r, ["Assigned_User_ID", "AssignedUserID"]),
    raw: r,
  })).filter(x => !!x.no);
}
