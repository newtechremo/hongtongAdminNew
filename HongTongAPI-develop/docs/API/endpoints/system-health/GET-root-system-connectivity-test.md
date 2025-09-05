# GET / - Root System Connectivity Test

## Overview
Primary system connectivity endpoint for the HongTong construction workforce management platform. This unversioned root endpoint provides basic application availability testing and serves as the foundational health check for infrastructure components, load balancers, and monitoring systems.

## Endpoint Information
- **Path**: `/`
- **Method**: `GET`
- **Controller**: `AppDefaultController.getHello`
- **Location**: `/src/handler/app.default.controller.ts`
- **Version**: Unversioned (default/root)
- **Authentication**: None (Public endpoint)
- **Rate Limiting**: Subject to global throttling

## Business Context
This endpoint serves as the most basic connectivity test for the platform and is essential for:
- **Basic Connectivity Verification**: Primary endpoint for testing if the service is reachable
- **Load Balancer Health Checks**: Simplest health check for infrastructure routing decisions
- **Service Discovery**: Basic service availability indication for microservice architecture
- **Platform Bootstrapping**: First endpoint checked during system initialization
- **Emergency Connectivity**: Fallback health check when versioned endpoints may be unavailable

## Technical Implementation

### Request Specification
```http
GET / HTTP/1.1
Host: api.hongtong.com
Accept: text/plain
```

**Headers:**
- `Accept`: `text/plain` (optional, default response format)
- `User-Agent`: Client/monitoring system identifier (recommended)

**Query Parameters:** None

**Request Body:** None

### Response Specification

#### Success Response (200 OK)
```http
HTTP/1.1 200 OK
Content-Type: text/plain
Content-Length: 19

Hello World! Count0
```

**Response Format:**
- **Type**: `string`
- **Content**: `"Hello World! Count0"`
- **Content-Type**: `text/plain`

#### Error Responses

**500 Internal Server Error** - Application Failure
```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-08-26T10:30:00.000Z",
  "path": "/"
}
```

**503 Service Unavailable** - System Maintenance
```http
HTTP/1.1 503 Service Unavailable
Content-Type: application/json

{
  "statusCode": 503,
  "message": "Service temporarily unavailable - maintenance mode",
  "timestamp": "2024-08-26T10:30:00.000Z",
  "path": "/"
}
```

## Infrastructure Integration

### Primary Load Balancer Configuration
```yaml
# AWS Application Load Balancer - Primary Health Check
HealthCheck:
  Path: '/'
  Protocol: 'HTTP'
  Port: '3000'
  HealthyThreshold: 2
  UnhealthyThreshold: 2
  Interval: 15
  Timeout: 3
  Matcher: '200'
```

### Kubernetes Readiness Probe
```yaml
readinessProbe:
  httpGet:
    path: /
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 2
```

### Basic Docker Health Check
```dockerfile
HEALTHCHECK --interval=15s --timeout=3s --start-period=3s --retries=2 \
  CMD curl -f http://localhost:3000/ || exit 1
```

## System Dependencies

### Minimal Dependencies
1. **NestJS Application Context**: Basic application initialization
2. **HTTP Server**: Express/NestJS HTTP listener
3. **AppService**: Core service dependency
4. **Redis Connection**: Injected but not actively used in response

### Infrastructure Requirements
- **Node.js Runtime**: Basic JavaScript runtime availability
- **Network Stack**: HTTP server listening capability
- **Memory Access**: Minimal memory allocation for request processing

## Monitoring Integration

### Basic Connectivity Monitoring

**Simple HTTP Monitor:**
```bash
# Basic connectivity test
curl -f http://api.hongtong.com/ || echo "Service DOWN"
```

**Nagios Check:**
```bash
#!/bin/bash
# check_hongtong_root.sh
response=$(curl -s -o /dev/null -w "%{http_code}" "http://api.hongtong.com/")
if [ "$response" = "200" ]; then
    echo "OK - Root endpoint responding"
    exit 0
else
    echo "CRITICAL - Root endpoint failed (HTTP $response)"
    exit 2
fi
```

**Zabbix HTTP Item:**
```json
{
  "name": "HongTong Root Connectivity",
  "type": "HTTP agent",
  "url": "https://api.hongtong.com/",
  "timeout": "3s",
  "status_codes": "200",
  "required": "Hello World! Count0"
}
```

## Usage Examples

### Basic Connectivity Test
```bash
curl -X GET https://api.hongtong.com/ \
  -H "Accept: text/plain" \
  -w "HTTP Status: %{http_code}, Response Time: %{time_total}s\n"
```

### Quick Service Check
```bash
#!/bin/bash
# Quick service availability check
if curl -sf https://api.hongtong.com/ > /dev/null; then
    echo "✅ HongTong API: ONLINE"
else
    echo "❌ HongTong API: OFFLINE"
fi
```

### Python Connectivity Monitor
```python
import requests
import sys

def check_root_connectivity():
    try:
        response = requests.get('https://api.hongtong.com/', timeout=3)
        
        if response.status_code == 200 and response.text == 'Hello World! Count0':
            print("✅ Root Connectivity: OK")
            return True
        else:
            print(f"❌ Root Connectivity: FAILED (Status: {response.status_code})")
            return False
            
    except requests.RequestException as e:
        print(f"❌ Root Connectivity: ERROR ({e})")
        return False

if __name__ == "__main__":
    sys.exit(0 if check_root_connectivity() else 1)
```

### PowerShell Health Check
```powershell
# Windows PowerShell health check
try {
    $response = Invoke-WebRequest -Uri "https://api.hongtong.com/" -TimeoutSec 3
    if ($response.StatusCode -eq 200 -and $response.Content -eq "Hello World! Count0") {
        Write-Host "✅ Root Health Check: PASSED" -ForegroundColor Green
    } else {
        Write-Host "❌ Root Health Check: FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Root Health Check: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}
```

## Performance Characteristics

### Response Time Expectations
- **Target Response Time**: < 50ms (95th percentile)
- **Maximum Response Time**: < 200ms (99th percentile)
- **Timeout Recommendation**: 3 seconds for basic connectivity tests

### Throughput Capabilities
- **Expected QPS**: 500+ requests per second (lightweight endpoint)
- **Concurrency**: High concurrency support due to minimal processing
- **Resource Usage**: Minimal CPU and memory footprint

## System Architecture Integration

### Health Check Tier Structure
```
Basic Connectivity (this endpoint)
├── Root Path: / 
│   ├── Application Bootstrap
│   ├── HTTP Server Availability
│   └── Basic Service Response
├── Versioned Health: /v1
│   ├── API Version Specific
│   └── Feature-level Health
└── Detailed Monitoring
    ├── Database Connectivity
    ├── External Service Health
    └── Business Logic Validation
```

### Related System Components
- **Versioned Health Check**: `GET /v1` for API-specific health
- **Status Middleware**: System-wide operational status checking
- **Redis Health**: Connection validation (injected but not tested)
- **Database Health**: Deeper system health via StatusService

## Implementation Details

### Code Execution Flow
1. **Request Reception**: NestJS receives GET request to root path `/`
2. **Default Controller Routing**: Routes to AppDefaultController (unversioned)
3. **Service Injection**: AppService and Redis client injected into controller
4. **Synchronous Service Call**: AppService.getHello(0) executed with count=0
5. **Response Generation**: Returns "Hello World! Count0"
6. **Middleware Processing**: Minimal middleware overhead for basic connectivity

### Service Implementation
```typescript
// AppDefaultController implementation difference
getHello(): string {
    return this.appService.getHello(0); // Note: count=0 for root endpoint
}

// vs versioned endpoint
async getHello(): Promise<string> {
    return this.appService.getHello(parseInt('1', 10)); // count=1 for v1
}
```

### Response Differentiation
- **Root Endpoint (`/`)**: Returns `"Hello World! Count0"`
- **Versioned Endpoint (`/v1`)**: Returns `"Hello World! Count1"`

## Security Considerations

### Public Accessibility
- **No Authentication**: Deliberately public for connectivity testing
- **Minimal Information Exposure**: Only basic availability confirmation
- **Rate Limiting**: Protected by global throttling to prevent abuse
- **Request Logging**: All requests logged via LoggerMiddleware

### Security Monitoring
- **Access Pattern Analysis**: Monitor for unusual access patterns
- **Response Time Monitoring**: Detect potential attacks via response degradation
- **Geographic Access**: Monitor access patterns for security analysis

## Troubleshooting Guide

### Common Connectivity Issues

**Service Unreachable (Connection Refused):**
- Verify Node.js process is running
- Check HTTP server binding (port 3000)
- Verify firewall/security group settings
- Test local connectivity: `curl localhost:3000/`

**HTTP 500 Internal Server Error:**
- Check application startup logs
- Verify AppService dependency injection
- Check for uncaught exceptions in service layer
- Monitor system resource availability

**Slow Response Times:**
- Monitor CPU usage and memory pressure
- Check for blocking operations in request path
- Verify network connectivity and DNS resolution
- Review application performance profiling

### Diagnostic Commands
```bash
# Test local connectivity
curl -v http://localhost:3000/

# Test with specific headers
curl -H "User-Agent: HealthCheck/1.0" https://api.hongtong.com/

# Monitor response timing
time curl https://api.hongtong.com/

# Test through proxy/load balancer
curl -H "X-Forwarded-For: 192.168.1.1" https://api.hongtong.com/
```

## Best Practices

### Monitoring Configuration
1. **High Frequency**: Check every 5-15 seconds for basic connectivity
2. **Low Timeout**: Use 3-second timeout for quick failure detection
3. **Immediate Alerting**: Alert on first failure for critical connectivity
4. **Baseline Establishment**: Monitor normal response times for anomaly detection

### Infrastructure Integration
1. **Primary Health Check**: Use as the first-line health check
2. **Failover Logic**: Implement as connectivity fallback test
3. **Service Discovery**: Include in service registry health checks
4. **Bootstrap Verification**: First endpoint to test during deployment

### Operational Patterns
```bash
# Pre-deployment connectivity verification
curl -f https://api.hongtong.com/ && echo "Ready for deployment"

# Post-deployment smoke test
sleep 10 && curl -f https://api.hongtong.com/ && echo "Deployment successful"

# Rolling deployment health check
for i in {1..10}; do curl -sf https://api.hongtong.com/ || exit 1; sleep 1; done
```

## Emergency Response

### Service Recovery Verification
When recovering from system outages, this endpoint serves as the first indicator of service restoration:

```bash
#!/bin/bash
# Emergency recovery verification
echo "Testing basic connectivity recovery..."
while ! curl -sf https://api.hongtong.com/ > /dev/null; do
    echo "Service not yet available... retrying in 5s"
    sleep 5
done
echo "✅ Basic connectivity restored!"
```

### Incident Response Integration
- **First Response**: Always test root connectivity first
- **Escalation Trigger**: Root connectivity failure indicates critical system issues
- **Recovery Validation**: Confirm root connectivity before declaring recovery

This endpoint represents the foundational connectivity layer for the HongTong platform, ensuring basic service availability for critical construction workforce management operations serving 625,000+ workers.