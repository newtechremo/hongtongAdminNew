# HTTP Exception Handler Module

## Overview

The `src/exceptions/http` module provides specialized HTTP exception classes for handling rate limiting and request throttling scenarios. This module is part of the critical infrastructure (P0 priority) for maintaining API stability and preventing abuse through proper HTTP status code management.

## Architecture

### Module Structure
```
src/exceptions/http/
├── tooManyRequestException.ts           # HTTP 429 exception class
└── TooManyRequestException.spec.ts      # Comprehensive unit tests
```

### Component Classification
- **Type**: HTTP Exception Handling Module
- **Priority**: P0 (Critical Infrastructure)
- **Domain**: API Rate Limiting
- **Framework**: NestJS HttpException

## Technical Implementation

### Error Class Hierarchy

```typescript
HttpException (NestJS)
└── TooManyRequestException
```

### Core Classes

#### TooManyRequestException
- **Purpose**: Custom HTTP 429 (Too Many Requests) exception handler
- **Type**: Concrete exception class extending NestJS HttpException
- **HTTP Status**: 429 Too Many Requests
- **Usage**: Rate limiting and throttling enforcement

**Key Features:**
- Flexible message handling (string or object)
- Automatic HTTP status code assignment
- Compatible with NestJS exception handling pipeline
- Supports structured error responses

**Implementation Analysis:**
```typescript
export class TooManyRequestException extends HttpException {
  constructor(message: string | Record<string, any>) {
    const isString = typeof message === 'string';
    if (isString) {
      super(`Too Many Requests. ${message}`, HttpStatus.TOO_MANY_REQUESTS);
      return;
    }
    if (!message['message']) {
      super(`Too Many Requests.`, HttpStatus.TOO_MANY_REQUESTS);
      return;
    }
    super(HttpException.createBody(message), HttpStatus.TOO_MANY_REQUESTS);
  }
}
```

### Constructor Logic Analysis

#### 1. String Message Handling
**Code**: `src/exceptions/http/tooManyRequestException.ts:5-9`
```typescript
if (isString) {
  super(`Too Many Requests. ${message}`, HttpStatus.TOO_MANY_REQUESTS);
  return;
}
```
- **Purpose**: Handles simple string error messages
- **Output**: Prefixes message with "Too Many Requests. "
- **Status**: HTTP 429

#### 2. Object Message without Message Property
**Code**: `src/exceptions/http/tooManyRequestException.ts:10-13`
```typescript
if (!message['message']) {
  super(`Too Many Requests.`, HttpStatus.TOO_MANY_REQUESTS);
  return;
}
```
- **Purpose**: Handles object input without valid message property
- **Output**: Default "Too Many Requests." message
- **Status**: HTTP 429

#### 3. Structured Error Object
**Code**: `src/exceptions/http/tooManyRequestException.ts:14`
```typescript
super(HttpException.createBody(message), HttpStatus.TOO_MANY_REQUESTS);
```
- **Purpose**: Handles complex error objects with additional metadata
- **Output**: Full structured error response
- **Status**: HTTP 429

## Integration Points

### Related Components

#### 1. Rate Limiting System
**Integration**: `@nestjs/throttler` module
- **Location**: Global application middleware
- **Purpose**: Request rate limiting enforcement
- **Configuration**: Multi-tier throttling (second/minute/hour)

#### 2. Redis Storage
**Integration**: `@nest-lab/throttler-storage-redis`
- **Purpose**: Distributed rate limiting storage
- **Configuration**: Redis cluster support

#### 3. Exception Filters
**Integration**: NestJS global exception filters
- **Purpose**: HTTP error response formatting
- **Output**: Standardized API error responses

### Dependencies

#### Internal Dependencies
- **NestJS HttpException**: Base exception class
- **HttpStatus**: Standard HTTP status codes
- **Exception Filter Pipeline**: Error transformation

#### External Dependencies
- **@nestjs/common**: Core NestJS functionality
- **@nestjs/throttler**: Rate limiting implementation
- **Redis**: Distributed rate limiting storage

## Business Logic

### Rate Limiting Scenarios

#### 1. API Request Throttling
**Trigger**: Exceeding configured request limits
```typescript
// Configured limits (from PATTERNS.md):
// - 5 requests per second
// - 150 requests per minute  
// - 3000 requests per hour
```

**Usage Example:**
```typescript
if (requestCount > limit) {
  throw new TooManyRequestException('API rate limit exceeded');
}
```

#### 2. Search Endpoint Protection
**Special Case**: TongPlace search endpoints have skip conditions
```typescript
// From throttler configuration
skipIf: (context: ExecutionContext) => {
  const req = context.switchToHttp().getRequest();
  return req.url.includes('/search-tong-place');
}
```

#### 3. User-Specific Rate Limiting
**Scenario**: Per-user or per-IP rate limiting
```typescript
throw new TooManyRequestException({
  message: 'Temporary Not Found. cause locked.',
  status: 'temporary',
  userId: userUUID
});
```

### Error Response Formats

#### 1. Simple String Message
**Input**: `new TooManyRequestException('API limit exceeded')`
**Output**:
```json
{
  "statusCode": 429,
  "message": "Too Many Requests. API limit exceeded"
}
```

#### 2. Structured Error Object
**Input**: 
```typescript
new TooManyRequestException({
  message: 'Temporary Not Found. cause locked.',
  status: 'temporary'
})
```
**Output**:
```json
{
  "statusCode": 429,
  "message": "Temporary Not Found. cause locked.",
  "status": "temporary"
}
```

#### 3. Default Message
**Input**: `new TooManyRequestException({ invalidField: 'value' })`
**Output**:
```json
{
  "statusCode": 429,
  "message": "Too Many Requests."
}
```

## Usage Patterns

### Service Layer Integration
```typescript
@Injectable()
export class ApiThrottleService {
  async checkRateLimit(userId: string, endpoint: string): Promise<void> {
    const requestCount = await this.getRequestCount(userId, endpoint);
    const limit = this.getEndpointLimit(endpoint);
    
    if (requestCount >= limit) {
      throw new TooManyRequestException({
        message: 'Rate limit exceeded for endpoint',
        endpoint,
        retryAfter: await this.getRetryAfter(userId, endpoint)
      });
    }
  }
}
```

### Controller Integration
```typescript
@Controller('api/v1/contractors')
export class ContractorsController {
  @UseGuards(ThrottlerGuard)
  @Get()
  async findContractors() {
    // Controller logic
    // ThrottlerGuard automatically throws TooManyRequestException
  }
}
```

### Custom Throttle Implementation
```typescript
@Injectable()
export class CustomThrottleGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const isRateLimited = await this.checkCustomRateLimit(request);
    
    if (isRateLimited) {
      throw new TooManyRequestException({
        message: 'Custom rate limit exceeded',
        type: 'custom_throttle',
        retryAfter: 60
      });
    }
    
    return true;
  }
}
```

## Testing Implementation

### Test Coverage Analysis
**File**: `src/exceptions/http/TooManyRequestException.spec.ts`

#### Test Scenarios Covered:

1. **Basic Instantiation** (`TooManyRequestException.spec.ts:5-7`)
   - Verifies class is defined and exportable
   - Ensures proper module loading

2. **String Message Constructor** (`TooManyRequestException.spec.ts:8-19`)
   - Input: `'message'`
   - Expected: `'Too Many Requests. message'`
   - Status: `429`

3. **Object Message Constructor** (`TooManyRequestException.spec.ts:20-27`)
   - Input: `{ message: 'message' }`
   - Expected: `'message'` (without prefix)
   - Status: `429`

4. **Object without Message** (`TooManyRequestException.spec.ts:28-42`)
   - Input: `{ message: null }`
   - Expected: `'Too Many Requests.'`
   - Status: `429`

5. **Complex Error Object** (`TooManyRequestException.spec.ts:43-67`)
   - Input: Complex object with multiple properties
   - Expected: Full structured response preservation
   - Validates `getResponse()` method returns complete error body

### Test Quality Assessment
- **Coverage**: Comprehensive constructor testing
- **Edge Cases**: Handles null messages and complex objects
- **Inheritance**: Verifies proper HttpException inheritance
- **API Compliance**: Tests NestJS exception interface methods

## Security Considerations

### Rate Limiting Security
- **DDoS Protection**: Prevents denial of service attacks
- **Resource Protection**: Safeguards server resources
- **Fair Usage**: Ensures equitable API access

### Error Information Disclosure
- **Safe Error Messages**: Avoids exposing system internals
- **User-Friendly Responses**: Provides actionable error information
- **Logging**: Error details logged for monitoring without exposure

### Redis Security
- **Distributed Storage**: Enables cluster-wide rate limiting
- **Data Persistence**: Rate limit counters survive server restarts
- **Memory Management**: Automatic expiration of rate limit data

## Performance Considerations

### Exception Handling Overhead
- **Minimal Performance Impact**: Standard JavaScript exception handling
- **NestJS Integration**: Leverages framework's optimized exception pipeline
- **Memory Efficiency**: No additional memory allocation beyond standard exceptions

### Rate Limiting Performance
- **Redis Operations**: Fast in-memory lookups
- **Async Processing**: Non-blocking rate limit checks
- **Caching Strategy**: Efficient counter management

## Monitoring and Observability

### Error Tracking
```typescript
// Recommended logging pattern
@Catch(TooManyRequestException)
export class ThrottleExceptionFilter implements ExceptionFilter {
  catch(exception: TooManyRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    
    // Log for monitoring
    this.logger.warn('Rate limit exceeded', {
      ip: request.ip,
      endpoint: request.url,
      userAgent: request.headers['user-agent'],
      response: exception.getResponse()
    });
    
    return ctx.getResponse().status(429).json(exception.getResponse());
  }
}
```

### Metrics Collection
- **Request Count Tracking**: Monitor API usage patterns
- **Rate Limit Violations**: Track abuse attempts
- **Performance Impact**: Measure throttling effectiveness

## Configuration Integration

### Throttler Module Configuration
```typescript
// From application configuration
ThrottlerModule.forRootAsync({
  useFactory: async (configService: ConfigService) => {
    return {
      throttlers: [
        {
          name: 'second',
          limit: 5,
          ttl: 1000,
          blockDuration: 500,
          skipIf: (context: ExecutionContext) => {
            const req = context.switchToHttp().getRequest();
            return req.url.includes('/search-tong-place');
          },
        },
        // Additional throttler configurations...
      ],
      storage: new ThrottlerStorageRedisService(redisClient),
    };
  },
})
```

## Reconstruction Guidelines

### Dependencies Required
1. **Core Dependencies**
   - `@nestjs/common` (HttpException, HttpStatus)
   - `@nestjs/throttler` (Rate limiting)
   - TypeScript compiler

2. **Optional Dependencies**
   - `@nest-lab/throttler-storage-redis` (Distributed rate limiting)
   - Redis client (for distributed storage)

### Implementation Steps
1. Create `TooManyRequestException` class extending `HttpException`
2. Implement flexible constructor handling string/object messages
3. Configure throttler module with appropriate limits
4. Add exception filters for custom error handling
5. Integrate with Redis for distributed rate limiting

### Configuration Requirements
- **Rate Limits**: Define per-endpoint limits
- **Redis Configuration**: Setup distributed storage
- **Exception Filters**: Configure global error handling
- **Monitoring**: Setup logging and metrics collection

## Related Documentation
- `src/guard/` - Authentication and authorization guards
- `src/interceptors/` - Request/response interceptors  
- `src/middleware/` - Application middleware
- Rate limiting configuration in application modules

---

**File References:**
- `src/exceptions/http/tooManyRequestException.ts:3` - TooManyRequestException class
- `src/exceptions/http/tooManyRequestException.ts:5-9` - String message handling
- `src/exceptions/http/tooManyRequestException.ts:10-13` - Object message handling
- `src/exceptions/http/tooManyRequestException.ts:14` - Structured error handling
- `src/exceptions/http/TooManyRequestException.spec.ts:8-67` - Comprehensive test suite