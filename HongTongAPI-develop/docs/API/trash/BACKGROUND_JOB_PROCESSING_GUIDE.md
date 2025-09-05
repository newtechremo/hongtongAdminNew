# Background Job Processing Implementation Guide

## Overview

This guide provides comprehensive implementation details for the HongTong platform's background job processing system, built on BullMQ with Redis backing for reliable, scalable job processing including FCM notifications, attendance calculations, payment processing, and user management operations.

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [BullMQ Queue System](#bullmq-queue-system)
3. [FCM Notification Processing](#fcm-notification-processing)
4. [Attendance Processing](#attendance-processing)
5. [Payment Processing](#payment-processing)
6. [User Management Processing](#user-management-processing)
7. [Error Handling and Retry Logic](#error-handling-and-retry-logic)
8. [Monitoring and Observability](#monitoring-and-observability)
9. [Performance Optimization](#performance-optimization)
10. [Troubleshooting Guide](#troubleshooting-guide)

## Architecture Overview

### Queue Processing Architecture

```
┌─────────────────────────────────────────────────────────┐
│                 Application Layer                       │
│  ├── REST API Endpoints                                │
│  ├── WebSocket Gateways                               │
│  └── Scheduled Tasks                                  │
└─────────────────┬───────────────────────────────────────┘
                  │ Job Creation
┌─────────────────▼───────────────────────────────────────┐
│                 Queue System                           │
│  ├── FCM Queue (Notifications)                        │
│  ├── Attendance Queue (Calculations)                  │
│  ├── Payment Queue (Billing)                          │
│  ├── User Remove Queue (Cleanup)                      │
│  └── TongPlace State Queue (Site Management)          │
└─────────────────┬───────────────────────────────────────┘
                  │ Redis Storage
┌─────────────────▼───────────────────────────────────────┐
│                Redis Cluster                           │
│  ├── Job Storage                                      │
│  ├── Queue Management                                 │
│  ├── Worker Coordination                              │
│  └── Result Caching                                   │
└─────────────────┬───────────────────────────────────────┘
                  │ Processing
┌─────────────────▼───────────────────────────────────────┐
│              Worker Processes                          │
│  ├── FCM Processor (1000 concurrent)                  │
│  ├── Attendance Processor                             │
│  ├── Payment Processor                                │
│  └── Maintenance Processors                           │
└─────────────────────────────────────────────────────────┘
```

### Queue Types and Purposes

| Queue Type | Purpose | Concurrency | Retry Policy |
|------------|---------|-------------|--------------|
| FCM Queue | Push notifications | 1000 | Exponential backoff |
| Attendance Queue | Time calculations | 10 | Linear backoff |
| Payment Queue | Billing operations | 5 | Manual retry |
| User Remove Queue | Account cleanup | 1 | No retry |
| TongPlace State Queue | Site state management | 20 | Exponential backoff |

## BullMQ Queue System

### Queue Module Configuration

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/scehdule-queue/schedule-queue.module.ts
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST'),
          port: configService.get('REDIS_PORT'),
          // High availability configuration
          maxRetriesPerRequest: 3,
          retryDelayOnFailover: 100,
          lazyConnect: true,
          keepAlive: 30000
        },
        defaultJobOptions: {
          removeOnComplete: 100, // Keep last 100 completed jobs
          removeOnFail: 50,      // Keep last 50 failed jobs
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
      inject: [ConfigService],
    }),
    
    // Register individual queues
    BullModule.registerQueue(
      { name: FCM_QUEUE },
      { name: ATTENDANCE_QUEUE },
      { name: PAYMENT_QUEUE },
      { name: USER_REMOVE_QUEUE },
      { name: TONG_PLACE_STATE_QUEUE }
    ),
  ],
  providers: [
    FCMProcessor,
    AttendanceProcessor,
    PaymentProcessor,
    UserRemoveProcessor,
    TongPlaceStateProcessor,
  ],
})
export class ScheduleQueueModule {}
```

### Queue Injection Decorator

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/decorators/inject-queue.decorator.ts
import { Inject } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';

export const InjectFCMQueue = () => Inject(getQueueToken(FCM_QUEUE));
export const InjectAttendanceQueue = () => Inject(getQueueToken(ATTENDANCE_QUEUE));
export const InjectPaymentQueue = () => Inject(getQueueToken(PAYMENT_QUEUE));
```

## FCM Notification Processing

### FCM Processor Implementation

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/handler/scehdule-queue/fcm.processor.ts
@Processor(FCM_QUEUE, {
  concurrency: 1000,  // High concurrency for notification delivery
  prefix: FCM_QUEUE_PREFIX,
})
export class FCMProcessor extends WorkerHost {
  private readonly LOG_LABEL = FCMProcessor.name;

  constructor(
    private readonly fcmService: FcmService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE) private dataSource: DataSource,
    @InjectFCMQueue() private readonly queue: Queue,
  ) {
    super();
  }

  async process(
    job: Job<RetryAttemptSendFCMJobDataType<any>, any, string>,
  ): Promise<ProcessedJobResult> {
    this.logger.log(`Processing FCM job ${job.id}`);

    const { transactionUUID, jobSequenceNo, jobName } = job.data;
    const nextJobSequenceNo = jobSequenceNo + 1;

    await this.updateProgress(job, 10);

    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner: QueryRunner) => {
        // Retrieve FCM transaction record
        const fcmTransaction = await this.fcmService.getOneFCMTransaction(
          { uuid: transactionUUID, isRetryTransaction: true },
          queryRunner
        );

        if (!fcmTransaction) {
          throw new BadRequestException('Invalid FCM Transaction UUID');
        }

        // Check retry limit
        if (nextJobSequenceNo > 2) {
          await this.updateProgress(job, 100);
          return { fcmTransaction, isSendFCM: false, job };
        }

        // Process FCM messages
        const retryTargetMessages = plainToInstance(
          Array<FCMMulticastMessage<any>>,
          fcmTransaction.messages
        );

        const sendResult = await this.fcmService.sendMulticastMessageList(
          retryTargetMessages,
          this.isDryRun(),
          queryRunner,
          nextJobSequenceNo
        );

        await this.updateProgress(job, 100);
        return { fcmTransaction, isSendFCM: true, job: sendResult.job };
      },
      getSerializedErrorHandler(this.logger)
    );
  }

  // Worker event handlers
  @OnWorkerEvent('ready')
  async onReady() {
    this.logger.log('FCM Worker ready');
  }

  @OnWorkerEvent('stalled')
  async onStalled(jobId: string, prev: string) {
    this.logger.warn(`FCM Job stalled - ID: ${jobId}, Previous: ${prev}`);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    this.logger.error(`FCM Job failed - ID: ${job.id}, Error: ${error.message}`);
    
    // Send alert to monitoring system
    await this.alertService.sendAlert({
      type: 'FCM_JOB_FAILED',
      jobId: job.id,
      error: error.message,
      jobData: job.data
    });
  }

  private isDryRun(): boolean {
    const nodeENV = this.configService.get('NODE_ENV');
    return nodeENV === Environment.Local || nodeENV === Environment.Test;
  }
}
```

### FCM Job Data Types

```typescript
export type RetryAttemptSendFCMJobDataType<T> = {
  transactionUUID: string;
  jobSequenceNo: number;
  jobName: string;
  issuedAt: Date;
  executedAt?: Date;
  retryCount?: number;
  priority?: number;
};

export type FCMJobResult = {
  fcmTransaction: FcmTransactionEntity;
  isSendFCM: boolean;
  successCount: number;
  failureCount: number;
  job: Job;
};
```

### FCM Service Integration

```typescript
// FCM Service with queue integration
export class FcmService {
  public readonly MULTICAST_TOKEN_LIST_MAX_SIZE = 500;
  public readonly MULTICAST_GENERATE_TASK_MAX_SIZE = 40;

  async sendMulticastMessageList(
    messages: FCMMulticastMessage<any>[],
    dryRun: boolean,
    queryRunner?: QueryRunner,
    sequenceNo: number = 1
  ): Promise<{ job?: Job; results: any[] }> {
    const results = [];

    for (const message of messages) {
      try {
        if (dryRun) {
          // Simulate successful delivery in test environment
          results.push({ success: true, messageId: `dry-run-${Date.now()}` });
          continue;
        }

        const response = await this.fcmApp.messaging().sendMulticast({
          tokens: message.tokens,
          notification: message.notification,
          data: message.data,
          android: message.android,
          apns: message.apns,
          webpush: message.webpush
        });

        results.push(response);

        // Log delivery metrics
        this.logger.log(`FCM delivery - Success: ${response.successCount}, Failed: ${response.failureCount}`);

        // Handle failed tokens
        if (response.failureCount > 0) {
          await this.handleFailedTokens(response.responses, message.tokens, queryRunner);
        }

      } catch (error) {
        this.logger.error(`FCM send error: ${error.message}`);
        
        // Schedule retry job if needed
        if (sequenceNo < 3) {
          const retryJob = await this.queueRetryJob(message, sequenceNo + 1);
          return { job: retryJob, results };
        }
        
        results.push({ error: error.message });
      }
    }

    return { results };
  }

  private async queueRetryJob(
    message: FCMMulticastMessage<any>,
    sequenceNo: number
  ): Promise<Job> {
    const jobData: RetryAttemptSendFCMJobDataType<any> = {
      transactionUUID: message.transactionUUID,
      jobSequenceNo: sequenceNo,
      jobName: `FCM_RETRY_${sequenceNo}`,
      issuedAt: new Date(),
      retryCount: sequenceNo - 1
    };

    // Calculate exponential backoff delay
    const delay = calculateExponentialBackoff(sequenceNo - 1);

    return await this.fcmQueue.add('retry-fcm-send', jobData, {
      delay,
      priority: 5, // Higher priority for retries
      removeOnComplete: 10,
      removeOnFail: 5
    });
  }
}
```

## Attendance Processing

### Attendance Processor Implementation

```typescript
@Processor(ATTENDANCE_QUEUE, {
  concurrency: 10, // Moderate concurrency for calculation accuracy
  prefix: ATTENDANCE_QUEUE_PREFIX,
})
export class AttendanceProcessor extends WorkerHost {
  
  constructor(
    private readonly attendanceService: AttendanceService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE) private dataSource: DataSource,
  ) {
    super();
  }

  async process(job: Job<AttendanceJobData>): Promise<AttendanceProcessResult> {
    const { type, tongPlaceUUID, contractorUUID, date } = job.data;

    await this.updateProgress(job, 10);

    switch (type) {
      case 'DAILY_CALCULATION':
        return await this.processDailyCalculation(job);
      
      case 'OVERTIME_CALCULATION':
        return await this.processOvertimeCalculation(job);
      
      case 'MONTHLY_SUMMARY':
        return await this.processMonthlySummary(job);
      
      default:
        throw new Error(`Unknown attendance job type: ${type}`);
    }
  }

  private async processDailyCalculation(job: Job<AttendanceJobData>): Promise<AttendanceProcessResult> {
    const { tongPlaceUUID, contractorUUID, date } = job.data;

    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner: QueryRunner) => {
        await this.updateProgress(job, 30);

        // Calculate daily working hours
        const attendanceRecords = await this.attendanceService.getDailyRecords(
          tongPlaceUUID, contractorUUID, date, queryRunner
        );

        await this.updateProgress(job, 50);

        // Calculate overtime and regular hours
        const calculation = this.calculateWorkingHours(attendanceRecords);
        
        await this.updateProgress(job, 70);

        // Save calculation results
        await this.attendanceService.saveDailyCalculation(
          tongPlaceUUID, contractorUUID, date, calculation, queryRunner
        );

        await this.updateProgress(job, 90);

        // Trigger real-time updates
        await this.broadcastAttendanceUpdate(tongPlaceUUID, contractorUUID, calculation);

        await this.updateProgress(job, 100);

        return {
          success: true,
          calculation,
          processedAt: new Date()
        };
      }
    );
  }

  private calculateWorkingHours(records: AttendanceRecord[]): WorkingHoursCalculation {
    // Korean labor law compliant calculation
    const regularHoursLimit = 8; // 8 hours per day
    const overtimeRate = 1.5;

    let totalMinutes = 0;
    let breakMinutes = 0;

    // Process check-in/check-out pairs
    for (let i = 0; i < records.length; i += 2) {
      const checkIn = records[i];
      const checkOut = records[i + 1];

      if (checkIn && checkOut && checkIn.type === 'CHECK_IN' && checkOut.type === 'CHECK_OUT') {
        const workMinutes = moment(checkOut.timestamp).diff(moment(checkIn.timestamp), 'minutes');
        totalMinutes += workMinutes;
      }
    }

    // Calculate break time (mandatory in Korea for >4 hours)
    if (totalMinutes > 240) { // More than 4 hours
      breakMinutes = Math.max(30, Math.floor(totalMinutes / 240) * 30);
    }

    const netWorkingMinutes = totalMinutes - breakMinutes;
    const netWorkingHours = netWorkingMinutes / 60;

    const regularHours = Math.min(netWorkingHours, regularHoursLimit);
    const overtimeHours = Math.max(0, netWorkingHours - regularHoursLimit);

    return {
      totalMinutes,
      breakMinutes,
      netWorkingMinutes,
      regularHours,
      overtimeHours,
      overtimeRate,
      isCompliant: overtimeHours <= 12 // Korean overtime limit
    };
  }
}
```

## Payment Processing

### Payment Processor Implementation

```typescript
@Processor(PAYMENT_QUEUE, {
  concurrency: 5, // Low concurrency for financial operations
  prefix: PAYMENT_QUEUE_PREFIX,
})
export class PaymentProcessor extends WorkerHost {
  
  constructor(
    private readonly paymentService: PaymentService,
    private readonly tossClient: TossClient,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE) private dataSource: DataSource,
  ) {
    super();
  }

  async process(job: Job<PaymentJobData>): Promise<PaymentProcessResult> {
    const { type, paymentUUID, amount, billingKey } = job.data;

    // Financial operations require strict error handling
    try {
      await this.updateProgress(job, 10);

      switch (type) {
        case 'SUBSCRIPTION_BILLING':
          return await this.processSubscriptionBilling(job);
        
        case 'ONE_TIME_PAYMENT':
          return await this.processOneTimePayment(job);
        
        case 'REFUND_PROCESSING':
          return await this.processRefund(job);
        
        default:
          throw new Error(`Unknown payment job type: ${type}`);
      }
    } catch (error) {
      // Critical financial error handling
      await this.handlePaymentError(job, error);
      throw error;
    }
  }

  private async processSubscriptionBilling(job: Job<PaymentJobData>): Promise<PaymentProcessResult> {
    const { paymentUUID, billingKey, amount } = job.data;

    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner: QueryRunner) => {
        await this.updateProgress(job, 20);

        // Verify billing key validity
        const billingKeyInfo = await this.paymentService.validateBillingKey(
          billingKey, queryRunner
        );

        if (!billingKeyInfo.isValid) {
          throw new Error('Invalid or expired billing key');
        }

        await this.updateProgress(job, 40);

        // Process payment through Toss
        const paymentResult = await this.tossClient.acceptCardAutoBilling(
          { billingKey },
          { amount, orderName: 'HongTong Subscription' }
        );

        await this.updateProgress(job, 70);

        // Save payment record
        await this.paymentService.savePaymentResult(
          paymentUUID, paymentResult, queryRunner
        );

        await this.updateProgress(job, 90);

        // Send confirmation email
        await this.paymentService.sendPaymentConfirmation(
          billingKeyInfo.userEmail, paymentResult
        );

        await this.updateProgress(job, 100);

        return {
          success: true,
          paymentId: paymentResult.paymentKey,
          amount: paymentResult.totalAmount,
          processedAt: new Date()
        };
      }
    );
  }

  private async handlePaymentError(job: Job<PaymentJobData>, error: Error): Promise<void> {
    // Log critical payment error
    this.logger.error(`Payment processing failed - Job: ${job.id}, Error: ${error.message}`);

    // Send alert to financial team
    await this.alertService.sendCriticalAlert({
      type: 'PAYMENT_PROCESSING_FAILED',
      jobId: job.id,
      jobData: job.data,
      error: error.message,
      timestamp: new Date()
    });

    // Update payment status to failed
    await this.paymentService.markPaymentFailed(job.data.paymentUUID, error.message);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    // Financial operations require immediate attention on failure
    await this.alertService.sendSlackAlert({
      channel: '#financial-alerts',
      message: `🚨 Payment Job Failed: ${job.id}`,
      error: error.message,
      jobData: job.data
    });
  }
}
```

## User Management Processing

### User Remove Processor

```typescript
@Processor(USER_REMOVE_QUEUE, {
  concurrency: 1, // Sequential processing for data integrity
  prefix: USER_REMOVE_QUEUE_PREFIX,
})
export class UserRemoveProcessor extends WorkerHost {
  
  constructor(
    private readonly userService: UserService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE) private dataSource: DataSource,
  ) {
    super();
  }

  async process(job: Job<UserRemoveJobData>): Promise<UserRemoveResult> {
    const { userUUID, removeType, requestedBy } = job.data;

    await this.updateProgress(job, 10);

    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner: QueryRunner) => {
        // Verify removal authorization
        const canRemove = await this.userService.canRemoveUser(
          userUUID, requestedBy, queryRunner
        );

        if (!canRemove) {
          throw new Error('Insufficient permissions for user removal');
        }

        await this.updateProgress(job, 20);

        switch (removeType) {
          case 'SOFT_DELETE':
            return await this.processSoftDelete(job, queryRunner);
          
          case 'HARD_DELETE':
            return await this.processHardDelete(job, queryRunner);
          
          case 'GDPR_DELETION':
            return await this.processGDPRDeletion(job, queryRunner);
        }
      }
    );
  }

  private async processSoftDelete(
    job: Job<UserRemoveJobData>, 
    queryRunner: QueryRunner
  ): Promise<UserRemoveResult> {
    const { userUUID } = job.data;

    await this.updateProgress(job, 30);

    // Mark user as deleted
    await this.userService.markUserDeleted(userUUID, queryRunner);

    await this.updateProgress(job, 50);

    // Archive user data
    await this.userService.archiveUserData(userUUID, queryRunner);

    await this.updateProgress(job, 70);

    // Remove from active sessions
    await this.sessionService.terminateUserSessions(userUUID);

    await this.updateProgress(job, 90);

    // Log deletion for audit
    await this.auditService.logUserDeletion(userUUID, 'SOFT_DELETE', job.data.requestedBy);

    await this.updateProgress(job, 100);

    return {
      success: true,
      removalType: 'SOFT_DELETE',
      processedAt: new Date()
    };
  }
}
```

## Error Handling and Retry Logic

### Exponential Backoff Implementation

```typescript
// File: /mnt/d/claude_project/tongpeople/HongTongAPI-develop/src/utils/calculateUtil.ts
export function calculateExponentialBackoff(
  attempt: number, 
  baseDelay: number = 2000,
  maxDelay: number = 30000
): number {
  const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
  
  // Add jitter to prevent thundering herd
  const jitter = Math.random() * 0.1 * delay;
  
  return Math.floor(delay + jitter);
}
```

### Error Classification and Handling

```typescript
export class QueueErrorHandler {
  static classifyError(error: Error): ErrorClassification {
    if (error.message.includes('ECONNREFUSED')) {
      return { type: 'NETWORK', retryable: true, delay: 5000 };
    }
    
    if (error.message.includes('Quota exceeded')) {
      return { type: 'RATE_LIMIT', retryable: true, delay: 60000 };
    }
    
    if (error.message.includes('Invalid credentials')) {
      return { type: 'AUTH', retryable: false, delay: 0 };
    }
    
    if (error.message.includes('Validation failed')) {
      return { type: 'VALIDATION', retryable: false, delay: 0 };
    }
    
    return { type: 'UNKNOWN', retryable: true, delay: 10000 };
  }

  static async handleError(
    job: Job,
    error: Error,
    logger: RemoLogger
  ): Promise<void> {
    const classification = this.classifyError(error);
    
    logger.error(`Job ${job.id} failed: ${error.message}`, {
      jobData: job.data,
      errorType: classification.type,
      retryable: classification.retryable,
      attemptsMade: job.attemptsMade
    });

    if (!classification.retryable) {
      // Move to dead letter queue or alert administrators
      await job.moveToFailed(error, 'Non-retryable error');
    }
  }
}
```

## Monitoring and Observability

### Queue Monitoring Service

```typescript
@Injectable()
export class QueueMonitoringService {
  constructor(
    @InjectFCMQueue() private fcmQueue: Queue,
    @InjectAttendanceQueue() private attendanceQueue: Queue,
    @InjectPaymentQueue() private paymentQueue: Queue,
    private logger: RemoLogger,
  ) {
    this.setupMonitoring();
  }

  private setupMonitoring(): void {
    // Monitor queue health every minute
    setInterval(async () => {
      await this.collectMetrics();
    }, 60000);
  }

  private async collectMetrics(): Promise<void> {
    const queues = [
      { name: 'FCM', queue: this.fcmQueue },
      { name: 'Attendance', queue: this.attendanceQueue },
      { name: 'Payment', queue: this.paymentQueue },
    ];

    for (const { name, queue } of queues) {
      const metrics = await this.getQueueMetrics(queue);
      
      this.logger.log(`Queue ${name} Metrics:`, metrics);
      
      // Send to monitoring system
      await this.sendToMetricsSystem(name, metrics);
      
      // Check for alerts
      await this.checkQueueAlerts(name, metrics);
    }
  }

  private async getQueueMetrics(queue: Queue): Promise<QueueMetrics> {
    const [
      waiting,
      active,
      completed,
      failed,
      delayed,
      paused
    ] = await Promise.all([
      queue.getWaiting(),
      queue.getActive(),
      queue.getCompleted(),
      queue.getFailed(),
      queue.getDelayed(),
      queue.getPaused(),
    ]);

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
      paused: paused.length,
      throughput: await this.calculateThroughput(queue),
      avgProcessingTime: await this.calculateAvgProcessingTime(queue),
    };
  }

  private async checkQueueAlerts(name: string, metrics: QueueMetrics): Promise<void> {
    // Alert on high failure rate
    if (metrics.failed > 100) {
      await this.sendAlert({
        type: 'HIGH_FAILURE_RATE',
        queue: name,
        failedCount: metrics.failed
      });
    }

    // Alert on queue backup
    if (metrics.waiting > 1000) {
      await this.sendAlert({
        type: 'QUEUE_BACKUP',
        queue: name,
        waitingCount: metrics.waiting
      });
    }

    // Alert on processing delays
    if (metrics.avgProcessingTime > 300000) { // 5 minutes
      await this.sendAlert({
        type: 'SLOW_PROCESSING',
        queue: name,
        avgTime: metrics.avgProcessingTime
      });
    }
  }
}
```

### Performance Dashboards

```typescript
// Queue dashboard data provider
@Controller('admin/queues')
export class QueueDashboardController {
  
  @Get('overview')
  async getQueueOverview(): Promise<QueueOverview> {
    const [fcmStats, attendanceStats, paymentStats] = await Promise.all([
      this.getQueueStats(this.fcmQueue),
      this.getQueueStats(this.attendanceQueue),
      this.getQueueStats(this.paymentQueue),
    ]);

    return {
      fcm: fcmStats,
      attendance: attendanceStats,
      payment: paymentStats,
      totalProcessed: fcmStats.processed + attendanceStats.processed + paymentStats.processed,
      systemHealth: this.calculateSystemHealth([fcmStats, attendanceStats, paymentStats])
    };
  }

  @Get('jobs/:queueName/failed')
  async getFailedJobs(@Param('queueName') queueName: string): Promise<FailedJob[]> {
    const queue = this.getQueueByName(queueName);
    const failedJobs = await queue.getFailed(0, 50);
    
    return failedJobs.map(job => ({
      id: job.id,
      name: job.name,
      data: job.data,
      failedReason: job.failedReason,
      attemptsMade: job.attemptsMade,
      processedOn: job.processedOn,
    }));
  }

  @Post('jobs/:jobId/retry')
  async retryJob(@Param('jobId') jobId: string): Promise<void> {
    // Find job across all queues and retry
    const job = await this.findJobById(jobId);
    if (job) {
      await job.retry();
    }
  }
}
```

This comprehensive guide provides the foundation for implementing, monitoring, and maintaining the background job processing system in the HongTong construction management platform, ensuring reliable processing of critical business operations.