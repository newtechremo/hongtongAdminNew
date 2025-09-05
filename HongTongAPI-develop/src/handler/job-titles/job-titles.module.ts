import { Logger, Module } from '@nestjs/common';
import { JobTitlesController } from './job-titles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';

@Module({
  controllers: [JobTitlesController],
  providers: jobTitlesProviders,
  imports: [RemoLoggerModule.register(new Logger(JobTitleModule.name))],
})
export class JobTitleModule {}
