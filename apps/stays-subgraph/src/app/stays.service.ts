import { BadRequestException, Injectable } from '@nestjs/common';

import { demoProperties } from '@hotel-loyalty/shared/domain';
import { createLoyaltyEvent, publishLoyaltyEvent } from '@hotel-loyalty/shared/events';
import { PostStayInput } from './stay.input';
import { Property, Stay } from './stay.model';

const propertyCatalog: Property[] = demoProperties.map((property) => ({ ...property }));

@Injectable()
export class StaysService {
  private readonly stays: Stay[] = [
    {
      id: 'stay_739',
      memberId: 'mem_1001',
      property: propertyCatalog[0],
      checkIn: new Date('2026-06-28T15:00:00.000Z'),
      checkOut: new Date('2026-07-01T11:00:00.000Z'),
      nights: 3,
      totalSpend: 1530,
      pointsEarned: 18400
    },
    {
      id: 'stay_740',
      memberId: 'mem_1002',
      property: propertyCatalog[1],
      checkIn: new Date('2026-06-19T15:00:00.000Z'),
      checkOut: new Date('2026-06-23T11:00:00.000Z'),
      nights: 4,
      totalSpend: 2760,
      pointsEarned: 33120
    },
    {
      id: 'stay_741',
      memberId: 'mem_1003',
      property: propertyCatalog[2],
      checkIn: new Date('2026-05-09T15:00:00.000Z'),
      checkOut: new Date('2026-05-11T11:00:00.000Z'),
      nights: 2,
      totalSpend: 920,
      pointsEarned: 9200
    }
  ];

  findAll(): Stay[] {
    return this.stays;
  }

  findByMember(memberId: string): Stay[] {
    return this.stays.filter((stay) => stay.memberId === memberId);
  }

  findProperty(code: string): Property | null {
    return propertyCatalog.find((property) => property.code === code) ?? null;
  }

  async postStay(input: PostStayInput): Promise<Stay> {
    const property = this.findProperty(input.propertyCode);

    if (!property) {
      throw new BadRequestException(`Unknown property code: ${input.propertyCode}`);
    }

    const stay: Stay = {
      id: `stay_${Date.now()}`,
      memberId: input.memberId,
      property,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights: input.nights,
      totalSpend: input.totalSpend,
      pointsEarned: Math.round(input.totalSpend * 12)
    };

    this.stays.unshift(stay);

    await publishLoyaltyEvent(
      createLoyaltyEvent({
        type: 'stay.posted',
        aggregateId: stay.id,
        source: 'stays-subgraph',
        payload: {
          memberId: stay.memberId,
          propertyCode: stay.property.code,
          market: stay.property.market,
          nights: stay.nights,
          points: stay.pointsEarned
        }
      })
    );

    return stay;
  }
}
