import { tossClientProvider } from '../toss-client/toss-client.provider';
import { ConfigService } from '@nestjs/config';
import { PaymentsService } from '../handler/payments/payments.service';

export const paymentsProviders = [
  tossClientProvider,
  ConfigService,
  PaymentsService,
];
