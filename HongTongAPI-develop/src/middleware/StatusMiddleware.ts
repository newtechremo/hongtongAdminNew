import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { StatusService } from '../handler/status/status.service';
import { Status } from '../handler/status/entities/status.entity';

export type ServerHealthStatusInfo = {
  isOperatingNormally: boolean;
  status?: Status;
};
@Injectable()
export class StatusMiddleware implements NestMiddleware {
  constructor(private statusService: StatusService) {}
  async use(req: Request, res: Response, next: NextFunction): Promise<any> {
    const { isOperatingNormally, status } =
      await this.statusService.isOperatingNormally();

    req.isOperatingNormallyInfo = {
      isOperatingNormally,
      status,
    };
    return next();
  }
}
