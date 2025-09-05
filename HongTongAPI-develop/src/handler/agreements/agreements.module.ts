import { Logger, Module } from '@nestjs/common';
import { agreementsProviders } from '../../group-providers/agreements.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [],
  providers: agreementsProviders,
  imports: [RemoLoggerModule.register(new Logger(AgreementsModule.name))],
})
export class AgreementsModule {}
