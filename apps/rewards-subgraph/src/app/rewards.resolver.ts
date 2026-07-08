import { Args, ID, Mutation, Parent, Query, ResolveField, Resolver, Subscription } from '@nestjs/graphql';

import { RedeemBenefitInput } from './reward.input';
import { Benefit, Member, Redemption, RewardEvent } from './reward.model';
import { RewardsService } from './rewards.service';

@Resolver(() => Member)
export class RewardsResolver {
  constructor(private readonly rewardsService: RewardsService) {}

  @ResolveField(() => Number)
  pointsBalance(@Parent() member: Member): number {
    return this.rewardsService.pointsBalance(member.id);
  }

  @ResolveField(() => [Benefit])
  benefits(@Parent() member: Member): Benefit[] {
    return this.rewardsService.benefits(member.id);
  }

  @ResolveField(() => [Redemption])
  redemptions(@Parent() member: Member): Redemption[] {
    return this.rewardsService.redemptions(member.id);
  }

  @Query(() => [Benefit])
  benefitsByMember(@Args('memberId', { type: () => ID }) memberId: string): Benefit[] {
    return this.rewardsService.benefits(memberId);
  }

  @Mutation(() => Redemption)
  redeemBenefit(@Args('input') input: RedeemBenefitInput): Promise<Redemption> {
    return this.rewardsService.redeemBenefit(input);
  }
}

@Resolver(() => RewardEvent)
export class RewardSubscriptionResolver {
  constructor(private readonly rewardsService: RewardsService) {}

  @Subscription(() => RewardEvent, {
    filter: (payload: { rewardEvents: RewardEvent }, variables: { memberId?: string }) =>
      !variables.memberId || payload.rewardEvents.memberId === variables.memberId
  })
  rewardEvents(@Args('memberId', { type: () => ID, nullable: true }) _memberId?: string) {
    return this.rewardsService.rewardEvents();
  }
}
