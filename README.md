# Hotel Loyalty Program Platform

Enterprise-grade hotel loyalty program starter inspired by large hospitality rewards ecosystems. The repo is organized as an Nx monorepo with a polished Next.js command center, NestJS GraphQL gateway, Apollo Federation subgraphs, Kafka event flow, relational and document database adapters, WebSockets, Docker orchestration, and Bash automation.

## Applications

- `web`: Next.js and React loyalty operations portal.
- `api-gateway`: NestJS GraphQL federation gateway plus WebSocket event bridge.
- `members-subgraph`: Apollo Federation member profile and tier domain.
- `stays-subgraph`: Stay, property, folio, and qualification domain.
- `rewards-subgraph`: Points, benefits, redemptions, and GraphQL subscriptions.

## Quick Start

```bash
npm install
cp .env.example .env
npm run docker:infra
npm run dev
```

Default local URLs:

- Web portal: `http://localhost:4200`
- Federated GraphQL gateway: `http://localhost:3333/graphql`
- Members subgraph: `http://localhost:3341/graphql`
- Stays subgraph: `http://localhost:3342/graphql`
- Rewards subgraph: `http://localhost:3343/graphql`
- Kafka UI: `http://localhost:8080`

## Architecture

```mermaid
flowchart LR
  Web["Next.js Loyalty Portal"] --> Gateway["NestJS Apollo Gateway"]
  Gateway --> Members["Members Subgraph"]
  Gateway --> Stays["Stays Subgraph"]
  Gateway --> Rewards["Rewards Subgraph"]
  Stays --> Kafka["Kafka loyalty.events"]
  Rewards --> Kafka
  Kafka --> Gateway
  Gateway --> Socket["WebSocket /loyalty-events"]
  Socket --> Web
  Members --> Postgres["PostgreSQL"]
  Stays --> Postgres
  Rewards --> Mongo["MongoDB"]
```

See [docs/architecture.md](/Users/pavandurgakumargunti/Desktop/Projects/hotel-loyalty-program/docs/architecture.md) for the system design and [docs/graphql-federation.md](/Users/pavandurgakumargunti/Desktop/Projects/hotel-loyalty-program/docs/graphql-federation.md) for subgraph ownership.
