function routeRequests(items) {
  if (!Array.isArray(items) || items.length > 100) throw new Error("Expected at most 100 requests.");
  const seen = new Map();
  const routes = {support:"Customer Support",billing:"Finance",sales:"Sales",security:"Security"};
  return items.map((item,index)=>{
    const invalid = reason => ({index,status:"rejected",reason});
    if (!item || typeof item!=="object" || Array.isArray(item)) return invalid("Expected an object");
    const {id,category,severity,summary}=item;
    if(typeof id!=="string" || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) return invalid("Invalid request ID");
    if(!Object.hasOwn(routes,category)) return invalid("Unsupported category");
    if(!["low","medium","high","critical"].includes(severity)) return invalid("Invalid severity");
    if(typeof summary!=="string" || !summary.trim() || summary.length>500) return invalid("Summary must be 1–500 characters");
    const fingerprint=JSON.stringify([category,severity,summary.trim()]);
    if(seen.has(id)) return {index,id,status:seen.get(id)===fingerprint?"duplicate":"conflict",reason:"Existing request ID"};
    seen.set(id,fingerprint);
    const review=category==="security"||category==="billing"||severity==="critical";
    const priority=category==="security"||severity==="critical"?"P1":severity==="high"?"P2":severity==="medium"?"P3":"P4";
    return {index,id,status:"routed",queue:routes[category],priority,humanReview:review,action:review?"review-required":"queue-only"};
  });
}

function tokenize(text) {
  return [...new Set(String(text).normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])].filter(t=>t.length>1&&!["the","is","a","an","of","to","and","for","in","how","what","can","do","i","does","my","are","we","our","when","with"].includes(t));
}

function retrieve(query,documents,k=3) {
  if(typeof query!=="string"||query.length>500) throw new Error("Query must be text, at most 500 characters.");
  if(!Array.isArray(documents)||documents.length>100||!Number.isInteger(k)||k<1||k>10) throw new Error("Invalid retrieval parameters");
  const terms=tokenize(query);
  if(!terms.length) return {status:"insufficient-evidence",answer:"No relevant evidence found.",sources:[]};
  const ids=new Set();
  const docs=documents.map(d=>{
    if(!d||typeof d.id!=="string"||!d.id||ids.has(d.id)||typeof d.text!=="string"||!d.text.trim()||d.text.length>5000) throw new Error("Invalid or duplicate document");
    ids.add(d.id);
    return {...d,terms:new Set(tokenize(d.text))};
  });
  const weights=new Map(terms.map(t=>[t,Math.log(1+(docs.length+1)/(1+docs.filter(d=>d.terms.has(t)).length))]));
  const ranked=docs.map(d=>{
    const matching=terms.filter(t=>d.terms.has(t));
    return {id:d.id,text:d.text,score:matching.reduce((n,t)=>n+weights.get(t),0),coverage:matching.length/terms.length};
  }).filter(d=>d.coverage>=0.5&&d.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,k);
  if(!ranked.length) return {status:"insufficient-evidence",answer:"No relevant evidence found.",sources:[]};
  return {status:"evidence-found",answer:ranked.map(d=>`[${d.id}] ${d.text}`).join("\n\n"),sources:ranked.map(({id,score,coverage})=>({id,score:Number(score.toFixed(3)),coverage:Number(coverage.toFixed(3))}))};
}

function evaluateResponses(cases) {
  if(!Array.isArray(cases)||!cases.length||cases.length>100) throw new Error("Expected 1–100 evaluation cases");
  const normalize=s=>s.normalize("NFKC").toLowerCase().replace(/\s+/g," ").trim();
  const ids=new Set();
  const results=cases.map(c=>{
    if(!c||typeof c.id!=="string"||!c.id||ids.has(c.id)||typeof c.response!=="string"||c.response.length>10000||!Array.isArray(c.required)||!Array.isArray(c.forbidden)||![...c.required,...c.forbidden].every(s=>typeof s==="string"&&s.trim()&&s.length<=500)||!Array.isArray(c.allowedSources)||!c.allowedSources.every(s=>typeof s==="string"&&/^[A-Za-z0-9_-]+$/.test(s))||typeof c.requireCitation!=="boolean") throw new Error("Invalid evaluation case");
    ids.add(c.id);
    const response=normalize(c.response);
    const missing=c.required.filter(t=>!response.includes(normalize(t)));
    const forbidden=c.forbidden.filter(t=>response.includes(normalize(t)));
    const citations=[...new Set([...c.response.matchAll(/\[([A-Za-z0-9_-]+)\]/g)].map(m=>m[1]))];
    const unknownSources=citations.filter(s=>!c.allowedSources.includes(s));
    const citationMissing=c.requireCitation&&citations.length===0;
    const pass=Boolean(response)&&!missing.length&&!forbidden.length&&!unknownSources.length&&!citationMissing;
    return {id:c.id,pass,missing,forbidden,unknownSources,citationMissing,empty:!response};
  });
  const passed=results.filter(r=>r.pass).length;
  return {total:results.length,passed,failed:results.length-passed,passRate:Number((passed/results.length).toFixed(4)),results};
}

export { routeRequests, retrieve, evaluateResponses };
