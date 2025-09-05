import {
  CallHandler,
  ExecutionContext,
  HttpServer,
  Inject,
  Injectable,
  NestInterceptor,
  RequestTimeoutException,
} from '@nestjs/common';

import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { LOGGER } from '../constants/ProvideConstants';
import { RemoLogger } from '../logger/RemoLogger';
import { RESOURCE_ENUM } from '../settings/QuotaManager';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  static AI_AIP_TIMEOUT_MS = 1000 * 5;
  static COMMON_API_TIMEOUT_MS = 1000 * 5;
  static ADMIN_API_TIMEOUT_MS = 1000 * 60;
  constructor(
    @Inject(LOGGER) private readonly logger: RemoLogger,
    private readonly httpServer: HttpServer,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const url = this.httpServer.getRequestUrl(request);
    const isAIApi = url
      ? this.httpServer
          .getRequestUrl(request)
          .includes(RESOURCE_ENUM['/ai-apis']) ||
        this.httpServer
          .getRequestUrl(request)
          .includes(RESOURCE_ENUM['/tong-places'])
      : false;
    const timeOutMilliseconds = isAIApi
      ? TimeoutInterceptor.AI_AIP_TIMEOUT_MS
      : TimeoutInterceptor.COMMON_API_TIMEOUT_MS;
    const isAdminAPITimeOutMilliseconds =
      url && this.httpServer.getRequestUrl(request).startsWith('/v1/admins');
    return next.handle().pipe(
      timeout(
        isAdminAPITimeOutMilliseconds
          ? TimeoutInterceptor.ADMIN_API_TIMEOUT_MS
          : timeOutMilliseconds,
      ),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          this.logger.error(err, TimeoutInterceptor.name);
          return throwError(() => new RequestTimeoutException());
        }
        return throwError(() => err);
      }),
    );
  }
}
