import { Logger, Module } from '@nestjs/common';
import { AuthTemporaryAuthorizationCodeController } from './auth-temporary-authorization-code.controller';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';

@Module({
  controllers: [AuthTemporaryAuthorizationCodeController],
  providers: authTemporaryAuthorizationCodesProviders,
  imports: [
    RemoLoggerModule.register(
      new Logger(AuthTemporaryAuthorizationCodeModule.name),
    ),
  ],
})
export class AuthTemporaryAuthorizationCodeModule {}
