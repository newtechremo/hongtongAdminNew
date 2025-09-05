import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { RemoLogger } from '../logger/RemoLogger';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { removeBearerStringFromAuthorization } from '../utils/StringUtil';

@Injectable()
export class InternalAuthGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    const authorization: string = request.headers['authorization'];
    if (!authorization) return false;
    const authGuardIgnoreKey = this.configService.get('GUARD_IGNORE_KEY');
    return (
      removeBearerStringFromAuthorization(authorization) === authGuardIgnoreKey
    );
  }
}
