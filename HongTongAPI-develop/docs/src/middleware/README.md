# Middleware Component Documentation

## Component Overview

**Location**: `./src/middleware`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Files**: 3 files total

The middleware component provides essential HTTP request/response processing middleware for the HongTong API system. This module implements critical infrastructure for request logging and server health status checking.

## Architecture and Structure

### Directory Structure
```
src/middleware/
├── LoggerMiddleware.ts           # HTTP request logging middleware
├── LoggerMiddleware.spec.ts      # Test suite for LoggerMiddleware
└── StatusMiddleware.ts           # Server health status middleware
```

### Technical Architecture

The middleware component follows NestJS middleware patterns with proper dependency injection and follows the Express.js middleware signature.

#### Core Dependencies
- **NestJS Framework**: `@nestjs/common` for middleware decorators and interfaces
- **Express.js**: Direct Express middleware integration
- **date-fns**: Date formatting with Korean locale support
- **RemoLogger**: Custom logging system integration
- **StatusService**: Server health status service integration

## Component Analysis

### 1. LoggerMiddleware (`LoggerMiddleware.ts`)

#### Purpose
Comprehensive HTTP request logging middleware that captures and logs detailed request information for monitoring and debugging purposes.

#### Implementation Details
```typescript
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private readonly remoLogger: RemoLogger) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Implementation details
  }
}
```

#### Key Features
- **Structured Request Logging**: Captures comprehensive request metadata
- **Korean Localization**: Uses Korean locale for timestamp formatting
- **Header Inspection**: Logs critical HTTP headers including proxy information
- **Custom Logger Integration**: Uses RemoLogger for consistent logging

#### Logged Request Data
- `request`: HTTP method + host + URL path
- `time`: Formatted timestamp in Korean locale (`PPPPpppp` format)
- `user-agent`: Client user agent string
- `connection`: Connection type
- `accept`: Accept headers
- `accept-encoding`: Encoding preferences
- `cache-control`: Cache control headers
- `proxy`: X-Forwarded-For header for proxy detection

#### Technical Specifications
- **Locale**: Korean (`ko` from date-fns/locale)
- **Date Format**: `PPPPpppp` (full date and time with timezone)
- **Logging Level**: Standard log level through RemoLogger
- **Performance**: Non-blocking, passes control immediately to next middleware

### 2. StatusMiddleware (`StatusMiddleware.ts`)

#### Purpose
Server health status checking middleware that injects server operational status into request context for health monitoring and circuit breaker patterns.

#### Implementation Details
```typescript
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
```

#### Key Features
- **Health Status Injection**: Adds server health info to request object
- **Async Status Check**: Performs asynchronous health validation
- **Status Service Integration**: Uses StatusService for health determination
- **Request Context Enhancement**: Enriches request with operational status

#### Server Health Status Info Type
```typescript
export type ServerHealthStatusInfo = {
  isOperatingNormally: boolean;
  status?: Status;
};
```

#### Technical Specifications
- **Async Operation**: Uses async/await for status checking
- **Request Augmentation**: Adds `isOperatingNormallyInfo` property to request
- **Status Entity Integration**: Works with Status entity from status module
- **Performance Impact**: Adds database query per request (potential optimization target)

### 3. Test Suite (`LoggerMiddleware.spec.ts`)

#### Test Coverage
- **Module Definition**: Validates middleware class definition
- **Dependency Injection**: Tests proper DI setup with comprehensive modules
- **Middleware Execution**: Tests middleware execution flow
- **Mock Integration**: Uses @golevelup/ts-jest for sophisticated mocking

#### Test Configuration
```typescript
imports: [
  GlobalConfigModule,
  DatabaseModule,
  MongodbModule.forRootAsync(...),
  MongoProvidersModule,
  GlobalHttpModule,
  AwsModule,
  RemoLoggerModule.register(...)
]
```

#### Test Infrastructure
- **Database Integration**: Tests with both MySQL and MongoDB
- **Full Module Context**: Comprehensive module loading for integration testing
- **Cleanup Strategy**: Proper resource cleanup in afterEach
- **Mock Strategy**: Creates sophisticated request/response mocks

## Integration Points

### Internal Dependencies
- **RemoLogger**: `../logger/RemoLogger` - Custom logging system
- **StatusService**: `../handler/status/status.service` - Health status service
- **Status Entity**: `../handler/status/entities/status.entity` - Status data model

### External Dependencies
- **@nestjs/common**: NestJS core functionality
- **express**: Express.js types and interfaces
- **date-fns**: Date formatting utilities
- **date-fns/locale**: Korean localization

### Usage in Application
These middlewares are typically registered globally or on specific routes in the main NestJS application module:

```typescript
// Global registration example
app.use(new LoggerMiddleware(remoLogger));
app.use(new StatusMiddleware(statusService));
```

## Business Logic and Rules

### Logging Business Rules
1. **Request Tracking**: Every HTTP request is logged with comprehensive metadata
2. **Korean Localization**: All timestamps use Korean locale formatting
3. **Proxy Detection**: Captures X-Forwarded-For header for load balancer/proxy scenarios
4. **Non-blocking**: Logging never blocks request processing

### Health Status Business Rules
1. **Per-Request Health Check**: Every request triggers health status validation
2. **Status Injection**: Health status is made available to downstream handlers
3. **Graceful Handling**: Health check failures don't block request processing
4. **Circuit Breaker Support**: Provides foundation for circuit breaker patterns

## Technical Specifications

### Performance Characteristics
- **LoggerMiddleware**: O(1) operation, minimal performance impact
- **StatusMiddleware**: O(1) database query per request (optimization opportunity)
- **Memory Usage**: Minimal additional memory overhead
- **Latency Impact**: LoggerMiddleware ~0ms, StatusMiddleware depends on database latency

### Error Handling
- **LoggerMiddleware**: No explicit error handling (relies on RemoLogger)
- **StatusMiddleware**: No explicit error handling (may propagate StatusService errors)
- **Resilience**: Both middlewares use `next()` to ensure request flow continues

### Configuration Requirements
- **Environment Variables**: None directly, but dependent services may require configuration
- **Logger Configuration**: Requires RemoLogger to be properly configured
- **Database Configuration**: StatusMiddleware requires database connectivity

## Security Considerations

### Logging Security
- **Sensitive Data**: Logs header information which may contain sensitive data
- **PII Concerns**: User-agent and proxy information logged (consider GDPR implications)
- **Log Storage**: Ensure logs are stored securely and access is controlled

### Health Status Security
- **Information Disclosure**: Health status might reveal internal system state
- **DoS Potential**: Database query per request could be DoS vector
- **Circuit Breaker**: Can be used for security (blocking requests during issues)

## Reconstruction Guidelines

### File Structure Recreation
1. **Core Middleware**: Implement LoggerMiddleware with RemoLogger integration
2. **Health Middleware**: Implement StatusMiddleware with StatusService dependency
3. **Test Suite**: Create comprehensive test suite with module integration
4. **Type Definitions**: Ensure ServerHealthStatusInfo type is properly exported

### Implementation Dependencies
1. **RemoLogger Setup**: Ensure RemoLogger module is available and configured
2. **StatusService**: Implement status service with health checking capability
3. **Database Integration**: Ensure database modules are properly configured
4. **NestJS Integration**: Register middlewares in appropriate application modules

### Critical Implementation Notes
1. **Korean Locale**: Must maintain Korean locale for timestamp formatting
2. **Request Augmentation**: StatusMiddleware must properly augment request object
3. **Async Handling**: StatusMiddleware must handle async operations correctly
4. **Error Propagation**: Ensure errors don't break middleware chain

## Integration with System Architecture

### Priority Classification (P0 Justification)
- **Request Logging**: Critical for monitoring, debugging, and compliance
- **Health Monitoring**: Essential for system reliability and observability
- **Foundation Layer**: Other system components depend on these middleware functions

### Alignment with System Patterns
- **Logging Strategy**: Follows structured logging patterns from PATTERNS.md
- **Health Monitoring**: Implements system health patterns for reliability
- **NestJS Integration**: Follows NestJS middleware patterns consistently

### Domain Integration
- **Cross-Domain**: Used by all domains in the system (User, TongPlace, Contractor, etc.)
- **Infrastructure Layer**: Operates at infrastructure level below business domains
- **Observability**: Provides foundation for system observability and monitoring

## Recommendations

### Performance Optimization
1. **StatusMiddleware Caching**: Consider caching health status for short periods
2. **Selective Logging**: Implement log level filtering for production environments
3. **Header Filtering**: Consider filtering sensitive headers from logs

### Security Enhancements
1. **Log Sanitization**: Implement PII scrubbing for logged data
2. **Rate Limiting**: Consider rate limiting health checks for DoS protection
3. **Access Control**: Ensure log access is properly controlled

### Monitoring and Alerting
1. **Health Status Alerts**: Alert on health status changes
2. **Request Pattern Analysis**: Use logs for traffic pattern analysis
3. **Performance Monitoring**: Monitor middleware execution time

## System Context

This middleware component serves as the foundational layer for all HTTP request processing in the HongTong API system. It provides essential cross-cutting concerns (logging and health monitoring) that support the reliability and observability of the entire application stack, making it critical infrastructure with P0 priority.

The component integrates seamlessly with the broader system architecture, supporting the dual-database pattern (MySQL + MongoDB) and providing observability for all business domains including TongPlace management, Contractor operations, PartnerCompany workflows, and document processing systems.