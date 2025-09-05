# TongPlaces Module Documentation

## Overview

The `tong-places` module is the **core business domain** of the 현장통 (HongTong) system, managing construction and industrial workplaces. TongPlace (통/현장) represents a physical workplace where contractors, partner companies, and teams collaborate on construction or industrial projects. This module handles the complete lifecycle of workplace management including creation, operation, state management, payment integration, and complex approval workflows.

## Technical Architecture

### Module Structure
```
tong-places/
├── tong-places.module.ts              # NestJS module with payment integration
├── tong-places.controller.ts          # REST API endpoints (50+ lines)
├── tong-places.service.ts             # Comprehensive business logic (100+ lines)
├── tong-places.provider.ts            # Database repository provider
├── tong-places-model.provider.ts      # MongoDB model provider
├── tong-places.controller.spec.ts     # Controller test suite
├── tong-places.service.spec.ts        # Service test suite
├── tong-places-2.controller.spec.ts   # Additional controller tests
├── entities/
│   ├── tong-place.entity.ts          # TypeORM entity (100+ lines)
│   └── tong-place.interface.ts       # TypeScript interface
├── schemas/
│   └── tongPlace.schema.ts           # MongoDB schema for geolocation
├── dto/                               # 12 Data Transfer Objects
│   ├── create-tong-place.dto.ts      # Creation DTOs
│   ├── update-tong-place.dto.ts      # Update DTOs
│   ├── find-tong-place.dto.ts        # Query DTOs
│   ├── add-contractor-to-tong-place.dto.ts  # Contractor assignment
│   ├── change-allow-state.dto.ts     # Approval state management
│   ├── change-operation-state-by-admin.dto.ts  # Admin state control
│   ├── order-subscribe-plan.dto.ts   # Subscription management
│   ├── register-init-job.dto.ts      # Initialization jobs
│   ├── duplicate-check.dto.ts        # Validation checks
│   ├── modify-tong-place.dto.ts      # Modification operations
│   ├── find-tong-place-back-office.dto.ts  # Backend queries
│   └── getTongPlaceByKeywordQuery.dto.ts  # Search functionality
├── enum/                              # 5 Enumeration types
│   ├── tong-place-state.enum.ts      # Operational states
│   ├── tong-place-type.enum.ts       # Construction types
│   ├── tong-place-industry.enum.ts   # Industry classifications
│   ├── tong-place-contractor.enum.ts # Contractor types
│   └── tong-place-time-zone.ts       # Timezone management
├── responses/                         # 10 Response types
│   ├── tong-place.success.response.ts           # Basic responses
│   ├── tong-place-with-owner.success.response.ts  # Owner relationships
│   ├── tong-place-with-payment-method.success.response.ts  # Payment integration
│   ├── create-tong-places-transaction.success.response.ts  # Transaction responses
│   ├── initiate-initialization.success.response.ts  # Initialization responses
│   ├── tong-place-accessible-with-info.success.response.ts  # Access control
│   ├── tong-place-add-payment-method.success.response.ts  # Payment method addition
│   ├── tong-place-contractor-change-allow-state.success.response.ts  # State changes
│   ├── tong-place-find-for-back-office.success.response.ts  # Backend queries
│   └── tong-place-find-permissions.success.response.ts  # Permission queries
├── constants/
│   ├── tong-place.default-select.ts  # Default query selections
│   └── tong-place.relation-select.ts # Complex relationship selections
└── utils/                             # 2 Utility modules
    ├── create-tong-place-param-check.ts  # Parameter validation
    └── searchTongPlaceBykeywordConditionBuilder.ts  # Search query builder
```

### Database Architecture

#### Dual Database Implementation

**MySQL Entity (`TongPlace`)**
```typescript
@Entity()
export class TongPlace extends RemoBaseParanoidVersioningEntity implements ITongPlace {
  // Core State Management
  @Column({ nullable: false, default: TongPlaceStateEnum.NOT_STARTED })
  state: TongPlaceStateType;          // Operational state

  @Column({ nullable: true, default: PERMISSION_STATE.REQUESTED })
  allowState: PERMISSION_STATE;       // Approval status

  @Column({ nullable: true, default: 0 })
  allowStateSorting: number;          // Sorting optimization

  @Column({ nullable: false, default: 0 })
  initializationState: number;        // Setup progress

  // Business Classification
  @Column({ nullable: false })
  industryClassification: TONG_PLACE_INDUSTRY;  // CONSTRUCTION | INDUSTRY

  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;                       // Workplace name

  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  placeImg?: string;                  // Workplace image

  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  businessRegisterNumberImg?: string; // Business registration document

  @Column({ nullable: false })
  placeClassification: TONG_PLACE_CONTRACTOR;  // Contractor classification

  // Contractor/Company Information
  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  contractorName?: string;            // Contractor name

  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  affiliatedCompany?: string;         // Affiliated company

  @Column({ nullable: true })
  businessRegisterNumber?: string;    // Business registration number

  @Column({ nullable: true })
  dunsNumber?: string;                // DUNS number

  // Project Timeline
  @Column({ nullable: false })
  constructionStartDate: Date;        // Project start date

  @Column({ nullable: false })
  constructionEndDate: Date;          // Project completion date

  // Location Information
  @Column({ nullable: false })
  address: string;                    // Primary address

  @Column({ nullable: true })
  addressDetail?: string;             // Detailed address

  @Column({ nullable: true, type: 'double precision' })
  longitude?: number;                 // GPS longitude

  @Column({ nullable: true, type: 'double precision' })
  latitude?: number;                  // GPS latitude

  // Technical Configuration
  @Column({ nullable: false, unique: true })
  tongPlaceNumber: string;            // Unique workplace identifier

  @Column({ nullable: false, default: 'ko-KR' })
  locale: string;                     // Localization setting

  @Column({ nullable: false })
  constructionType: TONG_PLACE_TYPE;  // ARCHITECTURE | CIVIL_ENGINEERING | PLANT | ETC

  @Column({ nullable: false })
  constructionAmount: number;         // Project value/budget

  @Column({ nullable: false, default: TIME_ZONE.ASIA_SEOUL })
  timeZoneLocale: TIME_ZONE;          // Timezone for operations

  @Column({ nullable: false, default: false })
  useSystemLeave: boolean;            // Automatic leave processing

  // Optional Industrial Data
  @Column({ nullable: true })
  workersCompensationClaimNumber?: string;  // Workers' compensation number

  // Foreign Key Relationships
  @Column({ nullable: false, type: 'uuid' })
  ownerUUID: string;                  // Owner user UUID

  @Column({ nullable: true, type: 'uuid' })
  contractorUUID?: string;            // Associated contractor UUID

  @Column({ nullable: true, type: 'uuid' })
  consortiumUUID?: string;            // Associated consortium UUID

  // Complex Relationships
  @ManyToOne(() => User)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
  owner: User;                        // Workplace owner

  @ManyToOne(() => Contractor)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor?: Contractor;            // Associated contractor

  @ManyToOne(() => Consortium)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'consortiumUUID' })
  consortium?: Consortium;            // Associated consortium

  // One-to-Many Relationships
  @OneToMany(() => TongPlacePermission, (permission) => permission.tongPlace)
  tongPlacePermissionList: Promise<TongPlacePermission[]>;  // Permission management

  @OneToMany(() => TongPlaceAttendance, (attendance) => attendance.tongPlace)
  tongPlaceAttendanceList: Promise<TongPlaceAttendance[]>;  // Attendance records

  @OneToMany(() => TongPlacePermissionProfile, (profile) => profile.tongPlace)
  tongPlacePermissionProfileList: Promise<TongPlacePermissionProfile[]>;  // Permission profiles

  @OneToMany(() => TongPlaceAttendanceCount, (count) => count.tongPlace)
  tongPlaceAttendanceCountList: Promise<TongPlaceAttendanceCount[]>;  // Attendance statistics

  @OneToMany(() => TongPlaceJobTitle, (jobTitle) => jobTitle.tongPlace)
  tongPlaceJobTitleList: Promise<TongPlaceJobTitle[]>;      // Job title definitions

  @OneToMany(() => Payment, (payment) => payment.tongPlace)
  paymentList: Promise<Payment[]>;                          // Payment records

  @OneToMany(() => PartnerCompanyJoinToTongPlace, (join) => join.tongPlace)
  partnerCompanyJoinToTongPlaceList: Promise<PartnerCompanyJoinToTongPlace[]>;  // Partner associations

  @OneToMany(() => TongPlaceTeam, (team) => team.tongPlace)
  tongPlaceTeamList: Promise<TongPlaceTeam[]>;              // Team management

  @OneToMany(() => ApprovalLine, (approvalLine) => approvalLine.tongPlace)
  approvalLineList: Promise<ApprovalLine[]>;                // Approval workflows

  @OneToMany(() => TongPlaceRiskMajorCategory, (risk) => risk.tongPlace)
  tongPlaceRiskMajorCategoryList: Promise<TongPlaceRiskMajorCategory[]>;  // Risk categories

  @OneToMany(() => CreateTongPlacesTransactionEntity, (transaction) => transaction.tongPlace)
  createTongPlacesTransactionList: Promise<CreateTongPlacesTransactionEntity[]>;  // Creation transactions
}
```

**MongoDB Schema (`TongPlaceSchema`)**
```typescript
export class TongPlaceSchema extends RemoBaseSchema {
  uuid: string;                       // Reference to MySQL entity
  name: string;                       // Workplace name
  tongPlaceCoordinated: any;          // [longitude, latitude] for geospatial queries
  createdAt: Date;                    // Creation timestamp
  updatedAt: Date;                    // Update timestamp
  deletedAt?: Date;                   // Soft deletion

  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const schema = new Schema({
      uuid: { type: String, required: true, validate: uuidValidator },
      name: { type: String, required: true },
      tongPlaceCoordinated: {
        type: [Number],               // [longitude, latitude]
        index: '2dsphere',            // Geospatial indexing
        required: true,
      },
    }, { timestamps: true });

    // Geospatial index for location-based queries
    schema.index({ tongPlaceCoordinated: '2dsphere' });
    return { schema, options };
  };
}
```

### Enumeration Systems

#### State Management Enums
```typescript
// Operational States
export enum TongPlaceStateEnum {
  'NOT_STARTED' = 'NOT_STARTED',     // Project not yet begun
  'IN_OPERATION' = 'IN_OPERATION',   // Active construction phase
  'STOPPED' = 'STOPPED',             // Temporarily halted
  'COMPLETED' = 'COMPLETED',         // Project finished
}

// Construction Types
export enum TONG_PLACE_TYPE {
  ARCHITECTURE = 'ARCHITECTURE',     // Building construction
  CIVIL_ENGINEERING = 'CIVIL_ENGINEERING',  // Infrastructure
  PLANT = 'PLANT',                   // Industrial facilities
  ETC = 'ETC',                       // Other types
}

// Industry Classifications
export enum TONG_PLACE_INDUSTRY {
  CONSTRUCTION = 'CONSTRUCTION',     // Construction industry
  INDUSTRY = 'INDUSTRY',             // Industrial sector
}

// Contractor Classifications
export enum TONG_PLACE_CONTRACTOR {
  PRIME_CONTRACTOR = 'PRIME_CONTRACTOR',        // Primary contractor
  SUBCONTRACTOR = 'SUBCONTRACTOR',              // Subcontractor
  SPECIALTY_CONTRACTOR = 'SPECIALTY_CONTRACTOR', // Specialized contractor
}

// Timezone Management
export enum TIME_ZONE {
  ASIA_SEOUL = 'Asia/Seoul',         // Korean Standard Time
  UTC = 'UTC',                       // Coordinated Universal Time
  // Additional timezones as needed
}
```

### Module Dependencies and Integration

**Direct Module Imports**
- **PaymentMethodModule**: Payment method management
- **PaymentsModule**: Payment processing and transaction handling
- **SubscribePlansModule**: Subscription plan management
- **RemoLoggerModule**: Comprehensive logging and audit trails

**Implicit Dependencies**
- **DatabaseModule**: MySQL/TypeORM connectivity
- **MongodbModule**: MongoDB/Mongoose connectivity for geospatial data
- **UsersModule**: Owner and user relationship management
- **ContractorsModule**: Contractor assignment and management
- **PermissionModules**: Multi-level permission management
- **AttendanceModules**: Workplace attendance tracking
- **FileManagement**: Document and image storage

### Business Logic Layer

#### Core Service Methods (`TongPlacesService`)

**CRUD Operations (Transaction-Safe)**
```typescript
// Basic CRUD with QueryRunner support
create(params, queryRunner?)                    // Entity creation
save(params, queryRunner?)                      // Database persistence
find(findManyOptions, queryRunner?)             // Bulk retrieval
findOne(findOneOptions, queryRunner?)           // Single entity retrieval
findAndCount(findManyOptions, queryRunner?)     // Paginated retrieval
update(criteria, partialEntity, queryRunner?)   // Partial updates
softRemove(params, queryRunner?)                // Soft deletion
remove(params, queryRunner?)                    // Hard deletion
delete(criteria, queryRunner?)                  // Criteria-based deletion
```

**Advanced Business Operations**
```typescript
// Workplace Creation and Management
async createTongPlace(params: CreateTongPlaceDto, userUUID: string, queryRunner?: QueryRunner)
// Creates workplace with dual database persistence (MySQL + MongoDB)
// Initializes default permissions, teams, and approval workflows

// State Management
async changeAllowState(params: ChangeAllowStateBodyDto, userUUID: string, queryRunner?: QueryRunner)
// Manages approval workflow states (REQUESTED → ALLOWED → DISALLOWED)

async changeOperationStateByAdmin(params: ChangeOperationStateByAdminDto, queryRunner?: QueryRunner)
// Administrative state control for operational management

// Advanced Search and Filtering
async getTongPlaceByKeyword(params: GetTongPlaceQueryDto, userUUID: string, queryRunner?: QueryRunner)
// Comprehensive search with keyword, location, and filter support

async searchTongPlaceForBackOffice(params: FindTongPlaceOrContractorBackOfficeQueryDto, queryRunner?: QueryRunner)
// Backend administrative search with advanced filtering

// Contractor Management
async addContractorToTongPlace(params: AddContractorToTongPlaceDto, userUUID: string, queryRunner?: QueryRunner)
// Associates contractors with workplaces, manages permissions

// Geolocation Operations
async createTongPlaceInMongoDB(tongPlace: TongPlace, session?: ClientSession)
// Creates MongoDB document with geospatial coordinates
// Supports location-based search and proximity queries

// Payment Integration
async orderSubscribePlan(params: OrderSubscribePlanDto, userUUID: string, queryRunner?: QueryRunner)
// Integrates subscription plan ordering with workplace management

// Initialization Management
async registerInitJob(params: RegisterInitJobDto, userUUID: string, queryRunner?: QueryRunner)
// Manages complex workplace initialization workflows
```

#### Advanced Search and Query Building

**Keyword Search Implementation**
```typescript
class SearchTongPlaceByKeywordConditionBuilder {
  // Builds complex WHERE conditions for search
  // - Name pattern matching
  // - Address-based filtering  
  // - State-based filtering
  // - Date range filtering
  // - Permission-based access control

  static build(params: GetTongPlaceQueryDto, userUUID: string): FindOptionsWhere<TongPlace>[]
}

class SearchTongPlaceOrderBuilder {
  // Optimized ordering for search results
  // - Relevance scoring
  // - Date-based ordering
  // - State-based prioritization
  // - Distance-based ordering (with geolocation)

  static build(params: GetTongPlaceQueryDto): FindManyOptions<TongPlace>['order']
}
```

### Data Transfer Objects (DTOs)

#### Creation DTOs
```typescript
export class CreateTongPlaceBodyDto {
  industryClassification: TONG_PLACE_INDUSTRY;  // Required industry type
  name: string;                                  // Required workplace name
  placeClassification: TONG_PLACE_CONTRACTOR;   // Required contractor type
  contractorName?: string;                       // Optional contractor name
  affiliatedCompany?: string;                    // Optional company affiliation
  businessRegisterNumber?: string;               // Optional business registration
  dunsNumber?: string;                           // Optional DUNS number
  constructionStartDate: Date;                   // Required project start
  constructionEndDate: Date;                     // Required project end
  address: string;                               // Required primary address
  addressDetail?: string;                        // Optional detailed address
  longitude?: number;                            // Optional GPS longitude
  latitude?: number;                             // Optional GPS latitude
  locale: ValidatorJS.MobilePhoneLocale;         // Required locale
  constructionType: TONG_PLACE_TYPE;             // Required construction type
  constructionAmount: number;                    // Required project budget
  timeZoneLocale: TIME_ZONE;                     // Required timezone
  useSystemLeave: boolean;                       // Required leave processing flag
  workersCompensationClaimNumber?: string;       // Optional compensation number
  referralCode?: string;                         // Optional referral code
  riskAssessmentDocument?: ModifyRiskAssessmentMongoDBDocumentBaseDto; // Optional risk assessment
}

export class CreateTongPlaceDto extends CreateTongPlaceBodyDto {
  ownerUUID: string;                             // Injected owner UUID
  contractorUUID?: string;                       // Optional contractor UUID
  consortiumUUID?: string;                       // Optional consortium UUID
}
```

#### Update and Modification DTOs
```typescript
export class UpdateTongPlaceDto {
  // All fields optional for partial updates
  name?: string;                                 // Workplace name updates
  address?: string;                              // Address updates
  addressDetail?: string;                        // Address detail updates
  longitude?: number;                            // GPS coordinate updates
  latitude?: number;                             // GPS coordinate updates
  constructionStartDate?: Date;                  // Timeline updates
  constructionEndDate?: Date;                    // Timeline updates
  constructionAmount?: number;                   // Budget updates
  useSystemLeave?: boolean;                      // System configuration updates
  placeImg?: string;                             // Image updates
  businessRegisterNumberImg?: string;            // Document updates
}

export class ModifyTongPlaceDto extends UpdateTongPlaceDto {
  // Extended modification operations
  contractorUUID?: string;                       // Contractor reassignment
  consortiumUUID?: string;                       // Consortium updates
  state?: TongPlaceStateEnum;                    // State transitions
  initializationState?: number;                  // Initialization progress
}
```

#### Search and Query DTOs
```typescript
export class GetTongPlaceQueryDto {
  keyword?: string;                              // Search keyword
  tongPlaceUUIDs?: string[];                     // Specific workplace filter
  allowStates?: PERMISSION_STATE[];              // Permission state filter
  states?: TongPlaceStateEnum[];                 // Operational state filter
  page?: number;                                 // Pagination page
  count?: number;                                // Results per page
  orderBy?: string;                              // Ordering criteria
  orderDirection?: 'ASC' | 'DESC';               // Order direction
}

export class FindTongPlaceDto {
  uuid?: string;                                 // UUID lookup
  ownerUUID?: string;                            // Owner-based search
  contractorUUID?: string;                       // Contractor-based search
  tongPlaceNumber?: string;                      // Number-based lookup
  allowState?: PERMISSION_STATE;                 // Permission filter
  state?: TongPlaceStateEnum;                    // State filter
  select?: FindOptionsSelect<TongPlace>;         // Field selection
}
```

### API Response Types

```typescript
// Basic Workplace Response
export class TongPlaceDefaultSuccessResponse extends BaseParanoidResponse {
  state: TongPlaceStateType;                     // Operational state
  allowState: PERMISSION_STATE;                  // Approval status
  initializationState: number;                   // Setup progress
  industryClassification: TONG_PLACE_INDUSTRY;  // Industry type
  name: string;                                  // Workplace name
  placeImg?: string;                             // Workplace image
  placeClassification: TONG_PLACE_CONTRACTOR;   // Contractor type
  contractorName?: string;                       // Contractor name
  affiliatedCompany?: string;                    // Company affiliation
  businessRegisterNumber?: string;               // Business registration
  constructionStartDate: Date;                   // Project start
  constructionEndDate: Date;                     // Project end
  address: string;                               // Primary address
  addressDetail?: string;                        // Detailed address
  longitude?: number;                            // GPS longitude
  latitude?: number;                             // GPS latitude
  tongPlaceNumber: string;                       // Unique identifier
  locale: string;                                // Localization
  constructionType: TONG_PLACE_TYPE;             // Construction type
  constructionAmount: number;                    // Project budget
  timeZoneLocale: TIME_ZONE;                     // Timezone
  useSystemLeave: boolean;                       // Leave processing
  ownerUUID: string;                             // Owner UUID
}

// Extended Response with Relationships
export class TongPlaceWithOwnerSuccessResponse extends TongPlaceDefaultSuccessResponse {
  owner?: UserDefaultSuccessResponse;            // Owner details
  contractor?: ContractorDefaultSuccessResponse; // Contractor details
  consortium?: ConsortiumDefaultSuccessResponse; // Consortium details
}

// Payment Integration Response
export class TongPlaceWithPaymentMethodSuccessResponse extends TongPlaceWithOwnerSuccessResponse {
  paymentMethodList?: PaymentMethodDefaultSuccessResponse[]; // Payment methods
  paymentList?: PaymentDefaultSuccessResponse[];  // Payment history
}

// Administrative Response
export class TongPlaceFindForBackOfficeSuccessResponse extends TongPlaceDefaultSuccessResponse {
  // Enhanced with administrative metadata
  // - Creation transaction details
  // - Initialization status
  // - Approval workflow status
  // - System metrics
}
```

## Core Implementation Details

### State Management System

**Operational State Lifecycle**
1. **NOT_STARTED**: Initial state when workplace is created but construction hasn't begun
2. **IN_OPERATION**: Active construction phase (between start and end dates)
3. **STOPPED**: Temporarily halted (manual intervention or issues)
4. **COMPLETED**: Project finished (after end date)

**Approval State Workflow**
1. **REQUESTED**: Initial approval request state
2. **ALLOWED**: Approved and operational
3. **DISALLOWED**: Rejected or suspended

**Initialization State Management**
- Progressive initialization through numbered states
- Each state represents completion of setup milestones
- Integration with approval workflows and permission systems

### Geospatial Integration

**Dual Storage Strategy**
- **MySQL**: Primary business data with basic lat/lng coordinates
- **MongoDB**: Optimized geospatial queries with 2dsphere indexing
- **Synchronization**: Automatic sync between databases for location data

**Location-Based Features**
```typescript
// Geospatial query capabilities
async findNearbyTongPlaces(longitude: number, latitude: number, maxDistance: number)
// Proximity-based workplace discovery
// Distance-based ordering and filtering
// Regional workplace clustering
```

### Payment System Integration

**Subscription Management**
- Integration with subscription plans and payment methods
- Automatic billing based on workplace usage
- Payment method validation and processing
- Transaction history and audit trails

**Financial Controls**
- Budget tracking and monitoring
- Construction amount validation
- Payment due date management
- Financial reporting integration

### Permission and Access Control

**Multi-Level Permission System**
- **Workplace-Level Permissions**: Core access control
- **Team-Level Permissions**: Team-specific access rights
- **Individual Permissions**: User-specific overrides
- **Role-Based Access**: Integration with user roles

**Permission Inheritance**
- Workplace permissions cascade to teams and individuals
- Override capabilities for specific scenarios
- Audit trails for permission changes
- Time-based permission controls

## Business Logic and Rules

### Workplace Creation Rules
1. **Owner Validation**: Creator must be a valid, active user
2. **Timeline Validation**: End date must be after start date
3. **Location Validation**: Address and coordinates must be valid
4. **Business Registration**: Business numbers must be unique and valid
5. **Classification Consistency**: Industry and contractor types must align

### State Transition Rules
1. **Automatic Transitions**: States change based on dates and system events
2. **Manual Transitions**: Administrative controls for state management
3. **Approval Dependencies**: Some transitions require approval workflows
4. **Rollback Capabilities**: Ability to revert state changes with audit trails

### Contractor Assignment Rules
1. **Single Contractor**: Each workplace can have one primary contractor
2. **Consortium Support**: Alternative to individual contractor assignment
3. **Permission Transfer**: Contractor changes transfer relevant permissions
4. **Audit Requirements**: All contractor changes are logged and auditable

### Payment Integration Rules
1. **Active Subscription**: Workplaces require active subscription plans
2. **Payment Method**: Valid payment methods must be configured
3. **Usage Tracking**: System tracks usage for billing purposes
4. **Grace Periods**: Temporary access during payment processing

## Integration Points with Other Components

### User Management Integration
- **Owner Relationships**: Workplaces are owned by users
- **Permission Inheritance**: User roles affect workplace access
- **Authentication**: JWT guards protect workplace operations
- **Profile Integration**: User profiles affect workplace capabilities

### Contractor and Partner Management
- **Contractor Assignment**: Direct contractor-workplace relationships
- **Partner Company Integration**: Multiple partners can join workplaces
- **Team Management**: Workplace teams integrate with contractor teams
- **Permission Synchronization**: Cross-module permission management

### Attendance System Integration
- **Attendance Tracking**: Workplace-specific attendance records
- **Automatic Processing**: System leave integration
- **Timezone Management**: Attendance calculations use workplace timezone
- **Statistical Reporting**: Attendance counts and analytics

### Document and Risk Management
- **Risk Assessment**: Workplace-specific risk categories
- **Document Storage**: Workplace documents and images
- **Approval Workflows**: Document approval integration
- **Template Management**: Workplace-specific document templates

### Payment and Subscription Integration
- **Billing Integration**: Usage-based billing calculations
- **Subscription Management**: Plan changes and upgrades
- **Payment Processing**: Transaction handling and validation
- **Financial Reporting**: Revenue and usage analytics

## Technical Specifications

### Performance Characteristics
- **Geospatial Optimization**: MongoDB 2dsphere indexes for location queries
- **Complex Relationship Loading**: Optimized eager/lazy loading strategies
- **Search Performance**: Indexed keyword and filter searches
- **Pagination Support**: Efficient large result set handling

### Security Features
- **Access Control**: Role-based and permission-based access restrictions
- **Input Validation**: Comprehensive DTO validation with business rules
- **Audit Trails**: Complete activity logging and change tracking
- **Data Encryption**: Sensitive business information protection

### Scalability Considerations
- **Database Sharding**: Support for workplace-based data distribution
- **Caching Strategy**: Redis caching for frequently accessed workplaces
- **Connection Pooling**: Optimized database connection management
- **Asynchronous Processing**: Background jobs for complex operations

## Reconstruction Guidelines

### Module Setup
1. **Install Dependencies**: Ensure all payment, subscription, and geospatial dependencies
2. **Database Schema**: Create complex table structure with proper indexes and constraints
3. **MongoDB Setup**: Configure geospatial indexes and replication
4. **Provider Registration**: Register all required providers and model providers

### Database Migration
```sql
-- Essential indexes for performance
CREATE INDEX idx_tong_place_owner_uuid ON tong_place(ownerUUID);
CREATE INDEX idx_tong_place_contractor_uuid ON tong_place(contractorUUID);
CREATE INDEX idx_tong_place_consortium_uuid ON tong_place(consortiumUUID);
CREATE INDEX idx_tong_place_number ON tong_place(tongPlaceNumber);
CREATE INDEX idx_tong_place_state ON tong_place(state);
CREATE INDEX idx_tong_place_allow_state ON tong_place(allowState);
CREATE INDEX idx_tong_place_dates ON tong_place(constructionStartDate, constructionEndDate);
CREATE INDEX idx_tong_place_location ON tong_place(longitude, latitude);
CREATE INDEX idx_tong_place_name ON tong_place(name);

-- Unique constraints
ALTER TABLE tong_place ADD CONSTRAINT uk_tong_place_number UNIQUE (tongPlaceNumber);
ALTER TABLE tong_place ADD CONSTRAINT uk_business_register_number UNIQUE (businessRegisterNumber);

-- Foreign key constraints
ALTER TABLE tong_place ADD CONSTRAINT fk_tong_place_owner 
  FOREIGN KEY (ownerUUID) REFERENCES user(uuid) ON DELETE CASCADE;
ALTER TABLE tong_place ADD CONSTRAINT fk_tong_place_contractor 
  FOREIGN KEY (contractorUUID) REFERENCES contractor(uuid) ON DELETE SET NULL;
```

### MongoDB Configuration
```typescript
// Geospatial index configuration
db.tongplaces.createIndex({ tongPlaceCoordinated: "2dsphere" });
db.tongplaces.createIndex({ uuid: 1 }, { unique: true });
db.tongplaces.createIndex({ name: "text" });

// Compound indexes for complex queries
db.tongplaces.createIndex({ 
  tongPlaceCoordinated: "2dsphere", 
  createdAt: -1 
});
```

### Testing Strategy
- **Unit Tests**: Mock all external dependencies and complex relationships
- **Integration Tests**: Database and payment system integration testing
- **API Tests**: End-to-end workplace management workflow testing
- **Geospatial Tests**: Location-based query and search testing
- **Performance Tests**: Large-scale workplace creation and search testing
- **Security Tests**: Permission and access control validation

---

**Module Classification**: P1 (Core Business Functionality)  
**Dependencies**: User Management, Payment System, Contractor Management, Permission System, Attendance System  
**Domain**: Workplace Management (Core Business Domain)  
**Last Updated**: Current analysis based on codebase examination