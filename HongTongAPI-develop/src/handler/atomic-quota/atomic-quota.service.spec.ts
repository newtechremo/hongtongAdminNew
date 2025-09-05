import { Test, TestingModule } from '@nestjs/testing';
import { AtomicQuotaService } from './atomic-quota.service';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { AtomicQuotaModule } from './atomic-quota.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  ATOMIC_QUOTA_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { AtomicQuota } from './entities/atomic-quota.entity';
import { CreateAtomicQuotaDto } from './dto/create-atomic-quota.dto';
import { AtomicQuotaTypeEnum } from '../subscribe-plan-atomic-quota/enums/atomic-quota-type.enum';
import { ResourceQuotaEnum } from './enums/resource-quota.enum';
import { ResourceStorageUnitOfValueEnum } from './enums/resource-storage-unit-of-value.enum';
import { DeleteAtomicQuotaDto } from './dto/delete-atomic-quota.dto';
import { atomicQuotasProviders } from '../../group-providers/atomic-quotas.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

describe('AtomicQuotaService', () => {
  let service: AtomicQuotaService;
  let module: TestingModule;
  let dataSource: DataSource;
  let atomicQuotaRepository: Repository<AtomicQuota>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [...atomicQuotasProviders],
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
        AwsModule,
        RemoLoggerModule.register(new Logger(AtomicQuotaModule.name)),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    service = module.get<AtomicQuotaService>(AtomicQuotaService);
    atomicQuotaRepository = module.get<Repository<AtomicQuota>>(
      ATOMIC_QUOTA_REPOSITORY,
    );
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await atomicQuotaRepository.delete({ uuid: Not(IsNull()) });
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${AtomicQuotaService.name}.createOne spec`, () => {
    it('should return created atomicQuota', async () => {
      const params = new CreateAtomicQuotaDto();
      params.type = ResourceQuotaEnum.ExcelPdfCallCountQuota;
      params.value = 1000;
      params.quotaType = AtomicQuotaTypeEnum.CallCountQuota;
      params.unitOfValue = ResourceStorageUnitOfValueEnum.COUNT;
      const quota = await service.createOne(params);
      expect(quota).toBeDefined();
      expect(quota).toBeInstanceOf(AtomicQuota);
      Object.entries(params).forEach(([key, value]) => {
        expect(quota[key]).toEqual(value);
      });
    });
  });
  describe(`${AtomicQuotaService.name}.removeOne spec`, () => {
    let createParams: CreateAtomicQuotaDto;
    let dummyQuota: AtomicQuota;
    beforeEach(async () => {
      createParams = new CreateAtomicQuotaDto();
      createParams.type = ResourceQuotaEnum.ExcelPdfCallCountQuota;
      createParams.value = 1000;
      createParams.quotaType = AtomicQuotaTypeEnum.CallCountQuota;
      createParams.unitOfValue = ResourceStorageUnitOfValueEnum.COUNT;
      dummyQuota = await service.createOne(createParams);
    });
    it('should return created atomicQuota', async () => {
      const params = new DeleteAtomicQuotaDto();
      params.uuid = dummyQuota.uuid;
      const removedAtomicQuota = await service.removeOne(params);
      expect(removedAtomicQuota).toBeDefined();
      expect(removedAtomicQuota).toBeInstanceOf(AtomicQuota);
      Object.entries(params).forEach(([key, value]) => {
        expect(removedAtomicQuota[key]).toEqual(value);
      });
    });
  });
});
