# GraphQL Federation Design

## Subgraphs

### Members

Owns the `Member` entity with `id` as the federation key. It exposes profile, tier, enrollment date, and preference fields.

### Stays

Extends `Member` with stay history and qualification metrics. It owns `Stay`, `Property`, and stay-posting mutations.

### Rewards

Extends `Member` with points balance, benefits, offers, certificates, and redemption activity. It includes GraphQL subscriptions for live reward events.

## Gateway

The gateway composes subgraphs with `IntrospectAndCompose` for local development. A production implementation should publish subgraph schemas to a schema registry and promote composed supergraph SDL through CI/CD.

## Example Query

```graphql
query MemberDashboard($id: ID!) {
  member(id: $id) {
    id
    fullName
    tier
    pointsBalance
    stays {
      id
      property {
        name
        market
      }
      nights
      totalSpend
    }
    benefits {
      code
      name
      status
    }
  }
}
```
