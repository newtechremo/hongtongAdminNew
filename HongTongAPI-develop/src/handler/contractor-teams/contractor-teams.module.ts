import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorTeamsProviders } from '../../group-providers/contractor-teams.providers';

@Module({
  controllers: [],
  providers: contractorTeamsProviders,
  imports: [RemoLoggerModule.register(new Logger(ContractorTeamsModule.name))],
})
export class ContractorTeamsModule {}
