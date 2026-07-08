import { Args, ID, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

import { PostStayInput } from './stay.input';
import { Member, Stay } from './stay.model';
import { StaysService } from './stays.service';

@Resolver(() => Stay)
export class StaysResolver {
  constructor(private readonly staysService: StaysService) {}

  @Query(() => [Stay])
  stays(): Stay[] {
    return this.staysService.findAll();
  }

  @Query(() => [Stay])
  staysByMember(@Args('memberId', { type: () => ID }) memberId: string): Stay[] {
    return this.staysService.findByMember(memberId);
  }

  @Mutation(() => Stay)
  postStay(@Args('input') input: PostStayInput): Promise<Stay> {
    return this.staysService.postStay(input);
  }
}

@Resolver(() => Member)
export class MemberStaysResolver {
  constructor(private readonly staysService: StaysService) {}

  @ResolveField(() => [Stay])
  stays(@Parent() member: Member): Stay[] {
    return this.staysService.findByMember(member.id);
  }
}
