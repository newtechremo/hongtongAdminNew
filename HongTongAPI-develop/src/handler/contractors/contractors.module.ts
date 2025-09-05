import { Logger, Module } from '@nestjs/common';
import { ContractorsController } from './contractors.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorsProviders } from '../../group-providers/contractors.providers';

@Module({
  controllers: [ContractorsController],
  providers: contractorsProviders,
  imports: [RemoLoggerModule.register(new Logger(ContractorsModule.name))],
})
export class ContractorsModule {}
