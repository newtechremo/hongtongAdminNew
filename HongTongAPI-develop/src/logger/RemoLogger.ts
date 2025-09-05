import {
  Inject,
  Injectable,
  Logger,
  LoggerService,
  LogLevel,
} from '@nestjs/common';
import { LOGGER } from '../constants/ProvideConstants';

@Injectable()
export class RemoLogger implements LoggerService {
  constructor(@Inject(LOGGER) private registered: Logger) {}
  debug(message: any, ...optionalParams: any[]): any {
    this.saveToMySQL('debug', JSON.stringify(message), ...optionalParams);
    this.registered.debug(message);
  }
  error(message: any, ...optionalParams: any[]): any {
    this.saveToMySQL('error', JSON.stringify(message), ...optionalParams);
    this.registered.error(message);
  }

  log(message: any, ...optionalParams: any[]): any {
    this.saveToMySQL('log', JSON.stringify(message), ...optionalParams);
    this.registered.log(message);
  }

  verbose(message: any, ...optionalParams: any[]): any {
    this.saveToMySQL('verbose', JSON.stringify(message), ...optionalParams);
    this.registered.verbose(message);
  }

  warn(message: any, ...optionalParams: any[]): any {
    this.saveToMySQL('warn', JSON.stringify(message), ...optionalParams);
    this.registered.warn(message);
  }
  saveToMySQL(
    level: LogLevel,
    message: string,
    context?: string,
    author?: any,
    requestURL?: string,
    admin?: any,
  ) {
    const params: Record<any, any> = context
      ? { level, message, context }
      : { level, message };
    if (author) params.author = author;
    if (requestURL) params.requestURL = requestURL;
    if (admin) params.admin = admin;
  }
}
