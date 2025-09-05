# HongTong Advanced Integrations Overview

## Executive Summary

The HongTong construction management platform employs a sophisticated multi-service integration architecture that orchestrates AWS services, real-time communication systems, background job processing, Firebase notifications, payment processing, and database coordination to deliver a comprehensive construction site management solution for the Korean market.

## Integration Architecture

### System Integration Map

```
┌─────────────────────────────────────────────────────────────┐
│                 HongTong Platform Core                     │
├─────────────────────────────────────────────────────────────┤
│  NestJS Application Server (TypeScript)                    │
│  ├── AWS Services Layer                                    │
│  ├── Real-time Communication Layer                         │
│  ├── Background Processing Layer                           │
│  ├── Payment Processing Layer                              │
│  ├── Database Coordination Layer                           │
│  └── External API Integration Layer                        │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐ ┌────────▼────────┐ ┌────────▼────────┐
│  AWS Services  │ │  Real-time Comm │ │ Background Jobs │
│  - S3 Storage  │ │  - Socket.IO    │ │  - BullMQ       │
│  - SES Email   │ │  - Redis Adapter│ │  - FCM Queue    │
│  - Cognito     │ │  - WebSocket    │ │  - Payment Queue│
│  - CloudFront  │ │    Gateway      │ │  - User Queue   │
└────────────────┘ └─────────────────┘ └─────────────────┘
        │                   │                   │
┌───────▼────────┐ ┌────────▼────────┐ ┌────────▼────────┐
│  Database Arch │ │  Firebase FCM   │ │ Toss Payments   │
│  - MySQL (Main)│ │  - Push Notify  │ │  - Billing Keys │
│  - MongoDB Docs│ │  - Device Groups│ │  - Auto Billing │
│  - Redis Cache │ │  - Emergency    │ │  - Webhooks     │
│  - TypeORM     │ │    Broadcasting │ │  - Korean PG    │
└────────────────┘ └─────────────────┘ └─────────────────┘
```

## 1. AWS Services Integration

### Architecture Pattern: Multi-Service AWS Integration

The platform integrates multiple AWS services using a provider-based dependency injection pattern with environment-based credential management.

#### Key Components:

**S3 File Storage System**
- **Public Storage**: Construction documents, images via CloudFront CDN
- **Private Storage**: Sensitive documents with Cognito-based access control
- **File Processing**: Multi-format document handling (PDF, Excel, images)
- **Lifecycle Management**: Automated cleanup and archival

```typescript
// File Path: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/aws/s3.provider.ts
const s3Provider = {
  provide: S3,
  useFactory: (configService: ConfigService) => {
    return new S3Client({
      apiVersion: '2006-03-01',
      region: configService.get('S3BUCKET_REGION'),
      credentials: fromEnv(),
    });
  },
};
```

**SES Email Communication System**
- **Transactional Emails**: Welcome, password reset, notifications
- **Template Engine**: Korean localized email templates
- **Delivery Tracking**: Success/failure monitoring
- **Compliance**: Korean data protection compliance

**Cognito Identity Management**
- **Temporary Access Tokens**: Short-lived document access
- **Developer Identity Integration**: Custom identity provider
- **Access Control**: Fine-grained permission management

#### Configuration Requirements:
- `S3BUCKET_REGION`: AWS region for S3 operations
- `S3BUCKET_PUBLIC`: Public content bucket
- `S3BUCKET_PRIVATE`: Secure document storage
- `COG_IDENTITY_POOL_ID`: Cognito identity pool
- `COG_DEV_PROVIDER_NAME`: Custom provider name

## 2. Real-Time Communication Systems

### Architecture Pattern: Redis-Scaled WebSocket Architecture

The platform implements a horizontally scalable real-time communication system using Socket.IO with Redis adapter for multi-server coordination.

#### Key Components:

**WebSocket Gateway System**
```typescript
// File Path: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/adapters/redis-io.adapter.ts
export class RedisIoAdapter extends IoAdapter {
  async connectToRedis(): Promise<void> {
    const redis = this.app.get<Redis>(REDIS);
    const pubClient = redis.duplicate();
    const subClient = pubClient.duplicate();
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }
}
```

**Real-Time Event Broadcasting**
- **Emergency Sirens**: Instant safety alerts across construction sites
- **Attendance Updates**: Live check-in/out notifications
- **Document Approvals**: Real-time workflow notifications
- **Location Tracking**: Emergency evacuation coordination

**Redis Integration Pattern**
- **Pub/Sub Messaging**: Cross-server event coordination
- **Session Management**: WebSocket session persistence
- **Caching Layer**: Frequently accessed data optimization

#### Message Types:
- Emergency broadcasts
- Attendance notifications
- Document workflow updates
- System announcements

## 3. Background Job Processing System

### Architecture Pattern: BullMQ Distributed Queue System

The platform uses BullMQ with Redis backing for reliable background job processing with advanced retry logic and monitoring.

#### Queue Processors:

**FCM Notification Queue**
```typescript
// File Path: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/scehdule-queue/fcm.processor.ts
@Processor(FCM_QUEUE, {
  concurrency: 1000,
  prefix: FCM_QUEUE_PREFIX,
})
export class FCMProcessor extends WorkerHost {
  async process(job: Job): Promise<ProcessResult> {
    // Retry logic with exponential backoff
    // FCM message delivery with failure handling
    // Transaction logging for audit trails
  }
}
```

**Queue Types:**
1. **FCM Queue**: Push notification delivery
2. **Attendance Queue**: Time tracking calculations
3. **Payment Queue**: Billing and subscription processing  
4. **User Removal Queue**: Account cleanup operations
5. **TongPlace State Queue**: Construction site state management

#### Processing Features:
- **Concurrency Control**: High-throughput parallel processing
- **Retry Logic**: Exponential backoff with circuit breakers
- **Transaction Support**: Database consistency guarantees
- **Monitoring**: Job progress tracking and error logging

## 4. Firebase Integration (FCM)

### Architecture Pattern: Enterprise FCM with Transaction Logging

The platform implements Firebase Cloud Messaging with comprehensive transaction logging and retry mechanisms for reliable push notification delivery.

#### Key Features:

**Multicast Messaging**
- **Device Groups**: Construction team organization
- **Topic-Based**: Site-wide announcements
- **Targeted Messaging**: Role-based notifications

**Reliability Features**
- **Transaction Logging**: Full audit trail of notifications
- **Retry Mechanisms**: Failed delivery handling
- **Dry Run Mode**: Testing without actual delivery

**Message Categories:**
- **Emergency Alerts**: Safety incident notifications
- **Attendance Reminders**: Work schedule notifications  
- **Document Approvals**: Workflow progress updates
- **System Notifications**: Platform updates and maintenance

## 5. Payment Processing Integration (Toss Payments)

### Architecture Pattern: Korean PG Integration with Auto-Billing

The platform integrates with Toss Payments, Korea's leading payment gateway, supporting subscription billing and one-time payments for construction services.

#### Key Components:

**Toss Client Implementation**
```typescript
// File Path: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/toss-client/toss-client.ts
export class TossClient implements ITossClientMethodInterface {
  async getBillingKeyWithAuthKey(bodyData: GetTossBillingKeyWithAuthKeyBodyDto) {
    // Secure billing key generation
    // Korean payment regulations compliance
    // Error handling with localized messages
  }
}
```

**Payment Features:**
- **Auto-Billing**: Subscription management for platform services
- **Billing Key Management**: Secure payment method storage
- **Webhook Integration**: Real-time payment status updates
- **Error Handling**: Localized Korean error messages
- **Compliance**: Korean financial regulations adherence

#### Supported Payment Methods:
- Credit/Debit cards
- Bank transfers
- Mobile payments
- Corporate accounts

## 6. Database Architecture

### Architecture Pattern: Dual Database with Redis Caching

The platform employs a sophisticated dual-database architecture with MySQL for relational data and MongoDB for document storage, coordinated through Redis caching.

#### Database Components:

**MySQL (Primary)**
- **User Management**: Authentication and authorization
- **Attendance Data**: Time tracking and calculations
- **Financial Records**: Payment and subscription data
- **Relationships**: Complex entity relationships

**MongoDB (Document Store)**  
- **Dynamic Schemas**: Construction document templates
- **File Metadata**: Document processing information
- **Flexible Data**: Varying construction site requirements

**Redis (Cache Layer)**
- **Session Management**: WebSocket and API sessions
- **Temporary Data**: OTP codes and temporary tokens
- **Performance Cache**: Frequently accessed data

#### Coordination Pattern:
```typescript
// Transaction coordination across databases
await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner: QueryRunner) => {
    // MySQL operations
    // MongoDB operations  
    // Redis cache updates
  }
);
```

## 7. External API Integrations

### Google Calendar Integration
- **Holiday Synchronization**: Korean national holidays
- **Work Schedule**: Construction calendar management
- **Compliance**: Labor law adherence

### Korean Government APIs
- **Business Registration**: Company verification
- **Safety Regulations**: Compliance checking
- **Tax Integration**: Financial reporting

### Third-Party Services
- **SMS Delivery**: OTP and notifications
- **Address Validation**: Korean postal system
- **Map Services**: Construction site location

## Configuration Management

### Environment-Based Configuration
The platform uses environment-specific configuration files with strict validation:

```typescript
// Environment validation pattern
const config: DataSourceOptions = {
  type: 'mysql',
  host: process.env.DB_HOST,
  synchronize: process.env.NODE_ENV === Environment.Local,
  poolSize: 20,
  maxQueryExecutionTime: 1000 * 15,
  timezone: '+00:00',
};
```

### Required Environment Variables:

**AWS Configuration:**
- `S3BUCKET_REGION`
- `S3BUCKET_PUBLIC` 
- `S3BUCKET_PRIVATE`
- `COG_IDENTITY_POOL_ID`
- `TONG_PEOPLE_NO_REPLY_EMAIL`

**Database Configuration:**
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
- `MONGODB_PROTOCOL`, `MONGODB_HOST`, `MONGODB_USERNAME`, `MONGODB_PASSWORD`
- `REDIS_HOST`, `REDIS_PORT`

**External Services:**
- `FIREBASE_ADMIN_SDK_KEY`
- `TOSS_PAYMENTS_SECRET_KEY`
- `GOOGLE_CALENDAR_API_KEY`

## Error Handling and Monitoring

### Global Error Handling Strategy
The platform implements comprehensive error handling with service-specific patterns:

```typescript
// Centralized error handling
private reformatTossAPIError(err: AxiosError) {
  const { status, data } = err.response;
  return new BadRequestException({
    message: TossCoreAPIHttpExceptionRecord[status][data?.code]
  });
}
```

### Monitoring and Logging
- **Structured Logging**: Winston-based logging with correlation IDs
- **Performance Monitoring**: Query execution time tracking
- **Error Tracking**: Comprehensive error categorization
- **Audit Trails**: Full transaction logging for compliance

## Security Considerations

### Authentication and Authorization
- **JWT-based Authentication**: Multi-tier access control
- **Role-based Permissions**: Construction hierarchy support
- **Temporary Access**: Time-limited document access
- **API Throttling**: Rate limiting with Redis storage

### Data Protection
- **Encryption**: At-rest and in-transit data encryption
- **Korean PIPA Compliance**: Personal information protection
- **Secure File Storage**: Private S3 buckets with Cognito access
- **Audit Logging**: Complete access trail maintenance

## Performance Optimization

### Caching Strategy
- **Redis Caching**: Multi-layer caching implementation
- **CDN Distribution**: CloudFront for static assets
- **Database Optimization**: Connection pooling and query optimization
- **Background Processing**: Async job handling for heavy operations

### Scalability Considerations
- **Horizontal Scaling**: Redis-backed WebSocket scaling
- **Database Pooling**: Optimized connection management
- **Queue Processing**: Distributed job processing
- **CDN Integration**: Global content delivery

## Business Context Integration

### Korean Construction Industry Requirements
- **Safety Compliance**: Real-time emergency response systems
- **Labor Law Adherence**: Attendance and overtime tracking
- **Document Management**: Construction permit and safety documentation
- **Financial Integration**: Korean payment gateway integration

### Regulatory Compliance
- **Data Privacy**: PIPA compliance implementation
- **Financial Regulations**: PG integration compliance
- **Safety Standards**: Construction safety requirement adherence
- **Labor Standards**: Working time and safety compliance

This integration architecture enables HongTong to provide comprehensive construction management services while meeting Korean regulatory requirements and industry standards.