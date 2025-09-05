import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { MulterStorageConfigService } from './multerStorageFactory';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [],
      inject: [ConfigService],
      useClass: MulterStorageConfigService,
    }),
  ],
})
export class RemoMulterModule {}
