import { Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerRequest } from '@nestjs/throttler';
import { TooManyRequestException } from '../exceptions/http/tooManyRequestException';

@Injectable()
export class CommonThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const tracker = req.ips.length > 0 ? req.ips[0] : req.ip; // individualize IP extraction to meet your own needs
    return tracker;
  }
  protected async handleRequest(
    requestProps: ThrottlerRequest,
  ): Promise<boolean> {
    const {
      context,
      limit,
      ttl,
      throttler,
      blockDuration,
      getTracker,
      generateKey,
    } = requestProps;

    const req = context.switchToHttp().getRequest();
    const tracker = await getTracker(req);
    const key = `${throttler.name}-${generateKey(
      context,
      tracker,
      throttler.name,
    )}`;
    const { totalHits, timeToExpire, isBlocked, timeToBlockExpire } =
      await this.storageService.increment(
        key,
        ttl,
        limit,
        blockDuration,
        throttler.name,
      );

    // Throw an error when the user reached their limit.
    if (isBlocked) {
      throw new TooManyRequestException({
        message: `Rate limit exceeded ${limit} per ${throttler.name}`,
      });
    }

    return true;
  }
}
