import { DynamicModule, Logger, Module } from '@nestjs/common';
import { RemoLogger } from './RemoLogger';
import { LOGGER } from '../constants/ProvideConstants';

@Module({
  providers: [RemoLogger],
  exports: [RemoLogger],
  imports: [],
})
export class RemoLoggerModule {
  static register(logger: Logger): DynamicModule {
    return {
      module: RemoLoggerModule,
      providers: [
        {
          provide: LOGGER,
          useValue: logger,
        },
        RemoLogger,
      ],
      exports: [RemoLogger],
    };
  }
}
