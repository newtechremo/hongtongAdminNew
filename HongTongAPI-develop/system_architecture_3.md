# HyeonJangTong Construction Site Management System
## System Architecture Analysis - Phase 3: Integration Patterns & External Services

**Analysis Progress**: 78% complete (350/447 files analyzed)  
**Document Version**: 3.0  
**Focus Area**: Service Integration, External APIs, Queue Processing, Storage Systems

---

## Executive Summary

This phase analyzes the comprehensive integration architecture that connects HyeonJangTong with external services, cloud providers, and internal messaging systems. The system demonstrates sophisticated patterns for handling distributed operations, multi-platform notifications, payment processing, and scalable file storage.

### Key Integration Capabilities
- **AWS Multi-Service Integration**: S3, SES, Cognito Identity for comprehensive cloud services
- **MongoDB + Redis**: Dual NoSQL approach for documents and caching/sessions
- **Queue-Based Architecture**: BullMQ for background processing with retry mechanisms
- **External API Integration**: Toss Payments, Firebase FCM, Google Calendar APIs
- **Multi-Platform Support**: iOS, Android, and Web Push notifications

---

## 1. AWS Cloud Services Integration

### 1.1 Global AWS Module Architecture

```typescript
// /src/aws/aws.module.ts
@Global()
@Module({
  providers: [
    ...s3Provider,
    ...cognitoProvider,
    sesProvider,
    MulterService,
    SESService,
  ],
  exports: [
    ...s3Provider,
    ...cognitoProvider,
    sesProvider,
    MulterService,
    SESService,
  ],
})
export class AwsModule {}
```

**Pattern**: AWS Multi-Service Integration Pattern
- Global module for system-wide AWS service access
- Provider-based dependency injection for AWS clients
- Environment-based credential management

### 1.2 S3 File Storage with Cognito Identity

```typescript
// /src/aws/s3.provider.ts
export const s3Provider = [
  {
    provide: S3,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      const region = configService.get('S3BUCKET_REGION');
      return new s3({
        apiVersion: '2006-03-01',
        region,
        credentials: fromEnv(),
      });
    },
  },
];
```

**Pattern**: S3 Cognito-Based File Storage Pattern
- Separate public/private buckets for different security levels
- Cognito Identity Pool for private file access control
- CloudFront CDN integration for public file distribution

#### Private File Upload with Identity Generation

```typescript
// /src/aws/multerStorageService/MulterStorageService.ts
async uploadPrivateFile(params: UploadFileParamsDto) {
  const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
  const cognitoDevProviderName = this.configService.get('COG_DEV_PROVIDER_NAME');
  
  const getOpenIdTokenForDeveloperIdentityCommand = 
    new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: `${params.resourceUUID}/${params.prefix}`,
      },
      TokenDuration: 15 * 60, // 15 minutes
    });
    
  const { IdentityId } = await this.cognitoIdentityClient.send(
    getOpenIdTokenForDeveloperIdentityCommand,
  );
  
  const newKey = `${IdentityId}/${params.prefix}/${params.file.fieldname}/${filename}`;
  // Upload to S3 with identity-based key structure
}
```

**Key Features**:
- Dynamic identity generation for secure file access
- Hierarchical key structure: `{IdentityId}/{prefix}/{fieldname}/{filename}`
- 15-minute token duration for temporary access
- Resource-specific access control

### 1.3 CloudFront CDN Integration

**Pattern**: CloudFront CDN Distribution Pattern
```typescript
// URL transformation for CDN delivery
const s3Url = `${replaceTokenForS3Key}${newKey}`;
const urlObject = new URL(s3Url);
urlObject.hostname = this.PUBLIC_CLOUD_FRONT_URL; // d1rxmfxh2jh1k0.cloudfront.net
const updatedUrl = urlObject.href;
```

### 1.4 SES Email Service Integration

```typescript
// /src/aws/ses.service.ts
@Injectable()
export class SESService {
  async sendWelcomeSalesPartnerEmail(
    params: GenerateMailTemplateWelcomeDto,
    configService: ConfigService,
  ) {
    const tongPeopleNoReplyEmail = configService.get('TONG_PEOPLE_NO_REPLY_EMAIL');
    const htmlContent = generateEmailTemplateWelcomeMessageToSalesManager(params);
    
    const mailComposer = new MailComposer({
      from: `"현장통2.0" <${tongPeopleNoReplyEmail}>`,
      to: params.salesPartnerEmail,
      subject: '현장통 2.0 세일즈파트너 등록을 환영합니다',
      html: htmlContent,
    });
    
    const message = await mailComposer.compile().build();
    const commandInput: SendRawEmailCommandInput = {
      RawMessage: { Data: message },
    };
    
    return await this.sendEmail(new SendRawEmailCommand(commandInput));
  }
}
```

**Pattern**: SES Email Service Integration Pattern
- Template-based email generation
- Multi-language support (Korean)
- Raw email message composition with nodemailer
- Environment-specific sender configuration

---

## 2. MongoDB Integration Patterns

### 2.1 Dynamic Schema Discovery

```typescript
// /src/mongo-database/mongodb.module.ts
export class MongodbModule {
  public static async forRootAsync(
    schemas: Array<any>,
    options: MongooseModuleOptions,
  ): Promise<DynamicModule> {
    // Dynamic schema discovery from file paths
    if (typeof schemas[0] === 'string') {
      const directory = schemas[0];
      const filePathList = await glob(directory);
      const modules = await Promise.all(
        filePathList.map((filePath) => import(filePath)),
      );
      
      const validSchemas = Object.values(modules)
        .map((module): RemoBaseSchema[] => {
          const constructors = Object.values(module).filter((isExported) =>
            isConstructor(isExported),
          );
          return constructors.filter(
            (anonymousConstructor: any) =>
              new anonymousConstructor() instanceof RemoBaseSchema,
          ) as RemoBaseSchema[];
        })
        .flat();
    }
  }
}
```

**Pattern**: MongoDB Dynamic Schema Discovery Pattern
- Glob-based schema file discovery
- Runtime schema validation and registration
- Discriminator pattern support for polymorphic documents

### 2.2 Mongoose Discriminator Pattern

```typescript
// Discriminator schema processing
const discriminatorFilterSchemas = validSchemas.filter((targetSchema: any) => {
  const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
  const { schema, options, discriminators } = data;
  if (options && options.discriminatorKey) {
    discriminatorList.push(...discriminators);
    discriminatorMap[targetSchema.getCollectionName()] = discriminators;
    return true;
  }
  return false;
});
```

**Pattern**: Mongoose Discriminator Pattern
- Parent-child schema relationships
- Dynamic discriminator registration
- Collection-level inheritance

### 2.3 Connection Configuration

```typescript
const db = await mongoose.connect(uri, {
  autoIndex: true,
  autoCreate: true,
  authSource: options.authSource,
  dbName,
  connectTimeoutMS: 1000 * 10,    // 10 seconds
  socketTimeoutMS: 1000 * 10,     // 10 seconds
  minPoolSize: 10,
  maxPoolSize: 20,
});
```

**Performance Optimizations**:
- Connection pooling (10-20 connections)
- Auto-indexing enabled
- Optimized timeout settings

---

## 3. Redis Integration & WebSocket Scaling

### 3.1 Redis WebSocket Adapter

```typescript
// /src/adapters/redis-io.adapter.ts
export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;
  
  async connectToRedis(): Promise<void> {
    const redis = this.app.get<Redis>(REDIS);
    const pubClient = redis.duplicate();
    const subClient = pubClient.duplicate();
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }
  
  createIOServer(port: number, options?: any): any {
    const server = super.createIOServer(port, options);
    server.adapter(this.adapterConstructor);
    return server;
  }
}
```

**Pattern**: Redis WebSocket Scaling Pattern
- Pub/Sub pattern for multi-instance WebSocket communication
- Separate Redis clients for publishing and subscribing
- Automatic connection monitoring and logging

**Key Benefits**:
- Horizontal scalability for WebSocket connections
- Message broadcasting across server instances
- Session state persistence

---

## 4. Queue Processing Architecture

### 4.1 BullMQ Queue System

```typescript
// /src/constants/QueueNameConstants.ts
export const PAYMENT_QUEUE = 'cluster';
export const ATTENDANCE_QUEUE = 'attendance';
export const INITIALIZATION_QUEUE = 'initialization';
export const USER_REMOVE_QUEUE = 'userRemove';
export const TONG_PLACE_STATE_QUEUE = 'tongPlaceState';
export const FCM_QUEUE = 'fcm';
```

**Pattern**: BullMQ Queue Processing Pattern
- Dedicated queues for different business domains
- Consistent naming conventions with prefixes
- Environment-specific queue configurations

### 4.2 Queue Injection Decorators

```typescript
// /src/decorators/inject-queue.decorator.ts
export const InjectFCMQueue = (): ParameterDecorator => InjectQueue(FCM_QUEUE);
export const InjectTongPlaceStateQueue = (): ParameterDecorator => 
  InjectQueue(TONG_PLACE_STATE_QUEUE);
export const InjectPaymentQueue = (): ParameterDecorator => 
  InjectQueue(PAYMENT_QUEUE);
```

**Pattern**: Queue-Based Background Processing Pattern
- Type-safe queue injection
- Consistent decorator pattern for dependency injection
- Domain-specific queue specialization

### 4.3 FCM Processor with Retry Logic

```typescript
// /src/handler/scehdule-queue/fcm.processor.ts
@Processor(FCM_QUEUE, {
  concurrency: 1000,
  prefix: FCM_QUEUE_PREFIX,
})
export class FCMProcessor extends WorkerHost {
  async process(job: Job<RetryAttemptSendFCMJobDataType<any>>): Promise<{
    fcmTransaction: FcmTransactionEntity;
    isSendFCM: boolean;
    job: Job;
  }> {
    const { transactionUUID, jobSequenceNo } = job.data;
    const nextJobSequenceNo = jobSequenceNo + 1;
    
    if (nextJobSequenceNo > 2) {
      return { fcmTransaction, isSendFCM: false, job };
    }
    
    // Retry logic with exponential backoff
    const sendResult = await this.fcmService.sendMulticastMessageList(
      retryTargetMessageInstances,
      dryRun,
      queryRunner,
      nextJobSequenceNo,
    );
    
    return { fcmTransaction, isSendFCM: true, job: sendResult.job };
  }
}
```

**Pattern**: Exponential Backoff Retry Pattern
- Maximum 2 retry attempts
- Transaction-based retry state management
- Failure isolation and tracking

---

## 5. Firebase Cloud Messaging Integration

### 5.1 Multi-Platform FCM Service

```typescript
// /src/handler/emergency-sirens/fcm.service.ts
@Injectable()
export class FcmService {
  public readonly MULTICAST_TOKEN_LIST_MAX_SIZE = 500;
  public readonly MULTICAST_GENERATE_TASK_MAX_SIZE = 40;
  
  async sendMessage<T>(message: FCMBaseMessage<T>, dryRun = false) {
    const nodeENV = this.configService.get('NODE_ENV');
    if (nodeENV === Environment.Local || nodeENV === Environment.Test)
      return 'test';
      
    if (message instanceof FCMMulticastMessage) {
      return await this.fcmApp
        .messaging()
        .sendEachForMulticast(message, isAllowDryRun);
    } else if (message instanceof FCMTokenMessage) {
      return await this.fcmApp.messaging().send(message, isAllowDryRun);
    }
    // Additional message types...
  }
}
```

**Pattern**: Firebase FCM Push Notification Pattern
- Multi-platform support (iOS, Android, Web)
- Batch processing for up to 500 tokens per request
- Environment-aware dry-run capabilities

### 5.2 Message Generation Pipeline

```typescript
async generateALLFCMMulticastMessageList<T>(
  params: CreateFCMMessageDto<T>,
  tokens: Array<string>,
): Promise<{
  messages: Array<FCMMulticastMessage<T>>;
  isALLCreate: boolean;
}> {
  // Process tokens in batches of 500
  // Generate up to 40 message batches (20,000 tokens max)
  while (!isALLCreate && iterationCount < this.MULTICAST_GENERATE_TASK_MAX_SIZE) {
    generateMessageTasks.push(
      this.generateFCMMessage(
        params,
        new CreateFCMMessageTypeDto({
          tokens: tokens.splice(0, this.MULTICAST_TOKEN_LIST_MAX_SIZE),
        }),
        FcmMessageTypeEnum.MULTICAST,
      ),
    );
  }
}
```

**Pattern**: Multi-Platform Push Notification Pattern
- Scalable token processing (500 tokens per batch)
- Platform-specific configuration (Android, iOS, Web)
- Transaction tracking for reliable delivery

---

## 6. External API Integrations

### 6.1 Toss Payments Integration

```typescript
// /src/toss-client/toss-client.ts
export class TossClient implements ITossClientMethodInterface {
  private readonly API_VERSION = 1;
  private readonly HOST = TOSS_PAYMENT_API_HOST;
  private readonly API_BASE_URL = `https://${this.HOST}/v${this.API_VERSION}`;
  
  static generateAuthorization(secretKey: string) {
    return TossClient.PREFIX_AUTHORIZATION + 
           Buffer.from(secretKey + ':').toString('base64');
  }
  
  async getBillingKeyWithAuthKey(bodyData: GetTossBillingKeyWithAuthKeyBodyDto) {
    const { data } = await firstValueFrom(
      this.HTTP_SERVICE.post<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>(
        `${this.API_BASE_URL}/billing/authorizations/issue`,
        plainData,
        {
          headers: { Authorization: this.Authorization },
        },
      ).pipe(
        catchError((err: AxiosError) => {
          throw this.reformatTossAPIError(err);
        }),
      ),
    );
    return data;
  }
}
```

**Pattern**: Toss Payments API Integration Pattern
- Base64 encoded API key authentication
- Comprehensive error mapping from Toss API codes
- Card auto-billing and billing key management

### 6.2 External API Error Mapping

```typescript
reformatTossAPIError(err: AxiosError) {
  const { status, data, statusText } = err.response;
  switch (status) {
    case 400:
      return new BadRequestException({
        message: TossCoreAPIHttpExceptionRecord[400][
          data?.code ? data.code : statusText
        ],
      });
    case 429:
      return new TooManyRequestException({
        message: TossCoreAPIHttpExceptionRecord[429][
          data?.code ? data.code : statusText
        ],
      });
    default:
      return new InternalServerErrorException();
  }
}
```

**Pattern**: External API Error Mapping Pattern
- HTTP status code to NestJS exception mapping
- Vendor-specific error code translation
- Fallback error handling for unknown cases

### 6.3 Google Calendar API Integration

```typescript
// /src/constants/GoogleHolliDaysCalendarIDConstants.ts
export type GoogleHolliDayMetaDataType = {
  nationalName: string;
  calendarId: string;
  nationalCode?: string | null;
  timeZone?: TIME_ZONE | null;
};
```

**Pattern**: Google Calendar API Integration Pattern
- Holiday calendar integration for attendance management
- Multi-timezone support
- National holiday data synchronization

---

## 7. Integration Performance & Scalability

### 7.1 Connection Pooling Strategy

**Database Connections**:
- **MongoDB**: 10-20 connection pool
- **MySQL**: Environment-specific pool sizing
- **Redis**: Duplicate clients for pub/sub operations

**File Storage**:
- **S3**: Environment-based credential management
- **CloudFront**: CDN for global content delivery
- **Cognito**: 15-minute token expiration for security

### 7.2 Queue Processing Optimizations

**BullMQ Configuration**:
- **FCM Queue**: 1000 concurrent workers
- **Payment Queue**: Cluster-based processing
- **Retry Logic**: Exponential backoff with 2 max attempts

**Performance Metrics**:
- **Token Processing**: 500 tokens per FCM batch
- **Message Batching**: Up to 40 batches (20,000 tokens)
- **Queue Prefixes**: Environment isolation

### 7.3 Error Handling & Resilience

**Retry Mechanisms**:
- Transaction-based retry state tracking
- Exponential backoff calculations
- Dead letter queue pattern for failed jobs

**Monitoring & Logging**:
- Comprehensive worker event logging
- Progress tracking for long-running jobs
- Environment-aware dry-run capabilities

---

## 8. Security Considerations

### 8.1 AWS Security Model

**Cognito Identity**:
- Dynamic identity generation per resource
- Time-limited access tokens (15 minutes)
- Developer-controlled identity provider

**S3 Security**:
- Separate public/private buckets
- Identity-based key hierarchies
- CloudFront for public content delivery

### 8.2 API Security

**Authentication**:
- Base64 encoded API keys for Toss Payments
- Environment-based credential management
- Secure header propagation

**Error Handling**:
- Sanitized error messages for external APIs
- Vendor-specific error code mapping
- Fallback mechanisms for API failures

---

## 9. Architecture Assessment

### 9.1 Strengths

1. **Comprehensive Cloud Integration**: Full AWS service utilization with proper security
2. **Scalable Message Processing**: Queue-based architecture with retry mechanisms
3. **Multi-Platform Support**: Unified FCM integration for all platforms
4. **Robust Error Handling**: Comprehensive error mapping and retry logic
5. **Performance Optimization**: Connection pooling and batch processing

### 9.2 Integration Complexity

1. **Service Dependencies**: Multiple external service dependencies
2. **Configuration Management**: Complex environment-specific configurations
3. **Error Propagation**: Multiple failure points in integrated services
4. **Monitoring Challenges**: Distributed logging across services

### 9.3 Scalability Factors

1. **Queue Processing**: BullMQ handles high-volume background processing
2. **File Storage**: S3 + CloudFront for global content delivery
3. **Push Notifications**: Batch processing for large-scale messaging
4. **Database Connections**: Optimized connection pooling

---

## 10. Recommendations

### 10.1 Integration Enhancements

1. **API Gateway**: Consider API Gateway for external service orchestration
2. **Circuit Breaker**: Implement circuit breaker pattern for external APIs
3. **Distributed Tracing**: Add request tracing across service boundaries
4. **Health Checks**: Comprehensive health monitoring for all integrations

### 10.2 Performance Optimizations

1. **Caching Strategy**: Implement distributed caching for frequently accessed data
2. **Connection Optimization**: Fine-tune connection pool sizes based on load
3. **Batch Processing**: Optimize batch sizes for different operations
4. **Resource Monitoring**: Add detailed metrics for integration performance

---

**Next Phase**: Complete system analysis and final architecture synthesis
**Current Progress**: 78% (350/447 files analyzed)
**Integration Analysis**: Complete
