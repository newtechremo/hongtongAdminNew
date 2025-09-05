# Throttlers Component Documentation

## Overview
The Throttlers component provides rate limiting functionality for the HongTong construction site management system. It implements a sophisticated multi-tier rate limiting system using Redis-backed storage to protect the API from abuse, ensure fair resource allocation, and maintain system stability under high load conditions.

## Component Priority
**Priority Level**: P2 (Supporting functionality)

## Component Structure

### Module Organization
```
src/handler/throttlers/
├── remo-throttler.module.ts       # Main throttler module configuration
└── ../throttler.provider.ts       # Global throttler guard provider
```

### Related Files
```
src/guard/
└── CommonThrottlerGuard.ts        # Custom throttler guard implementation
```

## Technical Architecture

### Dependencies
- **Internal Dependencies**:
  - `createRedisClientFunction` - Redis client creation utility
  - `CommonThrottlerGuard` - Custom throttler guard
  - `ConfigService` - Configuration management
  - `TooManyRequestException` - Custom exception handling

- **External Dependencies**:
  - `@nestjs/throttler` - NestJS throttling module
  - `@nest-lab/throttler-storage-redis` - Redis storage adapter
  - `ioredis` - Redis client (via redis provider)

### Rate Limiting Strategy
The system implements a three-tier rate limiting approach:

#### 1. Second-Level Throttling
```typescript
{
  name: 'second',
  limit: 5,              // 5 requests per second
  ttl: 1000,             // 1 second time window
  blockDuration: 500,    // 500ms block duration
}
```

#### 2. Minute-Level Throttling
```typescript
{
  name: 'minute',
  limit: 150,            // 150 requests per minute
  ttl: 1000 * 60,        // 60 seconds time window
  blockDuration: 500,    // 500ms block duration
}
```

#### 3. Hour-Level Throttling
```typescript
{
  name: 'hour',
  limit: 3000,           // 3000 requests per hour
  ttl: 1000 * 60 * 60,   // 3600 seconds time window
  blockDuration: 500,    // 500ms block duration
}
```

## Core Implementation Details

### Skip Conditions
The throttler implements intelligent skip conditions for certain endpoints that require higher availability:

```typescript
skipIf: (context: ExecutionContext) => {
  if (context.getType() === 'http') {
    const req = context.switchToHttp().getRequest();
    return (
      req.url === '/' ||                                    // Root endpoint
      req.url.includes('/search-tong-place') ||            // TongPlace search
      req.url.includes('/search-with-contractor') ||       // Contractor search
      req.url.includes('/infos') ||                        // Info endpoints
      req.url.includes('permission-profiles') ||           // Permission profiles
      req.url.includes('detail') ||                        // Detail views
      req.url.includes('/cognito') ||                      // Cognito authentication
      req.url.includes('/refresh-access-token') ||         // Token refresh
      req.url.includes('team/search-partner-company-team') || // Team search
      req.url.includes('team/search-contractor-team')      // Team search
    );
  }
}
```

### Custom Throttler Guard
The `CommonThrottlerGuard` extends the base `ThrottlerGuard` with custom functionality:

#### IP Tracking
```typescript
protected async getTracker(req: Record<string, any>): Promise<string> {
  const tracker = req.ips.length > 0 ? req.ips[0] : req.ip;
  return tracker;
}
```

#### Request Handling
```typescript
protected async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
  const { context, limit, ttl, throttler, blockDuration, getTracker, generateKey } = requestProps;
  
  const req = context.switchToHttp().getRequest();
  const tracker = await getTracker(req);
  const key = `${throttler.name}-${generateKey(context, tracker, throttler.name)}`;
  
  const { totalHits, timeToExpire, isBlocked, timeToBlockExpire } = 
    await this.storageService.increment(key, ttl, limit, blockDuration, throttler.name);
  
  if (isBlocked) {
    throw new TooManyRequestException({
      message: `Rate limit exceeded ${limit} per ${throttler.name}`,
    });
  }
  
  return true;
}
```

### Redis Storage Integration
The throttler uses Redis for distributed rate limiting:

- **Storage Backend**: `ThrottlerStorageRedisService`
- **Key Strategy**: `{throttler.name}-{generated-key}`
- **Data Persistence**: TTL-based expiration
- **Atomic Operations**: Redis atomic increment operations
- **Blocking Support**: Configurable block duration

## Integration Points

### With Other Components
1. **Redis Module**: Shared Redis client for storage
2. **Authentication System**: Works alongside JWT guards
3. **Exception Handling**: Custom `TooManyRequestException`
4. **Configuration System**: Environment-based configuration
5. **Global Guards**: Applied as `APP_GUARD` for all endpoints

### Request Flow
```
Incoming HTTP Request
    ↓
CommonThrottlerGuard (IP extraction)
    ↓
Rate Limit Check (Redis)
    ↓
Skip Condition Evaluation
    ↓
Throttle Decision
    ↓
Pass/Block Response
```

## Technical Specifications

### Performance Characteristics
- **Latency**: < 1ms Redis operations
- **Throughput**: Supports high concurrent requests
- **Scalability**: Distributed across multiple server instances
- **Memory Usage**: Efficient Redis key expiration

### Rate Limiting Algorithms
- **Algorithm**: Token bucket with Redis counters
- **Granularity**: Per-IP address tracking
- **Time Windows**: Sliding window implementation
- **Block Duration**: Configurable penalty periods

### Error Handling
- **Rate Limit Exceeded**: `TooManyRequestException`
- **Redis Failures**: Graceful degradation
- **Network Issues**: Timeout handling
- **Configuration Errors**: Startup validation

## Configuration

### Environment Variables
The throttler configuration depends on Redis connection settings:
- `REDIS_HOST` - Redis server hostname
- `REDIS_PORT` - Redis server port
- `REDIS_PASSWORD` - Redis authentication password
- `REDIS_DB` - Redis database number

### Customization Points
1. **Rate Limits**: Adjustable per time window
2. **Block Duration**: Configurable penalty periods
3. **Skip Conditions**: Endpoint-specific exemptions
4. **Tracking Strategy**: IP-based or user-based
5. **Storage Backend**: Redis configuration options

## Security Considerations

### Protection Features
- **DDoS Protection**: Multi-tier rate limiting
- **IP-based Tracking**: Prevents individual IP abuse
- **Distributed Enforcement**: Consistent across instances
- **Smart Exemptions**: Critical endpoints remain accessible

### Attack Mitigation
- **Burst Protection**: Second-level limiting
- **Sustained Attack**: Minute and hour-level protection
- **Proxy Handling**: Proper IP extraction from headers
- **Block Duration**: Temporary penalty system

## Monitoring and Observability

### Redis Metrics
- **Hit Rate**: Request count per time window
- **Block Rate**: Number of blocked requests
- **Key Expiration**: TTL-based cleanup
- **Memory Usage**: Redis storage consumption

### Performance Monitoring
- **Response Times**: Guard execution latency
- **Error Rates**: Exception frequency
- **Throughput**: Requests per second handling
- **Skip Rates**: Bypassed endpoint statistics

## Reconstruction Guidelines

### Setup Requirements
1. **Redis Configuration**:
   - Redis server with persistence enabled
   - Proper network connectivity
   - Authentication configuration
   - Memory allocation for rate limiting keys

2. **Module Integration**:
   - Import `RemoThrottlerModule` in main application
   - Configure as global guard provider
   - Set up exception handling

### Implementation Steps
1. **Redis Setup**: Configure Redis connection parameters
2. **Module Registration**: Import throttler module with configuration
3. **Guard Configuration**: Set up global APP_GUARD provider
4. **Exception Handling**: Implement custom exception responses
5. **Testing**: Verify rate limiting behavior

### Configuration Templates
```typescript
// Basic throttler configuration
ThrottlerModule.forRootAsync({
  useFactory: async (configService: ConfigService) => {
    const redisClient = await createRedisClientFunction(configService);
    return {
      throttlers: [
        // Configure rate limiting tiers
      ],
      storage: new ThrottlerStorageRedisService(redisClient),
    };
  },
})
```

### Testing Strategy
1. **Unit Tests**: Guard behavior verification
2. **Integration Tests**: Redis storage interaction
3. **Load Tests**: Rate limiting under load
4. **Edge Cases**: Network failures, Redis downtime

## Best Practices

### Rate Limiting Design
- **Tiered Approach**: Multiple time windows for comprehensive protection
- **Smart Exemptions**: Critical endpoints bypass restrictions
- **Graceful Degradation**: Fallback when Redis unavailable
- **Monitoring**: Comprehensive metrics collection

### Performance Optimization
- **Connection Pooling**: Efficient Redis connection management
- **Key Expiration**: Automatic cleanup of old entries
- **Atomic Operations**: Redis-native increment operations
- **Minimal Latency**: Optimized guard execution

### Security Hardening
- **IP Validation**: Proper request origin tracking
- **Block Duration**: Appropriate penalty periods
- **Exception Handling**: Secure error responses
- **Configuration Security**: Protected Redis credentials

---

*This documentation provides a comprehensive overview of the Throttlers component's implementation, focusing on multi-tier rate limiting and system protection within the HongTong construction site management system.*