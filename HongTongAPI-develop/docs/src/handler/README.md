# HongTong API Handler Layer Documentation

## Overview

The `./src/handler` directory represents the **core business logic layer** of the HongTong construction site management system. This is a **P0 critical infrastructure** component containing 71 main business domains with 1,282 total files across 378 directories, implementing a comprehensive NestJS-based architecture with dual database support (MySQL + MongoDB).

## Architecture

### Business Domain Organization

The handler layer follows a **modular business domain architecture** where each domain encapsulates related functionality:

```
src/handler/
├── Core Construction Management
│   ├── tong-places/              # Construction site management (42 files)
│   ├── contractors/              # Individual contractor management (24 files)
│   ├── partner-companies/        # Company-level management (23 files)
│   └── teams/                    # Team organization (20 files)
├── Attendance & Time Tracking
│   ├── attendances/              # Core attendance (18 files)
│   ├── tong-place-attendances/   # Site-specific attendance (25 files)
│   ├── contractor-attendances/   # Contractor attendance (11 files)
│   ├── partner-company-attendances/ # Company attendance (11 files)
│   └── attendance-counts/        # Attendance aggregation (14 files)
├── Document & Risk Management
│   ├── documents/                # Document management (124 files - largest)
│   ├── risk-categories/          # Risk assessment (39 files)
│   ├── safety-educations/        # Safety training (39 files)
│   └── agreements/               # Contract management (17 files)
├── Communication & Notifications
│   ├── announcements/            # Communication system (33 files)
│   ├── emergency-sirens/         # Emergency alerts (54 files)
│   └── message-gate-way/         # Real-time messaging (31 files)
├── Business Operations
│   ├── payments/                 # Payment processing (57 files)
│   ├── subscribe-plans/          # Subscription management (16 files)
│   ├── quotas/                   # Resource quotas (multiple modules)
│   └── referral-codes/           # Referral system (25 files)
└── Permission & Access Control
    ├── permissions/              # Core permissions (17 files)
    ├── *-permissions/            # Domain-specific permissions
    └── *-permission-profiles/    # Permission templates
```

### Standard Module Structure

Each business domain follows a consistent **NestJS module pattern**:

```typescript
domain-name/
├── domain-name.module.ts           # NestJS Module Registration
├── domain-name.controller.ts       # REST API Controller
├── domain-name.service.ts          # Business Logic Service
├── domain-name.provider.ts         # Database Repository Providers
├── constants/
│   ├── domain.default-select.ts    # Default field selection
│   └── domain.relation-select.ts   # Relation field selection
├── dto/                            # Data Transfer Objects
│   ├── create-domain.dto.ts
│   ├── find-domain.dto.ts
│   └── update-domain.dto.ts
├── entities/
│   ├── domain.entity.ts            # TypeORM Entity (MySQL)
│   └── domain.interface.ts         # TypeScript Interface
├── responses/
│   └── domain.success.response.ts  # API Response Types
├── schemas/                        # MongoDB Schemas (if applicable)
│   └── domain.schema.ts
├── enum/                           # Enumerations
├── utils/                          # Utility functions
└── templates/                      # Template files (Excel, etc.)
```

## Technical Architecture

### Database Integration

#### Dual Database Architecture
The handler layer supports **dual database operations**:

**MySQL (Primary Database)**
- **Purpose**: Transactional business data
- **ORM**: TypeORM with Repository pattern
- **Features**: ACID transactions, foreign keys, complex queries
- **Usage**: Users, contractors, companies, attendances, permissions

**MongoDB (Document Database)**
- **Purpose**: Document storage and flexible schemas
- **ODM**: Mongoose with custom schema system
- **Features**: Geospatial queries, flexible documents, real-time data
- **Usage**: Announcements, documents, risk categories, file metadata

#### Repository Pattern Implementation
```typescript
// Standard service injection pattern
constructor(
  @Inject(REPOSITORY_TOKEN)
  private repository: Repository<Entity>,
  @Inject(MongoSchema.getModelInjectName())
  private mongoModel: Model<MongoDocument>
) {}

// Transaction support for both databases
async method(queryRunner?: QueryRunner, session?: ClientSession) {
  // MySQL transaction support
  if (queryRunner) {
    return queryRunner.manager.operation();
  }
  
  // MongoDB session support
  if (session) {
    return await this.mongoModel.operation({ session });
  }
}
```

### Authentication & Authorization

#### Multi-Tier Guard System
All controllers implement **layered security**:

```typescript
@UseGuards(
  HealthStatusCheckGuard,    // System health check
  JWTUserGuard,             // JWT token validation
  RoleGuard                 // Role-based access control
)
```

#### Permission System Architecture
- **Hierarchical Permissions**: TongPlace → Teams → Contractors → Resources
- **Permission Profiles**: Reusable permission templates
- **Dynamic Authorization**: Runtime permission checking
- **Audit Trail**: All permission changes logged

### API Patterns

#### Standardized Controller Structure
```typescript
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/domain'])
@Controller({ version: '1', path: RESOURCE_ENUM['/domain'] })
export class DomainController {
  
  @ApiOperation({ summary: 'API operation description' })
  @ApiOkResponse({ type: DomainSuccessResponse })
  @ApiBadRequestResponse({ type: BadRequestResponse })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/endpoint')
  async method(@RequestQuery() query: FindDomainDto) {
    return await this.service.method(query);
  }
}
```

#### Response Standardization
```typescript
export class DomainSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({ description: 'Field description', required: true })
  field: DataType;
  
  @ApiProperty({ enum: ENUM_TYPE })
  status: ENUM_TYPE;
}
```

### Service Layer Architecture

#### Business Logic Pattern
```typescript
@Injectable()
export class DomainService {
  // Standard CRUD operations with transaction support
  async create(params: CreateDomainDto, queryRunner?: QueryRunner) {
    // Business logic validation
    // Database operations
    // Return structured response
  }
  
  async find(params: FindDomainDto, queryRunner?: QueryRunner) {
    // Query building
    // Permission filtering
    // Result transformation
  }
  
  // Complex business operations
  async processBusinessLogic(params: ProcessDto) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // Multi-step business logic
        // Cross-domain operations
        // Consistency maintenance
      }
    );
  }
}
```

## Key Business Domains

### Core Construction Management

#### TongPlace (Construction Site) - 42 files
- **Purpose**: Central construction site management
- **Key Features**:
  - Site registration and approval workflow
  - Geographic location management
  - Site state management (active/inactive/suspended)
  - Integration with all other domains
- **Database**: MySQL (primary) + MongoDB (documents)
- **Critical APIs**: Site creation, approval, state management

#### Contractors (Individual Workers) - 24 files
- **Purpose**: Individual contractor lifecycle management
- **Key Features**:
  - Contractor registration and verification
  - Skill and certification tracking
  - Performance metrics
  - Team assignments
- **Integration**: Permissions, attendances, teams, documents

#### Partner Companies (Subcontractors) - 23 files
- **Purpose**: Company-level subcontractor management
- **Key Features**:
  - Company registration and verification
  - Multi-site management
  - Bulk contractor management
  - Corporate billing and payments
- **Integration**: Deep integration with contractor and site management

### Attendance & Time Tracking System

#### Attendance Architecture
The system implements **multi-level attendance tracking**:

```
Attendance Hierarchy:
├── TongPlace Attendances (site-level)
├── Team Attendances (team-level)
├── Contractor Attendances (individual-level)
└── Partner Company Attendances (company-aggregate)
```

#### Real-time Processing
- **Queue-based processing**: BullMQ for attendance calculations
- **Real-time updates**: WebSocket notifications for attendance changes
- **Audit trail**: Complete history of attendance modifications
- **Accident reporting**: Integrated safety incident tracking

### Document & Risk Management

#### Documents Module (124 files - Largest)
- **Purpose**: Comprehensive document lifecycle management
- **Key Features**:
  - Risk assessment documents
  - Tool Box Meeting (TBM) records
  - Work plan management
  - Template-based document generation
  - Multi-format support (PDF, Excel, images)
- **MongoDB Integration**: Flexible document schemas
- **File Storage**: AWS S3 with permission-based access

#### Risk Categories (39 files)
- **Purpose**: Systematic risk assessment framework
- **Features**:
  - Hierarchical risk categorization
  - Template-based risk assessment
  - Industry-standard risk matrices
  - Automated risk scoring
- **Integration**: Deep integration with documents and safety education

### Communication & Emergency Systems

#### Emergency Sirens (54 files)
- **Purpose**: Emergency alert and notification system
- **Key Features**:
  - Real-time emergency broadcasting
  - FCM push notifications
  - Location-based alerts
  - Multi-level emergency escalation
- **Critical Infrastructure**: WebSocket + FCM integration

#### Message Gateway (31 files)
- **Purpose**: Real-time communication infrastructure
- **Features**:
  - WebSocket-based messaging
  - Room-based communication
  - Message persistence
  - Presence tracking
- **Technology**: Socket.IO with Redis adapter

### Business Operations

#### Payments System (57 files)
- **Purpose**: Comprehensive payment and subscription management
- **Key Features**:
  - Toss Payments integration
  - Subscription billing
  - Usage-based pricing
  - Payment method management
  - Refund processing
- **Integration**: Quota management, subscription plans

#### Quota Management (Multiple modules)
- **Purpose**: Resource usage and billing management
- **Types**:
  - Atomic quotas (per-operation limits)
  - Organization quotas (company-wide limits)
  - Service quotas (feature-based limits)
  - Quota templates (reusable configurations)

## External Integrations

### AWS Services
- **S3**: File storage with permission-based access
- **SES**: Email notifications and templates
- **Cognito**: Additional user authentication

### Firebase Integration
- **FCM**: Push notifications for emergency alerts
- **Real-time Database**: Live status updates

### Third-Party Services
- **Toss Payments**: Payment processing
- **Google APIs**: Calendar for holidays, Maps for locations
- **NCP**: SMS and Alimtalk messaging

## Performance & Scalability

### Optimization Strategies
- **Connection Pooling**: Optimized database connections
- **Redis Caching**: Frequently accessed data cached
- **Queue Processing**: Heavy operations processed asynchronously
- **Lazy Loading**: Entity relationships loaded on demand

### Monitoring & Observability
- **Structured Logging**: All operations logged with context
- **Performance Metrics**: Response times and resource usage
- **Error Tracking**: Comprehensive error reporting
- **Health Checks**: System health monitoring

## Security Implementation

### Access Control
- **Multi-layer Authentication**: JWT → Role → Resource permissions
- **Permission Profiles**: Template-based role management
- **Resource-level Authorization**: Fine-grained access control
- **Audit Logging**: All security events logged

### Data Protection
- **Soft Deletes**: Data recovery capability
- **Encryption**: Sensitive data encrypted at rest
- **Input Validation**: Comprehensive request validation
- **SQL Injection Prevention**: ORM-based data access

## Development Guidelines

### Adding New Domains
1. **Create Module Structure**: Follow standard pattern
2. **Implement Database Layer**: Entity + Repository
3. **Add Business Logic**: Service layer implementation
4. **Create API Layer**: Controller with proper guards
5. **Add Documentation**: Swagger annotations
6. **Write Tests**: Unit and integration tests

### Integration Patterns
- **Cross-Domain Communication**: Service-to-service calls
- **Transaction Management**: Use `executeQueryWithTransaction`
- **Error Handling**: Consistent error response patterns
- **Caching Strategy**: Redis-based caching for read-heavy operations

## Reconstruction Guidelines

### Critical Dependencies
1. **Database Setup**: MySQL + MongoDB + Redis
2. **Authentication**: JWT configuration
3. **AWS Services**: S3, SES, Cognito setup
4. **Queue System**: BullMQ with Redis backend
5. **WebSocket**: Socket.IO with Redis adapter

### Deployment Requirements
- **Environment Variables**: 150+ required configurations
- **Database Migrations**: Sequential migration execution
- **Queue Workers**: Background job processors
- **Health Checks**: System monitoring endpoints

---

**Note**: This documentation covers the handler layer which contains the core business logic of the HongTong construction site management system. Each domain module follows consistent patterns while implementing specialized business requirements for construction industry operations.

✅ **Created documentation: ./docs/src/handler/README.md**