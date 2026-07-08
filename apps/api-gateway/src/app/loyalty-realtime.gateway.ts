import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

import type { LoyaltyEvent } from '@hotel-loyalty/shared/events';

export interface RealtimeLoyaltyEvent {
  id: string;
  type: string;
  label: string;
  market: string;
  value: string;
  tone: 'blue' | 'green' | 'amber' | 'red';
}

@WebSocketGateway({
  namespace: '/loyalty-events',
  cors: {
    origin: '*'
  }
})
export class LoyaltyRealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private server?: Server;

  handleConnection(@ConnectedSocket() client: Socket) {
    client.emit('loyalty.event', {
      id: `socket_${client.id}`,
      type: 'connection.ready',
      label: 'Realtime loyalty stream connected',
      market: 'Global',
      value: 'Ready',
      tone: 'blue'
    } satisfies RealtimeLoyaltyEvent);
  }

  handleDisconnect() {
    return undefined;
  }

  broadcast(event: LoyaltyEvent | RealtimeLoyaltyEvent) {
    this.server?.emit('loyalty.event', this.normalize(event));
  }

  private normalize(event: LoyaltyEvent | RealtimeLoyaltyEvent): RealtimeLoyaltyEvent {
    if ('label' in event) {
      return event;
    }

    return {
      id: event.id,
      type: event.type,
      label: this.labelFor(event),
      market: String(event.payload.market ?? event.payload.propertyCode ?? 'Global'),
      value: this.valueFor(event),
      tone: this.toneFor(event.type)
    };
  }

  private labelFor(event: LoyaltyEvent): string {
    switch (event.type) {
      case 'member.enrolled':
        return `Member enrolled: ${String(event.payload.memberId ?? event.aggregateId)}`;
      case 'stay.posted':
        return `Stay posted for ${String(event.payload.memberId ?? 'member')}`;
      case 'tier.reviewed':
        return `Tier reviewed for ${String(event.payload.memberId ?? 'member')}`;
      case 'points.adjusted':
        return `Points adjusted for ${String(event.payload.memberId ?? 'member')}`;
      case 'benefit.redeemed':
        return `Benefit redeemed by ${String(event.payload.memberId ?? 'member')}`;
      case 'offer.activated':
        return `Offer activated: ${String(event.payload.offerCode ?? event.aggregateId)}`;
      default:
        return 'Loyalty event received';
    }
  }

  private valueFor(event: LoyaltyEvent): string {
    if (typeof event.payload.points === 'number') {
      return `${event.payload.points.toLocaleString()} pts`;
    }

    if (typeof event.payload.nights === 'number') {
      return `${event.payload.nights} nights`;
    }

    return 'Updated';
  }

  private toneFor(type: string): RealtimeLoyaltyEvent['tone'] {
    if (type.includes('redeemed')) {
      return 'blue';
    }

    if (type.includes('posted') || type.includes('adjusted')) {
      return 'green';
    }

    if (type.includes('reviewed')) {
      return 'amber';
    }

    return 'blue';
  }
}
