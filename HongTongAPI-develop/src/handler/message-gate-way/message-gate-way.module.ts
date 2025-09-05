import { Global, Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { messageGateWayProviders } from '../../group-providers/message-gate-way.providers';

@Global()
@Module({
  providers: messageGateWayProviders,
  imports: [RemoLoggerModule.register(new Logger(MessageGateWayModule.name))],
  exports: messageGateWayProviders,
})
export class MessageGateWayModule {}
