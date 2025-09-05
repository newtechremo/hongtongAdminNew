import { Logger, Module } from '@nestjs/common';
import { ConsentLinksController } from './consent-links.controller';
import { consentLinksProviders } from '../../group-providers/consent-links.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [ConsentLinksController],
  providers: consentLinksProviders,
  imports: [RemoLoggerModule.register(new Logger(ConsentLinksModule.name))],
})
export class ConsentLinksModule {}
