import { Logger, Module } from '@nestjs/common';
import { ContractorPermissionProfilesController } from './contractor-permission-profiles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';

@Module({
  controllers: [ContractorPermissionProfilesController],
  providers: contractorPermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(ContractorPermissionProfilesModule.name),
    ),
  ],
})
export class ContractorPermissionProfilesModule {}
