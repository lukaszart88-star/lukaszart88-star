# Engineering Evidence Lab — technical notes

These reference implementations use synthetic data. They are not client engagements, production systems, or evidence of revenue. The author profile is a portfolio; the reference code was developed with AI assistance.

## Run locally

Requirements: Node.js 22+ for automated tests, or a modern browser for the interface. No package installation, API keys or external services.

```sh
node --test tests/*.test.mjs
```

Serve the `docs/` directory with any static HTTP server, for example `python3 -m http.server 8080 --directory docs`, then open http://localhost:8080.

## Architecture

```mermaid
flowchart LR
  A[Editable JSON] --> B[Input validation]
  B --> C{Selected engine}
  C --> D[Workflow routing]
  C --> E[Lexical evidence retrieval]
  C --> F[Response evaluation]
  D --> G[Structured JSON output]
  E --> G
  F --> G
  H[Regression tests] --> D
  H --> E
  H --> F
```

| System | Business problem | Acceptance criteria | Production gap |
|---|---|---|---|
| Request router | Inconsistent triage | Known categories, priority mapping, duplicate/conflict detection, review gates | Persistent idempotency, authentication, queue integration, retries |
| Knowledge retrieval | Finding relevant policy evidence | Ranked evidence, source IDs, abstention on irrelevant queries | Embeddings, ingestion, ACLs, prompt-injection controls, generation and factuality evaluation |
| Response evaluation | Repeatable quality checks | Required/forbidden phrases, citation allowlist, deterministic pass rate | Semantic graders, calibrated human labels, dataset versioning and statistical confidence |

## Security and operational boundaries

All processing is local to the browser or test runtime. No network calls from the engines, no secrets, no real user data, no external writes. Inputs are bounded and rendered with textContent rather than HTML. Duplicate detection is scoped to one execution. Retrieval uses term overlap and cannot establish whether a document is authoritative. The evaluator checks surface rules, not truth. Production adoption requires independent security, scalability and domain-specific validation.

## Test evidence

The suite contains 56 deterministic regression tests for valid and malformed input, duplicate/conflict handling, review gates, retrieval relevance, abstention, citation checking and evaluation totals. See the test source and GitHub Actions for independent execution results. No fabricated performance or customer outcomes are claimed.

## Interactive review

Six synthetic business scenarios (two per system), summary metrics, editable JSON, reset controls and local JSON result export. Editing input clears stale results. The download contains the selected mode and result only. Do not enter confidential or personal data in public demonstrations.

## n8n starter

[Workflow JSON](./n8n-request-triage.json): import into your n8n editor from file, inspect the nodes, and run manually. The sample contains two distinct requests and one duplicate. Expected results: two routed, one duplicate; the security request is held for review. No credentials, external connections, or ticket creation. A Node.js sandbox exercises the exported code nodes using a mock input adapter; live n8n import and execution have not been verified. Use an approved staging environment before adapting to a production integration.

## Automation value estimate

The calculator in [the live lab](https://lukaszart88-star.github.io/lukaszart88-star/#value) multiplies operation volume by minutes saved (based on the entered time reduction) and hourly labor cost, then subtracts running costs. First-year value subtracts setup cost; payback is calculated only for positive monthly net value. These are modeled economic values, not measured cash savings. Assumes constant volume and costs. Excludes taxes, ramp-up, financing, and residual review costs unless entered. All inputs are processed locally.

## Proposed paid pilots

| Scope | Acceptance criteria to agree with client | Deliverables |
|---|---|---|
| Workflow routing | Labeled test batch; duplicates and review exceptions handled | Staging workflow, tests, handover notes |
| Knowledge retrieval | Approved documents, relevance and abstention targets | Retrieval prototype, access-control design, evaluation results |
| AI response quality | Approved labeled examples and explicit failure criteria | Evaluation harness, failure analysis, report |

These are proposed engagements, not past client case studies. Confirm feasibility, data handling, budget, timing and acceptance criteria before any contract. Contact through [VEMISU AI](https://vemisu.io/).

## Project discovery brief

[Generate a brief](https://lukaszart88-star.github.io/lukaszart88-star/#brief) using service type, current workflow, tools, target outcome, indicative budget and timeline. Each service maps to proposed deliverables and acceptance criteria. Input validation rejects oversized or invalid fields. The browser creates a downloadable text document; no submission, remote storage, email or quotation is generated. Users must avoid confidential data. All commercial commitments require separate agreement. Automated tests cover the brief generator; browser UI tests are separate.
