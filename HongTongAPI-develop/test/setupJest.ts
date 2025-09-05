import { Test } from '@nestjs/testing';
import { getDynamicDBSyncModuleForTest } from '../src/utils/TestUtil';
import { DataSource } from 'typeorm';
import mongoose from 'mongoose';
import { GlobalConfigModule } from '../src/handler/config.module';

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [GlobalConfigModule, getDynamicDBSyncModuleForTest()],
  }).compile();
  const datasource = module.get<DataSource>(DataSource);
  await datasource.destroy();
  await module.close();
});
afterAll(async () => {
  jest.clearAllMocks();
  await mongoose.disconnect();
  // console.log('test finish');
});
