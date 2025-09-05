# Schedule Queue Module Documentation

## Overview

The Schedule Queue module (note: directory name has typo "scehdule-queue") is a comprehensive background job processing system that handles asynchronous operations across the 현장통 (HongTong) system. It implements a distributed queue system using BullMQ and Redis for processing payments, attendance management, FCM notifications, system initialization, and user cleanup tasks. This module is classified as **P2 (Supporting Module)** in the system architecture.

## Purpose

- Process background jobs for payment operations
- Handle automated attendance management and system leave notifications
- Manage FCM (Firebase Cloud Messaging) notifications and retries
- Execute system initialization tasks for new entities
- Process user removal and cleanup operations
- Monitor TongPlace state changes
- Provide queue monitoring and management UI

## Technical Architecture

### Module Structure
```
scehdule-queue/
├── schedule-queue.module.ts                    # Main module with queue configuration
├── basic-auth.middleware.ts                    # Queue UI authentication
├── attendance-processor.provide.ts             # Attendance processor provider
├── attendance-processor.spec.ts                # Attendance processor tests
├── attendance.processor.ts                     # Attendance job processor
├── fcm-processor.provider.ts                   # FCM processor provider
├── fcm-processor.spec.ts                       # FCM processor tests
├── fcm.processor.ts                            # FCM job processor
├── initialization-processor.provide.ts         # Init processor provider
├── initialization-processor.spec.ts            # Init processor tests
├── initialization.processor.ts                 # System initialization processor
├── payment-processor.provide.ts                # Payment processor provider
├── payment-processor.spec.ts                   # Payment processor tests
├── payment.processor.ts                        # Payment job processor
├── tong-place-state-processor.provide.ts       # TongPlace state processor provider
├── tong-place-state-processor.spec.ts          # TongPlace state processor tests
├── tong-place-state.processor.ts               # TongPlace state job processor
├── user-remove-processor.provide.ts            # User removal processor provider
├── user-remove.processor.ts                    # User removal job processor
├── dto/
│   ├── send-initialization-state.dto.ts        # Initialization DTOs
│   └── send-system-leave-alarm.dto.ts          # System leave alarm DTOs
└── utils/
    └── generate-options.ts                     # Job option generators
```

### Dependencies

#### Internal Dependencies
- `RemoLoggerModule` - Logging system
- `TossClientModule` - Payment processing
- Multiple service providers for different domains
- Database modules (MySQL and MongoDB)
- Redis configuration
- FCM service for notifications

#### External Dependencies
- `@nestjs/bullmq` - Queue management
- `@bull-board/api` - Queue monitoring UI
- `@bull-board/express` - Express adapter for queue UI
- `bullmq` - Job queue implementation
- `ioredis` - Redis client
- `date-fns` - Date manipulation
- `moment-timezone` - Timezone handling

## Core Implementation

### Queue Configuration

**ScheduleQueueModule** (`src/handler/scehdule-queue/schedule-queue.module.ts:65`)

The module manages six distinct queues:

1. **PAYMENT_QUEUE** - Payment processing jobs
2. **ATTENDANCE_QUEUE** - Attendance management jobs
3. **FCM_QUEUE** - Push notification jobs
4. **INITIALIZATION_QUEUE** - System initialization jobs
5. **USER_REMOVE_QUEUE** - User cleanup jobs
6. **TONG_PLACE_STATE_QUEUE** - TongPlace state management jobs

**Queue Configuration Features:**
- Redis connection management with environment-specific options
- Bull Board integration for queue monitoring
- Basic authentication for queue UI access
- Configurable retry policies and job persistence
- Stream event logging with configurable limits

### Job Processors

#### 1. AttendanceProcessor (`src/handler/scehdule-queue/attendance.processor.ts:129`)

**Purpose**: Handles automated attendance management and system leave notifications.

**Key Features:**
- **System Leave Management**: Automatically processes employee checkout after multiple warnings
- **FCM Notifications**: Sends push notifications for attendance reminders
- **Multi-Level Attendance**: Supports TongPlace, PartnerCompany, and Contractor attendance
- **Progressive Warnings**: Implements 3-strike system before automatic checkout

**Job Data Structure:**
```typescript
export type SystemLeaveJobDataType = {
  attendances: SystemLeaveAttendanceItemType;
  jobSequenceNo: number;
  jobName: string;
  alarmDate: Date;
  leaveDate: Date;
};
```

**Processing Flow:**
1. Validate attendance records
2. Check if system leave is required (jobSequenceNo > 2)
3. If not required: send alarm and schedule next check
4. If required: process automatic checkout
5. Update attendance counts and statistics

#### 2. PaymentProcessor (`src/handler/scehdule-queue/payment.processor.ts:45`)

**Purpose**: Processes payment transactions and subscription renewals.

**Key Features:**
- **Toss Integration**: Handles Toss payment API calls
- **Subscription Management**: Processes recurring payments
- **Payment Chaining**: Links related payments for subscription continuity
- **Environment Handling**: Mock responses for non-production environments

**Job Data Structure:**
```typescript
export type TPaymentJobData = {
  payment: Payment;
  tongPlace: TongPlace;
  paymentMethodUUID: string;
  isOnce: boolean;
};
```

**Processing Flow:**
1. Validate payment and payment method
2. Update payment status to IN-PROGRESS
3. Process payment through Toss API
4. Update payment status based on result
5. Create next payment job if subscription renewal needed

#### 3. FCMProcessor (`src/handler/scehdule-queue/fcm.processor.ts:38`)

**Purpose**: Handles Firebase Cloud Messaging notifications and retry logic.

**Key Features:**
- **Retry Mechanism**: Implements exponential backoff for failed notifications
- **Transaction Tracking**: Maintains FCM transaction records
- **Multi-Platform Support**: Handles iOS, Android, and Web notifications
- **Dry Run Mode**: Testing mode for non-production environments

**Job Data Structure:**
```typescript
export type RetryAttemptSendFCMJobDataType<T> = {
  transactionUUID: string;
  jobSequenceNo: number;
  jobName: string;
  issuedAt: Date;
  executedAt?: Date;
};
```

**Processing Flow:**
1. Retrieve FCM transaction record
2. Check retry count (max 2 attempts)
3. Process message sending
4. Update transaction status
5. Schedule retry if needed

#### 4. InitializationProcessor (`src/handler/scehdule-queue/initialization.processor.ts`)

**Purpose**: Handles system initialization tasks for new entities.

**Key Features:**
- **Entity Setup**: Initializes new TongPlaces and Contractors
- **Template Data**: Applies default configurations and templates
- **Job Generators**: Creates standardized initialization jobs

#### 5. UserRemoveProcessor (`src/handler/scehdule-queue/user-remove.processor.ts`)

**Purpose**: Processes user removal and cleanup operations.

**Key Features:**
- **Data Cleanup**: Removes user-related data across the system
- **Cascade Operations**: Handles related entity cleanup
- **Audit Trail**: Maintains records of removal operations

#### 6. TongPlaceStateProcessor (`src/handler/scehdule-queue/tong-place-state.processor.ts`)

**Purpose**: Manages TongPlace state changes and related operations.

**Key Features:**
- **State Transitions**: Handles TongPlace lifecycle changes
- **Dependent Updates**: Updates related entities when state changes
- **Notification Logic**: Triggers notifications for state changes

## Business Logic

### Queue Management Strategy

**Concurrency Control:**
- High concurrency (1000) for FCM and attendance processors
- Separate prefixes for queue isolation
- Job deduplication using unique job IDs

**Job Persistence:**
- Configurable retention policies
- Long-term storage for audit trails (3 years)
- Separate policies for completed vs failed jobs

**Retry Logic:**
- Exponential backoff for failed jobs
- Maximum retry attempts (typically 3)
- Dead letter queue handling

### System Leave Management

**Progressive Warning System:**
1. **First Warning**: Send notification, schedule next check (15 minutes)
2. **Second Warning**: Send notification, schedule next check (15 minutes)
3. **Third Warning**: Send notification, schedule next check (15 minutes)
4. **Automatic Checkout**: Process system leave after 3 warnings

**Attendance Processing:**
- Multi-level attendance tracking (TongPlace, PartnerCompany, Contractor)
- Automatic count updates
- Role-based processing
- Accident tracking integration

### Payment Processing

**Subscription Lifecycle:**
1. Process current payment
2. Update payment status
3. Create next payment record
4. Link payments for continuity
5. Schedule next payment job

**Error Handling:**
- Payment status tracking
- Toss API error handling
- Rollback mechanisms
- Audit logging

## Integration Points

### Redis Configuration

**Environment-Specific Setup:**
- Development/Production: Basic Redis connection
- Test/Local: Redis with authentication
- Configurable database selection
- Connection pooling

### Bull Board Integration

**Queue Monitoring:**
- Web UI for queue inspection
- Real-time job status monitoring
- Basic authentication protection
- Multi-queue dashboard

### External Services

**Toss Payment API:**
- Card auto-billing integration
- Payment status synchronization
- Error handling and retries

**Firebase Cloud Messaging:**
- Multi-platform notification support
- Retry mechanism for failed sends
- Message tracking and analytics

### Database Integration

**Transaction Management:**
- All operations wrapped in transactions
- Rollback on failures
- Consistent state management

**Multi-Database Support:**
- MySQL for transactional data
- MongoDB for document storage
- Redis for queue state

## Configuration

### Environment Variables
```
REDIS_HOST=<Redis server host>
REDIS_PORT=<Redis server port>
REDIS_USERNAME=<Redis username>
REDIS_PASSWORD=<Redis password>
REDIS_DATABASE=<Redis database number>
NODE_ENV=<Environment (development/production/test/local)>
```

### Queue Configuration
```typescript
defaultJobOptions: {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 1000,
  },
  sizeLimit: 100000,
}
```

### Stream Configuration
```typescript
streams: {
  events: {
    maxLen: 50000,  // 10000 * 5
  },
}
```

## Usage Examples

### Adding Payment Job
```typescript
await paymentQueue.add(
  `${tongPlace.name}-${payment.subscribePlan.name}`,
  {
    payment,
    tongPlace,
    paymentMethodUUID,
    isOnce: false
  },
  {
    jobId: payment.uuid,
    delay: 1000 * 60,
    removeOnComplete: { age: 3600 * 24 * 365 * 3, count: 1000 },
    removeOnFail: { age: 3600 * 24 * 365 * 3, count: 1000 }
  }
);
```

### Adding Attendance Job
```typescript
await attendanceQueue.add(
  systemLeaveJobName,
  {
    attendances: systemLeaveAttendanceItem,
    jobSequenceNo: 1,
    jobName: systemLeaveJobName,
    alarmDate: new Date(Date.now() + 15 * 60 * 1000),
    leaveDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
  },
  generateSystemLeaveJobOptions(jobId, alarmDate, now)
);
```

### Adding FCM Retry Job
```typescript
await fcmQueue.add(
  retryJobName,
  {
    transactionUUID: fcmTransaction.uuid,
    jobSequenceNo: 1,
    jobName: retryJobName,
    issuedAt: new Date(),
    executedAt: null
  },
  {
    delay: 5000,
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 }
  }
);
```

## Technical Specifications

### Performance Characteristics
- **High Concurrency**: 1000 concurrent jobs per processor
- **Efficient Queuing**: Redis-based job storage
- **Stream Processing**: Event-driven architecture
- **Scalable Design**: Multiple processor instances support

### Error Handling
- **Comprehensive Logging**: Detailed error tracking
- **Graceful Degradation**: Fallback mechanisms
- **Transaction Rollback**: Consistent state management
- **Retry Policies**: Configurable retry strategies

### Monitoring & Observability
- **Bull Board UI**: Real-time queue monitoring
- **Job Progress Tracking**: Detailed progress updates
- **Event Logging**: Worker lifecycle events
- **Metrics Collection**: Job completion statistics

## Reconstruction Guidelines

### Setting Up the Module

1. **Redis Configuration**
   - Set up Redis server with proper authentication
   - Configure connection parameters
   - Set up database isolation

2. **Queue Registration**
   - Register all six queues with proper prefixes
   - Configure retry policies
   - Set up job persistence options

3. **Processor Setup**
   - Configure worker concurrency
   - Set up job handlers
   - Implement error handling

4. **Monitoring Setup**
   - Configure Bull Board UI
   - Set up basic authentication
   - Configure queue dashboard

### Extending the Module

1. **Adding New Queues**
   - Define queue constants
   - Create processor class
   - Configure queue options
   - Update module registration

2. **Custom Job Types**
   - Define job data interfaces
   - Implement job processors
   - Add validation logic
   - Configure retry policies

3. **Monitoring Enhancement**
   - Add custom metrics
   - Implement alerting
   - Create custom dashboards
   - Add performance tracking

## Domain Context

Within the 현장통 (HongTong) system, the Schedule Queue module serves as the backbone for:

- **Asynchronous Operations**: Processing time-consuming tasks without blocking API responses
- **Business Process Automation**: Handling recurring operations like subscription renewals
- **System Reliability**: Ensuring critical operations complete even after failures
- **Scalability**: Distributing workload across multiple workers
- **User Experience**: Providing responsive interfaces through background processing

The module integrates with virtually every other component in the system, making it a critical piece of the overall architecture for handling construction site management operations at scale.

---

✅ **Created documentation: ./docs/src/handler/scehdule-queue/README.md**