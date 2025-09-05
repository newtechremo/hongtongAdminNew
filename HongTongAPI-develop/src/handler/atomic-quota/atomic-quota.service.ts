import { Inject, Injectable } from '@nestjs/common';
import { ATOMIC_QUOTA_REPOSITORY } from '../../constants/ProvideConstants';
import { QueryRunner, Repository } from 'typeorm';
import { AtomicQuota } from './entities/atomic-quota.entity';
import { CreateAtomicQuotaDto } from './dto/create-atomic-quota.dto';
import { instanceToPlain } from 'class-transformer';
import { DeleteAtomicQuotaDto } from './dto/delete-atomic-quota.dto';

@Injectable()
export class AtomicQuotaService {
  constructor(
    @Inject(ATOMIC_QUOTA_REPOSITORY)
    private readonly atomicQuotaRepository: Repository<AtomicQuota>,
  ) {}
  createOne(params: CreateAtomicQuotaDto, queryRunner?: QueryRunner) {
    const plainParams = instanceToPlain(params);
    if (queryRunner) {
      const atomicQuota = queryRunner.manager.create(AtomicQuota, plainParams);
      return atomicQuota.save();
    }
    const atomicQuota = this.atomicQuotaRepository.create(plainParams);
    return atomicQuota.save();
  }
  async removeOne(
    params: DeleteAtomicQuotaDto,
    queryRunner?: QueryRunner,
  ): Promise<AtomicQuota | null> {
    const plainParams = instanceToPlain(params);
    if (queryRunner) {
      const atomicQuota = await queryRunner.manager.findOne(AtomicQuota, {
        where: {
          uuid: plainParams.uuid,
        },
      });
      if (!atomicQuota) return null;
      await queryRunner.manager.softRemove(atomicQuota);
      return atomicQuota;
    }
    const atomicQuota = await this.atomicQuotaRepository.findOne({
      where: { uuid: plainParams.uuid },
    });
    if (!atomicQuota) return null;
    await atomicQuota.softRemove();
    return atomicQuota;
  }
}
