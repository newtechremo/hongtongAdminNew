import { Logger, Module } from '@nestjs/common';
import { SafetyEducationsController } from './safety-educations.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { safetyEducationMetaDataProviders } from '../../group-providers/safety-education-meta-data.providers';

@Module({
  controllers: [SafetyEducationsController],
  providers: [...safetyEducationMetaDataProviders],
  imports: [RemoLoggerModule.register(new Logger(SafetyEducationsModule.name))],
})
export class SafetyEducationsModule {}
