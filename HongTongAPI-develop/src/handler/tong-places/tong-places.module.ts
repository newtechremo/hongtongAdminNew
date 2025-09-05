import { Logger, Module } from '@nestjs/common';
import { TongPlacesController } from './tong-places.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';

@Module({
  controllers: [TongPlacesController],
  providers: tongPlacesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TongPlacesModule.name)),
    PaymentMethodModule,
    PaymentsModule,
    SubscribePlansModule,
  ],
})
export class TongPlacesModule {}
