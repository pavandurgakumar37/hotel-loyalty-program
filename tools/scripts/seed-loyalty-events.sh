#!/usr/bin/env bash
set -euo pipefail

BROKER_CONTAINER="${BROKER_CONTAINER:-hotel-loyalty-program-kafka-1}"
TOPIC="${TOPIC:-loyalty.events}"

docker exec -i "$BROKER_CONTAINER" /opt/bitnami/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic "$TOPIC"

docker exec -i "$BROKER_CONTAINER" /opt/bitnami/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic "$TOPIC" <<'EVENTS'
{"id":"evt_9001","type":"stay.posted","aggregateId":"stay_739","occurredAt":"2026-07-08T10:15:00.000Z","source":"stays-subgraph","payload":{"memberId":"mem_1001","propertyCode":"BLR-LUX","nights":3,"points":18400}}
{"id":"evt_9002","type":"benefit.redeemed","aggregateId":"red_228","occurredAt":"2026-07-08T10:18:00.000Z","source":"rewards-subgraph","payload":{"memberId":"mem_1002","benefit":"suite-night-award","propertyCode":"DXB-MARINA"}}
EVENTS
