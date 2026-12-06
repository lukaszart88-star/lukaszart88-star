<div align="center">

# Lucas Matwiejczuk

**AI Automation · SaaS Development · Business Technology**

Business Development Manager, [VEMISU AI](https://vemisu.io/) · Founder, [Stay Strong](https://staystronguniversity.com/)

[Live interactive demos](https://lukaszart88-star.github.io/lukaszart88-star/) · [Engineering portfolio](./docs/TECHNICAL.md) · [Source code](./docs/engine.mjs) · [Regression tests](./tests/engine.test.mjs) · [CI results](https://github.com/lukaszart88-star/lukaszart88-star/actions)

</div>

---

[![Engineering checks](https://github.com/lukaszart88-star/lukaszart88-star/actions/workflows/engineering-checks.yml/badge.svg)](https://github.com/lukaszart88-star/lukaszart88-star/actions/workflows/engineering-checks.yml)

## Engineering Evidence Lab

Three executable reference implementations, designed around concrete operational problems. Each uses synthetic data, explicit acceptance criteria and reproducible outputs.

| Reference implementation | What it demonstrates | Evidence |
| :--- | :--- | :--- |
| **Business Request Router** | Input validation, priority routing, duplicate detection, human-review gates | [Implementation](./docs/engine.mjs) |
| **Evidence Retrieval Lab** | Ranked lexical retrieval, source attribution, insufficient-evidence handling | [Implementation](./docs/engine.mjs) |
| **Response Evaluation Harness** | Deterministic quality checks, citation allowlists, failure diagnostics | [Implementation](./docs/engine.mjs) |

**[Launch the interactive lab](https://lukaszart88-star.github.io/lukaszart88-star/):** responsive browser application with editable JSON inputs, six business scenario presets, live result summaries, structured outputs and downloadable JSON reports. [Interface source](./docs/index.html) · [Architecture and local setup](./docs/TECHNICAL.md)

### Reproduce the engineering checks

```bash
git clone https://github.com/lukaszart88-star/lukaszart88-star.git
cd lukaszart88-star
node --test tests/*.test.mjs
python3 -m http.server 8080 --directory docs
```

Open `http://localhost:8080` to explore the three demos.

- 40 deterministic regression cases covering normal inputs, invalid inputs, review gates, duplicate handling, retrieval and evaluation.
- No paid APIs, credentials or dependency installation required.
- Explicit boundaries: the demos do not call live models, create external tickets or represent production customer deployments. The reference implementations were developed with AI assistance.

## Professional focus

| AI & automation | Application engineering | Business technology |
| :--- | :--- | :--- |
| LLM integrations and assistants | TypeScript, React, Supabase | Process analysis and solution design |
| Workflow and API integration | PostgreSQL, authentication, RLS | B2B partnerships and implementation planning |
| AI response evaluation | Testing, CI/CD and documentation | SaaS product development |

## Selected initiatives

- **[VEMISU AI](https://vemisu.io/)** — Business development and AI-enabled business solutions.
- **[Stay Strong University](https://staystronguniversity.com/)** — Digital fitness and education initiative with an AI-enabled product vision.
- **AI Money Generator** — Private SaaS product under development. No commercial readiness or customer outcomes are claimed.

## Collaboration

Open to remote project-based AI implementation, workflow automation, SaaS development and B2B technology partnerships.

[Business website](https://vemisu.io/) · [Stay Strong University](https://staystronguniversity.com/)

