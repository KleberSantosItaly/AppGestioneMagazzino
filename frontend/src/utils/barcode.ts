// Tutti i commenti in italiano, come richiesto.

/**
 * parseBarcode
 * Accetta diversi formati "di esempio" per i test:
 *  - "IS000001|1896-S|12"
 *  - "IS000001*1896-S*12" oppure con separatori , ; 
 *  - "ORD:IS000001 ITEM:1896-S Q:12" (anche con '-' o '=' al posto di ':')
 *
 * Ritorna { orderNo, itemNo, quantity } oppure null se non interpretabile.
 */
export function parseBarcode(raw: string): { orderNo: string; itemNo: string; quantity: number } | null {
  if (!raw) return null;
  const s = raw.trim();

  // 1) Formati con separatore singolo (| * , ; )
  const bySep = s.split(/[|\*,;]+/).map(x => x.trim()).filter(Boolean);
  if (bySep.length === 3) {
    const [orderNo, itemNo, qtyStr] = bySep;
    const q = Number(qtyStr);
    if (orderNo && itemNo && Number.isFinite(q)) {
      return { orderNo, itemNo, quantity: q };
    }
  }

  // 2) Formato con etichette: ORD:xxx ITEM:yyy Q:zz  (accetta anche -, =)
  const ord = /ORD[:=\-]\s*([A-Za-z0-9\-\_]+)/i.exec(s);
  const itm = /ITEM[:=\-]\s*([A-Za-z0-9\-\_]+)/i.exec(s);
  const qty = /Q[:=\-]\s*([0-9]+)/i.exec(s);
  if (ord && itm && qty) {
    const orderNo = ord[1];
    const itemNo = itm[1];
    const quantity = Number(qty[1]);
    if (orderNo && itemNo && Number.isFinite(quantity)) {
      return { orderNo, itemNo, quantity };
    }
  }

  return null;
}
