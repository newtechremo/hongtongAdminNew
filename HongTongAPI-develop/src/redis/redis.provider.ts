import { REDIS } from '../constants/ProvideConstants';
import Redis from 'ioredis';
import { RedisOptions } from 'ioredis/built/redis/RedisOptions';
import { ConfigService } from '@nestjs/config';

export const createRedisClientFunction = async (
  configService: ConfigService,
) => {
  const NODE_ENV = configService.get('NODE_ENV');
  const REDIS_PORT = configService.get('REDIS_PORT');
  const REDIS_HOST = configService.get('REDIS_HOST');
  const REDIS_USERNAME = configService.get('REDIS_USERNAME');
  const REDIS_PASSWORD = configService.get('REDIS_PASSWORD');
  const REDIS_DATABASE = configService.get('REDIS_DATABASE');
  const radix = 10;
  const defaultPort = 6379;
  const options: RedisOptions =
    NODE_ENV === 'development' || NODE_ENV === 'production'
      ? {
          port: parseInt(REDIS_PORT, radix) || defaultPort, // Redis port
          host: REDIS_HOST, // Redis host
          username: 'default', // needs Redis >= 6
          db: parseInt(REDIS_DATABASE, radix), // Defaults to 0
        }
      : {
          port: parseInt(REDIS_PORT, radix) || defaultPort, // Redis port
          host: REDIS_HOST, // Redis host
          username: REDIS_USERNAME, // needs Redis >= 6
          password: REDIS_PASSWORD,
          db: parseInt(REDIS_DATABASE, radix), // Defaults to 0
        };
  // console.log('RedisOptions', options);
  const redisClient = new Redis(options);
  return redisClient;
};
export const redisProviders = [
  {
    provide: REDIS,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) =>
      createRedisClientFunction(configService),
  },
  ConfigService,
];
