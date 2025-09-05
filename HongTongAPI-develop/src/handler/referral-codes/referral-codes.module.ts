import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { referralCodesProviders } from '../../group-providers/referral-codes.providers';
import { AdminsReferralCodesController } from './admins-referral-codes.controller';
import { SalesManagesReferralCodesController } from './sales-manages-referral-codes.controller';

@Module({
  controllers: [
    AdminsReferralCodesController,
    SalesManagesReferralCodesController,
  ],
  providers: referralCodesProviders,
  imports: [RemoLoggerModule.register(new Logger(ReferralCodesModule.name))],
})
export class ReferralCodesModule {}
