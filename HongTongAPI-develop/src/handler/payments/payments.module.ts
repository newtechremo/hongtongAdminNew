import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { tossClientProvider } from '../../toss-client/toss-client.provider';
import { paymentsProviders } from '../../group-providers/payments.providers';

@Module({
  imports: [],
  controllers: [PaymentsController],
  providers: paymentsProviders,
  exports: [tossClientProvider, PaymentsService],
})
export class PaymentsModule {}
