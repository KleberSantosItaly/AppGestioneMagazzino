# 📡 Guia de Endpoints - Mobile WMS Web Services

## 🔧 Configuração do Ambiente

**Tenant ID:** `b09726a5-0cc9-4360-b6ce-e9a6d2434951`  
**Environment:** `Kleber`  
**Company:** `CRONUS IT`  
**Tipo:** Sandbox (Cloud)

---

## 🔐 Autenticação no Postman

### OAuth 2.0 Configuration

- **Type:** OAuth 2.0
- **Grant Type:** Authorization Code
- **Auth URL:** `https://login.microsoftonline.com/b09726a5-0cc9-4360-b6ce-e9a6d2434951/oauth2/v2.0/authorize`
- **Access Token URL:** `https://login.microsoftonline.com/b09726a5-0cc9-4360-b6ce-e9a6d2434951/oauth2/v2.0/token`
- **Scope:** `https://api.businesscentral.dynamics.com/.default`

### Headers Obrigatórios

```
Content-Type: text/xml; charset=utf-8
SOAPAction: urn:microsoft-dynamics-schemas/codeunit/{service}:{method}
```

---

## 📋 Endpoint 1: GetAllowedLocations

**Descrição:** Retorna as locations (armazéns) permitidas para o usuário mobile baseado no seu grupo.

**Service:** `dcuser` (Codeunit 83210)

### URL
```
https://api.businesscentral.dynamics.com/v2.0/b09726a5-0cc9-4360-b6ce-e9a6d2434951/Kleber/WS/CRONUS%20IT/Codeunit/dcuser
```

### Method
```
POST
```

### Headers
```
Content-Type: text/xml; charset=utf-8
SOAPAction: urn:microsoft-dynamics-schemas/codeunit/dcuser:GetAllowedLocations
```

### Body (XML)
```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetAllowedLocations xmlns="urn:microsoft-dynamics-schemas/codeunit/dcuser">
      <userName>KLEBER.SANTOS</userName>
    </GetAllowedLocations>
  </soap:Body>
</soap:Envelope>
```

### Resposta Esperada
```json
[
  {"location": "AZUL"},
  {"location": "VERDE"},
  {"location": "AMARELO"}
]
```

---

## 📋 Endpoint 2: GetSetup

**Descrição:** Retorna as configurações do módulo Mobile WMS (flags de habilitação e opções).

**Service:** `dcsetup` (Codeunit 83211)

### URL
```
https://api.businesscentral.dynamics.com/v2.0/b09726a5-0cc9-4360-b6ce-e9a6d2434951/Kleber/WS/CRONUS%20IT/Codeunit/dcsetup
```

### Method
```
POST
```

### Headers
```
Content-Type: text/xml; charset=utf-8
SOAPAction: urn:microsoft-dynamics-schemas/codeunit/dcsetup:GetSetup
```

### Body (XML)
```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetSetup xmlns="urn:microsoft-dynamics-schemas/codeunit/dcsetup" />
  </soap:Body>
</soap:Envelope>
```

### Resposta Esperada
```json
{
  "enableReceive": true,
  "enablePutaway": true,
  "enablePick": true,
  "enableMove": false,
  "enableCount": true,
  "useLP": true
}
```

---

## 📋 Endpoint 3: GetReceipts

**Descrição:** Retorna a lista de recebimentos de armazém (Warehouse Receipts) atribuídos ao usuário logado.

**Service:** `dcreceipt` (Codeunit 83212)

### URL
```
https://api.businesscentral.dynamics.com/v2.0/b09726a5-0cc9-4360-b6ce-e9a6d2434951/Kleber/WS/CRONUS%20IT/Codeunit/dcreceipt
```

### Method
```
POST
```

### Headers
```
Content-Type: text/xml; charset=utf-8
SOAPAction: urn:microsoft-dynamics-schemas/codeunit/dcreceipt:GetReceipts
```

### Body (XML) - Com Email
```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetReceipts xmlns="urn:microsoft-dynamics-schemas/codeunit/dcreceipt">
      <userName>kleber.santos@dynamicsconsult.com</userName>
    </GetReceipts>
  </soap:Body>
</soap:Envelope>
```

### Body (XML) - Com Username
```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetReceipts xmlns="urn:microsoft-dynamics-schemas/codeunit/dcreceipt">
      <userName>KLEBER.SANTOS</userName>
    </GetReceipts>
  </soap:Body>
</soap:Envelope>
```

### Resposta Esperada
```json
[
  {
    "no": "WR000001",
    "location": "AZUL",
    "assignedUser": "KLEBER.SANTOS",
    "postingDate": "2025-10-28"
  },
  {
    "no": "WR000002",
    "location": "VERDE",
    "assignedUser": "KLEBER.SANTOS",
    "postingDate": "2025-10-27"
  }
]
```

---

## 📋 Endpoint 4: GetReceiptLines

**Descrição:** Retorna as linhas (itens) de um recebimento específico.

**Service:** `dcreceipt` (Codeunit 83212)

### URL
```
https://api.businesscentral.dynamics.com/v2.0/b09726a5-0cc9-4360-b6ce-e9a6d2434951/Kleber/WS/CRONUS%20IT/Codeunit/dcreceipt
```

### Method
```
POST
```

### Headers
```
Content-Type: text/xml; charset=utf-8
SOAPAction: urn:microsoft-dynamics-schemas/codeunit/dcreceipt:GetReceiptLines
```

### Body (XML)
```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetReceiptLines xmlns="urn:microsoft-dynamics-schemas/codeunit/dcreceipt">
      <receiptNo>WR000001</receiptNo>
    </GetReceiptLines>
  </soap:Body>
</soap:Envelope>
```

### Resposta Esperada
```json
[
  {
    "lineNo": 10000,
    "item": "1000",
    "description": "Bicycle",
    "qtyToReceive": 10,
    "uom": "PCS"
  },
  {
    "lineNo": 20000,
    "item": "1001",
    "description": "Helmet",
    "qtyToReceive": 25,
    "uom": "PCS"
  }
]
```

---

## 📋 Endpoint 5: PostReceipt

**Descrição:** Registra (posta) um recebimento de armazém completo.

**Service:** `dcreceipt` (Codeunit 83212)

### URL
```
https://api.businesscentral.dynamics.com/v2.0/b09726a5-0cc9-4360-b6ce-e9a6d2434951/Kleber/WS/CRONUS%20IT/Codeunit/dcreceipt
```

### Method
```
POST
```

### Headers
```
Content-Type: text/xml; charset=utf-8
SOAPAction: urn:microsoft-dynamics-schemas/codeunit/dcreceipt:PostReceipt
```

### Body (XML)
```xml
<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <PostReceipt xmlns="urn:microsoft-dynamics-schemas/codeunit/dcreceipt">
      <receiptNo>WR000001</receiptNo>
    </PostReceipt>
  </soap:Body>
</soap:Envelope>
```

### Resposta Esperada
```json
{
  "posted": true,
  "no": "WR000001"
}
```

---

## 🔄 Fluxo de Trabalho Típico

### 1. Login do Usuário
- Usuário faz login com credenciais Microsoft 365
- Sistema obtém token OAuth 2.0

### 2. Verificar Setup
```
POST dcsetup → GetSetup
```
Verifica quais módulos estão habilitados (Receive, Putaway, etc.)

### 3. Listar Recebimentos (Botão "Carico")
```
POST dcreceipt → GetReceipts
userName: kleber.santos@dynamicsconsult.com
```
Retorna apenas recebimentos atribuídos ao usuário

### 4. Ver Detalhes do Recebimento
```
POST dcreceipt → GetReceiptLines
receiptNo: WR000001
```
Mostra todos os itens a serem recebidos

### 5. Confirmar Recebimento
```
POST dcreceipt → PostReceipt
receiptNo: WR000001
```
Registra o recebimento no sistema

### 6. Verificar Locations Permitidas (Opcional)
```
POST dcuser → GetAllowedLocations
userName: KLEBER.SANTOS
```
Lista armazéns onde o usuário pode operar

---

## 📝 Notas Importantes

### Formato de Parâmetros
- **No AL Code:** `UserName`, `ReceiptNo` (PascalCase)
- **No SOAP XML:** `userName`, `receiptNo` (camelCase - primeira letra minúscula)

### Tipos de Usuário Suportados
- **Email completo:** `kleber.santos@dynamicsconsult.com` (busca User ID via User Setup)
- **Username BC:** `KLEBER.SANTOS` (usa diretamente)

### Filtros de Segurança
- **Assigned User ID:** Filtra apenas recebimentos atribuídos ao usuário
- **Group Locations:** Se usuário é membro de DC Mobile User, aplica filtro adicional de locations

### Tratamento de Erros

**Erro:** `Parameter userName in method GetReceipts in service dcreceipt is null!`  
**Solução:** Verificar capitalização do parâmetro (deve ser camelCase: `userName`)

**Erro:** `Utente mobile {user} non trovato`  
**Solução:** Usuário não existe em DC Mobile User (opcional) ou User Setup

**Erro:** `Ricevimento {no} non trovato`  
**Solução:** Número de recebimento inválido ou já registrado

---

## 🧪 Testes Rápidos no Postman

### Collection Postman Sugerida

1. **Auth Setup** (fazer uma vez)
   - Configurar OAuth 2.0
   - Obter token

2. **Test 1: GetSetup**
   - Sem parâmetros
   - Valida configuração do módulo

3. **Test 2: GetReceipts**
   - Passar seu email/username
   - Verifica se retorna dados

4. **Test 3: GetReceiptLines**
   - Usar número de recebimento real do Test 2
   - Verifica itens

5. **Test 4: PostReceipt** (CUIDADO - registra no sistema!)
   - Usar apenas em ambiente de teste
   - Valida processo completo

---

## 📊 Web Services Publicados

Verificar em: **Business Central → Web Services**

| Service Name | Object Type | Object ID | Published |
|-------------|-------------|-----------|-----------|
| dcuser      | Codeunit    | 83210     | ✅ Yes    |
| dcsetup     | Codeunit    | 83211     | ✅ Yes    |
| dcreceipt   | Codeunit    | 83212     | ✅ Yes    |

---

## 🔒 Permission Set

**Nome:** `DDR.WS MOBILE` (83220)  
**Assignable:** Yes

**Permissões Incluídas:**
- Execute: Codeunits 83210, 83211, 83212
- Read: DC App Setup, DC Mobile User, DC Group Location
- Read: Warehouse Receipt Header, Warehouse Receipt Line

---

**Última Atualização:** 28 de Outubro de 2025  
**Versão App:** 1.0.0.17  
**Desenvolvedor:** Dynamics Consult
