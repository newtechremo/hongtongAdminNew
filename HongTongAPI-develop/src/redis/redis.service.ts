import { Inject, Injectable } from '@nestjs/common';
import { REDIS } from '../constants/ProvideConstants';
import { Redis } from 'ioredis';
import { RedisKey } from 'ioredis/built/utils/RedisCommander';

@Injectable()
export class RedisService {
  constructor(
    @Inject(REDIS)
    private readonly redisClient: Redis,
  ) {}

  async getData(key: string) {
    return await this.redisClient.get(key);
  }

  async putDataWithExpiredTime(key: string, second: number, setData: any) {
    return await this.redisClient.setex(key, second, setData);
  }

  get(key: string) {
    return this.redisClient.get(key);
  }
  setex(
    key: RedisKey,
    second: number | string,
    setData: string | Buffer | number,
  ) {
    return this.redisClient.setex(key, second, setData);
  }
}
