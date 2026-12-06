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
