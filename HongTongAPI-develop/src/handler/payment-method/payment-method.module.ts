import { Logger, Module } from '@nestjs/common';
import { PaymentMethodService } from './payment-method.service';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { paymentMethodProviders } from '../../group-providers/payment-method.providers';

@Module({
  imports: [RemoLoggerModule.register(new Logger(PaymentMethodModule.name))],
  providers: paymentMethodProviders,
  exports: [PaymentMethodService],
})
export class PaymentMethodModule {}
