import { ExecutionContext, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRedisClientFunction } from '../../redis/redis.provider';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { ThrottlerModule } from '@nestjs/throttler';
import { throttlerProvider } from '../throttler.provider';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisClient = await createRedisClientFunction(configService);
        return {
          throttlers: [
            {
              name: 'second',
              limit: 5,
              ttl: 1000,
              blockDuration: 500,
              skipIf: (context: ExecutionContext) => {
                if (context.getType() === 'http') {
                  const req = context.switchToHttp().getRequest();
                  return (
                    req.url === '/' ||
                    req.url.includes('/search-tong-place') ||
                    req.url.includes('/search-with-contractor') ||
                    req.url.includes('/infos') ||
                    req.url.includes('permission-profiles') ||
                    req.url.includes('detail') ||
                    req.url.includes('/cognito') ||
                    req.url.includes('/refresh-access-token') ||
                    req.url.includes('team/search-partner-company-team') ||
                    req.url.includes('team/search-contractor-team')
                  );
                }
              },
            },
            {
              name: 'minute',
              limit: 150,
              ttl: 1000 * 60,
              blockDuration: 500,
            },
            {
              name: 'hour',
              limit: 3000,
              ttl: 1000 * 60 * 60,
              blockDuration: 500,
            },
          ],
          storage: new ThrottlerStorageRedisService(redisClient),
        };
      },
    }),
  ],
  providers: [throttlerProvider],
})
export class RemoThrottlerModule {}
