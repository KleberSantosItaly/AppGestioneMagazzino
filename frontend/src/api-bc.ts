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

// === Spedizioni di magazzino (OData) — header + righe ===
// Mappa i campi esattamente come tornano nel tuo OData:
// No, Posting_Date, Document_Date, Location_Code, External_Document_No, Status, Salesperson_Purchaser_Code

export type WhShipmentHeader = {
  no: string;
  location?: string;
  postingDate?: string;
  documentDate?: string;
  externalDocNo?: string;
  status?: string;
  salespersonCode?: string;
  assignedUser?: string; // se in futuro esponi Assigned_User_ID
  raw: any;
};

export type WhShipmentLine = {
  documentNo: string;
  lineNo: number;
  itemNo?: string;
  variantCode?: string;
  qtyToShip?: number;
  qtyShipped?: number;
  raw: any;
};

// Utility: costruisce URL OData per un Company + Service Name
function odataUrlFor(serviceName: string, companyName: string) {
  return `${BC_API_BASE}/${TENANT}/${ENV}/ODataV4/Company('${encodeURIComponent(companyName)}')/${encodeURIComponent(serviceName)}`;
}

export async function fetchWarehouseShipments(): Promise<WhShipmentHeader[]> {
  const token = await getToken();
  const company = (loadSession().azienda || import.meta.env.VITE_BC_COMPANY)!;
  const svc = import.meta.env.VITE_WS_WHS_SHIPMENT || "WarehouseShipment";

  // Limitiamo i campi per performance (puoi aggiungere altri se servono)
  const select = [
    "No",
    "Posting_Date",
    "Document_Date",
    "Location_Code",
    "External_Document_No",
    "Status",
    "Salesperson_Purchaser_Code",
    // "Assigned_User_ID" // ← se in futuro lo esponi, scommenta qui e nel mapping
  ].join(",");

  const url = `${odataUrlFor(svc, company)}?$select=${select}&$top=200`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Errore OData Spedizioni (headers): ${res.status} ${msg}`);
  }

  const json = await res.json();
  const rows = (json?.value ?? []) as any[];

  return rows.map((r) => ({
    no: String(r["No"]),
    location: r["Location_Code"] ?? undefined,
    postingDate: r["Posting_Date"] ?? undefined,
    documentDate: r["Document_Date"] ?? undefined,
    externalDocNo: r["External_Document_No"] ?? undefined,
    status: r["Status"] ?? undefined,
    salespersonCode: r["Salesperson_Purchaser_Code"] ?? undefined,
    // assignedUser: r["Assigned_User_ID"] ?? undefined, // ← attivalo quando il campo esiste
    raw: r,
  })).filter(x => !!x.no);
}

export async function fetchWarehouseShipmentLines(docNo: string): Promise<WhShipmentLine[]> {
  const token = await getToken();
  const company = (loadSession().azienda || import.meta.env.VITE_BC_COMPANY)!;
  const svcLines = import.meta.env.VITE_WS_WHS_SHIPMENT_LINES || "WarehouseShipmentLines";

  // Campi tipici delle righe; conferma nel tuo $metadata se necessario
  const select = [
    "Document_No",
    "Line_No",
    "Item_No",
    "Variant_Code",
    "Qty_to_Ship",
    "Qty_Shipped",
  ].join(",");

  const base = odataUrlFor(svcLines, company);
  const filter = `$filter=Document_No eq '${encodeURIComponent(docNo)}'`;
  const url = `${base}?$select=${select}&${filter}&$top=500`;

  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Errore OData Spedizioni (righe): ${res.status} ${msg}`);
  }

  const json = await res.json();
  const rows = (json?.value ?? []) as any[];

  return rows.map((r) => ({
    documentNo: String(r["Document_No"]),
    lineNo: Number(r["Line_No"] ?? 0),
    itemNo: r["Item_No"] ?? undefined,
    variantCode: r["Variant_Code"] ?? undefined,
    qtyToShip: r["Qty_to_Ship"] ?? undefined,
    qtyShipped: r["Qty_Shipped"] ?? undefined,
    raw: r,
  })).filter(x => !!x.documentNo && !Number.isNaN(x.lineNo));
}
