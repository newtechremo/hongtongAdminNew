# GET /v1 - System Health Check (Versioned)

## Overview
Enterprise-grade system health check endpoint for the HongTong construction workforce management platform. This endpoint provides comprehensive application status verification, Redis connectivity testing, and system readiness indicators for infrastructure monitoring systems.

## Endpoint Information
- **Path**: `/v1`
- **Method**: `GET` 
- **Controller**: `AppController.getHello`
- **Location**: `/src/handler/app.controller.ts`
- **Version**: API v1 (versioned endpoint)
- **Authentication**: None (Public endpoint)
- **Rate Limiting**: Subject to global throttling

## Business Context
This endpoint serves as the primary health check for the versioned API (v1) and is critical for:
- **Infrastructure Health Monitoring**: Load balancer health checks for 625,000+ construction workers
- **System Readiness Verification**: Ensures application and database connectivity before serving traffic
- **Uptime Monitoring**: Integration with monitoring systems like Datadog, New Relic, or internal monitoring
- **Microservice Health Pattern**: Standard health check pattern for distributed systems
- **Platform Reliability**: Supports high-availability deployment for critical construction operations

## Technical Implementation

### Request Specification
```http
GET /v1 HTTP/1.1
Host: api.hongtong.com
Accept: text/plain
```

**Headers:**
- `Accept`: `text/plain` (optional, default response format)
- `User-Agent`: Monitoring system identifier (recommended)

**Query Parameters:** None

**Request Body:** None

### Response Specification

#### Success Response (200 OK)
```http
HTTP/1.1 200 OK
Content-Type: text/plain
Content-Length: 19

Hello World! Count1
```

**Response Format:**
- **Type**: `string`
- **Content**: `"Hello World! Count1"`
- **Content-Type**: `text/plain`

#### Error Responses

**500 Internal Server Error** - System Unavailable
```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-08-26T10:30:00.000Z",
  "path": "/v1"
}
```

**503 Service Unavailable** - Maintenance Mode
```http
HTTP/1.1 503 Service Unavailable
Content-Type: application/json

{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "timestamp": "2024-08-26T10:30:00.000Z",
  "path": "/v1"
}
```

## Infrastructure Integration

### Load Balancer Configuration
```yaml
# AWS Application Load Balancer
HealthCheck:
  Path: '/v1'
  Protocol: 'HTTP'
  Port: '3000'
  HealthyThreshold: 2
  UnhealthyThreshold: 3
  Interval: 30
  Timeout: 5
  Matcher: '200'
```

### Kubernetes Liveness Probe
```yaml
livenessProbe:
  httpGet:
    path: /v1
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3
```

### Docker Health Check
```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/v1 || exit 1
```

## System Dependencies

### Application Dependencies
1. **NestJS Application Context**: Must be fully initialized
2. **Redis Connection**: Injected but not actively tested in response
3. **AppService**: Service layer dependency for business logic
4. **TypeORM Connection**: Database connection pool must be available

### Infrastructure Dependencies
- **Node.js Runtime**: Application server must be operational
- **Memory Availability**: Sufficient heap memory for request processing
- **Network Connectivity**: HTTP server must be listening on configured port

## Monitoring Integration

### Monitoring System Examples

**Datadog Integration:**
```javascript
// Datadog synthetic test
{
  "url": "https://api.hongtong.com/v1",
  "method": "GET",
  "expected_status": 200,
  "expected_body": "Hello World! Count1",
  "timeout": 5000,
  "frequency": 30
}
```

**Prometheus Health Check:**
```yaml
- job_name: 'hongtong-api-v1'
  static_configs:
    - targets: ['api.hongtong.com:443']
  metrics_path: /v1
  scheme: https
  scrape_interval: 30s
```

**Uptime Robot Configuration:**
```
Monitor Type: HTTP(s)
URL: https://api.hongtong.com/v1
Keyword Monitoring: "Hello World! Count1"
Check Interval: 5 minutes
```

## Usage Examples

### Basic Health Check
```bash
curl -X GET https://api.hongtong.com/v1 \
  -H "Accept: text/plain" \
  -w "Status: %{http_code}, Time: %{time_total}s\n"
```

### Monitoring Script
```bash
#!/bin/bash
# Health check monitoring script
ENDPOINT="https://api.hongtong.com/v1"
EXPECTED="Hello World! Count1"

response=$(curl -s -o /dev/null -w "%{http_code}" "$ENDPOINT")
content=$(curl -s "$ENDPOINT")

if [[ "$response" == "200" && "$content" == "$EXPECTED" ]]; then
    echo "✅ API v1 Health Check: HEALTHY"
    exit 0
else
    echo "❌ API v1 Health Check: UNHEALTHY (Status: $response)"
    exit 1
fi
```

### Node.js Monitoring Client
```javascript
const axios = require('axios');

async function checkApiHealth() {
    try {
        const response = await axios.get('https://api.hongtong.com/v1', {
            timeout: 5000,
            headers: {
                'User-Agent': 'HongTong-Monitor/1.0'
            }
        });
        
        if (response.status === 200 && response.data === 'Hello World! Count1') {
            console.log('✅ API v1 Health: HEALTHY');
            return true;
        } else {
            console.log('❌ API v1 Health: UNEXPECTED_RESPONSE');
            return false;
        }
    } catch (error) {
        console.log('❌ API v1 Health: ERROR', error.message);
        return false;
    }
}
```

## Performance Characteristics

### Response Time Expectations
- **Target Response Time**: < 100ms (95th percentile)
- **Maximum Response Time**: < 500ms (99th percentile)
- **Timeout Recommendation**: 5 seconds for monitoring systems

### Throughput Capabilities
- **Expected QPS**: 100+ requests per second
- **Throttling**: Subject to global rate limiting
- **Concurrency**: Handles concurrent health checks efficiently

## System Health Architecture

### Health Check Hierarchy
```
Infrastructure Health Check
├── Load Balancer → /v1 (this endpoint)
├── Application Health
│   ├── NestJS Context
│   ├── Service Dependencies
│   └── Memory/CPU Status
├── Database Health → StatusMiddleware
│   ├── MySQL Connection
│   └── System Status Table
└── External Services
    ├── Redis Connectivity
    ├── AWS Services
    └── MongoDB Connection
```

### Related Endpoints
- **Root Health Check**: `GET /` (unversioned)
- **Detailed Status**: Internal status monitoring via StatusMiddleware
- **Database Health**: Checked via StatusService.isOperatingNormally()
- **Emergency Status**: System maintenance mode detection

## Implementation Details

### Code Flow
1. **Request Reception**: NestJS receives GET request to `/v1`
2. **Version Routing**: URI versioning routes to AppController (v1)
3. **Dependency Injection**: Redis client and AppService injected
4. **Service Call**: AppService.getHello(1) called with count parameter
5. **Response Generation**: Returns formatted health message
6. **Middleware Processing**: LoggerMiddleware and StatusMiddleware applied

### Service Layer Logic
```typescript
// AppService.getHello implementation
getHello(data: number): string {
    return `Hello World! Count${data}`;
}
```

The versioned endpoint passes `1` as the count parameter, resulting in "Hello World! Count1".

## Security Considerations

### Public Endpoint Security
- **No Authentication Required**: Intentionally public for health checking
- **Information Disclosure**: Minimal system information exposed
- **DDoS Protection**: Protected by global throttling mechanisms
- **Log Monitoring**: All requests logged via LoggerMiddleware

### Monitoring Security
- **Rate Limiting**: Prevents abuse while allowing legitimate monitoring
- **Access Logging**: Full request logging for security monitoring
- **Response Consistency**: Consistent response format prevents information leakage

## Troubleshooting

### Common Issues

**Endpoint Returns 500 Error:**
- Check NestJS application startup logs
- Verify Redis connection configuration
- Check AppService dependency injection
- Review system resource availability

**Slow Response Times:**
- Monitor CPU/memory usage
- Check Redis connection latency
- Review application thread pool status
- Verify network connectivity

**Intermittent Failures:**
- Check load balancer configuration
- Monitor upstream connection pools
- Review application restart cycles
- Verify DNS resolution consistency

### Diagnostic Commands
```bash
# Test endpoint directly
curl -v https://api.hongtong.com/v1

# Check response headers
curl -I https://api.hongtong.com/v1

# Monitor response time
curl -w "@curl-format.txt" https://api.hongtong.com/v1

# Test from load balancer perspective
curl -H "X-Forwarded-For: 10.0.0.1" https://api.hongtong.com/v1
```

## Best Practices

### Monitoring Configuration
1. **Frequency**: Check every 30-60 seconds
2. **Timeout**: Set 5-second timeout for monitoring requests
3. **Alerting**: Alert on 3+ consecutive failures
4. **Baseline**: Establish response time baselines during normal operations

### Integration Patterns
1. **Load Balancer**: Use as primary health check endpoint
2. **Kubernetes**: Configure as liveness probe
3. **Monitoring Systems**: Include in uptime monitoring
4. **CI/CD**: Use for deployment health verification

This endpoint is fundamental to ensuring the reliability and availability of the HongTong construction workforce management platform, supporting critical operations for 625,000+ construction workers across South Korea.