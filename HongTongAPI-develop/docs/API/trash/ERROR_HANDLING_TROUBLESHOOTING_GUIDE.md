# Error Handling and Troubleshooting Guide

## Overview

This comprehensive guide provides error handling patterns, troubleshooting procedures, and operational guidance for all integration components of the HongTong construction management platform, ensuring reliable operation and rapid problem resolution.

## Table of Contents
1. [Error Handling Architecture](#error-handling-architecture)
2. [Service-Specific Error Patterns](#service-specific-error-patterns)
3. [Common Integration Issues](#common-integration-issues)
4. [Monitoring and Alerting](#monitoring-and-alerting)
5. [Troubleshooting Procedures](#troubleshooting-procedures)
6. [Recovery Strategies](#recovery-strategies)
7. [Performance Debugging](#performance-debugging)
8. [Operational Runbooks](#operational-runbooks)

## Error Handling Architecture

### Global Exception Handling Strategy

```typescript
// Centralized error handling infrastructure
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: RemoLogger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorInfo = this.classifyError(exception);
    
    // Log error with context
    this.logger.error('Global exception caught', {
      error: errorInfo,
      request: {
        method: request.method,
        url: request.url,
        userAgent: request.headers['user-agent'],
        userId: request.user?.uuid,
      },
      timestamp: new Date().toISOString(),
    });

    // Send appropriate response
    response.status(errorInfo.statusCode).json({
      statusCode: errorInfo.statusCode,
      message: errorInfo.message,
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId: this.generateCorrelationId(),
    });
  }

  private classifyError(exception: unknown): ErrorClassification {
    if (exception instanceof HttpException) {
      return {
        statusCode: exception.getStatus(),
        message: exception.message,
        type: 'HTTP_EXCEPTION',
        severity: this.determineSeverity(exception.getStatus())
      };
    }

    if (exception instanceof QueryFailedError) {
      return {
        statusCode: 500,
        message: 'Database operation failed',
        type: 'DATABASE_ERROR',
        severity: 'HIGH',
        originalError: exception.message
      };
    }

    if (exception instanceof AxiosError) {
      return {
        statusCode: exception.response?.status || 500,
        message: 'External service error',
        type: 'EXTERNAL_SERVICE_ERROR',
        severity: 'MEDIUM',
        service: this.identifyService(exception.config?.url)
      };
    }

    // Unknown error
    return {
      statusCode: 500,
      message: 'Internal server error',
      type: 'UNKNOWN_ERROR',
      severity: 'CRITICAL',
      originalError: String(exception)
    };
  }
}
```

### Error Response Standardization

```typescript
// Standardized error responses
export class ErrorResponseBuilder {
  static buildValidationError(errors: ValidationError[]): StandardErrorResponse {
    return {
      statusCode: 400,
      message: 'Validation failed',
      type: 'VALIDATION_ERROR',
      details: errors.map(error => ({
        field: error.property,
        constraints: error.constraints,
        value: error.value
      })),
      timestamp: new Date().toISOString()
    };
  }

  static buildDatabaseError(error: QueryFailedError): StandardErrorResponse {
    // Classify database errors
    if (error.message.includes('Duplicate entry')) {
      return {
        statusCode: 409,
        message: 'Resource already exists',
        type: 'DUPLICATE_RESOURCE',
        code: 'RESOURCE_CONFLICT'
      };
    }

    if (error.message.includes('Foreign key constraint')) {
      return {
        statusCode: 400,
        message: 'Invalid reference to related resource',
        type: 'FOREIGN_KEY_ERROR',
        code: 'INVALID_REFERENCE'
      };
    }

    return {
      statusCode: 500,
      message: 'Database operation failed',
      type: 'DATABASE_ERROR',
      code: 'DB_OPERATION_FAILED'
    };
  }

  static buildExternalServiceError(
    service: string, 
    error: AxiosError
  ): StandardErrorResponse {
    return {
      statusCode: error.response?.status || 503,
      message: `${service} service unavailable`,
      type: 'EXTERNAL_SERVICE_ERROR',
      service,
      upstreamError: {
        status: error.response?.status,
        message: error.message,
        data: error.response?.data
      }
    };
  }
}
```

## Service-Specific Error Patterns

### AWS Services Error Handling

```typescript
// S3 Error Handling
export class S3ErrorHandler {
  static handle(error: any): never {
    switch (error.name) {
      case 'NoSuchBucket':
        throw new BadRequestException({
          message: 'Storage bucket not found',
          code: 'S3_BUCKET_NOT_FOUND',
          action: 'Verify bucket configuration'
        });

      case 'AccessDenied':
        throw new ForbiddenException({
          message: 'Insufficient storage permissions',
          code: 'S3_ACCESS_DENIED',
          action: 'Check IAM permissions'
        });

      case 'EntityTooLarge':
        throw new BadRequestException({
          message: 'File too large for upload',
          code: 'S3_FILE_TOO_LARGE',
          limit: '50MB'
        });

      case 'SlowDown':
        throw new TooManyRequestsException({
          message: 'Storage service rate limited',
          code: 'S3_RATE_LIMITED',
          retryAfter: 5
        });

      default:
        throw new InternalServerErrorException({
          message: 'Storage service error',
          code: 'S3_UNKNOWN_ERROR',
          originalError: error.message
        });
    }
  }
}

// SES Error Handling
export class SESErrorHandler {
  static handle(error: any): never {
    switch (error.name) {
      case 'MessageRejected':
        throw new BadRequestException({
          message: 'Email content rejected',
          code: 'SES_MESSAGE_REJECTED',
          details: error.message
        });

      case 'SendingQuotaExceeded':
        throw new TooManyRequestsException({
          message: 'Daily email limit exceeded',
          code: 'SES_QUOTA_EXCEEDED',
          action: 'Contact support to increase quota'
        });

      case 'MailFromDomainNotVerified':
        throw new UnauthorizedException({
          message: 'Email domain not verified',
          code: 'SES_DOMAIN_NOT_VERIFIED',
          action: 'Verify sender domain in AWS SES'
        });

      default:
        throw new InternalServerErrorException({
          message: 'Email service error',
          code: 'SES_UNKNOWN_ERROR',
          originalError: error.message
        });
    }
  }
}
```

### Database Error Handling

```typescript
export class DatabaseErrorHandler {
  static handle(error: QueryFailedError): never {
    const errorCode = (error as any).code;
    const errorMessage = error.message;

    switch (errorCode) {
      case 'ER_DUP_ENTRY':
        const duplicateInfo = this.parseDuplicateEntry(errorMessage);
        throw new ConflictException({
          message: `${duplicateInfo.field} already exists`,
          code: 'DUPLICATE_ENTRY',
          field: duplicateInfo.field,
          value: duplicateInfo.value
        });

      case 'ER_NO_REFERENCED_ROW_2':
        throw new BadRequestException({
          message: 'Referenced resource does not exist',
          code: 'FOREIGN_KEY_VIOLATION',
          action: 'Verify related resource exists'
        });

      case 'ER_LOCK_WAIT_TIMEOUT':
        throw new ConflictException({
          message: 'Resource is locked by another operation',
          code: 'LOCK_TIMEOUT',
          action: 'Retry operation after delay'
        });

      case 'ER_TOO_MANY_CONNECTIONS':
        throw new ServiceUnavailableException({
          message: 'Database connection pool exhausted',
          code: 'CONNECTION_POOL_FULL',
          action: 'Retry operation'
        });

      default:
        throw new InternalServerErrorException({
          message: 'Database operation failed',
          code: 'DB_OPERATION_ERROR',
          sqlError: errorCode,
          originalError: errorMessage
        });
    }
  }

  private static parseDuplicateEntry(message: string): DuplicateEntryInfo {
    // Parse MySQL duplicate entry error message
    const match = message.match(/Duplicate entry '(.+?)' for key '(.+?)'/);
    return {
      value: match?.[1] || 'unknown',
      key: match?.[2] || 'unknown',
      field: this.keyToField(match?.[2])
    };
  }
}
```

### External Service Error Handling

```typescript
// Toss Payments Error Handling
export class TossPaymentErrorHandler {
  private static readonly ERROR_CODES = {
    'INVALID_REQUEST': 'Payment request validation failed',
    'UNAUTHORIZED_KEY': 'Invalid payment credentials',
    'NOT_FOUND_PAYMENT': 'Payment transaction not found',
    'ALREADY_PROCESSED_PAYMENT': 'Payment already processed',
    'PROVIDER_ERROR': 'Payment provider service error',
    'EXCEED_MAX_CARD_REGISTRATION': 'Card registration limit exceeded'
  };

  static handle(error: AxiosError): never {
    const tossError = error.response?.data;
    const errorCode = tossError?.code || 'UNKNOWN_ERROR';
    const errorMessage = this.ERROR_CODES[errorCode] || 'Payment processing failed';

    switch (error.response?.status) {
      case 400:
        throw new BadRequestException({
          message: errorMessage,
          code: errorCode,
          tossErrorCode: tossError?.code,
          details: tossError?.message
        });

      case 401:
        throw new UnauthorizedException({
          message: 'Payment authentication failed',
          code: 'PAYMENT_AUTH_FAILED',
          action: 'Verify payment credentials'
        });

      case 403:
        throw new ForbiddenException({
          message: 'Payment operation not permitted',
          code: 'PAYMENT_FORBIDDEN',
          tossErrorCode: tossError?.code
        });

      case 404:
        throw new NotFoundException({
          message: 'Payment resource not found',
          code: 'PAYMENT_NOT_FOUND',
          tossErrorCode: tossError?.code
        });

      case 429:
        throw new TooManyRequestsException({
          message: 'Payment service rate limited',
          code: 'PAYMENT_RATE_LIMITED',
          retryAfter: 60
        });

      default:
        throw new InternalServerErrorException({
          message: 'Payment service error',
          code: 'PAYMENT_SERVICE_ERROR',
          upstreamError: tossError
        });
    }
  }
}

// Firebase FCM Error Handling
export class FCMErrorHandler {
  static handle(error: any): never {
    if (error.code) {
      switch (error.code) {
        case 'messaging/invalid-registration-token':
          throw new BadRequestException({
            message: 'Invalid device token',
            code: 'FCM_INVALID_TOKEN',
            action: 'Remove or refresh device token'
          });

        case 'messaging/registration-token-not-registered':
          throw new BadRequestException({
            message: 'Device token not registered',
            code: 'FCM_TOKEN_NOT_REGISTERED',
            action: 'Remove device token from database'
          });

        case 'messaging/message-rate-exceeded':
          throw new TooManyRequestsException({
            message: 'FCM rate limit exceeded',
            code: 'FCM_RATE_LIMITED',
            retryAfter: 60
          });

        case 'messaging/invalid-argument':
          throw new BadRequestException({
            message: 'Invalid FCM message format',
            code: 'FCM_INVALID_MESSAGE',
            details: error.message
          });

        default:
          throw new InternalServerErrorException({
            message: 'Push notification service error',
            code: 'FCM_SERVICE_ERROR',
            fcmErrorCode: error.code
          });
      }
    }

    throw new InternalServerErrorException({
      message: 'Push notification failed',
      code: 'FCM_UNKNOWN_ERROR',
      originalError: error.message
    });
  }
}
```

## Common Integration Issues

### Issue Resolution Matrix

| Issue Category | Symptoms | Likely Causes | Resolution Steps |
|----------------|----------|---------------|------------------|
| **Connection Timeouts** | Request timeouts, 504 errors | Network issues, service overload | Check network connectivity, verify service health |
| **Authentication Failures** | 401/403 errors | Expired tokens, invalid credentials | Refresh tokens, verify API keys |
| **Rate Limiting** | 429 errors, temporary blocks | Too many requests | Implement exponential backoff, check quotas |
| **Data Validation** | 400 errors, validation failures | Invalid request format | Validate input data, check API documentation |
| **Resource Not Found** | 404 errors | Invalid IDs, deleted resources | Verify resource existence, check permissions |
| **Service Unavailable** | 503 errors, connection refused | Service downtime, maintenance | Check service status, implement fallbacks |

### Diagnostic Checklist

```typescript
export class IntegrationDiagnostics {
  async runHealthChecks(): Promise<HealthCheckReport> {
    const checks = await Promise.allSettled([
      this.checkDatabaseConnectivity(),
      this.checkRedisConnectivity(),
      this.checkAWSServices(),
      this.checkExternalAPIs(),
      this.checkQueueHealth(),
    ]);

    return {
      timestamp: new Date(),
      overallHealth: this.calculateOverallHealth(checks),
      services: this.mapCheckResults(checks),
      recommendations: this.generateRecommendations(checks)
    };
  }

  private async checkDatabaseConnectivity(): Promise<ServiceHealthCheck> {
    try {
      const startTime = Date.now();
      await this.dataSource.query('SELECT 1');
      const responseTime = Date.now() - startTime;

      return {
        service: 'MySQL Database',
        status: 'healthy',
        responseTime,
        details: { connectionPool: await this.getPoolStats() }
      };
    } catch (error) {
      return {
        service: 'MySQL Database',
        status: 'unhealthy',
        error: error.message,
        recommendations: ['Check database server status', 'Verify connection credentials']
      };
    }
  }

  private async checkAWSServices(): Promise<ServiceHealthCheck> {
    const checks = await Promise.allSettled([
      this.testS3Connection(),
      this.testSESConnection(),
      this.testCognitoConnection()
    ]);

    const failedServices = checks
      .filter(result => result.status === 'rejected')
      .map((_, index) => ['S3', 'SES', 'Cognito'][index]);

    if (failedServices.length === 0) {
      return {
        service: 'AWS Services',
        status: 'healthy',
        details: { services: ['S3', 'SES', 'Cognito'] }
      };
    } else {
      return {
        service: 'AWS Services',
        status: 'degraded',
        details: { failedServices },
        recommendations: [
          'Check AWS service status',
          'Verify IAM permissions',
          'Check network connectivity to AWS'
        ]
      };
    }
  }
}
```

## Monitoring and Alerting

### Alert Configuration

```typescript
export class AlertManager {
  private readonly alertChannels = {
    critical: ['slack', 'email', 'sms'],
    high: ['slack', 'email'],
    medium: ['slack'],
    low: ['email']
  };

  async sendAlert(alert: Alert): Promise<void> {
    const channels = this.alertChannels[alert.severity];
    
    await Promise.all(
      channels.map(channel => this.sendToChannel(channel, alert))
    );

    // Log alert
    this.logger.log(`Alert sent: ${alert.type}`, {
      severity: alert.severity,
      channels,
      details: alert.details
    });
  }

  private async sendToChannel(channel: string, alert: Alert): Promise<void> {
    switch (channel) {
      case 'slack':
        await this.slackService.sendMessage({
          channel: this.getSlackChannel(alert.type),
          text: this.formatSlackMessage(alert),
          attachments: this.buildSlackAttachments(alert)
        });
        break;

      case 'email':
        await this.emailService.sendAlert({
          to: this.getAlertEmailList(alert.severity),
          subject: `[${alert.severity.toUpperCase()}] ${alert.title}`,
          body: this.formatEmailAlert(alert)
        });
        break;

      case 'sms':
        await this.smsService.sendAlert({
          to: this.getOnCallNumbers(),
          message: this.formatSMSAlert(alert)
        });
        break;
    }
  }
}

// Alert types and configurations
export const ALERT_CONFIGURATIONS = {
  AWS_S3_ERROR: {
    severity: 'high',
    description: 'S3 service experiencing errors',
    runbook: '/docs/runbooks/aws-s3-issues'
  },
  DATABASE_CONNECTION_FAILED: {
    severity: 'critical',
    description: 'Database connection failures',
    runbook: '/docs/runbooks/database-issues'
  },
  PAYMENT_PROCESSING_FAILED: {
    severity: 'high',
    description: 'Payment processing failures',
    runbook: '/docs/runbooks/payment-issues'
  },
  QUEUE_BACKUP: {
    severity: 'medium',
    description: 'Job queue backup detected',
    runbook: '/docs/runbooks/queue-issues'
  },
  FCM_DELIVERY_FAILED: {
    severity: 'medium',
    description: 'Push notification delivery issues',
    runbook: '/docs/runbooks/fcm-issues'
  }
};
```

### Metrics Collection

```typescript
export class MetricsCollector {
  private metrics = new Map<string, MetricData>();

  recordMetric(name: string, value: number, tags?: Record<string, string>): void {
    const timestamp = Date.now();
    const key = this.generateMetricKey(name, tags);
    
    if (!this.metrics.has(key)) {
      this.metrics.set(key, {
        name,
        values: [],
        tags: tags || {}
      });
    }

    this.metrics.get(key).values.push({ value, timestamp });
    
    // Keep only last 100 values
    const metricData = this.metrics.get(key);
    if (metricData.values.length > 100) {
      metricData.values = metricData.values.slice(-100);
    }
  }

  async flushMetrics(): Promise<void> {
    const metricsToFlush = Array.from(this.metrics.values());
    
    // Send to monitoring system
    await this.monitoringService.sendMetrics(metricsToFlush);
    
    // Clear local cache
    this.metrics.clear();
  }

  // Predefined metrics
  recordDatabaseQueryTime(queryType: string, duration: number): void {
    this.recordMetric('database.query.duration', duration, { 
      query_type: queryType 
    });
  }

  recordAPIResponseTime(endpoint: string, statusCode: number, duration: number): void {
    this.recordMetric('api.response.duration', duration, {
      endpoint,
      status_code: statusCode.toString()
    });
  }

  recordQueueProcessingTime(queue: string, duration: number): void {
    this.recordMetric('queue.processing.duration', duration, { queue });
  }

  recordExternalServiceLatency(service: string, duration: number): void {
    this.recordMetric('external_service.latency', duration, { service });
  }
}
```

## Troubleshooting Procedures

### Emergency Response Procedures

```typescript
export class EmergencyResponseProcedures {
  
  async handleCriticalSystemFailure(): Promise<void> {
    // 1. Immediate response
    await this.activateIncidentResponse();
    
    // 2. System assessment
    const healthReport = await this.runEmergencyHealthCheck();
    
    // 3. Failover if necessary
    if (healthReport.requiresFailover) {
      await this.initiateFailover();
    }
    
    // 4. Communication
    await this.notifyStakeholders(healthReport);
  }

  private async activateIncidentResponse(): Promise<void> {
    // Alert on-call team
    await this.alertManager.sendCriticalAlert({
      type: 'SYSTEM_FAILURE',
      message: 'Critical system failure detected - emergency response activated',
      severity: 'critical'
    });

    // Switch to emergency mode
    await this.configService.enableEmergencyMode();
    
    // Start continuous monitoring
    this.startEmergencyMonitoring();
  }

  private async runEmergencyHealthCheck(): Promise<EmergencyHealthReport> {
    const checks = await Promise.allSettled([
      this.checkCriticalServices(),
      this.checkDataIntegrity(),
      this.checkSecurityStatus(),
      this.checkPerformanceMetrics()
    ]);

    return {
      timestamp: new Date(),
      criticalServicesUp: this.countHealthyServices(checks[0]),
      dataIntegrity: checks[1].status === 'fulfilled',
      securityBreach: checks[2].status === 'rejected',
      performanceIssues: this.analyzePerformance(checks[3]),
      requiresFailover: this.shouldFailover(checks)
    };
  }
}
```

### Service-Specific Troubleshooting

```typescript
// AWS Services Troubleshooting
export class AWSServicesTraubleshooter {
  
  async diagnoseS3Issues(): Promise<S3DiagnosticReport> {
    const diagnostics = {
      bucketAccess: await this.testBucketAccess(),
      iamPermissions: await this.verifyIAMPermissions(),
      networkConnectivity: await this.testNetworkConnectivity(),
      uploadPerformance: await this.testUploadPerformance()
    };

    return {
      ...diagnostics,
      recommendations: this.generateS3Recommendations(diagnostics)
    };
  }

  private async testBucketAccess(): Promise<BucketAccessTest> {
    try {
      const buckets = [
        this.configService.get('S3BUCKET_PUBLIC'),
        this.configService.get('S3BUCKET_PRIVATE')
      ];

      const results = await Promise.all(
        buckets.map(async bucket => {
          const result = await this.s3.send(new HeadBucketCommand({ Bucket: bucket }));
          return { bucket, accessible: true };
        })
      );

      return { status: 'success', buckets: results };
    } catch (error) {
      return { 
        status: 'failed', 
        error: error.message,
        recommendations: [
          'Verify bucket names in configuration',
          'Check AWS credentials',
          'Verify bucket exists in correct region'
        ]
      };
    }
  }
}

// Database Troubleshooting
export class DatabaseTroubleshooter {
  
  async diagnoseConnectionIssues(): Promise<DatabaseDiagnosticReport> {
    const diagnostics = {
      connectivity: await this.testConnectivity(),
      poolHealth: await this.checkConnectionPool(),
      queryPerformance: await this.analyzeQueryPerformance(),
      lockAnalysis: await this.analyzeLocks(),
      spaceUsage: await this.checkDiskSpace()
    };

    return {
      ...diagnostics,
      recommendations: this.generateDatabaseRecommendations(diagnostics),
      urgentActions: this.identifyUrgentActions(diagnostics)
    };
  }

  private async testConnectivity(): Promise<ConnectivityTest> {
    try {
      const startTime = Date.now();
      const result = await this.dataSource.query('SELECT 1 as test');
      const duration = Date.now() - startTime;

      return {
        status: 'healthy',
        responseTime: duration,
        result: result[0]
      };
    } catch (error) {
      return {
        status: 'failed',
        error: error.message,
        errorCode: error.code,
        recommendations: this.getDatabaseErrorRecommendations(error.code)
      };
    }
  }
}
```

## Recovery Strategies

### Automated Recovery Procedures

```typescript
export class AutomatedRecoveryManager {
  
  async attemptServiceRecovery(service: string, error: Error): Promise<RecoveryResult> {
    const recoveryStrategy = this.getRecoveryStrategy(service, error);
    
    for (const step of recoveryStrategy.steps) {
      try {
        await this.executeRecoveryStep(step);
        
        // Test if recovery was successful
        const healthCheck = await this.performHealthCheck(service);
        if (healthCheck.healthy) {
          return {
            success: true,
            recoveryMethod: step.name,
            duration: step.duration
          };
        }
      } catch (recoveryError) {
        this.logger.warn(`Recovery step ${step.name} failed:`, recoveryError);
      }
    }

    return {
      success: false,
      message: 'All automated recovery attempts failed',
      requiresManualIntervention: true
    };
  }

  private getRecoveryStrategy(service: string, error: Error): RecoveryStrategy {
    const strategies = {
      'AWS_S3': {
        steps: [
          { name: 'retry_with_backoff', action: 'RETRY_OPERATION' },
          { name: 'refresh_credentials', action: 'REFRESH_AWS_CREDENTIALS' },
          { name: 'switch_region', action: 'FAILOVER_TO_BACKUP_REGION' }
        ]
      },
      'DATABASE': {
        steps: [
          { name: 'retry_connection', action: 'RETRY_WITH_NEW_CONNECTION' },
          { name: 'clear_connection_pool', action: 'RESET_CONNECTION_POOL' },
          { name: 'failover_to_replica', action: 'DATABASE_FAILOVER' }
        ]
      },
      'REDIS': {
        steps: [
          { name: 'reconnect', action: 'REDIS_RECONNECT' },
          { name: 'clear_cache', action: 'CLEAR_REDIS_CACHE' },
          { name: 'switch_to_backup', action: 'REDIS_CLUSTER_FAILOVER' }
        ]
      }
    };

    return strategies[service] || { steps: [{ name: 'manual_intervention', action: 'ALERT_OPERATORS' }] };
  }
}
```

### Data Recovery Procedures

```typescript
export class DataRecoveryManager {
  
  async performDataBackup(): Promise<BackupResult> {
    const backupTasks = [
      this.backupMySQLDatabase(),
      this.backupMongoDatabase(),
      this.backupRedisData(),
      this.backupFileStorage()
    ];

    const results = await Promise.allSettled(backupTasks);
    
    return {
      timestamp: new Date(),
      backups: this.mapBackupResults(results),
      success: results.every(result => result.status === 'fulfilled'),
      location: this.getBackupLocation()
    };
  }

  async restoreFromBackup(backupId: string): Promise<RestoreResult> {
    try {
      // 1. Validate backup integrity
      const backupInfo = await this.validateBackup(backupId);
      if (!backupInfo.valid) {
        throw new Error('Backup validation failed');
      }

      // 2. Create restoration plan
      const restorationPlan = this.createRestorationPlan(backupInfo);

      // 3. Execute restoration
      for (const step of restorationPlan.steps) {
        await this.executeRestorationStep(step);
      }

      // 4. Verify restoration
      const verification = await this.verifyRestoration();

      return {
        success: true,
        restoredAt: new Date(),
        backupTimestamp: backupInfo.timestamp,
        verification
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        partialRestore: await this.assessPartialRestore()
      };
    }
  }
}
```

## Performance Debugging

### Performance Analysis Tools

```typescript
export class PerformanceAnalyzer {
  
  async analyzeApplicationPerformance(): Promise<PerformanceReport> {
    const analysis = {
      apiEndpoints: await this.analyzeAPIPerformance(),
      databaseQueries: await this.analyzeDatabasePerformance(),
      externalServices: await this.analyzeExternalServiceLatency(),
      memoryUsage: await this.analyzeMemoryUsage(),
      cpuUtilization: await this.analyzeCPUUsage()
    };

    return {
      ...analysis,
      recommendations: this.generatePerformanceRecommendations(analysis),
      criticalIssues: this.identifyCriticalPerformanceIssues(analysis)
    };
  }

  private async analyzeAPIPerformance(): Promise<APIPerformanceAnalysis> {
    const metrics = await this.getAPIMetrics();
    
    return {
      averageResponseTime: this.calculateAverage(metrics.responseTimes),
      slowestEndpoints: this.identifySlowestEndpoints(metrics),
      errorRates: this.calculateErrorRates(metrics),
      throughput: this.calculateThroughput(metrics),
      recommendations: this.getAPIOptimizationRecommendations(metrics)
    };
  }

  private async analyzeDatabasePerformance(): Promise<DatabasePerformanceAnalysis> {
    const queries = await this.getSlowQueries();
    const connections = await this.getConnectionPoolStats();
    
    return {
      slowQueries: queries.map(query => ({
        sql: query.sql,
        executionTime: query.executionTime,
        frequency: query.frequency,
        optimization: this.suggestQueryOptimization(query)
      })),
      connectionPool: {
        active: connections.active,
        idle: connections.idle,
        utilization: connections.active / connections.total,
        recommendations: this.getPoolRecommendations(connections)
      }
    };
  }
}
```

## Operational Runbooks

### Standard Operating Procedures

```yaml
# deployment-rollback-procedure.yml
title: "Emergency Deployment Rollback"
severity: "high"
prerequisites:
  - Access to deployment systems
  - Database backup verification
  - Rollback approval from tech lead

steps:
  1:
    description: "Stop traffic to new version"
    commands:
      - "kubectl patch service api-service -p '{\"spec\":{\"selector\":{\"version\":\"stable\"}}}}'"
    verification: "Check that traffic is routed to stable version"
    
  2:
    description: "Rollback database migrations if necessary"
    commands:
      - "yarn migration:revert:production"
    verification: "Verify database schema matches previous version"
    
  3:
    description: "Scale down new deployment"
    commands:
      - "kubectl scale deployment api-deployment-new --replicas=0"
    verification: "Confirm new pods are terminated"
    
  4:
    description: "Monitor system health"
    commands:
      - "kubectl get pods -l app=api"
      - "curl -f http://api.hongtong.co.kr/health"
    verification: "All health checks pass"

post_steps:
  - "Document incident details"
  - "Schedule post-mortem meeting"
  - "Update monitoring alerts"
```

### Incident Response Templates

```typescript
export class IncidentResponseTemplates {
  
  static generateIncidentReport(incident: Incident): IncidentReport {
    return {
      id: incident.id,
      title: incident.title,
      severity: incident.severity,
      startTime: incident.startTime,
      endTime: incident.endTime,
      duration: incident.endTime - incident.startTime,
      
      impact: {
        usersAffected: incident.metrics.usersAffected,
        servicesDown: incident.metrics.servicesDown,
        dataLoss: incident.metrics.dataLoss
      },
      
      timeline: incident.timeline.map(event => ({
        timestamp: event.timestamp,
        action: event.action,
        result: event.result,
        responsible: event.responsible
      })),
      
      rootCause: incident.analysis.rootCause,
      contributingFactors: incident.analysis.contributingFactors,
      
      resolution: {
        immediateActions: incident.resolution.immediateActions,
        permanentFix: incident.resolution.permanentFix,
        preventionMeasures: incident.resolution.preventionMeasures
      },
      
      lessons: incident.postMortem.lessons,
      actionItems: incident.postMortem.actionItems.map(item => ({
        description: item.description,
        assignee: item.assignee,
        dueDate: item.dueDate,
        priority: item.priority
      }))
    };
  }
}
```

This comprehensive error handling and troubleshooting guide provides the necessary tools and procedures for maintaining the reliability and performance of the HongTong construction management platform's integration systems.