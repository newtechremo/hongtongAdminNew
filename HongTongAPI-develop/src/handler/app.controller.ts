import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import Redis from 'ioredis';
import { REDIS } from '../constants/ProvideConstants';

const data = 0;

@Controller({ version: '1' })
export class AppController {
  constructor(
    @Inject(REDIS)
    private readonly redisClient: Redis,
    private readonly appService: AppService,
  ) {}

  @Get()
  async getHello(): Promise<string> {
    return this.appService.getHello(parseInt('1', 10));
  }
}
