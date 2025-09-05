import { Logger, Module } from '@nestjs/common';
import { AnnouncementsController } from './announcements.controller';
import { announcementsProviders } from '../../group-providers/announcements.providers';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';

@Module({
  controllers: [AnnouncementsController],
  providers: announcementsProviders,
  imports: [RemoLoggerModule.register(new Logger(AnnouncementsModule.name))],
})
export class AnnouncementsModule {}
