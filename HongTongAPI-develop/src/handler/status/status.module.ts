import { Logger, Module } from '@nestjs/common';
import { StatusController } from './status.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { AwsModule } from '../../aws/aws.module';
import { statusProviders } from '../../group-providers/status.providers';

@Module({
  controllers: [StatusController],
  imports: [
    AwsModule,
    RemoLoggerModule.register(new Logger(StatusModule.name)),
  ],
  providers: statusProviders,
})
export class StatusModule {}
