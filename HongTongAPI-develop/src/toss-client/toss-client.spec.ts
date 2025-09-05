import { TossClient, TossClientInvalidSecretKeyError } from './toss-client';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { DatabaseModule } from '../database/database.module';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { BadRequestException, Logger } from '@nestjs/common';
import { DATA_SOURCE, TOSS } from '../constants/ProvideConstants';
import { tossClientProvider } from './toss-client.provider';
import { ConfigService } from '@nestjs/config';
import { GetTossBillingKeyWithCustomerKeyBodyDto } from './dto/get-toss-billing-key-with-customer-key.dto';
import { generateUUID } from '../utils/UUIDUtils';
import { isErrorNull } from '../utils/TestUtil';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../aws/aws.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe.skip(`${TossClient.name} spec`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let configService: ConfigService;
  let tossClient: TossClient;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [],
      providers: [tossClientProvider],
      imports: [
        GlobalConfigModule,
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
        GlobalHttpModule,
        AwsModule,
        RemoLoggerModule.register(new Logger('TossClient')),
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    configService = module.get<ConfigService>(ConfigService);
    tossClient = module.get<TossClient>(TOSS);
  });

  afterEach(async () => {
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${TossClient.name}.generateAuthorization spec`, () => {
    it('should return base64 encoding secretKey', () => {
      const secretKey = configService.get(
        'TOSS_PAYMENTS_CLIENT_API_SECRET_KEY',
      );
      expect(secretKey).toBeDefined();
      const authorization = TossClient.generateAuthorization(secretKey);
      expect(authorization).toBeDefined();
      const decodedString = Buffer.from(
        authorization.replace(TossClient.PREFIX_AUTHORIZATION, ''),
        'base64',
      ).toString('utf-8');
      expect(decodedString.slice(0, decodedString.length - 1)).toEqual(
        secretKey,
      );
    });
    it('should throw TossClientInvalidSecretKeyError', () => {
      const invalidSecretKeys = ['', [], {}, undefined, null, false, 1];
      let invalidCount = 0;
      invalidSecretKeys.forEach((invalidSecretKey) => {
        try {
          TossClient.generateAuthorization(invalidSecretKey as any);
        } catch (e) {
          invalidCount += 1;
          expect(e).toBeInstanceOf(TossClientInvalidSecretKeyError);
        }
      });
      expect(invalidCount).toEqual(invalidSecretKeys.length);
    });
  });
  describe(`${TossClient.name}.getBillingKeyWithCustomerKey spec`, () => {
    it("should throw BadRequestException(INCORRECT_BASIC_AUTH_FORMAT, 잘못된 요청입니다. ':' 를 포함해 인코딩해주세요.)", async () => {
      const bodyData = new GetTossBillingKeyWithCustomerKeyBodyDto();
      bodyData.customerKey = generateUUID();
      bodyData.cardNumber = '4100000000000000';
      bodyData.cardPassword = '00';
      bodyData.cardExpirationYear = '27';
      bodyData.cardExpirationMonth = '08';
      bodyData.customerEmail = 'kishe56@gmail.com';
      bodyData.customerName = '김지운';
      bodyData.customerIdentityNumber = '901201';
      tossClient.setAuthorization('basic ssss');
      let isError = null;
      try {
        await tossClient.getBillingKeyWithCustomerKey(bodyData);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });
  });
});
