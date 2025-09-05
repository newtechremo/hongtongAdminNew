import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../users/users.controller';
import Redis from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import {
  DATA_SOURCE,
  FILES_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { createTestUser } from '../../utils/TestUtil';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { FilesService } from './files.service';
import { filesProviders } from '../../group-providers/files.providers';
import { File } from './entities/file.entity';
import { FILE_ENUM } from './enum/file.enum';
import { CreateFileDto } from './dto/create-file.dto';
import { FindFileDto } from './dto/find-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('FilesService', () => {
  let service: FilesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;

  let filesRepository: Repository<File>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [...filesProviders, ...usersProviders],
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
        RemoLoggerModule.register(new Logger(FilesService.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();

    service = module.get<FilesService>(FilesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);

    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await filesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${FilesService.name} createFile spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create personal file`, async () => {
        const params = new CreateFileDto({
          name: '파일이름',
          type: FILE_ENUM.OTHER_FILE,
          url: 'https://s3.hongtong.personal-files/',
          userUUID: user.uuid,
        });
        const result = await service.createFile(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'thumbnail_url') return;
          expect(result[key]).toEqual(value);
        });
        expect(result.user).toBeInstanceOf(User);
        expect(result.profile).toBeInstanceOf(Profile);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create personal file`, async () => {
        const params = new CreateFileDto({
          name: '파일이름',
          type: FILE_ENUM.OTHER_FILE,
          url: 'https://s3.hongtong.personal-files/',
          userUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createFile(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'thumbnail_url') return;
          expect(result[key]).toEqual(value);
        });
        expect(result.user).toBeInstanceOf(User);
        expect(result.profile).toBeInstanceOf(Profile);
      });
    });
  });
  describe(`${FilesService.name} findOneFile spec`, () => {
    const dataSize = 5;
    let user;
    let fileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: '파일이름',
            type: FILE_ENUM.OTHER_FILE,
            url: `https://s3.hongtong.personal-files/${v}`,
            userUUID: user.uuid,
          });
          return service.createFile(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find one file`, async () => {
        const params = new FindFileDto({
          fileUUID: fileList[3].uuid,
        });
        let result = await service.findOneFile(params);
        expect(result.uuid).toEqual(fileList[3].uuid);

        params.fileUUID = null;
        params.userUUID = user.uuid;
        result = await service.findOneFile(params);
        expect(result).not.toBeNull();

        params.userUUID = null;
        params.type = FILE_ENUM.OTHER_FILE;
        result = await service.findOneFile(params);
        expect(result).not.toBeNull;
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find one file`, async () => {
        const params = new FindFileDto({
          fileUUID: fileList[3].uuid,
        });
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneFile(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(fileList[3].uuid);

        params.fileUUID = null;
        params.userUUID = user.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneFile(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).not.toBeNull();

        params.userUUID = null;
        params.type = FILE_ENUM.OTHER_FILE;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneFile(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).not.toBeNull;
      });
    });
  });
  describe(`${FilesService.name} findAllFiles spec`, () => {
    const dataSize = 5;
    let user;
    let fileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: '파일이름',
            type: FILE_ENUM.OTHER_FILE,
            url: `https://s3.hongtong.personal-files/${v}`,
            userUUID: user.uuid,
          });
          return service.createFile(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all file`, async () => {
        const params = new FindFileDto({
          userUUID: user.uuid,
          type: FILE_ENUM.OTHER_FILE,
        });
        const result = await service.findAllFiles(params);
        expect(result).toHaveLength(dataSize);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all file`, async () => {
        const params = new FindFileDto({
          userUUID: user.uuid,
          type: FILE_ENUM.OTHER_FILE,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllFiles(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(dataSize);
      });
    });
  });
  describe(`${FilesService.name} updateFile spec`, () => {
    const dataSize = 5;
    let user;
    let fileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: '파일이름',
            type: FILE_ENUM.OTHER_FILE,
            url: `https://s3.hongtong.personal-files/${v}`,
            userUUID: user.uuid,
          });
          return service.createFile(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all file`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일이름',
        });
        const result = await service.updateFile(fileList[3], params);
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        const updatedFile = await filesRepository.findOne({
          where: { uuid: fileList[3].uuid },
        });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(updatedFile[key]).toEqual(value);
          }
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일이름',
        });

        let isError = null;
        try {
          await service.updateFile(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all file`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일이름',
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateFile(fileList[3], params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        const updatedFile = await filesRepository.findOne({
          where: { uuid: fileList[3].uuid },
        });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(updatedFile[key]).toEqual(value);
          }
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일이름',
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateFile(null, params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
      });
    });
  });
  describe(`${FilesService.name} removePrivateFile spec`, () => {
    const dataSize = 5;
    let user;
    let fileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: '파일이름',
            type: FILE_ENUM.OTHER_FILE,
            url: `https://s3.hongtong.personal-files/${v}`,
            userUUID: user.uuid,
          });
          return service.createFile(params);
        }),
      );
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove personal file`, async () => {
        const beforeDelete = await filesRepository.find();
        expect(beforeDelete).toHaveLength(dataSize);
        const params = new FindFileDto({
          fileUUID: fileList[3].uuid,
        });
        const result = await service.removePrivateFile(params);
        expect(result.uuid).toEqual(params.fileUUID);
        const afterDelete = await filesRepository.find();
        expect(afterDelete).toHaveLength(dataSize - 1);
      });
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove personal file`, async () => {
        const beforeDelete = await filesRepository.find();
        expect(beforeDelete).toHaveLength(dataSize);
        const params = new FindFileDto({
          fileUUID: fileList[3].uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removePrivateFile(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(params.fileUUID);
        const afterDelete = await filesRepository.find();
        expect(afterDelete).toHaveLength(dataSize - 1);
      });
    });
  });
});
