import { Test, TestingModule } from '@nestjs/testing';
import { MulterStorageConfigService } from './multerStorageFactory';
import { DataSource } from 'typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { DATA_SOURCE, S3 } from '../constants/ProvideConstants';
import { S3 as s3 } from '@aws-sdk/client-s3';
import { s3Provider } from './s3.provider';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { GlobalConfigModule } from '../handler/config.module';

describe('MulterStorageConfigService', () => {
  let service: MulterStorageConfigService;
  let module: TestingModule;
  let dataSource: DataSource;
  let s3Client: s3;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [MulterStorageConfigService, ...s3Provider, ConfigService],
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
        MulterModule.registerAsync({
          imports: [],
          inject: [ConfigService],
          useClass: MulterStorageConfigService,
        }),
      ],
    }).compile();

    service = module.get<MulterStorageConfigService>(
      MulterStorageConfigService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    s3Client = module.get<s3>(S3);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${MulterStorageConfigService.name} returnConstants spec`, () => {
    it(`should return constants`, () => {
      let result;
      result = service.returnConstants('bucket');
      expect(result).toBeDefined();
      result = service.returnConstants('IdentityPoolId');
      expect(result).toBeDefined();
      result = service.returnConstants('cognitoDevProviderName');
      expect(result).toBeDefined();
      result = service.returnConstants('region');
      expect(result).toBeDefined();
      result = service.returnConstants('cognitoIdentityClient');
      expect(result).toBeDefined();
      result = service.returnConstants('s3');
      expect(result).toBeDefined();
    });
  });
  describe(`${MulterStorageConfigService.name} createDevId spec`, () => {
    it(`should return success devId`, async () => {
      const req = {
        decodedToken: {
          user: {
            user: {
              uuid: 'userUUID',
            },
          },
        },
        url: '/v1/users/signature-initialize',
      };
      const result = await service.createDevId(req);
      expect(result).toEqual(req.decodedToken.user.user.uuid);
    });
  });
  describe(`${MulterStorageConfigService.name} createIdentityId spec`, () => {
    const req = {
      decodedToken: {
        user: {
          user: {
            uuid: 'userUUID',
          },
        },
      },
      url: '/v1/users/signature-initialize',
    };
    it(`should return success devId`, async () => {
      jest.spyOn(service, 'createIdentityId').mockResolvedValue('IdentityId');
      const result = await service.createIdentityId(req);
      expect(result).toEqual('IdentityId');
    });
  });
  describe(`${MulterStorageConfigService.name} checkFileSize spec`, () => {
    it('should return file data', async () => {
      const file = [
        {
          fieldname: 'signature',
          originalname: 'asdf.png',
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        },
      ];
      const req = {
        decodedToken: {
          user: {
            user: {
              uuid: 'userUUID',
            },
          },
        },
        url: '/v1/users/signature-initialize',
      };

      const listObject = {
        $metadata: {
          httpStatusCode: 200,
          requestId: 'idididid',
          extendedRequestId: 'requestId/blalalallala',
          cfId: undefined,
          attempts: 1,
          totalRetryDelay: 0,
        },
        Contents: Array.from({ length: 5 }, (k, v) => {
          return {
            Key: `signatures/ap-northeast-2:userUUID/signature-${v}${v}${v}${v}.png`,
            LastModified: new Date(),
            ETag: 'etag',
            Size: 38126,
            StorageClass: 'STANDARD',
          };
        }),
      };

      jest.spyOn(service, 'createIdentityId').mockResolvedValue('IdentityId');
      jest.spyOn(service, 'returnConstants').mockImplementation((constants) => {
        switch (constants) {
          case 'bucket':
            return 'mockedBucket';
          case 's3':
            return s3Client;
        }
      });
      let count = 0;
      jest.spyOn(s3Client, 'send').mockImplementation(() => {
        if (count === 1) {
          return Promise.resolve({
            Object: [],
          });
        }
        count += 1;
        return Promise.resolve(listObject);
      });
      const result = await service.s3FileSize(file[0], req);
      expect(result).toEqual(38126 * 5);
    });
  });
});
