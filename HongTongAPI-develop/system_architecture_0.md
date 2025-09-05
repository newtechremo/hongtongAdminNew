# System Architecture Analysis - Part 0: Foundation Architecture

> **Document Series**: Part 0 of TBD  
> **Next**: [system_architecture_1.md](system_architecture_1.md)  
> **Last Updated**: 2025-07-20  
> **Analysis Coverage**: 35% of total files analyzed (156/447 files)

## Executive Summary

HyeonJangTong (현장통) is a comprehensive construction site management system built with enterprise-grade architecture patterns. The system provides real-time workforce management, safety compliance, payment processing, and multi-organizational coordination for construction operations.

### Business Context from PRD Analysis

The system's core mission is to enable AI assistants and developers to completely understand and potentially reconstruct the entire construction management platform. This documentation captures the system's design philosophy, business logic, and implementation details with AI-friendly precision.

**Key Business Domains:**
- **TongPlaces**: Construction site/workplace management
- **Contractors**: Individual worker management and verification
- **Partner Companies**: Company-level management and coordination
- **Attendances**: Time tracking and workforce analytics
- **Documents**: Safety documentation and approval workflows
- **Permissions**: Role-based access control across all entities

## Technology Stack

### Core Framework Architecture
```typescript
// main.ts:21-26 - Application Bootstrap
const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  logger: loggerLevelManager.getLoggerLevel(),
  bodyParser: true,
});
```

**Framework:** NestJS v9.2.1 with TypeScript 4.9.4
- **Dependency Injection**: Comprehensive IoC container with custom provider patterns
- **Modular Architecture**: 67 business modules with clear separation of concerns
- **Validation**: class-validator with global validation pipes
- **Documentation**: Swagger + AsyncAPI for comprehensive API documentation

### Database Architecture - Dual Database Pattern

**Primary Database: MySQL**
```typescript
// database.config.ts:6-19 - MySQL Configuration
const config: DataSourceOptions = {
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: process.env.NODE_ENV === Environment.Local,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  poolSize: 20,
  maxQueryExecutionTime: 1000 * 15,
  timezone: '+00:00'
};
```

**Secondary Database: MongoDB**
```typescript
// app.module.ts:102-110 - MongoDB Configuration
MongodbModule.forRootAsync([join(__dirname, '**', '*.schema{.ts,.js}')], {
  autoIndex: true,
  autoCreate: true,
  authSource: 'admin',
  connectTimeoutMS: 1000 * 10,
  socketTimeoutMS: 1000 * 10,
  minPoolSize: 10,
  maxPoolSize: 20,
})
```

**Cache Layer: Redis**
```typescript
// redis.provider.ts:17-31 - Environment-specific Redis Configuration
const options: RedisOptions = NODE_ENV === 'development' || NODE_ENV === 'production'
  ? {
      port: parseInt(REDIS_PORT, radix) || defaultPort,
      host: REDIS_HOST,
      username: 'default',
      db: parseInt(REDIS_DATABASE, radix),
    }
  : {
      port: parseInt(REDIS_PORT, radix) || defaultPort,
      host: REDIS_HOST,
      username: REDIS_USERNAME,
      password: REDIS_PASSWORD,
      db: parseInt(REDIS_DATABASE, radix),
    };
```

### Real-time Communication Infrastructure

**WebSocket with Redis Scaling:**
```typescript
// main.ts:28-29, 109 - Redis WebSocket Adapter
const redisIoAdapter = new RedisIoAdapter(app);
await redisIoAdapter.connectToRedis();
app.useWebSocketAdapter(redisIoAdapter);
```

**Queue Processing:** BullMQ v5.1.8 for background job processing
- Attendance processing
- Payment processing  
- FCM notifications
- User removal operations
- TongPlace state management

## Architectural Principles

### 1. Entity Hierarchy Pattern

The system implements a sophisticated base entity hierarchy supporting multiple organizational levels:

```typescript
// hongTongBaseEntity.ts:39-72 - Permission Entity Base
export abstract class HongTongPermissionEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IPermission
{
  @Column({ nullable: true, default: PERMISSION_STATE.REQUESTED })
  state: PERMISSION_STATE;
  
  @PrimaryColumn({ nullable: false, default: USER_TYPE.COMMON_MEMBER })
  role: TRole;
  
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: JobTitle;
}
```

**Base Entity Types:**
- `HongTongPermissionEntity`: Role-based permission management
- `HongTongPermissionProfileEntity`: Comprehensive user profiles with health/safety data
- `HongTongAttendanceEntity`: Time tracking with timezone awareness
- `HongTongAttendanceInfoEntity`: Attendance aggregation and analytics
- `HongTongAttendanceCountEntity`: Statistical counting with role-based segmentation

### 2. Multi-Level Permission Architecture

The system supports hierarchical permission management across three organizational levels:
- **Contractor Level**: Individual worker permissions
- **Partner Company Level**: Company-wide permissions and policies
- **TongPlace Level**: Site-specific permissions and access control

### 3. Dual Database Transaction Pattern

```typescript
// executeQueryWithTransaction.ts:86-146 - Dual Database Transactions
export async function executeQueryAndOperationWithTransaction<T extends BaseEntity>(
  dataSource: DataSource,
  task: IExecuteQueryAndOperationWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  isolationLevel?: IsolationLevel,
  options?: TransactionOptions,
) {
  // Coordinates MySQL and MongoDB transactions
  // Handles retry logic for MongoDB transaction failures
  // Ensures data consistency across both databases
}
```

**Transaction Coordination Strategy:**
- MySQL transactions for relational data integrity
- MongoDB transactions for document operations
- Coordinated commit/rollback across both databases
- Retry logic for MongoDB transaction failures
- Environment-specific transaction handling

## Security Architecture

### Pattern 9: Hierarchical Role-Based Authorization Pattern

The system implements a sophisticated multi-layered authorization system with specialized JWT token types and role-based access control:

```typescript
// JWTUserGuard.ts:68-78 - Role-based context injection
if (verified.userRole === USER_TYPE.COMMON_MEMBER && verified.contracterUUID) {
  req[REQUEST_USER_KEY] = {
    userUUID: verified.userUUID,
    role: verified.userRole,
    contractorUUID: verified.contracterUUID,
  };
} else if (verified.userRole === USER_TYPE.ADMIN) {
  req[REQUEST_USER_KEY] = {
    userUUID: verified.userUUID,
    role: verified.userRole,
  };
}
```

**Authorization Layers:**
- **JWT Token Validation**: Multiple token types with different purposes
- **Role-Based Access**: USER_TYPE.COMMON_MEMBER vs USER_TYPE.ADMIN
- **Context-Specific Authorization**: Contractor and company-level permissions
- **Resource-Specific Guards**: Document access, attendance modification, payment operations

### Pattern 10: JWT Token Specialization Pattern

Different JWT token types serve specific business functions with tailored validation:

```typescript
// JWTTemporaryAuthGuard.ts:49-58 - Temporary auth context
if (verified.userRole === USER_TYPE.COMMON_MEMBER) {
  req[REQUEST_USER_KEY] = {
    userUUID: verified.userUUID,
    role: verified.userRole,
    contractorUUID: verified.contracterUUID,
    partnerCompanyUUID: verified.partnerCompanyUUID,
  };
}
```

**Token Specialization:**
- `ACCESS_TOKEN`: Standard authentication with full permissions
- `REFRESH_TOKEN`: Token renewal with limited scope
- `ATTENDANCE_TOKEN`: Attendance-specific operations
- `TEMPORARY_AUTH`: Limited-time access for specific workflows
- `SALES_MANAGER_RESET_PASSWORD`: Administrative password reset

### Pattern 11: Throttling with Redis Storage Pattern

Sophisticated rate limiting using Redis for distributed throttling:

```typescript
// CommonThrottlerGuard.ts:34-44 - Redis-based throttling
const tracker = await this.storageService.getRecord(key);
if (tracker && tracker.totalHits >= limit) {
  const timeToExpire = Math.round((tracker.expiresAt - Date.now()) / 1000) || 1;
  throw new ThrottlerException(
    `Too Many Requests. Time until reset: ${timeToExpire} seconds`,
  );
}
```

**Throttling Features:**
- Redis-based distributed rate limiting
- Configurable limits per endpoint
- Time-based reset windows
- Detailed error messaging with reset timing
- Support for different throttling strategies

### JWT-Based Authentication System

```typescript
// JWTUserGuard.ts:46-55 - JWT Verification
verified = verifyJWT(
  removeBearerStringFromAuthorization(authorization),
  process.env.JWT_SECRET,
  {
    subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
    issuer: process.env.HOST,
    algorithms: [process.env.JWT_ALG as JWTAlgorithm],
  },
);
```

**Token Types:**
- `ACCESS_TOKEN`: Standard user authentication
- `REFRESH_TOKEN`: Token renewal mechanism
- `ATTENDANCE_TOKEN`: Specialized attendance operations
- `SALES_MANAGER_RESET_PASSWORD`: Admin password reset flow

**Guard Hierarchy:**
- `JWTUserGuard`: Standard user authentication
- `JWTBackOfficeAdminGuard`: Administrative access
- `JWTTemporaryAuthGuard`: Temporary access tokens
- `RoleGuard`: Role-based authorization
- `CommonThrottlerGuard`: Rate limiting

### Pattern 12: AWS Multi-Service Integration Pattern

Comprehensive AWS service integration with environment-specific configuration:

```typescript
// awsService.ts:26-40 - AWS S3 Configuration
private readonly s3: S3 = new S3({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// awsService.ts:146-158 - SES Email Integration
await this.sesClient.send(
  new SendEmailCommand({
    Source: process.env.AWS_SES_NOREPLY_EMAIL,
    Destination: { ToAddresses: [destination] },
    Message: {
      Subject: { Data: subject, Charset: 'UTF-8' },
      Body: { Html: { Data: htmlData, Charset: 'UTF-8' } },
    },
  }),
);
```

**AWS Service Integration:**
- **S3**: File storage with domain-based prefixes and access control
- **SES**: Email delivery with template support and Korean charset
- **Cognito**: User identity management and authentication
- **Environment-aware**: Different configurations for local/dev/prod

### Pattern 13: File Storage Segregation Pattern

Domain-based file organization with strict access control:

```typescript
// multerStorageService.constants.ts - Domain prefix structure
export const DOMAIN_PREFIXS = {
  CONTRACTOR: 'contractor',
  PARTNER_COMPANY: 'partner-company',
  TONG_PLACE: 'tong-place',
  SAFETY_EDUCATION: 'safety-education',
  DOCUMENT: 'document',
  EMPLOYEE_FEEDBACK: 'employee-feedback',
  ANNOUNCEMENT: 'announcement',
} as const;
```

**File Organization Strategy:**
- Domain-specific S3 prefixes prevent cross-contamination
- Access control tied to user permission profiles
- Systematic naming conventions for different business entities
- Support for multiple file types (images, documents, spreadsheets)

### Pattern 14: Custom Exception Hierarchy Pattern

Structured error handling with business context:

```typescript
// httpExceptions.ts:8-14 - Throttling Exception
export class ThrottlerException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.TOO_MANY_REQUESTS);
  }
}

// documents/apiKeyException.ts - API Security Exception
export class ApiKeyException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}
```

**Exception Categories:**
- **Rate Limiting**: ThrottlerException for API protection
- **Authentication**: ApiKeyException for API access control
- **Document Access**: Specialized exceptions for document workflows
- **Business Logic**: Domain-specific error handling

### Pattern 15: Decorator-Driven Metadata Pattern

Custom decorators for cross-cutting concerns:

```typescript
// permission.decorator.ts - Permission validation decorator
export const Permission = (...permissions: string[]) =>
  SetMetadata('permissions', permissions);

// roles.decorator.ts - Role-based access decorator  
export const Roles = (...roles: string[]) => 
  SetMetadata('roles', roles);
```

**Decorator Usage:**
- Permission-based access control through metadata
- Role assignment and validation
- Cross-cutting concern separation
- Runtime permission evaluation

### API Protection Strategy

```typescript
// main.ts:50-98 - Basic Auth for API Documentation
app.use('/api*', async (req: Request, res: Response, next: NextFunction) => {
  // Basic authentication for production/development API access
  // Validates credentials against admin accounts
  // Protects sensitive API documentation
});
```

## System Boundaries

### Pattern 16: Background Job Queue Pattern

Comprehensive background processing using BullMQ for asynchronous operations:

```typescript
// queue system architecture supports multiple job types:
// - Attendance processing and validation
// - Payment processing and billing cycles  
// - FCM notification dispatch
// - User cleanup and data purging
// - TongPlace state synchronization
```

**Queue Processing Features:**
- **Distributed Processing**: Redis-backed job queues
- **Retry Logic**: Configurable retry strategies for failed jobs  
- **Priority Queues**: Different priorities for critical vs routine operations
- **Monitoring**: Job status tracking and failure analysis
- **Scalability**: Multiple worker processes for high throughput

### External Integrations

**AWS Services Integration:**
- **S3**: File storage and management with domain-based organization
- **SES**: Email delivery system with template support
- **Cognito**: User identity management and authentication

**Payment Processing:**
- **Toss Payments**: Korean payment gateway integration
- Subscription billing and lifecycle management
- Payment webhook processing through background jobs

**Communication Services:**
- **Firebase FCM**: Push notifications for mobile apps
- **Google Calendar API**: Holiday management and workforce planning

**Geographic Services:**
- **Google APIs**: Holiday calendar integration for Korean holidays
- Timezone management for multi-regional construction operations

### Internal Module Organization

**Core Infrastructure Modules (22 files):**
- Database connectivity and transaction management
- Redis caching and WebSocket scaling
- AWS service integrations
- Security and authentication systems

**Business Logic Modules (287 files):**
- User and profile management
- Attendance and workforce tracking
- Document and approval workflows
- Payment and subscription systems
- Safety and emergency management

**Operational Modules (22 files):**
- Background job processing
- Quota and resource management
- File sharing systems
- System monitoring and health checks

## Deployment Architecture

### Environment Configuration

**Environment-Specific Behavior:**
```typescript
// Multiple configuration patterns based on NODE_ENV
if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'development') {
  // Production/Development specific configurations
} else {
  // Local/Test configurations with reduced security
}
```

**Deployment Platforms:**
- AWS Elastic Beanstalk with custom platform hooks
- Nginx reverse proxy configuration
- GitHub Actions CI/CD pipeline
- Docker containerization support

### Migration Strategy

**Resource-Specific Migration Management:**
```typescript
// Custom migration commands per resource type
"subscribePlan:saveLocal": "yarn env:local yarn subscribe:typeorm migration:run",
"jobTitle:saveDev": "yarn env:development yarn jobTitle:typeorm migration:run",
"riskCategory:saveProd": "yarn env:production yarn riskCategory:typeorm migration:run"
```

**Migration Resources:**
- Subscribe Plans and quota management
- Job Titles and occupation classifications
- Team structures and hierarchies
- Risk Categories for safety management
- Safety Education metadata

## Performance and Scalability Patterns

### Connection Pooling and Timeouts

**MySQL Performance Configuration:**
- Pool size: 20 connections
- Query timeout: 15 seconds
- Timezone normalization: UTC+0
- Spatial support: Modern MySQL 8.0+ ST_AsText functions

**MongoDB Performance Configuration:**
- Connection timeout: 10 seconds
- Socket timeout: 10 seconds
- Pool size: 10-20 connections
- Auto-indexing enabled for development

### Request Processing Optimization

**Global Interceptors:**
```typescript
// main.ts:108 - Global timeout management
app.useGlobalInterceptors(new TimeoutInterceptor(logger, httpServer));
```

**Payload Limits:**
```typescript
// main.ts:36-37 - Large payload support
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));
```

## Development and Testing Framework

### Testing Configuration

**Jest Test Environment:**
```json
// package.json:88-118 - Comprehensive test configuration
{
  "testTimeout": 600000,
  "rootDir": "src",
  "testRegex": ".*\\.spec\\.ts$",
  "coverageReporters": ["json-summary", "lcov"],
  "testEnvironment": "node"
}
```

**Test Categories:**
- Unit tests with 10-minute timeout for complex operations
- End-to-end integration tests
- Coverage reporting with JSON and LCOV formats
- Manual migration test exclusions

### Code Quality Standards

**ESLint and Prettier Integration:**
- TypeScript-specific linting rules
- Automated code formatting
- Import organization and validation
- Security-focused code patterns

---

## Next Steps

The foundation architecture reveals a sophisticated enterprise system with strong separation of concerns, comprehensive security, and scalable infrastructure patterns. The next analysis phase will examine the domain architecture and business logic implementations.

**Upcoming Analysis:**
- Domain interaction patterns and business workflows
- Service layer architecture and dependency injection
- API design patterns and data validation strategies
- Advanced permission and quota management systems