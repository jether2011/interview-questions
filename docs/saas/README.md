# SaaS Transformation Documentation

Planning set for transforming JInterview Lab into a multitenant commercial SaaS. Master decision: [ADR-009](../../context/decisions/009-saas-platform-transformation.md).

| Document | Content |
|---|---|
| [architecture.md](./architecture.md) | System context, containers, request flows, multitenancy ERD, API surface, deployment — Mermaid diagrams |
| [infrastructure.md](./infrastructure.md) | Concrete docker-compose dev/prod, Caddyfile, NGINX templates, .env example, Hostinger runbook |
| [security.md](./security.md) | Threat model, controls, secret management, verification gates |
| [stories.md](./stories.md) | Epic/story backlog with acceptance criteria — implementation attacks one story at a time |

Interactive architecture artifact: [diagrams/saas-target-architecture.html](../../diagrams/saas-target-architecture.html)

Key external reference: security posture adapted from [paw-motion-ai](https://github.com/i3focus/paw-motion-ai).
