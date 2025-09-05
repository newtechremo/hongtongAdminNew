import { LoggerLevelManager } from './LoggerLevelManager';
import * as process from 'process';

describe('LoggerLevelManager spec', () => {
  afterEach(() => {
    process.env.NODE_ENV = 'test';
  });
  it('should exported&defined', function () {
    expect(LoggerLevelManager).toBeDefined();
  });
  it('should return valid LogLevels for Each NODE_ENV', function () {
    const loggerLevelManager = new LoggerLevelManager();
    expect(loggerLevelManager).toBeInstanceOf(LoggerLevelManager);
    const currentNodeEnv = process.env.NODE_ENV;
    expect(currentNodeEnv).toBe('test');
    let level = loggerLevelManager.getLoggerLevel();
    expect(level).toBeDefined();
    expect(level.length).toBe(LoggerLevelManager.TEST_LOG_LEVELS.length);
    expect(level).toEqual(LoggerLevelManager.TEST_LOG_LEVELS);
    process.env.NODE_ENV = 'production';
    level = loggerLevelManager.getLoggerLevel();
    expect(level).toBeDefined();
    expect(level.length).toBe(LoggerLevelManager.PRODUCTION_LOG_LEVELS.length);
    expect(level).toEqual(LoggerLevelManager.PRODUCTION_LOG_LEVELS);
    process.env.NODE_ENV = 'development';
    level = loggerLevelManager.getLoggerLevel();
    expect(level).toBeDefined();
    expect(level.length).toBe(LoggerLevelManager.DEVELOPMENT_LOG_LEVELS.length);
    expect(level).toEqual(LoggerLevelManager.DEVELOPMENT_LOG_LEVELS);
  });
});
