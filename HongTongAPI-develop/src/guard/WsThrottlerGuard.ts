import { Injectable, Logger } from '@nestjs/common';
import { ThrottlerException, ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerRequest } from '@nestjs/throttler/dist/throttler.guard.interface';
import { RemoLogger } from '../logger/RemoLogger';

@Injectable()
export class WsThrottlerGuard extends ThrottlerGuard {
  private readonly logger = new RemoLogger(new Logger(WsThrottlerGuard.name));
  async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    const { context, limit, ttl, throttler, blockDuration } = requestProps;
    const client = context.switchToWs().getClient();
    const ip = client.conn.remoteAddress; // Get client's IP address
    const key = this.generateKey(context, ip, throttler.name); // Generate a unique key for rate limiting
    const { totalHits } = await this.storageService.increment(
      key,
      ttl ? ttl : parseInt(ttl.toString()),
      limit ? limit : parseInt(limit.toString()),
      blockDuration ? blockDuration : parseInt(blockDuration.toString()),
      throttler.name,
    ); // Register the request in storage
    if (totalHits > limit) {
      this.logger.verbose(
        `key: ${key} limit: ${limit} totalHits: ${totalHits}`,
      );
      throw new ThrottlerException(); // Throw exception if limit is exceeded
    }
    return true;
  }
}
