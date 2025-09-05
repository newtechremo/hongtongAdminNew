import { Logger, Module } from '@nestjs/common';
import { TongPlaceJobTitlesController } from './tong-place-job-titles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';

@Module({
  controllers: [TongPlaceJobTitlesController],
  providers: tongPlaceJobTitlesProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TongPlaceJobTitlesModule.name)),
  ],
})
export class TongPlaceJobTitlesModule {}
