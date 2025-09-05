# HyeonJangTong System Architecture - Part 2: Technical Architecture

> **Document Series**: Part 2 of 4  
> **Previous**: [Part 1: Domain Architecture](system_architecture_1.md) | **Next**: [Part 3: Operational Architecture](system_architecture_3.md)  
> **Overview**: [Part 0: Foundation](system_architecture_0.md)

**Last Updated**: 2025-07-20  
**Technical Coverage**: API patterns, database schemas, integration protocols  
**Implementation Readiness**: AI-reconstruction ready with concrete examples

## API Design Patterns and Implementation

### 1. RESTful API Architecture

#### Standard Controller Pattern
```typescript
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/domain'])
@Controller({ version: '1', path: RESOURCE_ENUM['/domain'] })
export class DomainController {
  constructor(private readonly service: DomainService) {}

  @ApiOperation({ summary: 'Create new entity with validation' })
  @ApiOkResponse({ type: DomainSuccessResponse })
  @ApiBadRequestResponse({ type: BadRequestResponse })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([/* Role configuration */])
  @Post()
  async create(
    @Body() body: CreateDomainDto,
    @RequestUser() user: any,
    @RequestQuery() query?: any
  ): Promise<DomainSuccessResponse> {
    return await this.service.create(body, user, query);
  }
}
```

#### API Versioning Strategy
```typescript
// URI-based versioning
@Controller({ version: '1', path: '/contractors' })  // /v1/contractors
@Controller({ version: '2', path: '/contractors' })  // /v2/contractors

// Global versioning configuration in main.ts
app.enableVersioning({
  type: VersioningType.URI,
  prefix: 'v',
});
```

#### Request/Response Flow Pattern
```
HTTP Request → Guards (Security) → Controller (Routing) → Service (Business Logic)
              ↓                     ↓                      ↓
         Security Validation → DTO Validation → Business Validation
              ↓                     ↓                      ↓
         Authentication → Request Enhancement → Database Operations
              ↓                     ↓                      ↓
         Authorization → Logging → Response Formation → HTTP Response
```

### 2. Guard-Based Security Implementation

#### Multi-Layer Security Pattern
```typescript
@UseGuards(
  HealthStatusCheckGuard,    // System health verification
  CommonThrottlerGuard,      // Rate limiting (optional)
  JWTUserGuard,             // Authentication
  RoleGuard,                // Authorization
  EmergencySirenGuard       // Emergency protocols (context-dependent)
)
```

#### Authentication Guard Implementation
```typescript
// JWTUserGuard.ts - Standard authentication pattern
export class JWTUserGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // 1. Extract authorization header
    const token = this.extractTokenFromHeader(request);
    if (!token) throw new UnauthorizedException(/* ... */);
    
    // 2. Verify JWT token
    const decoded = await this.jwtUtil.verifyAccessToken(token);
    
    // 3. Database user verification
    const user = await this.usersService.findByUUID(decoded.user.uuid);
    if (!user) throw new BadRequestException(/* ... */);
    
    // 4. Request enhancement
    request.decodedToken = {
      user: decoded.user,
      permission: decoded.permission,
      isPassAuthGuard: { AuthGuard: true }
    };
    
    return true;
  }
}
```

#### Role-Based Authorization Pattern
```typescript
// Complex role-based access control
@Roles([
  RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
    TongPlace: {
      roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
      hierarchyStrength: 1,
    },
    PartnerCompany: {
      roles: ['OWNER', 'CO_OWNER'],
      hierarchyStrength: 2,
    },
  }),
])
```

### 3. Data Transfer Object (DTO) Patterns

#### Standard DTO Structure
```typescript
export class CreateContractorDto {
  @ApiProperty({ description: 'Contractor name', required: true })
  @IsString()
  @Length(1, NAME_LENGTH_CONSTANT)
  name: string;

  @ApiProperty({ description: 'Phone number', required: true })
  @IsPhoneNumber('KR')
  phone: string;

  @ApiProperty({ 
    description: 'Gender',
    enum: GENDER_ENUM,
    required: false 
  })
  @IsOptional()
  @IsEnum(GENDER_ENUM)
  gender?: GENDER_ENUM;

  @ApiProperty({ 
    description: 'Job title UUID reference',
    required: true 
  })
  @IsUUID()
  jobTitleUUID: string;
}
```

#### Query DTO Pattern
```typescript
export class FindContractorsDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ 
    description: 'Filter by TongPlace',
    required: false 
  })
  @IsOptional()
  @IsUUID()
  tongPlaceUUID?: string;

  @ApiProperty({ 
    enum: CONTRACTOR_STATE,
    required: false 
  })
  @IsOptional()
  @IsEnum(CONTRACTOR_STATE)
  state?: CONTRACTOR_STATE;
}
```

#### Response DTO Pattern
```typescript
export class ContractorSuccessResponse extends BasePermissionProfileResponse {
  @ApiProperty({ description: 'Contractor-specific information' })
  contractorInfo: ContractorInfo;

  @ApiProperty({ 
    description: 'Associated job title',
    type: () => JobTitleResponse 
  })
  jobTitle: JobTitleResponse;

  @ApiProperty({ 
    description: 'TongPlace permissions',
    type: [TongPlacePermissionResponse] 
  })
  tongPlacePermissions: TongPlacePermissionResponse[];
}
```

### 4. Service Layer Architecture

#### Business Logic Service Pattern
```typescript
@Injectable()
export class ContractorService {
  constructor(
    @Inject(CONTRACTOR_REPOSITORY)
    private contractorRepository: Repository<Contractor>,
    @Inject(USER_REPOSITORY)
    private userRepository: Repository<User>,
    private logger: RemoLogger,
  ) {}

  async create(
    params: CreateContractorDto,
    user: any,
    queryRunner?: QueryRunner
  ): Promise<ContractorSuccessResponse> {
    
    // 1. Business validation
    await this.validateBusinessRules(params);
    
    // 2. Database operations with transaction support
    return await executeQueryWithTransaction(
      this.dataSource,
      async (qr: QueryRunner) => {
        // 3. Entity creation
        const contractor = await this.createContractorEntity(params, qr);
        
        // 4. Related entity updates
        await this.updateRelatedEntities(contractor, qr);
        
        // 5. Response formation
        return this.formatResponse(contractor);
      }
    );
  }

  async findWithAdvancedQuery(
    params: FindContractorsDto
  ): Promise<ContractorSuccessResponse[]> {
    
    // 1. Query builder with dynamic conditions
    const queryBuilder = this.contractorRepository
      .createQueryBuilder('contractor')
      .leftJoinAndSelect('contractor.jobTitle', 'jobTitle')
      .leftJoinAndSelect('contractor.tongPlacePermissions', 'permissions');
    
    // 2. Dynamic filtering
    if (params.keyword) {
      queryBuilder.andWhere(
        '(contractor.name LIKE :keyword OR contractor.phone LIKE :keyword)',
        { keyword: `%${params.keyword}%` }
      );
    }
    
    // 3. Permission-based filtering
    if (params.tongPlaceUUID) {
      queryBuilder.andWhere('permissions.tongPlaceUUID = :tongPlaceUUID', {
        tongPlaceUUID: params.tongPlaceUUID
      });
    }
    
    // 4. Execute with pagination
    const [contractors, total] = await queryBuilder
      .skip(params.skip)
      .take(params.take)
      .getManyAndCount();
    
    return contractors.map(c => this.formatResponse(c));
  }
}
```

#### Transaction Management Pattern
```typescript
// Utility for complex transaction operations
export async function executeQueryWithTransaction<T>(
  dataSource: DataSource,
  operation: (queryRunner: QueryRunner) => Promise<T>
): Promise<T> {
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();
  
  try {
    const result = await operation(queryRunner);
    await queryRunner.commitTransaction();
    return result;
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}
```

## Database Architecture Implementation

### 1. MySQL Schema Design Patterns

#### Entity Hierarchy Implementation
```typescript
// Base entity with full feature set
@Entity('contractors')
export class Contractor extends HongTongPermissionProfileEntity {
  // Primary key is inherited from base class structure
  @PrimaryColumn({ type: 'varchar', length: UUID_LENGTH_CONSTANT })
  userUUID: string;

  @PrimaryColumn({ type: 'varchar', length: UUID_LENGTH_CONSTANT })
  tongPlaceUUID: string;

  // Business-specific fields
  @Column({ type: 'varchar', length: NAME_LENGTH_CONSTANT })
  contractorCode: string;

  @Column({ type: 'text', nullable: true })
  specialNotes: string;

  // Relationship definitions
  @ManyToOne(() => User, user => user.contractors)
  @JoinColumn({ name: 'userUUID' })
  user: User;

  @ManyToOne(() => TongPlace, tongPlace => tongPlace.contractors)
  @JoinColumn({ name: 'tongPlaceUUID' })
  tongPlace: TongPlace;

  @OneToMany(() => ContractorAttendance, attendance => attendance.contractor)
  attendances: ContractorAttendance[];

  // Computed fields
  @AfterLoad()
  setComputedFields() {
    this.fullDisplayName = `${this.name} (${this.contractorCode})`;
  }
}
```

#### Complex Relationship Patterns
```typescript
// Many-to-many with additional attributes
@Entity('partner_company_join_to_tong_place')
export class PartnerCompanyJoinToTongPlace extends RemoBaseWIthOutPKParanoidEntity {
  @PrimaryColumn()
  partnerCompanyUUID: string;

  @PrimaryColumn() 
  tongPlaceUUID: string;

  // Additional relationship attributes
  @Column({ type: 'timestamp' })
  joinDate: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  contractTerms: string;

  // Bi-directional relationships
  @ManyToOne(() => PartnerCompany, pc => pc.tongPlaceJoins)
  @JoinColumn({ name: 'partnerCompanyUUID' })
  partnerCompany: PartnerCompany;

  @ManyToOne(() => TongPlace, tp => tp.partnerCompanyJoins)
  @JoinColumn({ name: 'tongPlaceUUID' })
  tongPlace: TongPlace;
}
```

#### Attendance Entity with Precision Timing
```typescript
@Entity('contractor_attendances')
export class ContractorAttendance extends HongTongAttendanceEntity {
  @PrimaryColumn()
  userUUID: string;

  @PrimaryColumn()
  tongPlaceUUID: string;

  @PrimaryColumn({ type: 'timestamp' })
  attendanceDateLocal: Date;

  // High-precision timing for accurate payroll
  @Column({ type: 'timestamp', precision: 6 })
  attendanceTime: Date;

  @Column({ type: 'timestamp', precision: 6, nullable: true })
  leaveWorkTime: Date;

  // Business context
  @Column({ nullable: true })
  affiliatedCompany: string;

  @Column({ nullable: true })
  workLocation: string;

  // Composite relationships
  @ManyToOne(() => Contractor)
  @JoinColumns([
    { name: 'userUUID', referencedColumnName: 'userUUID' },
    { name: 'tongPlaceUUID', referencedColumnName: 'tongPlaceUUID' }
  ])
  contractor: Contractor;
}
```

### 2. MongoDB Document Design Patterns

#### Flexible Document Schema
```typescript
// MongoDB schema with discriminator pattern
@Schema({ 
  collection: 'documents',
  timestamps: true,
  discriminatorKey: 'documentType'
})
export class DocumentSchema extends RemoBaseSchema {
  @Prop({ required: true })
  title: string;

  @Prop({ type: Object })
  metadata: {
    version: number;
    author: string;
    approvalStatus: string;
    tags: string[];
  };

  @Prop({ type: [Object] })
  sections: Array<{
    sectionId: string;
    type: 'text' | 'image' | 'table' | 'signature';
    content: any;
    order: number;
  }>;

  @Prop({ 
    type: {
      type: String,
      enum: ['Point', 'Polygon'],
      required: false
    },
    coordinates: {
      type: [Number],
      required: false
    }
  })
  location: {
    type: 'Point' | 'Polygon';
    coordinates: number[];
  };

  static getSchema(): RemoBaseGetSchemaReturnType {
    const schema = new Schema({
      title: { type: String, required: true },
      metadata: { type: Object, default: {} },
      sections: { type: [Object], default: [] },
      location: {
        type: {
          type: String,
          enum: ['Point', 'Polygon']
        },
        coordinates: [Number]
      }
    }, { 
      timestamps: true,
      collection: 'documents'
    });

    // Geospatial index for location-based queries
    schema.index({ location: '2dsphere' });
    
    return { schema, options: {} };
  }
}
```

#### Document Discriminator Pattern
```typescript
// Risk assessment document subtype
export const RiskAssessmentSchema = DocumentSchema.discriminator(
  'RiskAssessment',
  new Schema({
    riskLevel: { 
      type: String, 
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true 
    },
    assessmentDate: { type: Date, required: true },
    assessor: { type: String, required: true },
    riskCategories: [{
      categoryId: String,
      severity: Number,
      likelihood: Number,
      mitigationMeasures: [String]
    }]
  })
);

// Work plan document subtype
export const WorkPlanSchema = DocumentSchema.discriminator(
  'WorkPlan', 
  new Schema({
    plannedStartDate: { type: Date, required: true },
    plannedEndDate: { type: Date, required: true },
    workItems: [{
      itemId: String,
      description: String,
      assignedTeam: String,
      requiredResources: [String],
      dependencies: [String]
    }],
    approvalChain: [{
      approverRole: String,
      approvedAt: Date,
      signature: String
    }]
  })
);
```

### 3. Redis Integration Patterns

#### Caching Strategy Implementation
```typescript
@Injectable()
export class CacheService {
  constructor(
    @Inject('REDIS_CLIENT')
    private redis: Redis
  ) {}

  // User session caching
  async setUserSession(userUUID: string, sessionData: any, ttl: number = 3600) {
    const key = `user:session:${userUUID}`;
    await this.redis.setex(key, ttl, JSON.stringify(sessionData));
  }

  // Permission caching with hierarchical keys
  async cacheUserPermissions(userUUID: string, tongPlaceUUID: string, permissions: any) {
    const key = `permissions:${userUUID}:${tongPlaceUUID}`;
    await this.redis.setex(key, 1800, JSON.stringify(permissions)); // 30 minutes
  }

  // Attendance statistics caching
  async cacheAttendanceStats(tongPlaceUUID: string, date: string, stats: any) {
    const key = `attendance:stats:${tongPlaceUUID}:${date}`;
    await this.redis.setex(key, 86400, JSON.stringify(stats)); // 24 hours
  }

  // Distributed lock for critical operations
  async acquireLock(resource: string, ttl: number = 30): Promise<boolean> {
    const lockKey = `lock:${resource}`;
    const lockValue = `${Date.now()}-${Math.random()}`;
    
    const result = await this.redis.set(lockKey, lockValue, 'PX', ttl * 1000, 'NX');
    return result === 'OK';
  }
}
```

#### Queue Configuration Pattern
```typescript
// BullMQ queue setup with Redis
@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT),
        password: process.env.REDIS_PASSWORD,
      },
    }),
    BullModule.registerQueue(
      { name: 'payment-processing' },
      { name: 'attendance-calculation' },
      { name: 'fcm-notifications' },
      { name: 'user-removal' },
      { name: 'tongplace-initialization' }
    ),
  ],
})
export class QueueModule {}

// Queue processor implementation
@Processor('attendance-calculation')
export class AttendanceProcessor {
  @Process('calculate-daily-stats')
  async calculateDailyStats(job: Job<AttendanceCalculationJobData>) {
    const { tongPlaceUUID, targetDate } = job.data;
    
    // Complex attendance calculation logic
    const stats = await this.calculateAttendanceStatistics(tongPlaceUUID, targetDate);
    
    // Update database with calculated results
    await this.updateAttendanceStatistics(stats);
    
    // Notify relevant parties
    await this.notifyStakeholders(tongPlaceUUID, stats);
  }
}
```

## Integration Architecture Patterns

### 1. AWS Service Integration

#### S3 File Storage Pattern
```typescript
@Injectable()
export class S3StorageService {
  constructor(
    @Inject('S3_CLIENT')
    private s3Client: S3Client
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    bucketType: 'PUBLIC' | 'PRIVATE' | 'PROTECTED',
    userUUID: string,
    tongPlaceUUID?: string
  ): Promise<UploadResult> {
    
    // 1. Determine bucket and path based on type and context
    const bucket = this.getBucketName(bucketType);
    const key = this.generateFileKey(file, userUUID, tongPlaceUUID);
    
    // 2. Upload with metadata
    const uploadParams = {
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      Metadata: {
        originalName: file.originalname,
        uploadedBy: userUUID,
        uploadDate: new Date().toISOString(),
        tongPlaceUUID: tongPlaceUUID || 'none'
      }
    };
    
    const result = await this.s3Client.send(new PutObjectCommand(uploadParams));
    
    // 3. Generate access URL based on bucket type
    const url = bucketType === 'PUBLIC' 
      ? `${this.publicCDNUrl}/${key}`
      : await this.generatePresignedUrl(bucket, key);
    
    return {
      url,
      key,
      bucket,
      size: file.size,
      contentType: file.mimetype
    };
  }

  async generatePresignedUrl(bucket: string, key: string, expiresIn: number = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key
    });
    
    return await getSignedUrl(this.s3Client, command, { expiresIn });
  }
}
```

#### SES Email Service Pattern
```typescript
@Injectable()
export class EmailService {
  constructor(
    @Inject('SES_CLIENT')
    private sesClient: SESClient
  ) {}

  async sendTemplatedEmail(
    recipientEmail: string,
    templateName: string,
    templateData: any,
    locale: 'ko' | 'en' = 'ko'
  ): Promise<void> {
    
    // 1. Load localized template
    const template = await this.loadTemplate(templateName, locale);
    
    // 2. Render template with data
    const renderedSubject = this.renderTemplate(template.subject, templateData);
    const renderedBody = this.renderTemplate(template.body, templateData);
    
    // 3. Send email via SES
    const command = new SendEmailCommand({
      Source: process.env.SES_FROM_EMAIL,
      Destination: {
        ToAddresses: [recipientEmail]
      },
      Message: {
        Subject: {
          Data: renderedSubject,
          Charset: 'UTF-8'
        },
        Body: {
          Html: {
            Data: renderedBody,
            Charset: 'UTF-8'
          }
        }
      }
    });
    
    await this.sesClient.send(command);
    
    // 4. Log email sending for audit
    await this.logEmailSent(recipientEmail, templateName, templateData);
  }
}
```

### 2. WebSocket Real-time Communication

#### Socket.IO with Redis Adapter
```typescript
@WebSocketGateway({
  cors: { origin: '*' },
  transports: ['websocket', 'polling']
})
export class MessageGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private redisAdapter: RedisIoAdapter
  ) {}

  afterInit(server: Server) {
    // Configure Redis adapter for horizontal scaling
    server.adapter(this.redisAdapter);
    this.logger.log('WebSocket gateway initialized with Redis adapter');
  }

  @SubscribeMessage('join-tongplace')
  async handleJoinTongPlace(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { tongPlaceUUID: string; userUUID: string }
  ) {
    // 1. Verify user permissions for TongPlace
    const hasPermission = await this.verifyTongPlaceAccess(
      data.userUUID, 
      data.tongPlaceUUID
    );
    
    if (!hasPermission) {
      client.emit('error', { message: 'Access denied to TongPlace' });
      return;
    }
    
    // 2. Join room for TongPlace-specific messages
    await client.join(`tongplace:${data.tongPlaceUUID}`);
    
    // 3. Notify other users of presence
    client.to(`tongplace:${data.tongPlaceUUID}`).emit('user-joined', {
      userUUID: data.userUUID,
      timestamp: new Date()
    });
  }

  // Emergency alert broadcasting
  async broadcastEmergencyAlert(tongPlaceUUID: string, alertData: any) {
    this.server.to(`tongplace:${tongPlaceUUID}`).emit('emergency-alert', {
      type: 'EMERGENCY',
      data: alertData,
      timestamp: new Date(),
      priority: 'CRITICAL'
    });
    
    // Also send to admin channels
    this.server.to('admin-channel').emit('emergency-alert', {
      tongPlaceUUID,
      ...alertData
    });
  }

  // Real-time attendance updates
  async notifyAttendanceUpdate(tongPlaceUUID: string, attendanceData: any) {
    this.server.to(`tongplace:${tongPlaceUUID}`).emit('attendance-update', {
      type: 'ATTENDANCE_CHANGE',
      data: attendanceData,
      timestamp: new Date()
    });
  }
}
```

### 3. External Payment Integration

#### Toss Payments Integration Pattern
```typescript
@Injectable()
export class PaymentService {
  constructor(
    private httpService: HttpService,
    @Inject('TOSS_CLIENT_KEY')
    private clientKey: string,
    @Inject('TOSS_SECRET_KEY') 
    private secretKey: string
  ) {}

  async processPayment(paymentData: PaymentRequestDto): Promise<PaymentResult> {
    // 1. Create payment request
    const paymentRequest = {
      amount: paymentData.amount,
      orderId: paymentData.orderId,
      orderName: paymentData.orderName,
      customerName: paymentData.customerName,
      successUrl: `${process.env.FRONTEND_URL}/payment/success`,
      failUrl: `${process.env.FRONTEND_URL}/payment/fail`,
    };

    // 2. Call Toss Payments API
    const response = await this.httpService.post(
      'https://api.tosspayments.com/v1/payments',
      paymentRequest,
      {
        headers: {
          'Authorization': `Basic ${Buffer.from(this.secretKey + ':').toString('base64')}`,
          'Content-Type': 'application/json'
        }
      }
    ).toPromise();

    // 3. Store payment record in database
    await this.storePaymentRecord(paymentData, response.data);

    return {
      paymentKey: response.data.paymentKey,
      orderId: response.data.orderId,
      checkoutUrl: response.data.checkout.url
    };
  }

  async handleWebhook(webhookData: TossWebhookDto): Promise<void> {
    // 1. Verify webhook signature
    const isValid = this.verifyWebhookSignature(webhookData);
    if (!isValid) {
      throw new BadRequestException('Invalid webhook signature');
    }

    // 2. Process webhook based on event type
    switch (webhookData.eventType) {
      case 'Payment.Paid':
        await this.handlePaymentSuccess(webhookData);
        break;
      case 'Payment.Failed':
        await this.handlePaymentFailure(webhookData);
        break;
      case 'Payment.Canceled':
        await this.handlePaymentCancellation(webhookData);
        break;
    }

    // 3. Update subscription status if applicable
    if (webhookData.subscriptionId) {
      await this.updateSubscriptionStatus(webhookData);
    }
  }
}
```

## Error Handling and Response Patterns

### 1. Standardized Error Response Format

```typescript
// Global exception filter
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    // Determine status code and error type
    const status = exception instanceof HttpException 
      ? exception.getStatus() 
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: this.extractErrorMessage(exception),
      type: this.extractErrorType(exception),
      ...(process.env.NODE_ENV === 'development' && {
        stack: exception.stack
      })
    };

    // Log error for monitoring
    this.logger.error(
      `${request.method} ${request.url}`,
      exception.stack,
      'GlobalExceptionFilter'
    );

    response.status(status).json(errorResponse);
  }
}
```

### 2. Validation and Business Rule Enforcement

```typescript
// Custom validation decorator
export function IsValidContractorState() {
  return ValidateBy(
    {
      name: 'isValidContractorState',
      validator: {
        validate(value: any, args: ValidationArguments) {
          return value && Object.values(CONTRACTOR_STATE).includes(value);
        },
        defaultMessage(args: ValidationArguments) {
          return 'Contractor state must be one of: ' + 
                 Object.values(CONTRACTOR_STATE).join(', ');
        }
      }
    }
  );
}

// Business rule validation service
@Injectable()
export class BusinessRuleValidator {
  async validateContractorCreation(
    data: CreateContractorDto,
    tongPlaceUUID: string
  ): Promise<void> {
    
    // 1. Check TongPlace capacity limits
    const currentCount = await this.getContractorCount(tongPlaceUUID);
    const maxCapacity = await this.getTongPlaceCapacity(tongPlaceUUID);
    
    if (currentCount >= maxCapacity) {
      throw new BadRequestException(
        `TongPlace has reached maximum contractor capacity (${maxCapacity})`
      );
    }

    // 2. Validate phone number uniqueness within TongPlace
    const existingContractor = await this.findContractorByPhone(
      data.phone, 
      tongPlaceUUID
    );
    
    if (existingContractor) {
      throw new ConflictException(
        'Phone number already registered in this TongPlace'
      );
    }

    // 3. Validate job title availability
    const jobTitle = await this.validateJobTitle(data.jobTitleUUID);
    if (!jobTitle.isActive) {
      throw new BadRequestException('Selected job title is not available');
    }
  }
}
```

## Performance Optimization Patterns

### 1. Database Query Optimization

```typescript
// Optimized query with selective loading
export class OptimizedContractorService {
  async findContractorsWithAttendance(
    tongPlaceUUID: string,
    dateRange: { start: Date; end: Date }
  ): Promise<any[]> {
    
    // Use query builder for complex operations
    return await this.contractorRepository
      .createQueryBuilder('contractor')
      .select([
        'contractor.uuid',
        'contractor.name', 
        'contractor.phone',
        'contractor.state'
      ])
      .leftJoin('contractor.attendances', 'attendance')
      .addSelect([
        'attendance.attendanceTime',
        'attendance.leaveWorkTime',
        'attendance.attendanceDateLocal'
      ])
      .leftJoin('contractor.jobTitle', 'jobTitle')
      .addSelect(['jobTitle.name', 'jobTitle.code'])
      .where('contractor.tongPlaceUUID = :tongPlaceUUID', { tongPlaceUUID })
      .andWhere('attendance.attendanceDateLocal BETWEEN :start AND :end', dateRange)
      .orderBy('contractor.name', 'ASC')
      .addOrderBy('attendance.attendanceTime', 'DESC')
      .getMany();
  }

  // Pagination with count optimization
  async findWithPagination(
    query: FindContractorsDto
  ): Promise<{ data: Contractor[]; total: number; hasMore: boolean }> {
    
    const queryBuilder = this.buildBaseQuery(query);
    
    // Use separate count query for better performance
    const totalQuery = queryBuilder.clone().select('COUNT(DISTINCT contractor.uuid)', 'total');
    const total = await totalQuery.getRawOne().then(result => parseInt(result.total));
    
    // Data query with limit + 1 to check if there are more records
    const data = await queryBuilder
      .skip(query.skip)
      .take(query.take + 1)
      .getMany();
    
    const hasMore = data.length > query.take;
    if (hasMore) data.pop(); // Remove extra record
    
    return { data, total, hasMore };
  }
}
```

### 2. Caching Strategy Implementation

```typescript
// Multi-level caching decorator
export function CacheResult(
  ttl: number = 300,
  keyGenerator?: (args: any[]) => string
) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const cacheKey = keyGenerator 
        ? keyGenerator(args)
        : `${target.constructor.name}:${propertyName}:${JSON.stringify(args)}`;
      
      // Try Redis cache first
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
      
      // Execute method and cache result
      const result = await method.apply(this, args);
      await this.redis.setex(cacheKey, ttl, JSON.stringify(result));
      
      return result;
    };
  };
}

// Usage example
export class AttendanceService {
  @CacheResult(3600, (args) => `attendance:stats:${args[0]}:${args[1]}`)
  async getAttendanceStatistics(
    tongPlaceUUID: string, 
    date: string
  ): Promise<AttendanceStats> {
    // Complex calculation that benefits from caching
    return await this.calculateDetailedAttendanceStats(tongPlaceUUID, date);
  }
}
```

---

**Next**: [Part 3: Operational Architecture](system_architecture_3.md) - Deployment strategies, scaling patterns, and operational excellence.

**Technical Implementation Readiness**: ✅ **API patterns, database schemas, and integration protocols fully documented**  
**Code Generation Capability**: ✅ **Concrete examples provided for AI-powered reconstruction**  
**Performance Optimization**: ✅ **Optimization patterns documented with real-world examples**