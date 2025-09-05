import { Logger, Module } from '@nestjs/common';
import { TongPlacePermissionsController } from './tong-place-permissions.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';

@Module({
  controllers: [TongPlacePermissionsController],
  providers: tongPlacePermissionsProviders,
  imports: [
    RemoLoggerModule.register(new Logger(TongPlacePermissionsModule.name)),
  ],
})
export class TongPlacePermissionsModule {}
