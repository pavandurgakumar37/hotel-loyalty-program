# Enterprise Loyalty Architecture

The platform is shaped around bounded loyalty domains instead of a single backend. Each subgraph owns a slice of the loyalty model and exposes it through Apollo Federation. The gateway composes the graph for frontend clients and also bridges event-driven updates to WebSocket consumers.

## Domain Boundaries

| Domain | Responsibility | Storage |
| --- | --- | --- |
| Members | Enrollment, identity, tier, preferences, householding | PostgreSQL |
| Stays | Properties, reservations, folios, elite-night credit | PostgreSQL |
| Rewards | Points ledger, certificates, offers, redemptions | MongoDB |
| Realtime | Kafka consumers, operational alerts, live UI feed | Kafka + WebSockets |

## Key Patterns

- Apollo Federation keeps teams independently deployable while retaining one graph for product clients.
- Kafka publishes loyalty facts such as stays posted, tier reviews, point adjustments, and benefit redemptions.
- GraphQL subscriptions expose domain-level reward events for clients that connect directly to the rewards subgraph.
- The gateway uses WebSockets to broadcast enterprise operations events to the command center.
- Relational storage is used for transactional member and stay records; document storage is used for flexible reward wallet and offer payloads.
- Nx keeps apps and shared TypeScript contracts versioned together without flattening domain ownership.

## Deployment Shape

The Docker Compose file is intentionally close to production topology: separate containers for the portal, gateway, each subgraph, Kafka, PostgreSQL, MongoDB, and Kafka UI. In production, the same boundaries map naturally to Kubernetes deployments, service discovery, managed Kafka, managed PostgreSQL, and managed MongoDB.
