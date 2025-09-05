import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Request } from 'express';
import { ErrorResponseTypeEnum } from '../enums/ErrorResponseTypeEnum';

@Injectable()
export class HealthStatusCheckGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    if (!request.isOperatingNormallyInfo.isOperatingNormally) {
      throw new ServiceUnavailableException({
        message: JSON.stringify(request.isOperatingNormallyInfo),
        type: ErrorResponseTypeEnum.IsOperatingUnNormally,
      });
    }
    return true;
  }
}
