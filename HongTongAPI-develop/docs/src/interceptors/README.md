# Interceptors Component Documentation

## Component Overview

**Path**: `./src/interceptors`  
**Type**: FOLDER  
**Priority**: P0 (Critical Infrastructure)  
**Purpose**: Request/response processing interceptors for timeout management and automatic token refresh

The `interceptors` component implements NestJS's interceptor pattern to provide cross-cutting concerns including request timeout management and automatic token refresh functionality. These interceptors operate in the request/response pipeline to enhance API reliability and user experience.

## Architecture and Structure

### Technical Architecture
- **Framework**: NestJS Interceptor pattern with RxJS
- **Pattern**: Aspect-Oriented Programming (AOP) for cross-cutting concerns
- **Reactive Programming**: RxJS operators for stream processing
- **Integration Points**: Guards, services, and response transformation

### Directory Structure
```
src/interceptors/
├── global.timeout.interceptor.ts    # Request timeout management with API-specific rules
├── tokenInterceptor.ts              # Automatic token refresh and injection
├── timeout.interceptor.spec.ts      # Timeout interceptor tests
└── tokenInterceptor.spec.ts         # Token interceptor tests
```

## Core Implementation Details

### 1. TimeoutInterceptor (`global.timeout.interceptor.ts`)

**Purpose**: Provides intelligent request timeout management with API-specific timeout configurations to prevent long-running requests from degrading system performance.

**Key Features**:
- **API-Specific Timeouts**: Different timeout values based on endpoint type
- **Intelligent URL Detection**: Automatic timeout selection based on request URL patterns
- **Error Transformation**: Converts timeout errors to proper HTTP exceptions
- **Performance Monitoring**: Logs timeout events for system monitoring

**Timeout Configuration Matrix**:
```typescript
static AI_AIP_TIMEOUT_MS = 1000 * 5;      // 5 seconds for AI APIs
static COMMON_API_TIMEOUT_MS = 1000 * 5;   // 5 seconds for general APIs  
static ADMIN_API_TIMEOUT_MS = 1000 * 60;   // 60 seconds for admin APIs
```

**URL Pattern Detection**:
- **AI APIs**: URLs containing `/ai-apis` or `/tong-places` routes
- **Admin APIs**: URLs starting with `/v1/admins`
- **Common APIs**: All other endpoints (default)

**Implementation Flow**:
```typescript
intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
  // 1. Extract request URL from context
  // 2. Determine API type (AI, Admin, or Common)
  // 3. Select appropriate timeout value
  // 4. Apply timeout operator to request stream
  // 5. Catch and transform timeout errors
  // 6. Log timeout events for monitoring
}
```

**Error Handling**:
```typescript
catchError((err) => {
  if (err instanceof TimeoutError) {
    this.logger.error(err, TimeoutInterceptor.name);
    return throwError(() => new RequestTimeoutException());
  }
  return throwError(() => err);
})
```

### 2. TokenInterceptor (`tokenInterceptor.ts`)

**Purpose**: Automatically refreshes and injects new authentication tokens into API responses to maintain seamless user authentication without requiring explicit refresh requests.

**Key Features**:
- **Automatic Token Refresh**: Generates new tokens for authenticated users
- **Response Enhancement**: Injects tokens into existing response data
- **Transparent Operation**: Works with any controller response format
- **Error Preservation**: Maintains original error handling behavior

**Implementation Flow**:
```typescript
async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
  // 1. Extract authenticated user UUID from request context
  // 2. Generate new access and refresh tokens via UsersService
  // 3. Process original controller response
  // 4. Merge tokens with original response data
  // 5. Return enhanced response with new tokens
}
```

**Response Transformation**:
```typescript
return next.handle().pipe(
  map((data) => {
    return {
      ...data,           // Original controller response
      accessToken,       // Fresh access token
      refreshToken,      // Fresh refresh token
    };
  }),
);
```

**User Context Extraction**:
```typescript
const userUUID = req.decodedToken.user.user.uuid;
```
*Note: Requires prior authentication guard execution to populate `decodedToken`*

## Dependencies

### Internal Dependencies
- `../logger/RemoLogger`: Structured logging for timeout events
- `../handler/users/users.service`: Token generation service
- `../constants/ProvideConstants`: Dependency injection constants
- `../settings/QuotaManager`: Resource enumeration for URL matching

### External Dependencies
- `@nestjs/common`: Core NestJS interceptor interfaces and exceptions
- `rxjs`: Reactive programming operators (timeout, catchError, map)
- `rxjs/operators`: Stream transformation operators

## Business Logic and Rules

### Timeout Management Rules

1. **AI API Timeout (5 seconds)**:
   - Applied to: `/ai-apis/*` and `/tong-places/*` endpoints
   - Rationale: AI processing and TongPlace operations may involve complex calculations
   - Use case: Document analysis, risk assessment, AI-powered recommendations

2. **Admin API Timeout (60 seconds)**:
   - Applied to: `/v1/admins/*` endpoints
   - Rationale: Admin operations may involve bulk data processing, reporting, or system maintenance
   - Use case: User management, system configuration, data exports

3. **Common API Timeout (5 seconds)**:
   - Applied to: All other endpoints (default)
   - Rationale: Standard CRUD operations should complete quickly
   - Use case: Authentication, basic data retrieval, simple updates

### Token Refresh Strategy

1. **Automatic Refresh Triggers**:
   - Applied to authenticated endpoints using TokenInterceptor
   - Triggered on successful API responses
   - Maintains user session without explicit refresh requests

2. **Token Generation**:
   - Creates new access token with updated permissions
   - Creates new refresh token for future authentication
   - Preserves user context and roles

3. **Response Integration**:
   - Merges tokens with original response data
   - Maintains response format compatibility
   - Preserves all original response fields

## Integration Points

### 1. Global Application Integration

**Timeout Interceptor Registration**:
```typescript
// In app.module.ts or main.ts
app.useGlobalInterceptors(new TimeoutInterceptor(logger, httpServer));
```

**Per-Controller Integration**:
```typescript
@UseInterceptors(TokenInterceptor)
@Controller('users')
export class UsersController {
  // Controller methods automatically get token refresh
}
```

### 2. Guard Chain Integration

**Execution Order**:
```
Request → Guards → Interceptors (pre) → Controller → Interceptors (post) → Response
```

**Token Interceptor Requirements**:
- Must be used after authentication guards
- Requires `decodedToken` in request context
- Works with any authorization guard output

### 3. Error Handling Integration

**Timeout Error Flow**:
```
TimeoutError → RequestTimeoutException → Global Exception Filter → Client Response
```

**Token Error Flow**:
```
Token Generation Error → Original Error Propagation → Standard Error Handling
```

## Technical Specifications

### RxJS Stream Processing

**Timeout Implementation**:
```typescript
return next.handle().pipe(
  timeout(timeoutValue),           // Apply timeout to stream
  catchError(this.handleError),   // Transform timeout errors
);
```

**Response Transformation**:
```typescript
return next.handle().pipe(
  map((data) => ({            // Transform response data
    ...data,                  // Preserve original fields
    accessToken,              // Add new access token
    refreshToken,             // Add new refresh token
  })),
);
```

### Performance Characteristics

**Timeout Interceptor**:
- **Overhead**: Minimal (RxJS operator application)
- **Memory Usage**: Low (stream processing)
- **CPU Impact**: Negligible (URL pattern matching)

**Token Interceptor**:
- **Overhead**: Moderate (database query for token generation)
- **Memory Usage**: Low (token string generation)
- **CPU Impact**: Low (JWT signing operations)

### Error Response Format

**Timeout Errors**:
```typescript
{
  statusCode: 408,
  message: "Request Timeout",
  error: "Request Timeout"
}
```

**Token Generation Errors**:
- Propagates original service errors
- No additional error transformation
- Maintains existing error handling patterns

## Security Considerations

### Timeout Security
- **DoS Protection**: Prevents long-running requests from consuming resources
- **Resource Management**: Limits request processing time
- **Performance Security**: Maintains system responsiveness

### Token Security
- **Fresh Token Generation**: Reduces token age and exposure risk
- **Automatic Rotation**: Implements token rotation best practices
- **Context Preservation**: Maintains user permissions and roles

### Error Information Security
- **Minimal Exposure**: Timeout errors don't reveal internal details
- **Consistent Responses**: Standard HTTP timeout response format
- **No Sensitive Data**: Error messages contain no user or system information

## Performance Optimization

### Timeout Optimization
- **URL Pattern Caching**: Consider caching URL pattern matches
- **Selective Application**: Apply only to relevant endpoints
- **Configurable Timeouts**: Environment-based timeout configuration

### Token Optimization
- **Selective Usage**: Apply only to endpoints requiring token refresh
- **Batch Operations**: Consider batching token operations
- **Caching Strategy**: Implement token generation caching if needed

## Reconstruction Guidelines

### Adding New Timeout Rules

1. **Define New Timeout Constants**:
```typescript
static NEW_API_TIMEOUT_MS = 1000 * 30;  // 30 seconds
```

2. **Add URL Pattern Detection**:
```typescript
const isNewAPI = url && url.includes('/new-api-pattern');
```

3. **Update Timeout Selection Logic**:
```typescript
const timeOutMilliseconds = isNewAPI
  ? TimeoutInterceptor.NEW_API_TIMEOUT_MS
  : existingLogic;
```

### Creating New Interceptors

1. **Implement NestInterceptor Interface**:
```typescript
@Injectable()
export class CustomInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Pre-processing logic
    return next.handle().pipe(
      // Post-processing operators
    );
  }
}
```

2. **Add Dependency Injection**:
```typescript
constructor(
  @Inject(SERVICE_TOKEN)
  private readonly service: SomeService,
) {}
```

3. **Implement Error Handling**:
```typescript
catchError((error) => {
  // Custom error transformation
  return throwError(() => transformedError);
})
```

### Best Practices

1. **Interceptor Ordering**: Consider execution order when applying multiple interceptors
2. **Error Preservation**: Don't swallow errors unless specifically handling them
3. **Performance Impact**: Minimize processing time in interceptors
4. **Type Safety**: Use TypeScript interfaces for request/response typing
5. **Testing**: Comprehensive test coverage for error scenarios

### Configuration Management

**Environment Variables**:
```typescript
// Consider making timeouts configurable
static AI_AIP_TIMEOUT_MS = parseInt(process.env.AI_API_TIMEOUT) || 5000;
static COMMON_API_TIMEOUT_MS = parseInt(process.env.COMMON_API_TIMEOUT) || 5000;
static ADMIN_API_TIMEOUT_MS = parseInt(process.env.ADMIN_API_TIMEOUT) || 60000;
```

**Registration Patterns**:
```typescript
// Global registration
app.useGlobalInterceptors(new InterceptorClass(...dependencies));

// Module-level registration
@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: InterceptorClass,
    },
  ],
})

// Controller-level registration
@UseInterceptors(InterceptorClass)
@Controller()
```

## Testing Strategy

### Unit Testing
- **Timeout Behavior**: Test various timeout scenarios
- **Token Generation**: Mock service dependencies
- **Error Handling**: Verify error transformation logic
- **URL Pattern Matching**: Test different URL patterns

### Integration Testing
- **End-to-End Flow**: Test complete request/response cycle
- **Guard Integration**: Verify compatibility with authentication guards
- **Service Integration**: Test token service interaction

### Performance Testing
- **Timeout Accuracy**: Verify timeout values are respected
- **Response Time Impact**: Measure interceptor overhead
- **Concurrent Request Handling**: Test under load

## Monitoring and Observability

### Metrics Collection
- **Timeout Frequency**: Track timeout occurrence rates
- **API Performance**: Monitor request duration by API type
- **Token Generation**: Track token refresh frequency

### Logging Strategy
- **Timeout Events**: Log when requests timeout with context
- **Token Refresh**: Log token generation events (without sensitive data)
- **Error Patterns**: Monitor for timeout patterns indicating issues

### Alerts and Monitoring
- **High Timeout Rates**: Alert on excessive timeout frequency
- **Token Generation Failures**: Monitor token service health
- **Performance Degradation**: Track response time trends

---

**Integration with System Architecture**: This interceptor component implements the cross-cutting concerns strategy outlined in the system patterns, providing timeout management and token refresh functionality across all 67 business domain modules. It serves as a critical reliability and user experience enhancement layer in the request/response pipeline.

✅ **Created documentation**: `./docs/src/interceptors/README.md`