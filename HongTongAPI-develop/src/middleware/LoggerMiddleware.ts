import { Injectable, NestMiddleware } from '@nestjs/common';
import { format } from 'date-fns';
import { NextFunction } from 'express';
import { ko } from 'date-fns/locale';
import { RemoLogger } from '../logger/RemoLogger';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private readonly remoLogger: RemoLogger) {}

  use(req: Request, res: Response, next: NextFunction) {
    const data = {
      request: `${req.method} ${req.headers['host']}${req.url}`,
      time: `${format(new Date(), 'PPPPpppp', { locale: ko })}`,
      'user-agent': `${req.headers['user-agent']}`,
      connection: `${req.headers['connection']}`,
      accept: `${req.headers['accept']}`,
      'accept-encoding': `${req.headers['accept-encoding']}`,
      'cache-control': `${req.headers['cache-control']}`,
      proxy: `${req.headers['X-Forwarded-For']}`,
    };
    this.remoLogger.log(data);
    next();
  }
}
