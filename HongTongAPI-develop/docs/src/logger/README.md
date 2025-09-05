# Logger Component Documentation (P0 - Critical Infrastructure)

## Component Overview

The `src/logger` component is a critical P0 infrastructure module that provides centralized logging functionality for the entire HongTong application. It implements a custom logging service that extends NestJS's built-in Logger with MySQL persistence capabilities and environment-specific log level management.

## Technical Architecture

### Core Components

1. **RemoLogger** (`RemoLogger.ts`) - Main logging service
2. **RemoLoggerModule** (`RemoLoggerModule.ts`) - NestJS module definition
3. **LoggerLevelManager** (`LoggerLevelManager.ts`) - Environment-based log level controller
4. **LoggerLevelManager.spec.ts** - Unit tests

### Dependencies

#### Internal Dependencies
- `../constants/ProvideConstants` - Provides `LOGGER` injection token

#### External Dependencies
- `@nestjs/common` - NestJS core decorators and interfaces
  - `Injectable`, `Inject`, `Module`, `DynamicModule`
  - `Logger`, `LoggerService`, `LogLevel`

## Core Implementation Details

### RemoLogger Service

**Location**: `src/logger/RemoLogger.ts:11`

```typescript
@Injectable()
export class RemoLogger implements LoggerService
```

**Constructor**:
```typescript
constructor(@Inject(LOGGER) private registered: Logger)
```

**Key Features**:
- Implements NestJS `LoggerService` interface
- Decorates standard Logger with MySQL persistence
- Supports all standard log levels: debug, error, log, verbose, warn
- JSON serialization of log messages

#### Logging Methods

All logging methods follow the same pattern:

1. **debug()** (`RemoLogger.ts:13`) - Debug level logging
2. **error()** (`RemoLogger.ts:17`) - Error level logging  
3. **log()** (`RemoLogger.ts:22`) - Info level logging
4. **verbose()** (`RemoLogger.ts:27`) - Verbose level logging
5. **warn()** (`RemoLogger.ts:32`) - Warning level logging

**Method Pattern**:
```typescript
methodName(message: any, ...optionalParams: any[]): any {
  this.saveToMySQL('level', JSON.stringify(message), ...optionalParams);
  this.registered.methodName(message);
}
```

#### MySQL Persistence Method

**Location**: `src/logger/RemoLogger.ts:36`

```typescript
saveToMySQL(
  level: LogLevel,
  message: string,
  context?: string,
  author?: any,
  requestURL?: string,
  admin?: any,
)
```

**Parameters**:
- `level`: Log level (debug, error, log, verbose, warn)
- `message`: Log message content
- `context`: Optional context information
- `author`: Optional author information
- `requestURL`: Optional request URL
- `admin`: Optional admin information

**Implementation Details**:
- Builds parameter object dynamically
- Conditionally includes optional parameters
- Currently builds params object but actual MySQL persistence logic is not implemented

### RemoLoggerModule

**Location**: `src/logger/RemoLoggerModule.ts:5`

```typescript
@Module({
  providers: [RemoLogger],
  exports: [RemoLogger],
  imports: [],
})
export class RemoLoggerModule
```

#### Dynamic Module Registration

**Method**: `RemoLoggerModule.register()` (`RemoLoggerModule.ts:11`)

```typescript
static register(logger: Logger): DynamicModule
```

**Purpose**: Creates dynamic module with custom Logger instance injection

**Provider Configuration**:
```typescript
providers: [
  {
    provide: LOGGER,
    useValue: logger,
  },
  RemoLogger,
]
```

### LoggerLevelManager

**Location**: `src/logger/LoggerLevelManager.ts:4`

```typescript
export class LoggerLevelManager
```

#### Environment-Specific Log Levels

**Production Levels** (`LoggerLevelManager.ts:5`):
```typescript
static PRODUCTION_LOG_LEVELS: LogLevel[] = ['log', 'error', 'warn'];
```

**Development Levels** (`LoggerLevelManager.ts:6`):
```typescript
static DEVELOPMENT_LOG_LEVELS: LogLevel[] = [
  'log', 'debug', 'error', 'verbose', 'warn'
];
```

**Test Levels** (`LoggerLevelManager.ts:13`):
```typescript
static TEST_LOG_LEVELS: LogLevel[] = [
  'log', 'debug', 'error', 'verbose', 'warn'
];
```

#### Environment Detection Logic

**Method**: `getLoggerLevel()` (`LoggerLevelManager.ts:20`)

```typescript
getLoggerLevel(): LogLevel[] {
  if (process.env.NODE_ENV === 'production') {
    return LoggerLevelManager.PRODUCTION_LOG_LEVELS;
  } else if (process.env.NODE_ENV === 'development') {
    return LoggerLevelManager.DEVELOPMENT_LOG_LEVELS;
  } else {
    return LoggerLevelManager.TEST_LOG_LEVELS;
  }
}
```

## Business Logic and Rules

### Logging Strategy
1. **Dual Output**: All logs are sent to both MySQL (via `saveToMySQL`) and standard Logger
2. **Message Serialization**: All messages are JSON.stringify'd before MySQL storage
3. **Environment Awareness**: Log levels are filtered based on NODE_ENV
4. **Structured Logging**: Support for contextual metadata (author, requestURL, admin)

### Environment-Based Filtering
- **Production**: Only critical logs (log, error, warn)
- **Development/Test**: All log levels including debug and verbose

## Integration Points

### Module Registration Pattern
The logger is used throughout the application via the dynamic module registration pattern:

```typescript
// In consuming modules
imports: [RemoLoggerModule.register(customLogger)]
```

### Service Injection Pattern
```typescript
// In consuming services
constructor(private readonly logger: RemoLogger) {}
```

### Usage Pattern
```typescript
// Standard logging
this.logger.log('Operation completed', context);
this.logger.error('Operation failed', error);

// With metadata
this.logger.log(message, context, author, requestURL, admin);
```

## Technical Specifications

### Message Flow
1. **Input**: Log message + optional parameters
2. **Processing**: JSON serialization + metadata attachment
3. **Dual Output**: MySQL persistence preparation + standard console output
4. **Filtering**: Environment-based level filtering

### Performance Considerations
- JSON serialization overhead for all messages
- Potential MySQL write bottleneck (if persistence is implemented)
- Memory usage for message buffering

## Reconstruction Guidelines

### Dependencies Setup
```bash
npm install @nestjs/common
```

### Module Implementation Order
1. Define logging constants in `ProvideConstants`
2. Implement `LoggerLevelManager` utility class
3. Create `RemoLogger` service with `LoggerService` interface
4. Build `RemoLoggerModule` with dynamic registration
5. Add comprehensive unit tests

### Critical Implementation Notes
- Must implement `LoggerService` interface completely
- Ensure `LOGGER` token is properly defined in constants
- MySQL persistence logic needs implementation
- Environment variable handling must be robust

### Integration Requirements
- Register in `app.module.ts` or consuming modules
- Provide custom Logger instance for dependency injection
- Configure log levels per environment
- Implement actual MySQL persistence if required

## Testing Strategy

### Unit Test Coverage (`LoggerLevelManager.spec.ts`)

**Test Scenarios**:
1. **Component Definition**: Verifies class is properly exported
2. **Environment Detection**: Tests all three environments (test, production, development)
3. **Log Level Arrays**: Validates correct level arrays returned per environment

**Test Implementation**:
```typescript
describe('LoggerLevelManager spec', () => {
  afterEach(() => {
    process.env.NODE_ENV = 'test'; // Reset environment
  });
  
  it('should return valid LogLevels for Each NODE_ENV', () => {
    // Tests all three environment scenarios
  });
});
```

### Testing Patterns
- Environment variable manipulation
- Array content validation
- Instance creation testing
- Static property verification

## Known Issues and Limitations

1. **Incomplete Implementation**: `saveToMySQL` method builds parameters but doesn't actually persist to MySQL
2. **No Error Handling**: No error handling for failed MySQL operations
3. **No Async Support**: MySQL operations should be asynchronous
4. **Memory Leaks**: No cleanup for accumulated log data
5. **Missing Configuration**: No configurable retention policies

## Usage Across Application

Based on the system architecture, this logger is used in:
- All 67 business domain modules
- Core infrastructure components
- Database operations
- Error handling throughout the application
- Request/response lifecycle logging

The logger is critical P0 infrastructure that supports the entire application's observability and debugging capabilities.

---

**Component Classification**: P0 Critical Infrastructure  
**Integration Pattern**: Dynamic Module with Dependency Injection  
**Primary Purpose**: Centralized logging with MySQL persistence support  
**Key Feature**: Environment-aware log level management