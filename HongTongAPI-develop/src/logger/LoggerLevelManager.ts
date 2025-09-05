import * as process from 'process';
import { LogLevel } from '@nestjs/common/services/logger.service';

export class LoggerLevelManager {
  static PRODUCTION_LOG_LEVELS: LogLevel[] = ['log', 'error', 'warn'];
  static DEVELOPMENT_LOG_LEVELS: LogLevel[] = [
    'log',
    'debug',
    'error',
    'verbose',
    'warn',
  ];
  static TEST_LOG_LEVELS: LogLevel[] = [
    'log',
    'debug',
    'error',
    'verbose',
    'warn',
  ];
  getLoggerLevel(): LogLevel[] {
    if (process.env.NODE_ENV === 'production') {
      return LoggerLevelManager.PRODUCTION_LOG_LEVELS;
    } else if (process.env.NODE_ENV === 'development') {
      return LoggerLevelManager.DEVELOPMENT_LOG_LEVELS;
    } else {
      return LoggerLevelManager.TEST_LOG_LEVELS;
    }
  }
}
