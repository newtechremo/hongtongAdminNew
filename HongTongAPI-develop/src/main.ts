import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import * as express from 'express';
import { NextFunction, Request, Response } from 'express';
import { NestExpressApplication } from '@nestjs/platform-express';
import { LoggerLevelManager } from './logger/LoggerLevelManager';
import { RemoLogger } from './logger/RemoLogger';
import { LOGGER } from './constants/ProvideConstants';
import { TimeoutInterceptor } from './interceptors/global.timeout.interceptor';
import { SwaggerDocumentBuilder } from './bootUtils/SwaggerDocumentBuilder';
import { AppModule } from './handler/app.module';
import { UsersService } from './handler/users/users.service';
import { SignInBackOfficeAdminDto } from './handler/users/dto/sign-in-user.dto';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import * as process from 'process';
import { RedisIoAdapter } from './adapters/redis-io.adapter';
import { WsAsyncAPIDocumentBuilder } from './bootUtils/WsAsyncAPIDocumentBuilder';
import { buildAPIAndClientMapDocs } from './bootUtils/docs/mergeDocs';

async function bootstrap() {
  const loggerLevelManager = new LoggerLevelManager();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: loggerLevelManager.getLoggerLevel(),
    bodyParser: true,
  });
  await buildAPIAndClientMapDocs();
  const redisIoAdapter = new RedisIoAdapter(app); // Pass ConfigService to adapter
  await redisIoAdapter.connectToRedis(); // Connect to Redis using ioredis
  app.enableCors({ origin: '*' });
  app.enable('trust proxy');
  app.enableVersioning({
    type: VersioningType.URI,
    prefix: 'v',
  });
  app.use(express.json({ limit: '500mb' }));
  app.use(express.urlencoded({ limit: '500mb', extended: true }));
  app.use((req, res, next) => {
    if (
      req.headers['x-forwarded-proto'] !== 'https' &&
      (process.env.NODE_ENV === 'production' ||
        process.env.NODE_ENV === 'development')
    ) {
      res.redirect(`https://${process.env.HOST}${req.url}`);
    } else {
      next();
    }
  });

  app.use('/api*', async (req: Request, res: Response, next: NextFunction) => {
    if (
      !(
        process.env.NODE_ENV === 'production' ||
        process.env.NODE_ENV === 'development'
      )
    )
      return next();
    const reqCredential =
      req.get('authorization')?.split('Basic ')?.[1] ?? null;
    if (!reqCredential) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="Your realm", charset="UTF-8"',
      );
      res.sendStatus(401);
      return;
    }
    const decodedCredential = Buffer.from(reqCredential, 'base64').toString(
      'utf-8',
    );

    // Split the decoded string into username and password
    const [user, password] = decodedCredential.split(':');
    const usersService = app.get(UsersService);
    const authDto = plainToInstance(SignInBackOfficeAdminDto, {
      phone: user,
      password,
    });
    const isErrors = await validate(authDto);
    if (isErrors.length) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="Your realm", charset="UTF-8"',
      );
      res.sendStatus(401);
      return;
    }
    try {
      await usersService.signInBackOfficeAdminAccount(authDto, false);
      next();
    } catch (e) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="Your realm", charset="UTF-8"',
      );
      res.sendStatus(401);
    }
  });
  SwaggerDocumentBuilder.getInstance(app).build().setup();
  await WsAsyncAPIDocumentBuilder.getInstance(app).build().setup();
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );
  const logger = app.get<RemoLogger>(LOGGER);
  const httpServer = app.getHttpAdapter();
  app.useGlobalInterceptors(new TimeoutInterceptor(logger, httpServer));
  app.useWebSocketAdapter(redisIoAdapter); // Use custom adapter
  await app.listen(process.env.PORT || 3000);
}

bootstrap();
