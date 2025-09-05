import { Logger, Module } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { AdminsController } from './admins.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorsService } from '../contractors/contractors.service';
import { ConfigService } from '@nestjs/config';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';

@Module({
  controllers: [AdminsController],
  providers: [
    ContractorsService,
    AdminsService,
    ConfigService,
    RiskCategoriesService,
  ],
  imports: [RemoLoggerModule.register(new Logger(AdminsModule.name))],
})
export class AdminsModule {}
