# System Health & Connectivity Endpoints

## Overview
The HongTong construction workforce management platform provides two fundamental system health endpoints that enable comprehensive infrastructure monitoring, load balancing, and uptime verification for a platform serving 625,000+ construction workers across South Korea.

## Endpoint Architecture

### Health Check Hierarchy
```
System Health Architecture
├── Basic Connectivity Layer
│   └── GET / (Root Connectivity Test)
│       ├── Primary connectivity verification
│       ├── Load balancer health checks
│       └── Service discovery integration
│
├── Versioned API Health Layer  
│   └── GET /v1 (Versioned Health Check)
│       ├── API version-specific health
│       ├── Enhanced monitoring capabilities
│       └── Feature-level availability testing
│
└── Deep System Health Layer
    ├── StatusMiddleware Integration
    ├── Database Connectivity (MySQL)
    ├── Redis Connection Verification
    └── External Service Dependencies
```

## Endpoint Specifications

| Endpoint | Purpose | Response | Monitoring Use Case |
|----------|---------|----------|-------------------|
| `GET /` | Basic connectivity test | `"Hello World! Count0"` | Primary health check, service discovery |
| `GET /v1` | Versioned API health | `"Hello World! Count1"` | API-specific monitoring, feature validation |

## Documentation Index

### 📋 Core Health Endpoints
- **[GET / - Root System Connectivity Test](./GET-root-system-connectivity-test.md)**
  - Basic connectivity verification
  - Load balancer health checks
  - Emergency connectivity testing
  - Infrastructure bootstrap validation

- **[GET /v1 - System Health Check (Versioned)](./GET-v1-system-health-check.md)**  
  - API version-specific health monitoring
  - Enhanced system status verification
  - Versioned endpoint availability testing
  - Advanced monitoring integration

## Infrastructure Integration Patterns

### Load Balancer Configuration
```yaml
# Multi-tier health check strategy
HealthChecks:
  Primary:
    Path: '/'           # Basic connectivity
    Interval: 15s
    Timeout: 3s
    HealthyThreshold: 2
    
  Secondary:
    Path: '/v1'         # API-specific health
    Interval: 30s
    Timeout: 5s
    HealthyThreshold: 2
```

### Kubernetes Health Probes
```yaml
# Pod health configuration
spec:
  containers:
  - name: hongtong-api
    readinessProbe:     # Basic connectivity
      httpGet:
        path: /
        port: 3000
      initialDelaySeconds: 5
      periodSeconds: 5
      
    livenessProbe:      # API health verification
      httpGet:
        path: /v1
        port: 3000
      initialDelaySeconds: 30
      periodSeconds: 10
```

## Monitoring Strategy

### Tier-Based Monitoring Approach
1. **Tier 1 - Basic Connectivity** (`GET /`)
   - High-frequency monitoring (every 5-15 seconds)
   - Immediate alerting on failure
   - Used for failover decisions
   - Primary service discovery health check

2. **Tier 2 - API Health** (`GET /v1`)
   - Medium-frequency monitoring (every 30-60 seconds)
   - API version-specific availability
   - Feature-level health verification
   - Deployment health validation

3. **Tier 3 - Deep Health** (StatusMiddleware)
   - Database connectivity verification
   - External service dependency checks
   - Business logic validation
   - Operational status monitoring

### Monitoring Tools Integration

#### Prometheus Configuration
```yaml
# Prometheus scrape configuration
scrape_configs:
  - job_name: 'hongtong-basic-health'
    static_configs:
      - targets: ['api.hongtong.com:443']
    metrics_path: /
    scrape_interval: 15s
    
  - job_name: 'hongtong-api-health'  
    static_configs:
      - targets: ['api.hongtong.com:443']
    metrics_path: /v1
    scrape_interval: 30s
```

#### Datadog Synthetic Tests
```json
{
  "tests": [
    {
      "name": "HongTong Basic Connectivity",
      "url": "https://api.hongtong.com/",
      "method": "GET",
      "expected_status": 200,
      "expected_body": "Hello World! Count0",
      "frequency": 60,
      "locations": ["aws:ap-northeast-1", "aws:ap-northeast-2"]
    },
    {
      "name": "HongTong API v1 Health",
      "url": "https://api.hongtong.com/v1", 
      "method": "GET",
      "expected_status": 200,
      "expected_body": "Hello World! Count1",
      "frequency": 300,
      "locations": ["aws:ap-northeast-1", "aws:ap-northeast-2"]
    }
  ]
}
```

## System Dependencies & Architecture

### Application Layer Dependencies
```typescript
// Dependency injection structure
@Controller({ version: '1' })  // Versioned controller
export class AppController {
  constructor(
    @Inject(REDIS) private readonly redisClient: Redis,
    private readonly appService: AppService,
  ) {}
}

@Controller()  // Default/root controller
export class AppDefaultController {
  constructor(
    @Inject(REDIS) private readonly redisClient: Redis,
    private readonly appService: AppService,
  ) {}
}
```

### Middleware Integration
Both endpoints are processed through:
- **LoggerMiddleware**: Request/response logging
- **StatusMiddleware**: System operational status checking
- **Global Throttling**: Rate limiting protection

### Infrastructure Dependencies
- **NestJS Application Context**: Core framework initialization
- **Redis Connection Pool**: Caching and session management
- **TypeORM Database Pool**: MySQL connection management
- **HTTP Server**: Express.js server binding

## Performance Benchmarks

### Response Time Expectations
| Endpoint | Target (95th) | Maximum (99th) | Monitoring Timeout |
|----------|---------------|----------------|-------------------|
| `GET /` | < 50ms | < 200ms | 3 seconds |
| `GET /v1` | < 100ms | < 500ms | 5 seconds |

### Throughput Capabilities
- **Basic Connectivity (`/`)**: 500+ QPS
- **Versioned Health (`/v1`)**: 100+ QPS
- **Concurrent Connections**: High concurrency support
- **Resource Usage**: Minimal CPU/memory footprint

## Security Considerations

### Public Endpoint Security
- **No Authentication Required**: Intentionally public for health checking
- **Minimal Information Disclosure**: Only basic availability confirmation
- **Rate Limiting**: Global throttling prevents abuse
- **Request Logging**: Full audit trail via LoggerMiddleware

### Security Monitoring
- **Access Pattern Analysis**: Monitor for unusual request patterns
- **Geographic Monitoring**: Track access origins for security analysis
- **Response Time Analysis**: Detect potential security threats via timing
- **Error Rate Monitoring**: Alert on unusual error patterns

## Operational Procedures

### Deployment Health Verification
```bash
#!/bin/bash
# Deployment health check sequence
echo "Verifying deployment health..."

# 1. Basic connectivity test
if ! curl -sf https://api.hongtong.com/ > /dev/null; then
    echo "❌ Basic connectivity failed"
    exit 1
fi

# 2. API version health test  
if ! curl -sf https://api.hongtong.com/v1 > /dev/null; then
    echo "❌ API v1 health failed"
    exit 1
fi

echo "✅ Deployment health verification passed"
```

### Incident Response Procedures
1. **Check Basic Connectivity** (`GET /`) - Determines service availability
2. **Check API Health** (`GET /v1`) - Confirms API layer functionality  
3. **Review System Status** - Check StatusMiddleware for operational issues
4. **Verify Dependencies** - Test Redis, database, and external services

### Maintenance Mode Procedures
During planned maintenance:
- Health endpoints may return 503 Service Unavailable
- Load balancers should route traffic to healthy instances
- Monitoring systems should expect temporary failures
- Recovery verification should test both endpoints

## Best Practices

### Monitoring Configuration
1. **Redundant Monitoring**: Use both endpoints for comprehensive coverage
2. **Geographic Distribution**: Monitor from multiple regions
3. **Alert Tuning**: Different alert thresholds for each tier
4. **Baseline Establishment**: Monitor normal patterns for anomaly detection

### Infrastructure Integration
1. **Load Balancer Strategy**: Use `/` for primary health, `/v1` for secondary
2. **Container Orchestration**: Configure appropriate probes for each endpoint
3. **CI/CD Integration**: Include both endpoints in deployment verification
4. **Disaster Recovery**: Test both endpoints during recovery procedures

### Development Guidelines
1. **Response Consistency**: Maintain exact response formats
2. **Performance Optimization**: Keep response times minimal
3. **Error Handling**: Ensure proper HTTP status codes
4. **Logging Standards**: Maintain comprehensive request logging

## Troubleshooting Quick Reference

### Common Issues Matrix
| Issue | Root Endpoint | Versioned Endpoint | Likely Cause |
|-------|---------------|-------------------|--------------|
| Both failing | ❌ | ❌ | Application/infrastructure failure |
| Root OK, v1 failing | ✅ | ❌ | API versioning or routing issue |
| Both slow | 🐌 | 🐌 | Resource contention or performance issue |
| Intermittent failures | ⚠️ | ⚠️ | Load balancer or network connectivity |

### Emergency Commands
```bash
# Quick health assessment
curl -w "Root: %{http_code} (%{time_total}s)\n" -sf https://api.hongtong.com/
curl -w "v1: %{http_code} (%{time_total}s)\n" -sf https://api.hongtong.com/v1

# Detailed connectivity test
curl -v https://api.hongtong.com/ 2>&1 | grep -E "(HTTP|Connected|timeout)"
```

## Future Enhancements

### Planned Improvements
- **Health Check Response Enrichment**: Add system metrics to responses
- **Circuit Breaker Integration**: Implement health-based circuit breaking
- **Advanced Monitoring**: Add application-specific health indicators
- **Multi-Region Health**: Geographic health status reporting

This comprehensive health check system ensures the reliability and availability of the HongTong construction workforce management platform, providing critical infrastructure monitoring capabilities for supporting 625,000+ construction workers across South Korea.