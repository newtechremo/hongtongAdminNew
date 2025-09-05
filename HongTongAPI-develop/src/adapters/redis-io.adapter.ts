import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { Redis } from 'ioredis';
import { NestExpressApplication } from '@nestjs/platform-express';
import { REDIS } from '../constants/ProvideConstants';

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;
  private readonly logger = new Logger(RedisIoAdapter.name);

  constructor(private readonly app: NestExpressApplication) {
    super(app);
  }

  async connectToRedis(): Promise<void> {
    const redis = this.app.get<Redis>(REDIS);
    const configService = this.app.get<ConfigService>(ConfigService);
    const pubClient = redis.duplicate();
    this.logger.log(`RedisIoAdapter PubClient ${pubClient.status}`);
    const subClient = pubClient.duplicate();
    this.adapterConstructor = createAdapter(pubClient, subClient);
    // Log when connected to Redis
    pubClient.on('ready', () => {
      this.logger.log('RedisIoAdapter PubClient connected to Redis.');
    });
    subClient.on('ready', () => {
      this.logger.log('RedisIoAdapter SubClient connected to Redis.');
    });
  }

  createIOServer(port: number, options?: any): any {
    this.logger.log(`createIOServer ${port}`);
    const server = super.createIOServer(port, options);
    server.adapter(this.adapterConstructor);
    return server;
  }
}
