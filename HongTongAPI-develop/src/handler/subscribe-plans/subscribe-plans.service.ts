import { Inject, Injectable } from '@nestjs/common';
import { CreateSubscribePlanDto } from './dto/create-subscribe-plan.dto';
import { SUBSCRIBE_PLAN_REPOSITORY } from '../../constants/ProvideConstants';
import { QueryRunner, Repository } from 'typeorm';
import { SubscribePlan } from './entities/subscribe-plan.entity';
import { FindSubscribePlanQueryDto } from './dto/find-subscribe-plan.dto';
import { FindSubscribePlansByKeywordConditionBuilder } from './utils/findSubscribePlansByKeywordConditionBuilder';

@Injectable()
export class SubscribePlansService {
  constructor(
    @Inject(SUBSCRIBE_PLAN_REPOSITORY)
    private subscribePlanRepository: Repository<SubscribePlan>,
  ) {}

  async createSubscribePlan(params: CreateSubscribePlanDto) {
    const subscribePlan = this.subscribePlanRepository.create();
    Object.entries(params).forEach(([key, value]) => {
      subscribePlan[key] = value;
    });
    await subscribePlan.save();
    return subscribePlan;
  }

  async findAll(
    query: FindSubscribePlanQueryDto,
    withDeleted = false,
    queryRunner?: QueryRunner,
  ) {
    const queryBuilder = new FindSubscribePlansByKeywordConditionBuilder();
    queryBuilder.setKeywordFilterCondition(query.keyword ? query.keyword : '');
    const where = queryBuilder.build();
    if (queryRunner) {
      return queryRunner.manager.find(SubscribePlan, { where, withDeleted });
    }
    return this.subscribePlanRepository.find({ where, withDeleted });
  }
  findOneByUUID(uuid: string, queryRunner?: QueryRunner) {
    if (queryRunner) {
      return queryRunner.manager.findOne(SubscribePlan, { where: { uuid } });
    }
    return this.subscribePlanRepository.findOne({ where: { uuid } });
  }
}
