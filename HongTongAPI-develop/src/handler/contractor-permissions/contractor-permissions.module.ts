import { Logger, Module } from '@nestjs/common';
import { ContractorPermissionsController } from './contractor-permissions.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';

@Module({
  controllers: [ContractorPermissionsController],
  providers: contractorPermissionsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(ContractorPermissionsModule.name)),
  ],
})
export class ContractorPermissionsModule {}
