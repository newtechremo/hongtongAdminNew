import { Logger, Module } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { filesProviders } from '../../group-providers/files.providers';
import { FilesController } from './files.controller';

@Module({
  controllers: [FilesController],
  providers: filesProviders,
  imports: [RemoLoggerModule.register(new Logger(FilesModule.name))],
})
export class FilesModule {}
