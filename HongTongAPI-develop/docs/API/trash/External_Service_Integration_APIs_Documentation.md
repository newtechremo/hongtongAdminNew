# HyeonJangTong - External Service Integration APIs Documentation

## Overview

This documentation covers the remaining undocumented external service integration APIs for the HyeonJangTong construction safety platform. These endpoints handle background processing, rate limiting, translation services, AWS integrations, health monitoring, and other third-party system connections.

---

## 1. Background Queue Processing APIs

### Queue Management Dashboard

**Endpoint:** `GET /queues/*`
- **Purpose:** Bull MQ dashboard for monitoring background job queues
- **Authentication:** Basic Authentication (Back Office Admin credentials)
- **Access Control:** Production/Development environments only
- **Description:** Web-based dashboard for monitoring and managing background job queues

**Request Headers:**
```
Authorization: Basic <base64-encoded-credentials>
```

**Authentication Flow:**
- Basic authentication using back office admin phone number and password
- Validates credentials against `SignInBackOfficeAdminDto`
- Only accessible in production and development environments

**Available Queues:**
- Payment Queue: Payment processing jobs
- Attendance Queue: System leave and attendance processing
- FCM Queue: Firebase Cloud Messaging jobs
- Initialization Queue: System initialization jobs
- User Remove Queue: User cleanup jobs
- TongPlace State Queue: TongPlace state management jobs

---

## 2. Background Job Processors

### 2.1 Payment Processing Queue

**Queue Name:** `cluster`
**Prefix:** `{PAYMENT_QUEUE}`
**Concurrency:** 1000 concurrent jobs

**Job Data Structure:**
```typescript
interface TPaymentJobData {
  payment: Payment;
  tongPlace: TongPlace;
  paymentMethodUUID: string;
  isOnce: boolean;
}
```

**Processing Features:**
- Automatic retry with exponential backoff
- Toss Payments integration for card auto-billing
- Subscription plan renewal management
- Transaction state tracking (READY → IN-PROGRESS → DONE/FAILED)

**Job Options:**
- Attempts: 3 with exponential backoff
- Size limit: 100KB
- Retention: 3 years for completed/failed jobs

### 2.2 Attendance Processing Queue

**Queue Name:** `attendance`
**Prefix:** `{ATTENDANCE_QUEUE}`
**Concurrency:** 1000 concurrent jobs

**Job Data Structure:**
```typescript
interface SystemLeaveJobDataType {
  attendances: SystemLeaveAttendanceItemType;
  jobSequenceNo: number;
  jobName: string;
  alarmDate: Date;
  leaveDate: Date;
}
```

**Processing Features:**
- System leave automation after 3 notifications
- Attendance count updates across all user types
- FCM notifications for leave reminders
- Support for TongPlace, PartnerCompany, and Contractor attendances

**Processing States:**
- `ALREADY_LEAVE`: User already left
- `NOT_APPROVED`: Attendance not approved
- `SEND_ALARM`: Notification sent
- `LEAVE`: System processed leave
- `REMOVED`: Job removed

### 2.3 FCM Processing Queue

**Queue Name:** `fcm`
**Prefix:** `{FCM_QUEUE}`
**Concurrency:** 1000 concurrent jobs

**Job Data Structure:**
```typescript
interface RetryAttemptSendFCMJobDataType<T> {
  transactionUUID: string;
  jobSequenceNo: number;
  jobName: string;
  issuedAt: Date;
  executedAt?: Date;
}
```

**Processing Features:**
- Firebase Cloud Messaging with retry logic
- Multi-platform support (Android, iOS, Web)
- Dry-run mode for local/test environments
- Transaction tracking for message delivery
- Maximum 2 retry attempts

### 2.4 Initialization Processing Queue

**Queue Name:** `initialization`
**Prefix:** `{INITIALIZATION_QUEUE}`

**Features:**
- System initialization jobs
- Template data setup
- User onboarding processes
- Default configuration setup

### 2.5 User Removal Processing Queue

**Queue Name:** `userRemove`
**Prefix:** `{USER_REMOVE_QUEUE}`

**Features:**
- User data cleanup
- Permission removal
- Related entity cleanup
- Audit trail maintenance

### 2.6 TongPlace State Processing Queue

**Queue Name:** `tongPlaceState`
**Prefix:** `{TONG_PLACE_STATE_QUEUE}`

**Features:**
- TongPlace status management
- State transition processing
- Notification triggers
- Compliance checking

---

## 3. Rate Limiting and Throttling APIs

### Throttling Configuration

**Implementation:** Redis-based throttling with multiple time windows
**Storage:** Redis with connection pooling

**Throttle Limits:**
```typescript
throttlers: [
  {
    name: 'second',
    limit: 5,
    ttl: 1000,
    blockDuration: 500
  },
  {
    name: 'minute',
    limit: 150,
    ttl: 60000,
    blockDuration: 500
  },
  {
    name: 'hour',
    limit: 3000,
    ttl: 3600000,
    blockDuration: 500
  }
]
```

**Exempted Endpoints:**
- `/` (Health check)
- `/search-tong-place`
- `/search-with-contractor`
- `/infos`
- `permission-profiles`
- `detail`
- `/cognito`
- `/refresh-access-token`
- `team/search-partner-company-team`
- `team/search-contractor-team`

**Error Response:**
```json
{
  "message": "Rate limit exceeded {limit} per {throttler.name}",
  "statusCode": 429
}
```

**Tracking Method:** IP-based with proxy support (X-Forwarded-For header)

---

## 4. Translation Service Integration

### GPT-based Translation API

**Service:** OpenAI GPT-4o-mini-2024-07-18
**Purpose:** Multi-language content translation with safety validation

**Configuration:**
```typescript
class GptService {
  DEFAULT_USE_MODEL = 'gpt-4o-mini-2024-07-18';
}
```

**Translation Method:**
```typescript
async chat(
  content: string,
  srcLanguageCode: LanguageCodeType,
  targetLanguageCode: LanguageCodeType
): Promise<{
  completions: ChatCompletion;
  userPromptTokenSize: number;
  systemPromptTokenSize: number;
}>
```

**Features:**
- Token counting and size limits
- Safety managers for content filtering
- Structure validation for translated content
- DTO validation for response integrity
- Timeout handling (10 seconds default)

**Supported Languages:**
- Korean (ko-KR)
- English (en-US)
- Additional language codes as defined in constants

**Validation Process:**
1. Structure validation between source and target
2. Equal value checking for specified fields
3. DTO transformation and validation
4. Error handling for invalid responses

---

## 5. AWS Service Integrations

### 5.1 S3 File Storage Integration

**Service:** AWS S3
**Purpose:** File upload, download, and management

**File Upload Endpoint:** Used via MulterService in controllers
**Features:**
- Public and private bucket support
- File prefix organization
- MIME type validation
- File size limits
- Multi-part upload support

**File Prefixes:**
- `STATUS_PREFIX`: System status files
- `DOCUMENT_PREFIX`: Document files
- `PROFILE_PREFIX`: Profile images
- `ANNOUNCEMENT_PREFIX`: Announcement attachments

**Upload Parameters:**
```typescript
interface UploadSingleFileParamsDto {
  bucket: string;
  file: Express.Multer.File;
  prefix: string;
  resourceUUID: string;
}
```

### 5.2 SES Email Service Integration

**Service:** AWS Simple Email Service
**Purpose:** Transactional email sending

**Features:**
- Raw email sending
- Template-based emails
- Bounce and complaint handling
- Multi-language email templates

**Email Templates:**
- Sales manager welcome emails
- System notifications
- Password reset emails
- Account verification emails

### 5.3 Cognito Integration

**Service:** AWS Cognito
**Purpose:** User authentication and management

**Features:**
- User pool management
- Token validation
- User attribute management
- Multi-factor authentication support

---

## 6. Health Check and Monitoring APIs

### 6.1 Application Health Check

**Endpoint:** `GET /` (Default)
**Purpose:** Basic application health verification
**Authentication:** None required
**Throttling:** Exempted from rate limiting

**Response:**
```typescript
getHello(): string
```

**Versioned Health Check:**
**Endpoint:** `GET /v1/`
**Authentication:** None required
**Redis Integration:** Includes Redis connectivity check

### 6.2 Health Status Guard

**Guard:** `HealthStatusCheckGuard`
**Purpose:** Service availability enforcement
**Implementation:** Request-level health checking

**Behavior:**
- Checks `request.isOperatingNormallyInfo.isOperatingNormally`
- Throws `ServiceUnavailableException` if service is down
- Returns custom error with service status information

**Error Response:**
```json
{
  "message": "{service status information}",
  "type": "IsOperatingUnNormally",
  "statusCode": 503
}
```

### 6.3 System Status Management

**Endpoint:** `POST /v1/status`
**Purpose:** Create system status announcements
**Authentication:** JWT Back Office Admin required

**Status Types:**
- Normal announcements (`isNormalAnnouncement: true`)
- System health status updates (`healthStatus` enum)

**Health Status Options:**
- `OperatingNormally`
- `ApplyingHotfix`
- `InMaintenanceMode`

**Features:**
- File attachment support (up to 5 files)
- Multi-language content
- Status history tracking
- User notification integration

---

## 7. Integration Architecture Overview

### 7.1 Queue System Architecture

```
Redis Cluster
├── Payment Queue (cluster)
├── Attendance Queue (attendance)
├── FCM Queue (fcm)
├── Initialization Queue (initialization)
├── User Remove Queue (userRemove)
└── TongPlace State Queue (tongPlaceState)
```

**Configuration:**
- Connection pooling with environment-based settings
- Streams with max length: 50,000 events
- Default job options with exponential backoff
- Size limits: 100KB per job
- Retention: 3 years for completed/failed jobs

### 7.2 Authentication Integration Flow

```
Client Request
├── Rate Limiting (Redis-based)
├── Health Status Check
├── JWT Validation
│   ├── User Guard (JWTUserGuard)
│   ├── Admin Guard (JWTBackOfficeAdminGuard)
│   └── Temporary Auth Guard (JWTTemporaryAuthGuard)
├── Role-based Access Control
└── Resource Access
```

### 7.3 External Service Dependencies

**AWS Services:**
- S3: File storage and CDN
- SES: Email delivery
- Cognito: User management

**Third-party APIs:**
- OpenAI GPT: Translation services
- Toss Payments: Payment processing
- Firebase: Push notifications
- Google Calendar: Holiday data

**Infrastructure Services:**
- Redis: Caching, sessions, queues
- MongoDB: Document storage
- MySQL: Relational data

### 7.4 Queue Processing Workflow

```mermaid
graph TD
    A[Job Enqueued] --> B[Worker Picks Up Job]
    B --> C[Update Progress 0%]
    C --> D[Process Business Logic]
    D --> E{Success?}
    E -->|Yes| F[Update Progress 100%]
    E -->|No| G[Retry Logic]
    G --> H{Max Retries?}
    H -->|No| I[Exponential Backoff]
    I --> D
    H -->|Yes| J[Mark as Failed]
    F --> K[Job Complete]
    J --> L[Error Handling]
```

---

## 8. Security and Operational Considerations

### 8.1 Security Features

- **Authentication:** Multi-tier JWT with role-based access
- **Rate Limiting:** IP-based with Redis storage
- **File Validation:** MIME type and size restrictions
- **Input Validation:** DTO validation with class-validator
- **Error Handling:** Serialized error responses
- **Audit Logging:** Comprehensive logging with RemoLogger

### 8.2 Performance Optimizations

- **Connection Pooling:** Database and Redis connections
- **Queue Concurrency:** 1000 concurrent workers per queue
- **Caching Strategy:** Redis-based with TTL management
- **Background Processing:** Non-blocking job execution
- **Retry Mechanisms:** Exponential backoff with limits

### 8.3 Monitoring and Alerting

- **Queue Dashboard:** Bull MQ dashboard with authentication
- **Health Checks:** Multi-level health verification
- **Error Tracking:** Detailed error logging and serialization
- **Performance Metrics:** Job completion times and retry rates
- **System Status:** Real-time status management and notifications

### 8.4 Environment Configurations

**Development:**
- Dry-run mode for external services
- Extended timeouts for debugging
- Verbose logging enabled

**Production:**
- Live service integration
- Optimized retry strategies
- Monitoring and alerting active

---

## 9. Error Handling and Recovery

### 9.1 Queue Job Failure Handling

- **Automatic Retries:** Up to 3 attempts with exponential backoff
- **Dead Letter Handling:** Failed jobs retained for analysis
- **Transaction Rollback:** Database consistency maintenance
- **Notification System:** Admin alerts for critical failures

### 9.2 Service Unavailability

- **Graceful Degradation:** Health status-based service limiting
- **Circuit Breaker Patterns:** Prevent cascade failures
- **Fallback Mechanisms:** Alternative processing paths
- **Recovery Procedures:** Automated service restoration

---

This documentation provides comprehensive coverage of the external service integration APIs, focusing on enterprise-grade specifications, technical implementation details, and operational requirements for the HyeonJangTong construction safety platform.