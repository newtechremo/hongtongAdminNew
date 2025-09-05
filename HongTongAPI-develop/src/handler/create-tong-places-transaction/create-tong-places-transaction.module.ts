import { Logger, Module } from '@nestjs/common';
import { CreateTongPlacesTransactionController } from './create-tong-places-transaction.controller';
import { createTongPlacesTransactionProviders } from '../../group-providers/create-tong-places-transaction.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';

@Module({
  controllers: [CreateTongPlacesTransactionController],
  providers: createTongPlacesTransactionProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(CreateTongPlacesTransactionModule.name),
    ),
    // ScheduleQueueModule.register(),
    PaymentMethodModule,
    PaymentsModule,
    SubscribePlansModule,
  ],
})
export class CreateTongPlacesTransactionModule {}
