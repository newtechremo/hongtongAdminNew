import { APP_GUARD } from '@nestjs/core';
import { CommonThrottlerGuard } from '../guard/CommonThrottlerGuard';

export const throttlerProvider = {
  provide: APP_GUARD,
  useClass: CommonThrottlerGuard,
};
