function execute(tool,data){
  const rows=(x)=>{if(!Array.isArray(x)||x.length>10000)throw Error("Expected an array of at most 10,000 rows.");return x};
  const cents=(n)=>{if(typeof n!=="string"||!/^\d{1,10}(?:\.\d{1,2})?$/.test(n))throw Error("Use nonnegative decimal amounts as strings, e.g. 125.50.");const [a,b=""]=n.split(".");return Number(a)*100+Number(b.padEnd(2,"0"))};
  const money=n=>{if(!Number.isSafeInteger(n))throw Error("Unsafe amount");const a=Math.abs(n);return (n<0?"-":"")+Math.floor(a/100)+"."+String(a%100).padStart(2,"0")};
  const id=x=>{if(typeof x!=="string"||!x.trim())throw Error("Missing nonempty ID.");return x.trim()};
  if(tool==="json-validator"){if(typeof data.text!=="string")throw Error("text must be a string");try{return {valid:true,formatted:JSON.stringify(JSON.parse(data.text),null,2)}}catch(e){return {valid:false,error:String(e.message),action:"Correct the syntax and validate again. No values were guessed."}}}
  if(tool==="invoice-audit"){const seen=new Set();return rows(data.invoices).map(x=>{const key=JSON.stringify([id(x.vendor),id(x.invoice_id)]);const expected=cents(x.net)+cents(x.tax), actual=cents(x.total);const duplicate=seen.has(key);seen.add(key);return {vendor:x.vendor,invoice_id:x.invoice_id,duplicate,expected:money(expected),reported:money(actual),difference:money(actual-expected),review:duplicate||actual!==expected}})}
  if(tool==="reconciliation"){const unique=(a)=>{const m=new Map();for(const x of rows(a)){const k=id(x.id);if(m.has(k))throw Error("Duplicate reference: "+k);m.set(k,cents(x.amount))}return m};const a=unique(data.invoices),b=unique(data.payments);return Array.from(new Set([...a.keys(),...b.keys()])).map(k=>({id:k,invoice:a.has(k)?money(a.get(k)):null,payment:b.has(k)?money(b.get(k)):null,status:!a.has(k)?"unmatched_payment":!b.has(k)?"unpaid":a.get(k)===b.get(k)?"matched":"amount_mismatch",difference:a.has(k)&&b.has(k)?money(b.get(k)-a.get(k)):null}))}
  if(tool==="quote-compare"){if(typeof data.currency!=="string"||!/^[A-Z]{3}$/.test(data.currency))throw Error("Specify one common ISO currency.");if(!Number.isSafeInteger(data.units)||data.units<1||data.units>100000)throw Error("Units must be 1–100000.");return rows(data.quotes).map(x=>{const total=cents(x.unit_price)*data.units+cents(x.shipping)+cents(x.setup);if(!Number.isSafeInteger(total))throw Error("Amount too large");return {supplier:id(x.supplier),total:money(total),currency:data.currency}}).sort((a,b)=>Number(a.total)-Number(b.total))}
  if(tool==="api-triage"){const s=data.status;if(!Number.isInteger(s)||s<100||s>599)throw Error("Provide HTTP status 100–599.");const rules={400:["request_invalid","Validate body, required fields and content type."],401:["authentication","Verify credentials, expiry and Authorization header; never paste secrets."],403:["authorization","Check scopes, permissions and resource ownership."],404:["not_found","Check endpoint, resource ID and API version."],408:["timeout","Check upstream timeout; retry only safe/idempotent operations."],409:["conflict","Check duplicate or concurrency constraints."],422:["validation","Inspect field-level validation errors."],429:["rate_limit","Respect Retry-After and rate limits; use bounded backoff."]};const [category,next]=rules[s]??(s>=500?["server_error","Check service status, request ID and upstream logs; retry safely."]:["other","Consult provider documentation and inspect sanitized response."]);return {status:s,category,next,certainty:"Heuristic; not a verified root cause."}}
  throw Error("Unknown tool");
}
export {execute};
export const catalog=[
  {
    "id": "invoice-audit",
    "title": "Invoice Duplicate & Totals Audit",
    "description": "Check structured invoice rows for duplicate vendor/reference pairs and discrepancies between net + tax and total.",
    "price": 49,
    "example": {
      "invoices": [
        {
          "vendor": "Example",
          "invoice_id": "A1",
          "net": "100.00",
          "tax": "10.00",
          "total": "109.00"
        }
      ]
    }
  },
  {
    "id": "reconciliation",
    "title": "Invoice / Payment Reconciliation",
    "description": "Match exact invoice and payment references and flag unpaid, unmatched and amount mismatch exceptions.",
    "price": 79,
    "example": {
      "invoices": [
        {
          "id": "A1",
          "amount": "100.00"
        }
      ],
      "payments": [
        {
          "id": "A1",
          "amount": "90.00"
        }
      ]
    }
  },
  {
    "id": "quote-compare",
    "title": "Supplier Quote Comparator",
    "description": "Rank supplier quotes by total unit cost, shipping and setup in one currency.",
    "price": 39,
    "example": {
      "currency": "USD",
      "units": 10,
      "quotes": [
        {
          "supplier": "A",
          "unit_price": "10.00",
          "shipping": "5.00",
          "setup": "0.00"
        }
      ]
    }
  },
  {
    "id": "api-triage",
    "title": "HTTP Error Triage",
    "description": "Generate an HTTP-status troubleshooting checklist; heuristic, not root-cause proof.",
    "price": 29,
    "example": {
      "status": 429
    }
  },
  {
    "id": "json-validator",
    "title": "JSON Validator & Formatter",
    "description": "Validate JSON syntax and format valid input without inventing missing values.",
    "price": 19,
    "example": {
      "text": "{\"ok\":true}"
    }
  }
];
