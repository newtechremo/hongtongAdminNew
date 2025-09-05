import { Logger, Module } from '@nestjs/common';
import { ConsortiumsController } from './consortiums.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { consortiumsProviders } from '../../group-providers/consortiums.providers';

@Module({
  controllers: [ConsortiumsController],
  providers: consortiumsProviders,
  imports: [RemoLoggerModule.register(new Logger(ConsortiumsModule.name))],
})
export class ConsortiumsModule {}
