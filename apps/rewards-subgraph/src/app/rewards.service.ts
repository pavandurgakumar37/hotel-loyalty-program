import { BadRequestException, Injectable } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';

import { demoMembers } from '@hotel-loyalty/shared/domain';
import { createLoyaltyEvent, publishLoyaltyEvent } from '@hotel-loyalty/shared/events';
import { RedeemBenefitInput } from './reward.input';
import { Benefit, BenefitStatus, Redemption, RewardEvent } from './reward.model';

interface RewardWallet {
  memberId: string;
  pointsBalance: number;
  benefits: Benefit[];
  redemptions: Redemption[];
}

@Injectable()
export class RewardsService {
  private readonly pubSub = new PubSub();

  private readonly wallets = new Map<string, RewardWallet>(
    demoMembers.map((member, index) => [
      member.id,
      {
        memberId: member.id,
        pointsBalance: member.pointsBalance,
        benefits: [
          {
            code: `suite-night-${index + 1}`,
            name: 'Suite night award',
            status: BenefitStatus.Available,
            expiresAt: new Date('2026-12-31T23:59:59.000Z')
          },
          {
            code: `late-checkout-${index + 1}`,
            name: 'Guaranteed late checkout',
            status: BenefitStatus.Available,
            expiresAt: new Date('2026-10-31T23:59:59.000Z')
          }
        ],
        redemptions: []
      }
    ])
  );

  pointsBalance(memberId: string): number {
    return this.walletFor(memberId).pointsBalance;
  }

  benefits(memberId: string): Benefit[] {
    return this.walletFor(memberId).benefits;
  }

  redemptions(memberId: string): Redemption[] {
    return this.walletFor(memberId).redemptions;
  }

  async redeemBenefit(input: RedeemBenefitInput): Promise<Redemption> {
    const wallet = this.walletFor(input.memberId);
    const benefit = wallet.benefits.find((candidate) => candidate.code === input.benefitCode);

    if (!benefit) {
      throw new BadRequestException(`Unknown benefit code: ${input.benefitCode}`);
    }

    if (benefit.status !== BenefitStatus.Available) {
      throw new BadRequestException(`Benefit is not available: ${input.benefitCode}`);
    }

    benefit.status = BenefitStatus.Redeemed;

    const redemption: Redemption = {
      id: `red_${Date.now()}`,
      memberId: input.memberId,
      benefitCode: input.benefitCode,
      propertyCode: input.propertyCode,
      redeemedAt: new Date()
    };

    wallet.redemptions.unshift(redemption);

    const rewardEvent: RewardEvent = {
      id: `reward_evt_${Date.now()}`,
      memberId: input.memberId,
      type: 'benefit.redeemed',
      label: `${benefit.name} redeemed`,
      payloadSummary: `${input.propertyCode} · ${input.benefitCode}`,
      occurredAt: new Date()
    };

    await this.pubSub.publish('rewardEvents', {
      rewardEvents: rewardEvent
    });

    await publishLoyaltyEvent(
      createLoyaltyEvent({
        type: 'benefit.redeemed',
        aggregateId: redemption.id,
        source: 'rewards-subgraph',
        payload: {
          memberId: input.memberId,
          benefit: input.benefitCode,
          propertyCode: input.propertyCode,
          market: input.propertyCode
        }
      })
    );

    return redemption;
  }

  rewardEvents() {
    return this.pubSub.asyncIterator('rewardEvents');
  }

  private walletFor(memberId: string): RewardWallet {
    const wallet = this.wallets.get(memberId);

    if (wallet) {
      return wallet;
    }

    const nextWallet: RewardWallet = {
      memberId,
      pointsBalance: 0,
      benefits: [],
      redemptions: []
    };

    this.wallets.set(memberId, nextWallet);
    return nextWallet;
  }
}
