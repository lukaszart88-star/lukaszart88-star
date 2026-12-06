import {test} from "node:test";
import assert from "node:assert/strict";
import {routeRequests,retrieve,evaluateResponses} from "../docs/engine.mjs";
import {scenarios,summarize} from "../docs/scenarios.mjs";

test("workflow dashboard counts",()=>{const s=summarize("workflow",routeRequests(scenarios.workflow[0].input));assert.deepEqual(s.map(x=>x.value),[4,3,2,1]);});
test("workflow conflict scenario",()=>{const s=routeRequests(scenarios.workflow[1].input);assert.deepEqual(s.map(x=>x.status),["routed","conflict","routed","rejected"]);});
test("empty workflow counts",()=>assert.equal(summarize("workflow",[])[0].value,0));
test("knowledge evidence scenario",()=>{const x=scenarios.knowledge[0].input;const result=retrieve(x.query,x.documents,x.k);assert.equal(result.sources[0].id,"refund-policy");assert.equal(summarize("knowledge",result)[0].value,"Found");});
test("knowledge abstention scenario",()=>{const x=scenarios.knowledge[1].input;const result=retrieve(x.query,x.documents,x.k);assert.equal(summarize("knowledge",result)[2].value,"—");});
test("coverage rounded",()=>assert.equal(summarize("knowledge",{status:"evidence-found",sources:[{coverage:0.67}]})[2].value,"67%"));
test("evaluation dashboard",()=>assert.deepEqual(summarize("evaluation",evaluateResponses(scenarios.evaluation[0].input)).map(x=>x.value),[2,1,1,"50%"]));
test("evaluation citation scenario",()=>assert.equal(evaluateResponses(scenarios.evaluation[1].input).results[1].citationMissing,true));
test("unknown mode rejected",()=>assert.throws(()=>summarize("unknown",{})));

import {estimate} from "../docs/value.mjs";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const base={volume:1000,minutes:6,costPerHour:30,automatedShare:60,monthlyCost:200,setupCost:1600};
test("baseline value calculation",()=>assert.deepEqual(estimate(base),{hoursReleased:60,grossLaborValue:1800,netMonthlyValue:1600,firstYearValue:17600,paybackMonths:1}));
test("no net benefit means no payback",()=>assert.equal(estimate({...base,monthlyCost:2000}).paybackMonths,null));
test("zero adoption",()=>assert.equal(estimate({...base,automatedShare:0}).hoursReleased,0));
test("invalid percentage",()=>assert.throws(()=>estimate({...base,automatedShare:101})));
test("invalid cost",()=>assert.throws(()=>estimate({...base,setupCost:-1})));
test("non-finite volume rejected",()=>assert.throws(()=>estimate({...base,volume:Infinity})));
test("strings rejected",()=>assert.throws(()=>estimate({...base,minutes:"6"})));
test("n8n exported code nodes with mock adapter",()=>{const wf=JSON.parse(readFileSync(new URL("../docs/n8n-request-triage.json",import.meta.url),"utf8"));assert.equal(wf.active,false);assert.equal(wf.nodes.length,3);const run=(code,context={})=>vm.runInNewContext("(function(){"+code+"})()",context,{timeout:1000});const items=run(wf.nodes[1].parameters.jsCode);const output=run(wf.nodes[2].parameters.jsCode,{$input:{all:()=>items}});assert.equal(JSON.stringify(output[0].json.results.map(r=>r.status)),JSON.stringify(["routed","routed","duplicate"]));assert.equal(output[0].json.results[1].humanReview,true);});

import {buildBrief} from "../docs/brief.mjs";
const briefInput={service:"workflow",process:"Manual triage of inbound support requests",systems:"CRM",target:"Reduce handling time",budget:"USD 500–1,500",timeline:"Within 30 days"};
test("workflow brief includes review criteria",()=>assert.match(buildBrief(briefInput),/Human approval for sensitive actions/));
test("knowledge brief includes access controls",()=>assert.match(buildBrief({...briefInput,service:"knowledge"}),/No unauthorized document access/));
test("evaluation brief requires reproducibility",()=>assert.match(buildBrief({...briefInput,service:"evaluation"}),/Reproducible results/));
test("brief rejects invalid service",()=>assert.throws(()=>buildBrief({...briefInput,service:"constructor"})));
test("brief rejects blank process",()=>assert.throws(()=>buildBrief({...briefInput,process:"         "})));
test("brief rejects oversized process",()=>assert.throws(()=>buildBrief({...briefInput,process:"x".repeat(1201)})));
test("brief rejects unsupported budget",()=>assert.throws(()=>buildBrief({...briefInput,budget:"free forever"})));
test("brief clarifies no submission or quotation",()=>{const result=buildBrief({...briefInput,systems:"",target:""});assert.match(result,/Systems: To be agreed/);assert.match(result,/not a quotation, contract or submitted request/);});
