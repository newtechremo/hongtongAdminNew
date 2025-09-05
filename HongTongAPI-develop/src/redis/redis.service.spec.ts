import { Test, TestingModule } from '@nestjs/testing';
import { RedisService } from './redis.service';
import { DataSource } from 'typeorm';
import { Redis } from 'ioredis';
import { redisProviders } from './redis.provider';
import { ConfigService } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { DATA_SOURCE, REDIS } from '../constants/ProvideConstants';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';

describe(`RedisService`, () => {
  let service: RedisService;
  let module: TestingModule;
  let dataSource: DataSource;
  let redis: Redis;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [],
      providers: [...redisProviders, ConfigService, RedisService],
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
      ],
    }).compile();
    service = module.get<RedisService>(RedisService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    redis = module.get<Redis>(REDIS);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
    await redis.quit();
  });

  describe(`${RedisService.name} getData spec`, () => {
    beforeEach(async () => {
      jest
        .spyOn(redis, 'setex')
        .mockImplementation(() => Promise.resolve('OK'));
      await service.putDataWithExpiredTime('testKey', 60 * 60 * 24, 'aaa');
    });
    it(`should return success response`, async () => {
      jest.spyOn(redis, 'get').mockImplementation(() => Promise.resolve('aaa'));
      const result = await service.getData('testKey');
      expect(result).toEqual('aaa');
    });
    it(`should return null`, async () => {
      jest.spyOn(redis, 'get').mockImplementation(() => Promise.resolve(null));
      const result = await service.getData('testKeyy');
      expect(result).toBeNull();
    });
  });
  describe(`${RedisService.name} putDataWithExpiredTime spec`, () => {
    it(`should return success response`, async () => {
      jest
        .spyOn(redis, 'setex')
        .mockImplementation(() => Promise.resolve('OK'));
      const result = await service.putDataWithExpiredTime(
        'testKey',
        60 * 60 * 24,
        'aaa',
      );
      expect(result).toEqual('OK');
    });
  });
});
