import {
  BadRequestException,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { MYSQL_LOCKED_ERROR_NO } from '../constants/MySQLErrorConstants';
import { getSerializedErrorHandler } from './getSerializedErrorHandler';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { DATA_SOURCE } from '../constants/ProvideConstants';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import mongoose from 'mongoose';
import { DatabaseModule } from '../database/database.module';

describe('getSerializedErrorHandler', () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: any;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        RemoLoggerModule.register(new Logger('getSerializedErrorHandler spec')),
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = {
      error: jest.fn(),
    };
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  it('should return the input HttpException', () => {
    const errorHandler = getSerializedErrorHandler(logger);
    const httpException = new HttpException('Test HttpException', 400);
    const result = errorHandler(httpException);
    expect(result).toBe(httpException);
    expect(logger.error).toHaveBeenCalledWith(httpException);
  });

  it('should return a BadRequestException for MySQL locked error', () => {
    const errorHandler = getSerializedErrorHandler(logger);
    const mysqlLockedError = { errno: MYSQL_LOCKED_ERROR_NO };
    const result = errorHandler(mysqlLockedError);
    expect(result).toBeInstanceOf(BadRequestException);
    expect(result.message).toBe(
      'Bad request. These API must be requested one by one. Concurrent requests are blocked.',
    );
    expect(logger.error).toHaveBeenCalledWith(mysqlLockedError);
  });

  it('should return an InternalServerErrorException for other errors', () => {
    const errorHandler = getSerializedErrorHandler(logger);
    const otherError = new Error('Test Error');
    const result = errorHandler(otherError);
    expect(result).toBeInstanceOf(InternalServerErrorException);
    expect(result.message).toBe(INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE);
    expect(logger.error).toHaveBeenCalledWith(otherError);
  });
});
