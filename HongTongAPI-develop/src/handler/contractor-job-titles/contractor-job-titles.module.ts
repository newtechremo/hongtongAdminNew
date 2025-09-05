import { Logger, Module } from '@nestjs/common';
import { ContractorJobTitlesController } from './contractor-job-titles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';

@Module({
  controllers: [ContractorJobTitlesController],
  providers: contractorJobTitlesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(ContractorJobTitlesModule.name)),
  ],
})
export class ContractorJobTitlesModule {}
