import { Logger, Module } from '@nestjs/common';
import { PartnerCompanyJoinToTongPlaceController } from './partner-company-join-to-tong-place.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';

@Module({
  controllers: [PartnerCompanyJoinToTongPlaceController],
  providers: partnerCompanyJoinToTongPlacesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(PartnerCompanyJoinToTongPlaceModule.name),
    ),
  ],
})
export class PartnerCompanyJoinToTongPlaceModule {}
