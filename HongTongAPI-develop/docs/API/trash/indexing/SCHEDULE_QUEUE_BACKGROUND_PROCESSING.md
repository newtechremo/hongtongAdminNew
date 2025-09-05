# Schedule Queue and Background Processing Systems Documentation

## Overview

The HongTong API implements a comprehensive background job processing system using BullMQ with Redis. This system handles asynchronous tasks critical to construction site management, including attendance processing, payment processing, notifications, user management, and site state management.

## Queue Architecture

### Core Queue System (`ScheduleQueueModule`)

**File**: `/src/handler/scehdule-queue/schedule-queue.module.ts`

**Architecture Features**:
- **BullMQ Integration**: Modern Redis-based queue system
- **Multiple Queue Types**: Specialized queues for different business domains
- **Web Dashboard**: Bull Board integration for queue monitoring
- **Transaction Support**: Database transaction handling with error recovery
- **Scalable Concurrency**: High-concurrency processing (1000 jobs per queue)

### Queue Types and Prefixes

```typescript
// Six specialized queues for different business processes
ATTENDANCE_QUEUE ('attendance')
PAYMENT_QUEUE ('payment')
FCM_QUEUE ('fcm')
INITIALIZATION_QUEUE ('initialization')
USER_REMOVE_QUEUE ('user-remove')
TONG_PLACE_STATE_QUEUE ('tong-place-state')
```

### Redis Configuration

**Environment-based Configuration**:
```typescript
// Production/Development
{
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  host: process.env.REDIS_HOST,
  username: 'default',
  db: parseInt(process.env.REDIS_DATABASE, 10)
}

// Other environments
{
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  host: process.env.REDIS_HOST,
  username: process.env.REDIS_USERNAME,
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DATABASE, 10)
}
```

### Job Configuration

**Default Job Options**:
```typescript
{
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 1000
  },
  sizeLimit: 100000,
  streams: {
    events: {
      maxLen: 50000 // 10000 * 5
    }
  }
}
```

## Queue Processors

### 1. Attendance Processor (`AttendanceProcessor`)

**File**: `/src/handler/scehdule-queue/attendance.processor.ts`

**Purpose**: Automated attendance leave processing and notifications

**Key Features**:

#### System Leave Management
- **Automated Leave Processing**: Processes leave requests after work hours
- **Multi-Level Warnings**: 3-step warning system before auto-leave
- **Attendance Approval Checking**: Validates attendance approval status
- **Multi-Entity Support**: TongPlace, PartnerCompany, and Contractor attendance

#### Job Processing Flow
```typescript
enum SystemLeaveJobProcessState {
  'ALREADY_LEAVE' = 'ALREADY_LEAVE',
  'NOT_APPROVED' = 'NOT_APPROVED', 
  'SEND_ALARM' = 'SEND_ALARM',
  'LEAVE' = 'LEAVE',
  'REMOVED' = 'REMOVED'
}
```

#### Processing Logic
1. **Job Sequence Checking**: Determines if system leave is needed (after 3 warnings)
2. **Database Validation**: Checks current attendance status
3. **Auto-Leave Processing**: Automatically processes leave if criteria met
4. **Notification Dispatch**: Sends FCM notifications for warnings
5. **Next Job Scheduling**: Schedules follow-up jobs for incomplete leave

#### FCM Integration
- **Multi-Platform Notifications**: Android, iOS, and web push notifications
- **Korean Localization**: Native Korean language notifications
- **Attendance Alarm Content**: "퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다."

#### Data Types
```typescript
export type SystemLeaveJobDataType = {
  attendances: SystemLeaveAttendanceItemType;
  jobSequenceNo: number;
  jobName: string;
  alarmDate: Date;
  leaveDate: Date;
};

export type SystemLeaveAttendanceItemType = {
  tongPlaceAttendance?: TongPlaceAttendanceJobItemType;
  partnerCompanyAttendance?: PartnerCompanyAttendanceJobItemType;
  contractorAttendance?: ContractorAttendanceJobItemType;
};
```

### 2. Payment Processor (`PaymentProcessor`)

**File**: `/src/handler/scehdule-queue/payment.processor.ts`

**Purpose**: Automated subscription payment processing using Toss Payments

**Key Features**:

#### Payment Workflow
1. **Payment Validation**: Verifies payment and method existence
2. **Toss Integration**: Processes payments through Toss API
3. **Status Management**: Updates payment status throughout process
4. **Subscription Chaining**: Creates next payment for recurring subscriptions
5. **Error Handling**: Comprehensive failure state management

#### Payment States
```typescript
enum RemoPaymentProgressStatusEnum {
  READY = 'READY',
  'IN-PROGRESS' = 'IN-PROGRESS', 
  DONE = 'DONE',
  FAILED = 'FAILED'
}
```

#### Processing Flow
```typescript
// Job lifecycle management
@OnWorkerEvent('active') - Updates payment to IN-PROGRESS
@OnWorkerEvent('completed') - Updates payment to DONE
@OnWorkerEvent('failed') - Updates payment to FAILED
```

#### Subscription Management
- **Auto-Renewal**: Creates next payment automatically
- **Chain Linking**: Links payments in subscription chain
- **Configurable Delays**: Environment-based scheduling (1 minute delay)

### 3. FCM Processor (`FCMProcessor`)

**File**: `/src/handler/scehdule-queue/fcm.processor.ts`

**Purpose**: Firebase Cloud Messaging retry and delivery management

**Key Features**:

#### Retry Logic
- **Transaction-Based Retries**: Database transaction lookup for failed FCM messages
- **Limited Retry Attempts**: Maximum 2 retry attempts
- **Message Recreation**: Rebuilds FCM messages from stored transaction data

#### Job Processing
```typescript
export type RetryAttemptSendFCMJobDataType<T> = {
  transactionUUID: string;
  jobSequenceNo: number;
  jobName: string;
  issuedAt: Date;
  executedAt?: Date;
};
```

#### Processing Flow
1. **Transaction Lookup**: Finds FCM transaction by UUID
2. **Retry Validation**: Checks if retry attempts remain
3. **Message Reconstruction**: Rebuilds FCM messages from transaction data
4. **Delivery Attempt**: Sends multicast messages to target devices
5. **Result Tracking**: Updates transaction with delivery results

### 4. Initialization Processor (`InitializationProcessor`)

**File**: `/src/handler/scehdule-queue/initialization.processor.ts`

**Purpose**: Organization resource initialization automation

**Key Features**:

#### Multi-Step Initialization
```typescript
export const InitializationStepEnum = {
  0: 'JobTitle',
  1: 'Team', 
  2: 'RiskAssessment',
  JobTitle: 0,
  Team: 1,
  RiskAssessment: 2
} as const;
```

#### Supported Resource Types
- **TongPlace Initialization**: Construction site setup
- **Contractor Initialization**: Contractor organization setup

#### Initialization Tasks
1. **Job Title Creation**: Default job titles for organization
2. **Team Setup**: Default team structure creation
3. **Risk Assessment**: Default risk categories and assessments

#### State Management
```typescript
enum INITIALIZATION_STATE {
  JOB_TITLE_INITIALIZED = 'JOB_TITLE_INITIALIZED',
  TEAM_INITIALIZED = 'TEAM_INITIALIZED', 
  RISK_ASSESSMENT_INITIALIZED = 'RISK_ASSESSMENT_INITIALIZED',
  ALL_INITIALIZED = 'ALL_INITIALIZED'
}
```

#### Chain Processing
- **Sequential Jobs**: Each initialization step triggers the next
- **Progress Tracking**: Real-time initialization status updates
- **FCM Notifications**: Progress notifications to organization members

### 5. TongPlace State Processor (`TongPlaceStateProcessor`)

**File**: `/src/handler/scehdule-queue/tong-place-state.processor.ts`

**Purpose**: Construction site state lifecycle management

**Key Features**:

#### State Lifecycle
```typescript
enum TongPlaceStateEnum {
  NOT_STARTED = 'NOT_STARTED',
  IN_OPERATION = 'IN_OPERATION',
  STOPPED = 'STOPPED', 
  COMPLETED = 'COMPLETED',
  REQUESTED = 'REQUESTED',
  DISALLOWED = 'DISALLOWED'
}
```

#### Automated State Transitions
1. **NOT_STARTED → IN_OPERATION**: Scheduled at construction start date
2. **IN_OPERATION → COMPLETED**: Scheduled at construction end date

#### Job Scheduling Logic
```typescript
export const generateTongPlaceStateJobOptions = (
  jobId: string,
  tongPlaceState: TongPlaceStateType,
  constructionStartDate: Date,
  constructionEndDate: Date,
  now: Date
): JobsOptions => {
  let delay;
  if (tongPlaceState === TongPlaceStateEnum.NOT_STARTED) {
    delay = differenceInMilliseconds(constructionStartDate, now);
  } else if (tongPlaceState === TongPlaceStateEnum.IN_OPERATION) {
    delay = differenceInMilliseconds(constructionEndDate, now);
  }
  // Job options with calculated delay
};
```

### 6. User Remove Processor (`UserRemoveProcessor`)

**File**: `/src/handler/scehdule-queue/user-remove.processor.ts`

**Purpose**: User removal and cleanup operations
- **Status**: Currently stub implementation (placeholder for future functionality)
- **Structure**: Prepared for user removal workflow processing

## Queue Monitoring & Management

### Bull Board Integration

**Web Dashboard Features**:
- **Queue Overview**: Real-time queue status and metrics
- **Job Management**: Job inspection, retry, and removal
- **Performance Monitoring**: Job processing statistics
- **Basic Authentication**: Protected dashboard access

**Dashboard Configuration**:
```typescript
// Accessible at /queues endpoint
serverAdapter.setBasePath('/queues');
createBullBoard({
  queues: [
    new BullMQAdapter(paymentQueue),
    new BullMQAdapter(attendanceQueue),
    new BullMQAdapter(tongPlaceStateQueue),
    new BullMQAdapter(initializationQueue),
    new BullMQAdapter(userRemoveQueue),
    new BullMQAdapter(fcmQueue)
  ],
  serverAdapter
});
```

### Basic Auth Middleware (`BasicAuthMiddleware`)

**File**: `/src/handler/scehdule-queue/basic-auth.middleware.ts`

**Security Features**:
- **HTTP Basic Authentication**: Protects queue dashboard
- **Admin Validation**: Validates against back-office admin accounts
- **Environment-Aware**: Only active in production/development
- **Credential Validation**: Class-validator integration for input validation

## Job Lifecycle Management

### Worker Event Handling

**Standard Event Handlers**:
```typescript
@OnWorkerEvent('ready') - Worker initialization
@OnWorkerEvent('resumed') - Worker resume after pause
@OnWorkerEvent('stalled') - Handles stalled jobs
@OnWorkerEvent('active') - Job execution start
@OnWorkerEvent('completed') - Successful job completion
@OnWorkerEvent('failed') - Job failure handling
@OnWorkerEvent('paused') - Worker pause state
@OnWorkerEvent('closing') - Graceful shutdown start
@OnWorkerEvent('closed') - Worker shutdown complete
```

### Progress Tracking

**Job Progress Updates**:
```typescript
// Standard progress tracking pattern
await job.updateProgress(0);   // Start
await job.updateProgress(25);  // Quarter complete
await job.updateProgress(50);  // Half complete
await job.updateProgress(75);  // Three quarters
await job.updateProgress(100); // Complete
```

### Error Handling

**Transaction-Based Error Recovery**:
```typescript
// Common error handling pattern
const result = await executeQueryWithTransaction(
  this.dataSource,
  async (queryRunner) => {
    // Database operations within transaction
  },
  getSerializedErrorHandler(this.logger)
);
```

## Integration Points

### Database Integration
- **TypeORM Transaction Support**: Ensures data consistency
- **Multi-Entity Operations**: Handles complex database relationships
- **Error Recovery**: Automatic transaction rollback on failures

### External Service Integration
- **Toss Payments**: Payment processing integration
- **Firebase FCM**: Push notification delivery
- **AWS Cognito**: User management integration

### Logging and Monitoring
- **Structured Logging**: RemoLogger integration
- **Performance Metrics**: Job execution timing
- **Error Tracking**: Comprehensive error logging

## Configuration

### Environment Variables
```
REDIS_HOST - Redis server host
REDIS_PORT - Redis server port (default: 6379)
REDIS_USERNAME - Redis authentication username
REDIS_PASSWORD - Redis authentication password  
REDIS_DATABASE - Redis database number
NODE_ENV - Environment (affects job delays and dry-run mode)
```

### Job Retention Policies
```typescript
{
  removeOnComplete: {
    age: 3600 * 24 * 365 * 3, // 3 years
    count: 1000 // Keep 1000 jobs
  },
  removeOnFail: {
    age: 3600 * 24 * 365 * 3, // 3 years 
    count: 1000 // Keep 1000 failed jobs
  }
}
```

## Performance Characteristics

### Concurrency Settings
- **High Concurrency**: 1000 concurrent jobs per queue
- **Memory Management**: 100KB size limit per job
- **Stream Management**: 50,000 event retention per queue

### Retry Strategies
- **Exponential Backoff**: 1-second initial delay, exponential increase
- **Limited Retries**: Maximum 3 attempts per job
- **Failure Preservation**: Failed jobs retained for analysis

## Use Cases and Patterns

### Construction Site Management
- **Automated State Transitions**: Site lifecycle management
- **Attendance Automation**: Leave processing and notifications
- **Initialization Workflows**: New site setup automation

### Financial Operations
- **Subscription Processing**: Automated recurring payments
- **Payment Chain Management**: Linked payment sequences
- **Error Recovery**: Failed payment retry logic

### Communication Systems
- **Push Notifications**: Multi-platform message delivery
- **Retry Mechanisms**: Failed notification recovery
- **Localized Messaging**: Korean language support

### Data Management
- **User Lifecycle**: Account removal and cleanup
- **Resource Initialization**: Automated setup processes
- **State Synchronization**: Cross-system state management

This comprehensive background processing system provides the foundation for automated operations in the construction site management platform, ensuring reliable execution of critical business processes while maintaining data consistency and user experience quality.