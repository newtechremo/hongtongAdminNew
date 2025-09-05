import { Test, TestingModule } from '@nestjs/testing';
import { SubscribePlanAtomicQuotaService } from './subscribe-plan-atomic-quota.service';
import { subscribePlanAtomicQuotaProvider } from './subscribe-plan-atomic-quota.provider';
import { atomicQuotaProvider } from '../atomic-quota/atomic-quota.provider';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { SubscribePlanAtomicQuotaModule } from './subscribe-plan-atomic-quota.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  ATOMIC_QUOTA_REPOSITORY,
  DATA_SOURCE,
  SUBSCRIBE_PLAN_ATOMIC_QUOTA_REPOSITORY,
} from '../../constants/ProvideConstants';
import { SubscribePlanAtomicQuota } from './entities/subscribe-plan-atomic-quota.entity';
import { CreateSubscribePlanAtomicQuotaDto } from './dto/create-subscribe-plan-atomic-quota.dto';
import { SubscriptionType } from '../subscribe-plans/enums/subscribe-plan.enum';
import { AtomicQuotaService } from '../atomic-quota/atomic-quota.service';
import { AtomicQuota } from '../atomic-quota/entities/atomic-quota.entity';
import { CreateAtomicQuotaDto } from '../atomic-quota/dto/create-atomic-quota.dto';
import { ResourceQuotaEnum } from '../atomic-quota/enums/resource-quota.enum';
import { AtomicQuotaTypeEnum } from './enums/atomic-quota-type.enum';
import { ResourceStorageUnitOfValueEnum } from '../atomic-quota/enums/resource-storage-unit-of-value.enum';
import { getKeysFromEnum } from '../../utils/EnumUtil';
import { TResourceStorageUnitOfValue } from '../../types/quota-type';
import { RemoveOneSubscribePlanDto } from './dto/remove-subscribe-plan.dto';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

function getTestCreateAtomicQuotaDtoList(
  atomicQuotaService: AtomicQuotaService,
) {
  return getKeysFromEnum(ResourceQuotaEnum)
    .map((typeKey) =>
      getKeysFromEnum(AtomicQuotaTypeEnum).map((quotTypeKey) =>
        getKeysFromEnum(ResourceStorageUnitOfValueEnum).map(
          (unitOfValueKey: TResourceStorageUnitOfValue) => {
            const createCallCountQuotaParams = new CreateAtomicQuotaDto();
            createCallCountQuotaParams.type = typeKey;
            createCallCountQuotaParams.value = 1000;
            createCallCountQuotaParams.quotaType = quotTypeKey;
            createCallCountQuotaParams.unitOfValue = unitOfValueKey;
            return createCallCountQuotaParams;
          },
        ),
      ),
    )
    .flat(2)
    .map((params) => atomicQuotaService.createOne(params));
}

describe('SubscribePlanAtomicQuotaService', () => {
  let service: SubscribePlanAtomicQuotaService;
  let atomicQuotaService: AtomicQuotaService;
  let module: TestingModule;
  let dataSource: DataSource;
  let subscribePlanAtomicQuotaRepository: Repository<SubscribePlanAtomicQuota>;
  let atomicQuotaRepository: Repository<AtomicQuota>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        atomicQuotaProvider,
        subscribePlanAtomicQuotaProvider,
        SubscribePlanAtomicQuotaService,
        AtomicQuotaService,
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync(
          [join(__dirname, '**', '*.schema{.ts,.js}')],
          {
            autoIndex: true,
            autoCreate: true,
            authSource: 'admin',
            connectTimeoutMS: 1000 * 10,
            socketTimeoutMS: 1000 * 10,
            minPoolSize: 10,
            maxPoolSize: 20,
          },
        ),
        MongoProvidersModule,
        RemoLoggerModule.register(
          new Logger(SubscribePlanAtomicQuotaModule.name),
        ),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    service = module.get<SubscribePlanAtomicQuotaService>(
      SubscribePlanAtomicQuotaService,
    );
    atomicQuotaService = module.get<AtomicQuotaService>(AtomicQuotaService);
    subscribePlanAtomicQuotaRepository = module.get<
      Repository<SubscribePlanAtomicQuota>
    >(SUBSCRIBE_PLAN_ATOMIC_QUOTA_REPOSITORY);
    atomicQuotaRepository = module.get<Repository<AtomicQuota>>(
      ATOMIC_QUOTA_REPOSITORY,
    );
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await atomicQuotaRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanAtomicQuotaRepository.delete({ uuid: Not(IsNull()) });
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${SubscribePlanAtomicQuotaService.name}.createOne spec`, () => {
    const atomicQuotaList: AtomicQuota[] = [];
    beforeEach(async () => {
      const result = await Promise.all(
        getTestCreateAtomicQuotaDtoList(atomicQuotaService),
      );
      atomicQuotaList.push(...result);
    });
    it('should return created Quota', async () => {
      const params = new CreateSubscribePlanAtomicQuotaDto();
      params.type = SubscriptionType.PRO;
      params.atomicQuota = atomicQuotaList;
      const quota = await service.createOne(params);
      expect(quota).toBeDefined();
      expect(quota).toBeInstanceOf(SubscribePlanAtomicQuota);
      expect(quota.type).toEqual(params.type);
    });
  });
  describe(`${SubscribePlanAtomicQuotaService.name}.removeOne spec`, () => {
    const atomicQuotaList: AtomicQuota[] = [];
    let testSubscribePlanAtomicQuota: SubscribePlanAtomicQuota;
    beforeEach(async () => {
      const result = await Promise.all(
        getTestCreateAtomicQuotaDtoList(atomicQuotaService),
      );
      atomicQuotaList.push(...result);
      const params = new CreateSubscribePlanAtomicQuotaDto();
      params.type = SubscriptionType.PRO;
      params.atomicQuota = atomicQuotaList;
      testSubscribePlanAtomicQuota = await service.createOne(params);
    });
    it('should return removed Quota', async () => {
      const params = new RemoveOneSubscribePlanDto();
      params.uuid = testSubscribePlanAtomicQuota.uuid;
      const removedQuota = await service.removeOne(params);
      const found = await service.findOne(params, true);
      expect(removedQuota).toBeDefined();
      expect(removedQuota).toBeInstanceOf(SubscribePlanAtomicQuota);
      expect(removedQuota.deletedAt).not.toBeNull();
    });
    it('should return removed after found Quota', async () => {
      const params = new RemoveOneSubscribePlanDto();
      params.uuid = testSubscribePlanAtomicQuota.uuid;
      const removedQuota = await service.removeOne(params);
      const found = await service.findOne(params, true);
      expect(found).toBeDefined();
      expect(found).toBeInstanceOf(SubscribePlanAtomicQuota);
      expect(removedQuota).toEqual(found);
      expect(found.deletedAt).not.toBeNull();
    });
  });
});
