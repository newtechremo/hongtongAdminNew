import { Logger, Module } from '@nestjs/common';
import { TongPlacePermissionProfilesController } from './tong-place-permission-profiles.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';

@Module({
  controllers: [TongPlacePermissionProfilesController],
  providers: tongPlacePermissionProfilesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(TongPlacePermissionProfilesModule.name),
    ),
  ],
})
export class TongPlacePermissionProfilesModule {}
