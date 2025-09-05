import { Logger, Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { usersProviders } from '../../group-providers/users.providers';

@Module({
  controllers: [UsersController],
  providers: usersProviders,
  imports: [RemoLoggerModule.register(new Logger(UsersModule.name))],
})
export class UsersModule {}
