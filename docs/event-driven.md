# Event-Driven Design

Kafka topic `loyalty.events` carries immutable loyalty events. Subgraphs publish events when they change domain state, and the gateway consumes events for live operations.

## Event Types

- `member.enrolled`
- `stay.posted`
- `tier.reviewed`
- `points.adjusted`
- `benefit.redeemed`
- `offer.activated`

## Event Contract

Each event includes a durable id, type, aggregate id, timestamp, source service, and payload. Shared TypeScript contracts live in `libs/shared/events`.

## Operational Flow

1. A stay is posted in the stays subgraph.
2. The subgraph writes the stay transaction and publishes `stay.posted`.
3. The rewards subgraph consumes or reacts to the event in a production deployment to calculate points.
4. The gateway consumes the event stream and broadcasts a normalized operations event over WebSockets.
5. The Next.js portal updates its live feed.
