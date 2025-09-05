import { decodeJWT, refreshJWT, signJWT, verifyRefreshToken } from './JWTUtil';
import * as process from 'process';
import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '../constants/ProvideConstants';
import { generateExpiredAccessToken, isErrorNull } from './TestUtil';
import { DatabaseModule } from '../database/database.module';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe('JWTUtil spec', () => {
  let module: TestingModule;
  let datasource: DataSource;
  let httpService: HttpService;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [],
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
      ],
    }).compile();
    datasource = await module.get<DataSource>(DATA_SOURCE);
    httpService = module.get<HttpService>(HttpService);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await datasource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe('verifyRefreshToken spec', () => {
    it('should return verified', async () => {
      const payload = {
        user: {
          id: 1,
        },
      };
      const secretKey = 'greeting';

      process.env.JWT_SECRET = secretKey;
      const jwt = signJWT(payload, secretKey, { algorithm: 'HS256' });
      const verified: any = await verifyRefreshToken(jwt);
      expect(verified).toBeDefined();
      expect(verified.user).toBeDefined();
    });
  });
  describe('refreshJWT spec', () => {
    it('should return refreshed token', async () => {
      const payload = {
        user: {
          id: 1,
        },
      };
      const secretKey = 'greeting';
      process.env.JWT_SECRET = secretKey;
      process.env.JWT_ALG = 'HS256';
      const accessToken = signJWT(payload, secretKey, {
        algorithm: 'HS256',
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
      });
      const refreshToken = signJWT(payload, secretKey, {
        algorithm: 'HS256',
        subject: AccessTokenSubjectEnum.REFRESH_TOKEN,
      });
      const verified: any = await verifyRefreshToken(refreshToken);
      const { newAccessToken } = await refreshJWT(accessToken, verified);
      expect(newAccessToken).toBeDefined();
    });
    it('should throw BadRequestException when refresh token is expired', async () => {
      const payload = {
        user: {
          id: 1,
        },
      };
      const secretKey = 'greeting';
      process.env.JWT_SECRET = secretKey;
      process.env.JWT_ALG = 'HS256';
      const accessToken = signJWT(payload, secretKey, {
        algorithm: 'HS256',
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
        issuer: process.env.HOST,
      });
      const refreshToken = signJWT(payload, secretKey, {
        algorithm: 'HS256',
        subject: AccessTokenSubjectEnum.REFRESH_TOKEN,
        issuer: process.env.HOST,
      });
      const expiredAccessToken = generateExpiredAccessToken(accessToken);
      const expiredRefreshToken = generateExpiredAccessToken(
        refreshToken,
        AccessTokenSubjectEnum.REFRESH_TOKEN,
      );
      const verified: any = await decodeJWT(expiredRefreshToken);
      let isError = null;
      try {
        await refreshJWT(expiredAccessToken, verified);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });
  });
});
