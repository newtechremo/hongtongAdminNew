import { Logger, Module } from '@nestjs/common';
import { tongPlaceApproveProviders } from '../../group-providers/tong-place-approve.providers';
import { TongPlaceApproveController } from './tong-place-approve.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [TongPlaceApproveController],
  imports: [RemoLoggerModule.register(new Logger(TongPlaceApproveModule.name))],
  providers: tongPlaceApproveProviders,
})
export class TongPlaceApproveModule {}
