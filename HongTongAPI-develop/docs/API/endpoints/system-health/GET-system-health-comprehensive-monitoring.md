# GET /v1/system-health/comprehensive-monitoring - System Health and Performance Monitoring

## Overview

Provides comprehensive system health monitoring, performance metrics, and operational status across all system components. This endpoint delivers real-time infrastructure health, application performance indicators, database status, external service connectivity, and system capacity utilization for operational monitoring and incident response.

**Key Features:**
- Real-time system health monitoring
- Application performance metrics (APM)
- Database connection and performance status
- External service dependency monitoring
- Infrastructure resource utilization
- API endpoint health and response time tracking
- Queue system and background job monitoring
- Security event monitoring and alerting
- Capacity planning and resource forecasting
- Incident detection and automated alerting

**Business Context:**
- DevOps and infrastructure monitoring
- System reliability and uptime assurance
- Performance optimization and capacity planning
- Incident response and troubleshooting support
- Service level agreement (SLA) monitoring
- Proactive system maintenance and scaling decisions

## Technical Specification

**Endpoint:** `GET /v1/system-health/comprehensive-monitoring`  
**Method:** `GET`  
**Authentication:** Bearer Token (JWTUserGuard + System Admin roles)  
**Authorization:** System Admin, DevOps, or Infrastructure roles  
**Rate Limiting:** High frequency monitoring allowed  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `includeMetrics` | string[] | No | Metric categories to include (see Metric Categories) |
| `timeRange` | string | No | Historical data range: `1h`, `24h`, `7d`, `30d` (default: `1h`) |
| `includeHistory` | boolean | No | Include historical trend data (default: false) |
| `alertsOnly` | boolean | No | Return only components with alerts (default: false) |
| `detailed` | boolean | No | Include detailed component metrics (default: false) |
| `format` | string | No | Response format: `json`, `prometheus`, `grafana` (default: `json`) |

#### Metric Categories
- `system` - CPU, memory, disk, network metrics
- `application` - Application performance and response times
- `database` - Database connection pools and query performance
- `external` - External service connectivity and response times
- `security` - Security events and authentication metrics
- `queues` - Background job queues and processing status
- `apis` - API endpoint health and performance metrics

## Response Schema

### Success Response (200 OK)
```json
{
  "statusCode": 200,
  "message": "System health data retrieved successfully",
  "data": {
    "systemOverview": {
      "timestamp": "2024-01-20T10:30:00.000Z",
      "overallHealth": "healthy",
      "uptime": "15d 7h 23m 45s",
      "version": "1.4.2",
      "environment": "production",
      "alertCount": {
        "critical": 0,
        "warning": 2,
        "info": 5
      },
      "performanceScore": 94.7
    },
    "systemMetrics": {
      "cpu": {
        "usage": 23.4,
        "cores": 16,
        "loadAverage": [0.45, 0.52, 0.48],
        "status": "healthy",
        "threshold": {
          "warning": 70,
          "critical": 90
        }
      },
      "memory": {
        "total": 68719476736,
        "used": 24159428608,
        "free": 44560048128,
        "usage": 35.1,
        "status": "healthy",
        "threshold": {
          "warning": 80,
          "critical": 95
        }
      },
      "disk": {
        "volumes": [
          {
            "path": "/",
            "total": 536870912000,
            "used": 128849018880,
            "free": 408021893120,
            "usage": 24.0,
            "status": "healthy"
          },
          {
            "path": "/data",
            "total": 2199023255552,
            "used": 1649267441664,
            "free": 549755813888,
            "usage": 75.0,
            "status": "warning"
          }
        ]
      },
      "network": {
        "interfaces": [
          {
            "name": "eth0",
            "bytesIn": 2847593625472,
            "bytesOut": 1849372846592,
            "packetsIn": 18493728,
            "packetsOut": 14738592,
            "errors": 0,
            "status": "healthy"
          }
        ]
      }
    },
    "applicationMetrics": {
      "performance": {
        "responseTime": {
          "average": 145.7,
          "p50": 89.2,
          "p95": 347.8,
          "p99": 1247.3,
          "status": "healthy"
        },
        "throughput": {
          "requestsPerSecond": 847.3,
          "peakRps": 1247.8,
          "status": "healthy"
        },
        "errorRates": {
          "total": 0.23,
          "4xx": 0.18,
          "5xx": 0.05,
          "status": "healthy"
        }
      },
      "nodeJS": {
        "version": "18.17.1",
        "heapUsed": 234881024,
        "heapTotal": 402653184,
        "heapUtilization": 58.3,
        "eventLoopLag": 2.47,
        "gcPauseDuration": 15.23,
        "status": "healthy"
      },
      "nestJS": {
        "activeConnections": 347,
        "totalRequests": 28475936,
        "averageMemoryPerRequest": 0.847,
        "moduleLoadTime": 2847,
        "status": "healthy"
      }
    },
    "databaseMetrics": {
      "mysql": {
        "connectionPool": {
          "active": 23,
          "idle": 7,
          "total": 30,
          "utilization": 76.7,
          "status": "healthy"
        },
        "performance": {
          "averageQueryTime": 47.3,
          "slowQueries": 12,
          "queriesPerSecond": 284.7,
          "replicationLag": 0.24,
          "status": "healthy"
        },
        "storage": {
          "totalSize": "145.7GB",
          "indexSize": "23.4GB",
          "dataSize": "122.3GB",
          "freeSpace": "87.3GB",
          "status": "healthy"
        }
      },
      "mongodb": {
        "connectionPool": {
          "active": 15,
          "idle": 5,
          "total": 20,
          "utilization": 75.0,
          "status": "healthy"
        },
        "performance": {
          "averageOperationTime": 23.7,
          "operationsPerSecond": 147.8,
          "currentConnections": 47,
          "status": "healthy"
        },
        "storage": {
          "totalSize": "67.4GB",
          "dataSize": "52.8GB",
          "indexSize": "14.6GB",
          "status": "healthy"
        }
      },
      "redis": {
        "memory": {
          "used": 1073741824,
          "peak": 1258291200,
          "total": 8589934592,
          "utilization": 12.5,
          "status": "healthy"
        },
        "performance": {
          "operationsPerSecond": 15847.3,
          "averageResponseTime": 0.34,
          "hitRate": 94.7,
          "status": "healthy"
        },
        "connections": {
          "current": 127,
          "total": 1000,
          "utilization": 12.7,
          "status": "healthy"
        }
      }
    },
    "externalServices": {
      "aws": {
        "s3": {
          "status": "healthy",
          "responseTime": 89.4,
          "lastCheck": "2024-01-20T10:29:45.000Z",
          "errorRate": 0.0
        },
        "ses": {
          "status": "healthy",
          "responseTime": 156.7,
          "lastCheck": "2024-01-20T10:29:50.000Z",
          "emailsSent": 2847,
          "deliveryRate": 99.2
        },
        "cognito": {
          "status": "healthy",
          "responseTime": 234.8,
          "lastCheck": "2024-01-20T10:29:55.000Z",
          "authenticationRate": 98.7
        }
      },
      "fcm": {
        "status": "healthy",
        "responseTime": 187.3,
        "lastCheck": "2024-01-20T10:29:40.000Z",
        "messagesDelivered": 8947,
        "deliveryRate": 97.4
      },
      "tossPayments": {
        "status": "healthy",
        "responseTime": 345.7,
        "lastCheck": "2024-01-20T10:29:35.000Z",
        "transactionSuccess": 99.1,
        "averageProcessingTime": 2847.3
      }
    },
    "queueMetrics": {
      "attendanceProcessing": {
        "status": "healthy",
        "pending": 23,
        "processing": 5,
        "completed": 28473,
        "failed": 12,
        "averageProcessingTime": 2.34,
        "throughput": 847.3
      },
      "fcmNotifications": {
        "status": "healthy",
        "pending": 47,
        "processing": 8,
        "completed": 89473,
        "failed": 34,
        "averageProcessingTime": 0.89,
        "throughput": 2847.3
      },
      "paymentProcessing": {
        "status": "healthy",
        "pending": 5,
        "processing": 2,
        "completed": 8947,
        "failed": 3,
        "averageProcessingTime": 5.67,
        "throughput": 234.7
      },
      "userRemoval": {
        "status": "healthy",
        "pending": 0,
        "processing": 0,
        "completed": 347,
        "failed": 0,
        "averageProcessingTime": 15.34,
        "throughput": 12.7
      }
    },
    "apiEndpointMetrics": {
      "healthiest": [
        {
          "endpoint": "GET /v1/users/profiles",
          "averageResponseTime": 23.4,
          "throughput": 847.3,
          "errorRate": 0.01,
          "status": "excellent"
        },
        {
          "endpoint": "GET /v1/tong-places/accessible-with-infos",
          "averageResponseTime": 89.7,
          "throughput": 234.8,
          "errorRate": 0.02,
          "status": "excellent"
        }
      ],
      "slowest": [
        {
          "endpoint": "GET /v1/business-intelligence/dashboard-analytics",
          "averageResponseTime": 2847.3,
          "throughput": 12.3,
          "errorRate": 0.05,
          "status": "warning",
          "recommendation": "Consider caching strategy"
        },
        {
          "endpoint": "POST /v1/tong-places/",
          "averageResponseTime": 1534.7,
          "throughput": 45.7,
          "errorRate": 0.12,
          "status": "warning",
          "recommendation": "Optimize file upload process"
        }
      ],
      "errors": [
        {
          "endpoint": "PATCH /v1/documents/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId",
          "errorRate": 2.34,
          "status": "critical",
          "errors": [
            {"type": "ValidationError", "count": 23, "percentage": 67.6},
            {"type": "DatabaseTimeout", "count": 11, "percentage": 32.4}
          ]
        }
      ]
    },
    "securityMetrics": {
      "authentication": {
        "successfulLogins": 28473,
        "failedLogins": 347,
        "successRate": 98.8,
        "bruteForceAttempts": 12,
        "status": "healthy"
      },
      "authorization": {
        "accessDenials": 234,
        "privilegeEscalations": 0,
        "suspiciousActivity": 5,
        "status": "healthy"
      },
      "threats": {
        "blockedIPs": 23,
        "suspiciousRequests": 89,
        "sqlInjectionAttempts": 0,
        "xssAttempts": 2,
        "status": "healthy"
      }
    },
    "alerts": [
      {
        "level": "warning",
        "component": "system",
        "metric": "disk",
        "message": "/data volume utilization at 75%",
        "value": 75.0,
        "threshold": 70.0,
        "timestamp": "2024-01-20T10:25:00.000Z",
        "action": "Consider disk cleanup or expansion"
      },
      {
        "level": "warning",
        "component": "api",
        "metric": "response_time",
        "message": "Business Intelligence API response time elevated",
        "value": 2847.3,
        "threshold": 2000.0,
        "timestamp": "2024-01-20T10:22:00.000Z",
        "action": "Investigate query optimization opportunities"
      }
    ],
    "recommendations": [
      {
        "category": "Performance",
        "priority": "medium",
        "recommendation": "Implement Redis caching for Business Intelligence queries",
        "expectedImpact": "50-70% reduction in response times",
        "effort": "medium"
      },
      {
        "category": "Capacity",
        "priority": "high",
        "recommendation": "Plan storage expansion for /data volume",
        "expectedImpact": "Prevent storage-related outages",
        "effort": "low"
      },
      {
        "category": "Security",
        "priority": "low",
        "recommendation": "Review and update rate limiting for sensitive endpoints",
        "expectedImpact": "Enhanced DDoS protection",
        "effort": "low"
      }
    ]
  }
}
```

### Error Responses

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

**403 Forbidden**
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for system health monitoring",
  "error": "Forbidden"
}
```

**503 Service Unavailable**
```json
{
  "statusCode": 503,
  "message": "Health monitoring service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Authentication & Authorization
- JWT token validation with system administrator permissions
- Role-based access control for infrastructure monitoring
- Audit logging for all health monitoring access

### 2. Metric Collection & Aggregation
- **System Metrics**: CPU, memory, disk, network utilization
- **Application Metrics**: Response times, throughput, error rates
- **Database Metrics**: Connection pools, query performance, storage
- **External Services**: Connectivity, response times, success rates
- **Security Metrics**: Authentication events, threat detection

### 3. Health Status Evaluation
- Threshold-based health status calculation
- Multi-dimensional health scoring algorithm
- Alert generation and severity classification
- Performance trend analysis and anomaly detection

### 4. Recommendation Engine
- Automated performance optimization suggestions
- Capacity planning recommendations
- Security enhancement suggestions
- Cost optimization opportunities

## Usage Examples

### Example 1: Basic Health Check
```bash
curl -X GET "https://api.tongpeople.com/v1/system-health/comprehensive-monitoring" \
  -H "Authorization: Bearer <admin_jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 2: Detailed Performance Monitoring
```bash
curl -X GET "https://api.tongpeople.com/v1/system-health/comprehensive-monitoring?includeMetrics=system,application,database&detailed=true&includeHistory=true&timeRange=24h" \
  -H "Authorization: Bearer <admin_jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 3: JavaScript Monitoring Dashboard
```javascript
class SystemHealthMonitor {
  constructor(apiBaseUrl, authToken) {
    this.apiBaseUrl = apiBaseUrl;
    this.authToken = authToken;
    this.alertThresholds = {
      cpu: 80,
      memory: 85,
      disk: 80,
      responseTime: 1000,
      errorRate: 1.0
    };
  }
  
  async getSystemHealth(options = {}) {
    const {
      includeMetrics = ['system', 'application', 'database'],
      timeRange = '1h',
      detailed = true,
      alertsOnly = false
    } = options;
    
    const queryParams = new URLSearchParams();
    includeMetrics.forEach(metric => queryParams.append('includeMetrics', metric));
    queryParams.append('timeRange', timeRange);
    queryParams.append('detailed', detailed.toString());
    queryParams.append('alertsOnly', alertsOnly.toString());
    
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/v1/system-health/comprehensive-monitoring?${queryParams}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.authToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Health monitoring failed: ${response.status} ${response.statusText}`);
      }
      
      return await response.json();
      
    } catch (error) {
      console.error('System health monitoring error:', error);
      throw error;
    }
  }
  
  async startHealthMonitoring(intervalMs = 30000) {
    console.log('Starting system health monitoring...');
    
    const monitor = async () => {
      try {
        const health = await this.getSystemHealth();
        this.processHealthData(health.data);
        
        // Check for critical alerts
        const criticalAlerts = health.data.alerts?.filter(
          alert => alert.level === 'critical'
        );
        
        if (criticalAlerts.length > 0) {
          this.handleCriticalAlerts(criticalAlerts);
        }
        
      } catch (error) {
        console.error('Health monitoring cycle failed:', error);
      }
    };
    
    // Initial check
    await monitor();
    
    // Set up recurring monitoring
    return setInterval(monitor, intervalMs);
  }
  
  processHealthData(healthData) {
    const { systemOverview, systemMetrics, applicationMetrics, alerts } = healthData;
    
    console.log(`System Health: ${systemOverview.overallHealth}`);
    console.log(`Performance Score: ${systemOverview.performanceScore}%`);
    console.log(`Uptime: ${systemOverview.uptime}`);
    
    // Check system resource utilization
    if (systemMetrics.cpu.usage > this.alertThresholds.cpu) {
      console.warn(`High CPU usage: ${systemMetrics.cpu.usage}%`);
    }
    
    if (systemMetrics.memory.usage > this.alertThresholds.memory) {
      console.warn(`High memory usage: ${systemMetrics.memory.usage}%`);
    }
    
    // Check disk usage
    systemMetrics.disk.volumes.forEach(volume => {
      if (volume.usage > this.alertThresholds.disk) {
        console.warn(`High disk usage on ${volume.path}: ${volume.usage}%`);
      }
    });
    
    // Check application performance
    const avgResponseTime = applicationMetrics.performance.responseTime.average;
    if (avgResponseTime > this.alertThresholds.responseTime) {
      console.warn(`High response time: ${avgResponseTime}ms`);
    }
    
    const errorRate = applicationMetrics.performance.errorRates.total;
    if (errorRate > this.alertThresholds.errorRate) {
      console.warn(`High error rate: ${errorRate}%`);
    }
    
    // Log alerts
    alerts.forEach(alert => {
      console.log(`[${alert.level.toUpperCase()}] ${alert.component}: ${alert.message}`);
    });
  }
  
  handleCriticalAlerts(alerts) {
    console.error('CRITICAL ALERTS DETECTED:');
    alerts.forEach(alert => {
      console.error(`- ${alert.component}: ${alert.message}`);
      console.error(`  Action required: ${alert.action}`);
    });
    
    // Integration with alerting systems (Slack, PagerDuty, etc.)
    this.sendCriticalAlertNotification(alerts);
  }
  
  async sendCriticalAlertNotification(alerts) {
    // Implementation for external alerting systems
    // This could integrate with Slack webhooks, PagerDuty, email, etc.
    console.log('Sending critical alert notifications...');
  }
  
  async generateHealthReport(timeRange = '24h') {
    const health = await this.getSystemHealth({
      timeRange,
      detailed: true,
      includeHistory: true,
      includeMetrics: ['system', 'application', 'database', 'external', 'security']
    });
    
    const report = {
      timestamp: new Date().toISOString(),
      overallHealth: health.data.systemOverview.overallHealth,
      performanceScore: health.data.systemOverview.performanceScore,
      uptime: health.data.systemOverview.uptime,
      keyMetrics: {
        cpuUsage: health.data.systemMetrics.cpu.usage,
        memoryUsage: health.data.systemMetrics.memory.usage,
        avgResponseTime: health.data.applicationMetrics.performance.responseTime.average,
        errorRate: health.data.applicationMetrics.performance.errorRates.total,
        dbQueryTime: health.data.databaseMetrics.mysql.performance.averageQueryTime
      },
      alerts: health.data.alerts,
      recommendations: health.data.recommendations
    };
    
    return report;
  }
}

// Usage examples
const healthMonitor = new SystemHealthMonitor('https://api.tongpeople.com', 'admin_token');

// Start continuous monitoring
const monitoringId = await healthMonitor.startHealthMonitoring(30000); // Check every 30 seconds

// Generate daily health report
const dailyReport = await healthMonitor.generateHealthReport('24h');
console.log('Daily Health Report:', dailyReport);

// Stop monitoring
clearInterval(monitoringId);
```

## Integration Notes

### Related APIs
- `GET /v1/status/system-health-check` - Basic health check endpoint
- `GET /v1/system/connectivity-test` - Network connectivity testing
- `GET /v1/admins/dau` - User activity metrics for system load analysis

### Monitoring Stack Integration
- **Prometheus**: Metrics export in Prometheus format
- **Grafana**: Dashboard integration and visualization
- **Alertmanager**: Alert routing and management
- **ELK Stack**: Log aggregation and analysis integration

### Alerting Integration
- **PagerDuty**: Critical incident escalation
- **Slack**: Real-time alert notifications
- **Email**: Scheduled health reports and critical alerts
- **SMS**: Emergency critical system alerts

### Infrastructure Monitoring
- **CloudWatch**: AWS infrastructure monitoring integration
- **DataDog**: Application performance monitoring
- **New Relic**: Full-stack observability platform
- **Custom Dashboards**: Internal monitoring dashboard integration

This comprehensive System Health API provides complete visibility into system performance, enabling proactive monitoring, rapid incident response, and informed infrastructure decisions.