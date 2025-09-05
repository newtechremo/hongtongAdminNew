import { Inject, Injectable } from '@nestjs/common';
import { SUBSCRIBE_PLAN_ATOMIC_QUOTA_REPOSITORY } from '../../constants/ProvideConstants';
import { QueryRunner, Repository } from 'typeorm';
import { SubscribePlanAtomicQuota } from './entities/subscribe-plan-atomic-quota.entity';
import { CreateSubscribePlanAtomicQuotaDto } from './dto/create-subscribe-plan-atomic-quota.dto';
import { instanceToPlain } from 'class-transformer';
import { FindOneSubscribePlanDto } from './dto/find-subscribe-plan.dto';
import { RemoveOneSubscribePlanDto } from './dto/remove-subscribe-plan.dto';

@Injectable()
export class SubscribePlanAtomicQuotaService {
  constructor(
    @Inject(SUBSCRIBE_PLAN_ATOMIC_QUOTA_REPOSITORY)
    private readonly subscribePlanAtomicQuotaRepository: Repository<SubscribePlanAtomicQuota>,
  ) {}
  createOne(
    params: CreateSubscribePlanAtomicQuotaDto,
    queryRunner?: QueryRunner,
  ) {
    const plainParams = instanceToPlain(params);
    if (queryRunner) {
      const subscribePlanAtomicQuota = queryRunner.manager.create(
        SubscribePlanAtomicQuota,
        plainParams,
      );
      return queryRunner.manager.save(
        SubscribePlanAtomicQuota,
        subscribePlanAtomicQuota,
      );
    }
    const subscribePlanAtomicQuota =
      this.subscribePlanAtomicQuotaRepository.create(plainParams);
    return subscribePlanAtomicQuota.save();
  }
  findOne(
    params: FindOneSubscribePlanDto,
    withDeleted = false,
    queryRunner?: QueryRunner,
  ) {
    const plainParams = instanceToPlain(params);
    if (queryRunner) {
      return queryRunner.manager.findOne(SubscribePlanAtomicQuota, {
        where: {
          uuid: plainParams.uuid,
        },
        withDeleted,
      });
    }
    return this.subscribePlanAtomicQuotaRepository.findOne({
      where: {
        uuid: plainParams.uuid,
      },
      withDeleted,
    });
  }
  async removeOne(
    params: RemoveOneSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<SubscribePlanAtomicQuota | null> {
    const plainParams = instanceToPlain(params);
    if (queryRunner) {
      const atomicQuota = await queryRunner.manager.findOne(
        SubscribePlanAtomicQuota,
        {
          where: {
            uuid: plainParams.uuid,
          },
        },
      );
      if (!atomicQuota) return null;
      return queryRunner.manager.softRemove(atomicQuota);
    }
    const atomicQuota = await this.subscribePlanAtomicQuotaRepository.findOne({
      where: { uuid: plainParams.uuid },
    });
    if (!atomicQuota) return null;
    return await atomicQuota.softRemove();
  }
}
