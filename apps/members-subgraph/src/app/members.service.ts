import { Injectable } from '@nestjs/common';

import { demoMembers } from '@hotel-loyalty/shared/domain';
import { createLoyaltyEvent, publishLoyaltyEvent } from '@hotel-loyalty/shared/events';
import { EnrollMemberInput } from './member.input';
import { Member, MemberTier } from './member.model';

@Injectable()
export class MembersService {
  private readonly members = new Map<string, Member>(
    demoMembers.map((profile) => [
      profile.id,
      {
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email,
        tier: profile.tier as MemberTier,
        lifetimeNights: profile.lifetimeNights,
        annualNights: profile.annualNights,
        nextTier: profile.nextTier,
        nextTierNightsRequired: profile.nextTierNightsRequired,
        preferredMarkets: profile.preferredMarkets,
        enrolledAt: new Date(profile.enrolledAt)
      }
    ])
  );

  findAll(): Member[] {
    return [...this.members.values()];
  }

  findById(id: string): Member | null {
    return this.members.get(id) ?? null;
  }

  async enroll(input: EnrollMemberInput): Promise<Member> {
    const id = `mem_${Date.now()}`;
    const member: Member = {
      id,
      fullName: input.fullName,
      email: input.email,
      tier: input.tier,
      lifetimeNights: 0,
      annualNights: 0,
      nextTier: 'Silver',
      nextTierNightsRequired: 10,
      preferredMarkets: input.preferredMarkets,
      enrolledAt: new Date()
    };

    this.members.set(id, member);

    await publishLoyaltyEvent(
      createLoyaltyEvent({
        type: 'member.enrolled',
        aggregateId: id,
        source: 'members-subgraph',
        payload: {
          memberId: id,
          tier: member.tier,
          market: member.preferredMarkets[0] ?? 'Global'
        }
      })
    );

    return member;
  }
}
