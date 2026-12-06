import { routeRequests, retrieve, evaluateResponses } from "../docs/engine.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

function runChecks(routeRequests,retrieve,evaluateResponses) {
  const checks=[];
  const check=(name,fn)=>{try{if(!fn())throw new Error("Assertion failed");checks.push({name,pass:true})}catch(e){checks.push({name,pass:false,error:String(e)})}};
  const req={id:"r1",category:"support",severity:"low",summary:"Login issue"};
  const docs=[{id:"refund",text:"Refund requests are accepted within 30 days."},{id:"security",text:"Security incidents require immediate escalation."}];
  const sample={id:"e1",response:"Refund within 30 days [refund]",required:["30 days"],forbidden:["guaranteed"],allowedSources:["refund"],requireCitation:true};
  const throws=f=>{try{f();return false}catch{return true}};
  check("routes support",()=>routeRequests([req])[0].queue==="Customer Support");
  check("low priority",()=>routeRequests([req])[0].priority==="P4");
  check("billing review",()=>routeRequests([{...req,category:"billing"}])[0].humanReview);
  check("security escalates",()=>routeRequests([{...req,category:"security"}])[0].priority==="P1");
  check("critical review",()=>routeRequests([{...req,severity:"critical"}])[0].humanReview);
  check("high priority",()=>routeRequests([{...req,severity:"high"}])[0].priority==="P2");
  check("duplicate suppressed",()=>routeRequests([req,req])[1].status==="duplicate");
  check("conflicting ID",()=>routeRequests([req,{...req,summary:"Changed"}])[1].status==="conflict");
  check("prototype category rejected",()=>routeRequests([{...req,category:"constructor"}])[0].status==="rejected");
  check("empty summary rejected",()=>routeRequests([{...req,summary:" "}])[0].status==="rejected");
  check("bad ID rejected",()=>routeRequests([{...req,id:"bad id"}])[0].status==="rejected");
  check("no summary leaked",()=>!Object.hasOwn(routeRequests([req])[0],"summary"));
  check("batch bounded",()=>throws(()=>routeRequests(Array(101).fill(req))));
  check("retrieval source",()=>retrieve("refund requests",docs).sources[0].id==="refund");
  check("retrieval citation",()=>retrieve("security incidents",docs).answer.includes("[security]"));
  check("unrelated query abstains",()=>retrieve("volcano lava",docs).status==="insufficient-evidence");
  check("empty query abstains",()=>retrieve("",docs).sources.length===0);
  check("top-k bounded",()=>retrieve("refund",docs,1).sources.length===1);
  check("duplicate doc rejected",()=>throws(()=>retrieve("refund",[docs[0],docs[0]])));
  check("invalid k rejected",()=>throws(()=>retrieve("refund",docs,0)));
  check("evidence not invented",()=>retrieve("refund",docs).answer.includes(docs[0].text));
  check("unicode retrieval",()=>retrieve("płatność",[{id:"pl",text:"Płatność kartą jest dostępna."}]).sources[0].id==="pl");
  check("evaluation passes",()=>evaluateResponses([sample]).passed===1);
  check("required phrase failure",()=>evaluateResponses([{...sample,required:["60 days"]}]).failed===1);
  check("forbidden phrase failure",()=>evaluateResponses([{...sample,forbidden:["refund"]}]).failed===1);
  check("unknown citation failure",()=>evaluateResponses([{...sample,response:"30 days [fake]"}]).results[0].unknownSources[0]==="fake");
  check("missing citation failure",()=>evaluateResponses([{...sample,response:"30 days"}]).results[0].citationMissing);
  check("blank response fails",()=>evaluateResponses([{...sample,response:"",required:[],requireCitation:false}]).failed===1);
  check("aggregate pass rate",()=>evaluateResponses([sample,{...sample,id:"e2",response:"Wrong"}]).passRate===0.5);
  check("duplicate evaluation ID rejected",()=>throws(()=>evaluateResponses([sample,sample])));
  check("empty batch rejected",()=>throws(()=>evaluateResponses([])));
  return checks;
}

for(const result of runChecks(routeRequests,retrieve,evaluateResponses)) test(result.name,()=>assert.ok(result.pass,result.error));
