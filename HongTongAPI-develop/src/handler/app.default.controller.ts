import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import { REDIS } from '../constants/ProvideConstants';
import Redis from 'ioredis';

@Controller()
export class AppDefaultController {
  constructor(
    @Inject(REDIS)
    private readonly redisClient: Redis,
    private readonly appService: AppService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello(0);
  }
}
