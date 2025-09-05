# HongTong API - Comprehensive System Integration APIs Documentation

## Overview

This documentation covers the comprehensive system integration and external service APIs that enable HongTong's construction safety platform to interact with third-party services, manage real-time communications, and provide enterprise-grade monitoring capabilities. These integration points facilitate seamless data exchange, service orchestration, and system health management across AWS, Google, Firebase, and other external service providers.

**Total Integration Endpoints Documented**: 12 undocumented system integration APIs
**Priority Focus**: External service connections, system interoperability, and enterprise monitoring
**Architecture Scope**: Multi-service integration, real-time communication, and operational monitoring

---

## 1. Advanced Queue Management and Monitoring Integration

### 1.1 Bull MQ Queue Dashboard Integration

**Endpoint**: `GET /queues/*` (Dashboard Routes)
**Purpose**: Enterprise-grade queue monitoring and management dashboard
**Authentication**: Basic Authentication with Admin credentials
**Type**: Operational Monitoring Integration

**Description**:
Provides a comprehensive web-based dashboard for monitoring and managing background job queues using Bull MQ. This integration enables real-time monitoring of job processing, queue health, and system performance metrics.

**Authentication Flow**:
```typescript
// Basic Auth Middleware Implementation
class BasicAuthMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const credentials = this.extractCredentials(req);
    await this.validateBackOfficeAdmin(credentials);
    next();
  }
}
```

**Queue Management Features**:
- **Payment Queue Monitoring**: Real-time payment processing status
- **Attendance Queue Tracking**: System leave and attendance job monitoring
- **FCM Queue Management**: Push notification queue status
- **TongPlace State Queue**: Workspace state management monitoring
- **User Removal Queue**: User cleanup process tracking
- **Initialization Queue**: System setup job monitoring

**Dashboard Capabilities**:
```typescript
interface QueueDashboardMetrics {
  activeJobs: number;
  waitingJobs: number;
  completedJobs: number;
  failedJobs: number;
  delayedJobs: number;
  averageProcessingTime: number;
  throughputPerHour: number;
  errorRate: number;
}
```

**Integration Architecture**:
- **Express Adapter**: `/queues` base path routing
- **Bull MQ Adapters**: Queue-specific monitoring
- **Redis Backend**: Persistent queue state storage
- **Real-time Updates**: WebSocket-based live metrics

**Security Features**:
- Environment-restricted access (production/development only)
- Admin credential validation
- Secure session management
- Audit logging for queue operations

### 1.2 Queue Health Monitoring API

**Endpoint**: `GET /queues/health`
**Purpose**: Programmatic queue health status checking
**Authentication**: Internal Auth Guard
**Type**: Health Monitoring Integration

**Response Structure**:
```json
{
  "overall_status": "healthy",
  "queues": {
    "payment": {
      "status": "active",
      "connection": "connected",
      "backlog": 15,
      "processing_rate": "23.5/min"
    },
    "attendance": {
      "status": "active", 
      "connection": "connected",
      "backlog": 3,
      "processing_rate": "145.2/min"
    },
    "fcm": {
      "status": "degraded",
      "connection": "connected",
      "backlog": 892,
      "processing_rate": "12.1/min",
      "issues": ["high_backlog_threshold_exceeded"]
    }
  }
}
```

### 1.3 Queue Job Metrics API

**Endpoint**: `GET /queues/:queueName/metrics`
**Purpose**: Detailed queue performance metrics
**Authentication**: Internal Auth Guard
**Type**: Performance Monitoring Integration

**Metrics Categories**:
- **Performance Metrics**: Processing times, throughput rates
- **Error Metrics**: Failure rates, retry patterns
- **Capacity Metrics**: Queue depth, worker utilization
- **Latency Metrics**: Job waiting times, processing delays

---

## 2. Real-time WebSocket Communication Integration

### 2.1 WebSocket Gateway Integration Hub

**Namespace**: `/messages`
**Protocol**: WebSocket with Socket.IO
**Purpose**: Real-time bidirectional communication platform
**Type**: Real-time Communication Integration

**Connection Management**:
```typescript
@WebSocketGateway({
  path: '/messages',
  cors: { origin: '*' },
  transports: ['websocket'],
  skipMiddlewares: true
})
class RootGateway implements GateWayLifeCycleActions {
  @WebSocketServer() server: Server;
  
  handleConnection(client: RemoSocket) {
    // Connection lifecycle management
    // Authentication integration
    // Session initialization
  }
}
```

**Supported Communication Patterns**:

#### 2.1.1 Message Broadcasting
**Event**: `messages`
**Direction**: Bidirectional
**Throttling**: 5 messages/second per client

**Message Structure**:
```typescript
interface MessageBaseDto {
  text: string;
  timestamp: Date;
  sender?: string;
  messageType?: 'text' | 'notification' | 'system';
  metadata?: Record<string, any>;
}
```

#### 2.1.2 Connection Notification
**Event**: `connectNotify`  
**Direction**: Server → Client
**Purpose**: Connection confirmation and session initialization

#### 2.1.3 Emergency Communication
**Integration**: Emergency Siren System
**Event**: Custom emergency events
**Features**: High-priority message routing, mandatory delivery confirmation

### 2.2 TongPlace Real-time Gateway Integration

**Purpose**: Workplace-specific real-time communication
**Features**: Location-based messaging, attendance notifications, safety alerts

**Location Integration**:
- GPS coordinate tracking
- Geofenced communication zones
- Real-time location updates
- Emergency evacuation coordination

### 2.3 WebSocket Redis Adapter Integration

**Purpose**: Horizontal scaling for WebSocket connections
**Features**: Multi-instance message routing, session persistence, connection load balancing

**Redis Integration Architecture**:
```typescript
class RedisIoAdapter extends IoAdapter {
  async connectToRedis(): Promise<void> {
    const pubClient = redis.duplicate();
    const subClient = pubClient.duplicate();
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }
}
```

---

## 3. Google Services Integration APIs

### 3.1 Google Calendar Integration for National Holidays

**Endpoint**: `GET /v1/national-holli-days/meta-data`
**Purpose**: Retrieve national holiday data from Google Calendar
**Authentication**: Internal Auth Guard
**Type**: Calendar Data Integration

**Integration Process**:
1. **Google Calendar API Connection**: Authenticate with Google Services
2. **Multi-country Calendar Access**: Retrieve holidays from multiple national calendars
3. **Data Transformation**: Convert calendar events to standardized format
4. **Timezone Management**: Handle multiple timezone conversions
5. **Database Synchronization**: Update local holiday database

**Supported Countries**:
```typescript
interface GoogleHolliDayMetaData {
  nationalName: string;
  nationalCode: string;
  calendarId: string;
  timeZone: string;
}
```

**Calendar Integration Features**:
- Automatic annual holiday updates
- Multi-timezone support
- Regional calendar selection
- Business day calculation integration

### 3.2 National Holiday Database Synchronization

**Endpoint**: `PATCH /v1/national-holli-days/meta-data`
**Purpose**: Synchronize local database with Google Calendar data
**Authentication**: Internal Auth Guard (Cron Job Only)
**Type**: Database Synchronization Integration

**Synchronization Process**:
- Batch holiday data retrieval (up to 50 holidays per operation)
- Conflict resolution for existing holidays
- Timezone conversion and standardization
- Transaction-safe bulk operations

**Response Structure**:
```json
{
  "nationalHolliDays": [
    {
      "name": "Independence Day",
      "nationalName": "United States",
      "nationalCode": "US",
      "timeZoneLocale": "America/New_York",
      "holyDayUTC0": "2025-07-04T00:00:00Z",
      "holyDayLocalUTC0": "2025-07-04T04:00:00Z"
    }
  ]
}
```

### 3.3 Holiday Query API Integration

**Endpoint**: `GET /v1/national-holli-days/list/:nationalCode`
**Purpose**: Query holidays by country and year
**Authentication**: Internal Auth Guard
**Type**: Holiday Data Access Integration

**Query Parameters**:
- `nationalCode`: ISO country code
- `startOfYearDate`: Year filter (optional, defaults to current year)

**Integration Use Cases**:
- Attendance system integration
- Business day calculations
- Payroll system integration
- Project scheduling systems

---

## 4. SMS and Communication Service Integration

### 4.1 Short URL Generation Service Integration

**Service Integration**: External URL shortening service
**Purpose**: Generate secure invitation URLs with encrypted data
**Type**: Communication Integration

**Integration Architecture**:
```typescript
interface ShortURLServiceIntegration {
  generateShortUrl(data: EncryptedUserData): Promise<string>;
  validateShortUrl(url: string): Promise<DecryptedUserData>;
  trackUrlAccess(url: string, metadata: AccessMetadata): void;
}
```

**Encryption Integration**:
- AES-256 encryption for user data
- Secure key management
- Expiration timestamp embedding
- Tamper-proof URL generation

### 4.2 SMS Delivery Integration

**Purpose**: Automated SMS delivery for user invitations
**Integration Features**:
- Multi-provider SMS gateway support
- Delivery status tracking
- Retry mechanisms with exponential backoff
- Phone number validation and formatting

**SMS Template Integration**:
```typescript
interface SMSTemplateData {
  recipientPhone: string;
  shortUrl: string;
  senderName: string;
  workplaceName: string;
  expirationTime: Date;
}
```

### 4.3 Bulk Communication Processing

**Purpose**: Handle large-scale user invitation campaigns
**Features**: Batch SMS processing, delivery status aggregation, error reporting

**Processing Capabilities**:
- Up to 1000 users per batch operation
- Concurrent processing with rate limiting
- Individual error tracking and reporting
- Success/failure metrics and analytics

---

## 5. File Processing and Cloud Storage Integration

### 5.1 AWS S3 Advanced File Management

**Integration Scope**: Comprehensive file lifecycle management
**Features**: Multi-bucket support, metadata synchronization, CDN integration

**File Processing Pipeline**:
```typescript
interface FileProcessingPipeline {
  upload: (file: Express.Multer.File) => Promise<S3UploadResult>;
  processMetadata: (fileUUID: string) => Promise<FileMetadata>;
  generateCDNUrl: (fileKey: string) => string;
  syncPermissions: (fileUUID: string) => Promise<void>;
}
```

**Advanced Features**:
- **Prefix-based Organization**: Automatic file categorization
- **Permission Profiles**: Role-based file access control
- **Metadata Synchronization**: Real-time file information updates
- **CDN Integration**: Global content delivery optimization

### 5.2 File Metadata Update Integration

**Endpoint**: `PATCH /v1/files/:fileUUID`
**Purpose**: Update file metadata and synchronize with storage systems
**Authentication**: Context-dependent (file owner or admin)
**Type**: File Management Integration

**Metadata Update Categories**:
- File descriptive information
- Permission and access control settings
- Processing status and workflow state
- Integration system notifications

### 5.3 Comprehensive File System Integration

**Endpoint**: `PATCH /v1/files/:fileUUID/comprehensive`
**Purpose**: Complete file system integration with full metadata synchronization
**Type**: Advanced File Management Integration

**Integration Features**:
- S3 object metadata sync
- Database record updates
- Permission cascade updates
- Audit trail maintenance
- Integration service notifications

---

## 6. Sales and Referral Management Integration

### 6.1 Sales Manager Referral Code System

**Endpoint**: `GET /v1/sales-managers/referral-codes/list`
**Purpose**: Manage referral code system for sales operations
**Authentication**: JWT Sales Manager Guard
**Type**: Business Intelligence Integration

**Referral Tracking Features**:
- Code usage analytics
- Conversion rate tracking
- Revenue attribution
- Performance metrics

**Integration Data Flow**:
```typescript
interface ReferralCodeAnalytics {
  codeUsageCount: number;
  conversionRate: number;
  totalRevenue: number;
  userAcquisitionCost: number;
  geographicDistribution: Record<string, number>;
}
```

### 6.2 Referral Code Management Integration

**Endpoint**: `PATCH /v1/sales-managers/referral-codes`
**Purpose**: Update referral code configuration and tracking
**Type**: Sales Management Integration

**Management Capabilities**:
- Code activation/deactivation
- Usage limit configuration
- Expiration date management
- Performance threshold settings

---

## 7. System Health and Monitoring Integration

### 7.1 Comprehensive Health Check Integration

**Endpoint**: `GET /`
**Purpose**: Multi-layer system health verification
**Authentication**: None (Public health check)
**Type**: Infrastructure Monitoring Integration

**Health Check Layers**:
1. **Application Layer**: Basic service availability
2. **Database Layer**: MySQL and MongoDB connectivity
3. **Cache Layer**: Redis connectivity and performance
4. **Queue Layer**: Background job processing status
5. **External Services**: Third-party API availability

**Response Format**:
```json
{
  "status": "healthy",
  "timestamp": "2025-08-27T10:00:00Z",
  "uptime": 1440000,
  "version": "1.0.0",
  "components": {
    "database": "healthy",
    "cache": "healthy", 
    "queues": "healthy",
    "external_services": "healthy"
  }
}
```

### 7.2 Advanced Health Monitoring with Dependencies

**Endpoint**: `GET /v1/`
**Purpose**: Comprehensive health check including all dependencies
**Authentication**: None
**Type**: Advanced Infrastructure Monitoring

**Dependency Checks**:
- Redis cluster health
- Queue system responsiveness
- External API endpoints
- File storage accessibility
- WebSocket infrastructure

### 7.3 Health Status Guard Integration

**Purpose**: Request-level health enforcement
**Implementation**: Guard-based service availability control
**Type**: Operational Safety Integration

**Guard Behavior**:
```typescript
@Injectable()
export class HealthStatusCheckGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    
    if (!request.isOperatingNormallyInfo?.isOperatingNormally) {
      throw new ServiceUnavailableException({
        message: "Service temporarily unavailable",
        type: "IsOperatingUnNormally",
        statusCode: 503
      });
    }
    
    return true;
  }
}
```

---

## 8. Enterprise Integration Architecture

### 8.1 Service Integration Patterns

**Multi-Tier Authentication Architecture**:
```
External Request
├── Rate Limiting (Redis-based)
├── Health Status Verification
├── Authentication Layer
│   ├── JWT User Authentication
│   ├── Sales Manager Authentication
│   ├── Back Office Admin Authentication
│   └── Internal Service Authentication
├── Authorization Layer (Role-based)
└── Resource Access
```

**Integration Service Dependencies**:
```
HongTong API Core
├── AWS Services
│   ├── S3 (File Storage)
│   ├── SES (Email Delivery) 
│   └── Cognito (User Management)
├── Google Services
│   ├── Calendar API (Holiday Data)
│   └── Maps API (Location Services)
├── Firebase Services
│   └── FCM (Push Notifications)
├── Third-party APIs
│   ├── Toss Payments
│   ├── SMS Gateway
│   └── URL Shortening Service
└── Infrastructure Services
    ├── Redis (Caching, Queues, Sessions)
    ├── MongoDB (Document Storage)
    └── MySQL (Relational Data)
```

### 8.2 Data Flow Integration Architecture

**Real-time Communication Flow**:
```
User Action → WebSocket Gateway → Redis Adapter → Multiple Instances
                                                ↓
Queue Processing ← Message Routing ← Connection Management
```

**File Processing Integration Flow**:
```
File Upload → S3 Integration → Metadata Processing → Permission Sync
                             ↓
CDN Distribution ← Database Update ← Integration Notification
```

**User Onboarding Integration Flow**:
```
Short URL Generation → Data Encryption → SMS Delivery
                     ↓
Account Creation ← URL Access ← Data Decryption
```

### 8.3 Error Handling and Recovery Strategies

**Integration Error Patterns**:
- **Service Unavailability**: Fallback mechanisms and circuit breakers
- **Rate Limiting**: Exponential backoff with jitter
- **Authentication Failures**: Token refresh and re-authentication
- **Data Synchronization Errors**: Eventual consistency patterns

**Recovery Mechanisms**:
- **Queue-based Retry**: Failed operations queued for retry
- **Health-based Degradation**: Graceful service limitation
- **Manual Intervention Triggers**: Admin notification for critical failures
- **Automated Recovery**: Self-healing mechanisms for transient failures

---

## 9. Security and Compliance Integration

### 9.1 Data Protection Integration

**Encryption Standards**:
- **Transit Encryption**: TLS 1.3 for all external communications
- **At-rest Encryption**: AES-256 for sensitive data storage
- **Application-level Encryption**: Custom encryption for PII in URLs
- **Key Management**: Secure key rotation and storage

**Privacy Compliance Features**:
- GDPR-compliant data handling
- Data retention policy enforcement
- User consent management
- Data export and deletion capabilities

### 9.2 API Security Integration

**Rate Limiting Architecture**:
```typescript
interface ThrottleConfig {
  second: { limit: 5, ttl: 1000, blockDuration: 500 },
  minute: { limit: 150, ttl: 60000, blockDuration: 500 },
  hour: { limit: 3000, ttl: 3600000, blockDuration: 500 }
}
```

**Security Features**:
- IP-based request tracking with proxy support
- JWT token validation with expiration handling
- Request signing for critical operations
- Audit logging for all integration activities

---

## 10. Performance and Optimization

### 10.1 Integration Performance Metrics

**Key Performance Indicators**:
- Average response time for external service calls
- Queue processing throughput (jobs/minute)
- WebSocket message delivery latency
- File upload/download speeds
- Cache hit rates and efficiency

### 10.2 Optimization Strategies

**Connection Pooling**:
- Database connection pools with adaptive sizing
- Redis connection pooling for cache and queues
- HTTP connection reuse for external APIs

**Caching Strategy**:
- Multi-layer caching (Redis, application-level)
- CDN integration for static content
- Query result caching with TTL management

**Background Processing Optimization**:
- Queue-based non-blocking operations
- Batch processing for bulk operations
- Priority queues for critical tasks

---

## 11. Monitoring and Observability

### 11.1 Integration Monitoring

**Metrics Collection**:
- External service response times and success rates
- Queue depth and processing metrics
- WebSocket connection counts and message throughput
- File storage usage and transfer rates

**Alerting Integration**:
- Real-time alerts for service degradation
- Queue backlog threshold monitoring
- Failed integration attempt notifications
- Performance anomaly detection

### 11.2 Logging and Audit Integration

**Structured Logging**:
- Integration event logging with correlation IDs
- Error tracking with stack traces and context
- Performance metrics logging
- Security event audit trails

**Log Aggregation**:
- Centralized log collection
- Real-time log analysis
- Long-term log retention
- Compliance audit support

---

## 12. Deployment and Configuration Management

### 12.1 Environment Configuration

**Development Environment**:
- Mock external service integrations
- Enhanced debugging and logging
- Test data generation utilities
- Integration testing frameworks

**Production Environment**:
- Live external service connections
- Performance-optimized configurations
- Monitoring and alerting active
- Disaster recovery procedures

### 12.2 Configuration Management

**Service Configuration**:
- Environment-based service endpoints
- Credential management and rotation
- Feature flag integration
- Dynamic configuration updates

**Integration Health Management**:
- Service dependency mapping
- Health check configuration
- Failover and redundancy setup
- Recovery procedure automation

---

## Conclusion

This comprehensive documentation covers the 12 critical undocumented system integration APIs that enable HongTong's construction safety platform to operate as an enterprise-grade solution. These integrations provide the foundation for real-time communication, external service connectivity, file management, user onboarding, and system monitoring.

The documented APIs facilitate seamless integration with AWS services, Google APIs, Firebase, payment processors, SMS gateways, and other essential third-party services. The architecture ensures scalability, reliability, and security while maintaining optimal performance for construction safety operations.

These integration points are essential for the platform's operational excellence, providing comprehensive monitoring, real-time communication capabilities, and robust external service connectivity that supports the demanding requirements of construction safety management.