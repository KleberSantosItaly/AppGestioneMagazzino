// src/api/soap.ts
// Chamadas SOAP para os Web Services do Business Central (Mobile WMS)

import { getToken } from "../auth/msal";

const TENANT = import.meta.env.VITE_MSAL_TENANT_ID;
const ENV = import.meta.env.VITE_BC_ENVIRONMENT;
const BC_API_BASE = import.meta.env.VITE_BC_API_BASE;

/**
 * Extrai a mensagem de erro limpa de uma resposta SOAP Fault
 */
function extractSoapErrorMessage(errorText: string): string {
  try {
    // Decodifica entidades HTML (&lt; &gt; etc)
    const decoded = errorText
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&');
    
    // Tenta fazer parse do XML
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(decoded, "text/xml");
    
    // Busca pela tag <faultstring>
    const faultString = xmlDoc.querySelector("faultstring");
    if (faultString?.textContent) {
      return faultString.textContent.trim();
    }
    
    // Fallback: busca por <string> dentro de <detail>
    const detailString = xmlDoc.querySelector("detail string");
    if (detailString?.textContent) {
      return detailString.textContent.trim();
    }
    
    // Se não encontrou, retorna a mensagem original
    return errorText;
  } catch {
    // Se falhar o parse, retorna a mensagem original
    return errorText;
  }
}

/**
 * Escapa caracteres especiais XML
 */
function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function callSoapMethod(
  company: string,
  codeunit: string,
  method: string,
  params: Record<string, any> = {}
): Promise<any> {
  console.log(`🌐 [SOAP] Chamando ${codeunit}:${method}`, { company, params });

  const token = await getToken();
  
  // Monta URL do endpoint SOAP
  const url = `${BC_API_BASE}/v2.0/${TENANT}/${ENV}/WS/${encodeURIComponent(company)}/Codeunit/${codeunit}`;
  console.log(`🔗 [SOAP] URL:`, url);

  // Monta corpo SOAP com os parâmetros
  const paramsXml = Object.entries(params)
    .map(([key, value]) => `<${key}>${escapeXml(String(value))}</${key}>`)
    .join('\n      ');

  const soapBody = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <${method} xmlns="urn:microsoft-dynamics-schemas/codeunit/${codeunit}">
      ${paramsXml}
    </${method}>
  </soap:Body>
</soap:Envelope>`;

  console.log(`📤 [SOAP] Request body:`, soapBody);

  // Headers obrigatórios
  const headers = {
    "Content-Type": "text/xml; charset=utf-8",
    "SOAPAction": `urn:microsoft-dynamics-schemas/codeunit/${codeunit}:${method}`,
    "Authorization": `Bearer ${token}`,
  };

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: soapBody,
  });

  console.log(`📥 [SOAP] Response status:`, response.status);

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    console.error(`❌ [SOAP] Erro ${response.status}:`, errorText);
    
    // Extrai mensagem limpa do SOAP Fault
    const cleanMessage = extractSoapErrorMessage(errorText);
    console.error(`❌ [SOAP] Mensagem limpa:`, cleanMessage);
    
    throw new Error(cleanMessage);
  }

  const xmlText = await response.text();
  console.log(`📄 [SOAP] Response XML:`, xmlText);
  
  // Parse do XML usando DOMParser nativo
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");

  // Verifica se há erros de parsing
  const parseError = xmlDoc.querySelector("parsererror");
  if (parseError) {
    console.error(`❌ [SOAP] Erro no parse XML:`, parseError.textContent);
    throw new Error(`Errore nel parsing XML: ${parseError.textContent}`);
  }

  // Busca o elemento return_value (padrão BC)
  const returnValue = xmlDoc.querySelector("return_value");
  if (!returnValue?.textContent) {
    console.error(`❌ [SOAP] return_value não encontrado no XML`);
    throw new Error("Risposta SOAP senza return_value");
  }

  console.log(`📦 [SOAP] return_value:`, returnValue.textContent);

  // Tenta fazer parse como JSON (maioria dos endpoints retorna JSON dentro do XML)
  try {
    const parsed = JSON.parse(returnValue.textContent);
    console.log(`✅ [SOAP] JSON parseado:`, parsed);
    return parsed;
  } catch {
    // Se não for JSON, retorna como string
    console.log(`⚠️ [SOAP] Não é JSON, retornando string`);
    return returnValue.textContent;
  }
}

// ============================================================================
// ENDPOINTS ESPECÍFICOS
// ============================================================================

export type UserInfo = {
  userName: string;
  email: string;
  companyName: string;
  found: boolean;
};

/**
 * Obtém informações do usuário a partir do email Microsoft
 */
export async function getUserNameFromEmail(email: string): Promise<UserInfo> {
  const defaultCompany = import.meta.env.VITE_BC_COMPANY || "CRONUS IT";
  
  const result = await callSoapMethod(
    defaultCompany,
    "dcuser",
    "GetUserNameFromEmail",
    { email }
  );

  return {
    userName: result.userName || "",
    email: result.email || email,
    companyName: result.companyName || defaultCompany,
    found: result.found === true,
  };
}

export type Location = {
  location: string;
};

// Adicionar após UserInfo (aproximadamente linha 180)

export type UserPermission = {
  option: string;
  sorting: number;
};

/**
 * Obtém as permissões do usuário (grupo de processos permitidos)
 */
export async function getUserGroupPermissions(
  userName: string,
  company: string
): Promise<UserPermission[]> {
  const result = await callSoapMethod(
    company,
    "dcuser",
    "GetUserGroupPermissions",
    { userName }
  );

  if (Array.isArray(result)) {
    return result;
  }
  
  return [];
}
/**
 * Obtém as locations (armazéns) permitidas para o usuário
 */
export async function getAllowedLocations(
  userName: string,
  company: string
): Promise<Location[]> {
  const result = await callSoapMethod(
    company,
    "dcuser",
    "GetAllowedLocations",
    { userName }
  );

  if (Array.isArray(result)) {
    return result;
  }
  
  return [];
}

export type SetupInfo = {
  enableReceive: boolean;
  enablePutaway: boolean;
  enablePick: boolean;
  enableMove: boolean;
  enableCount: boolean;
  useLP: boolean;
};

/**
 * Obtém as configurações do Mobile WMS
 */
export async function getSetup(company: string): Promise<SetupInfo> {
  const result = await callSoapMethod(company, "dcsetup", "GetSetup", {});
  
  return {
    enableReceive: result.enableReceive === true,
    enablePutaway: result.enablePutaway === true,
    enablePick: result.enablePick === true,
    enableMove: result.enableMove === true,
    enableCount: result.enableCount === true,
    useLP: result.useLP === true,
  };
}

export type WarehouseReceipt = {
  no: string;
  location: string;
  assignedUser: string;
  postingDate: string;
  isPending: boolean;
  totalQuantity: number;
  qtyToReceive: number;
  qtyReceived: number;
  vendorShipmentNo: string;
  zonecode: string;
  binCode: string;
};

/**
 * Obtém a lista de WS Receivers pendentes para o usuário
 */
export async function getReceipts(userName: string, company: string): Promise<WarehouseReceipt[]> {
  const result = await callSoapMethod(
    company,
    "dcreceipt",
    "GetReceipts",
    { userName }
  );

  if (Array.isArray(result)) {
    return result;
  }
  
  return [];
}

/**
 * Obtém detalhes de um recebimento específico
 */
export async function getReceiptDetails(receiptNo: string, company: string): Promise<WarehouseReceipt> {
  const result = await callSoapMethod(
    company,
    "dcreceipt",
    "GetReceiptDetails",
    { receiptNo }
  );

  return result;
}

export type TrackingInfo = {
  serialNo: string;
  lotNo: string;
  quantity: number;
  expirationDate: string;
};

export type ReceiptLine = {
  lineNo: number;
  item: string;
  description: string;
  qtyToReceive: number;
  uom: string;
  itemTrackingCode: string;
  hasTracking: boolean;
  tracking: TrackingInfo[];
};

export type PostReceiptResult = {
  posted: boolean;
  no: string;
};

/**
 * Obtém as linhas do recebimento com informações de tracking (serial/lote)
 */
export async function getReceiptLinesWithTracking(
  receiptNo: string,
  company: string
): Promise<ReceiptLine[]> {
  const result = await callSoapMethod(
    company,
    "dcreceipt",
    "GetReceiptLinesWithTracking",
    { receiptNo }
  );

  if (Array.isArray(result)) {
    return result;
  }
  
  return [];
}

/**
 * Posta o recebimento no Business Central
 */
export async function postReceipt(
  receiptNo: string,
  company: string
): Promise<PostReceiptResult> {
  const result = await callSoapMethod(
    company,
    "dcreceipt",
    "PostReceipt",
    { receiptNo }
  );

  return {
    posted: result.posted === true,
    no: result.no || receiptNo,
  };
}

// Adicionar ao final de src/api/soap.ts (após postReceipt):

export type WarehouseShipment = {
  no: string;
  location: string;
  assignedUser: string;
  postingDate: string;
  isPending: boolean;
  totalQuantity: number;
  qtyToShip: number;
  qtyShipped: number;
  externalDocumentNo: string;
  shipmentDate: string;
  zonecode: string;
  binCode: string;
};

export type ShipmentLine = {
  lineNo: number;
  item: string;
  description: string;
  qtyToShip: number;
  uom: string;
  itemTrackingCode: string;
  hasTracking: boolean;
  tracking: TrackingInfo[];
};

export type PostShipmentResult = {
  posted: boolean;
  no: string;
};

/**
 * Obtém a lista de WS Shipments pendentes para o usuário
 */
export async function getShipments(userName: string, company: string): Promise<WarehouseShipment[]> {
  const result = await callSoapMethod(
    company,
    "dcshipment",
    "GetShipments",
    { userName }
  );

  if (Array.isArray(result)) {
    return result;
  }
  
  return [];
}

/**
 * Obtém detalhes de uma expedição específica
 */
export async function getShipmentDetails(shipmentNo: string, company: string): Promise<WarehouseShipment> {
  const result = await callSoapMethod(
    company,
    "dcshipment",
    "GetShipmentDetails",
    { shipmentNo }
  );

  return result;
}

/**
 * Obtém as linhas da expedição com informações de tracking (serial/lote)
 */
export async function getShipmentLinesWithTracking(
  shipmentNo: string,
  company: string
): Promise<ShipmentLine[]> {
  const result = await callSoapMethod(
    company,
    "dcshipment",
    "GetShipmentLinesWithTracking",
    { shipmentNo }
  );

  if (Array.isArray(result)) {
    return result;
  }
  
  return [];
}

/**
 * Posta a expedição no Business Central
 */
export async function postShipment(
  shipmentNo: string,
  company: string
): Promise<PostShipmentResult> {
  const result = await callSoapMethod(
    company,
    "dcshipment",
    "PostShipment",
    { shipmentNo }
  );

  return {
    posted: result.posted === true,
    no: result.no || shipmentNo,
  };
}

