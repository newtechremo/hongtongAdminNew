# Contractors Module Documentation

## Component Overview

The `contractors` module is a **core business domain** (P1 priority) that manages individual construction contractors in the HongTong system. This module serves as the central hub for contractor registration, management, and operations, integrating with both MySQL and MongoDB databases for comprehensive contractor data management.

### Purpose
- **Contractor Lifecycle Management**: Complete contractor registration, approval, and lifecycle management
- **Dual Database Architecture**: MySQL for transactional data, MongoDB for geospatial and document data
- **Permission Integration**: Deep integration with permission and role management systems
- **File Management**: Logo and business registration document handling
- **Search & Discovery**: Advanced search capabilities with keyword filtering

## Technical Architecture

### Module Structure
```
contractors/
├── contractors.module.ts                     # NestJS module definition
├── contractors.controller.ts                 # REST API endpoints (extensive)
├── contractors.service.ts                    # Business logic layer
├── contractors.provider.ts                   # Database providers
├── contractors-model.provider.ts             # MongoDB model provider
├── constants/                                # 2 constant files
│   ├── contractor.default-select.ts          # Default field selections
│   └── contractor.relation-select.ts         # Relation-specific selects
├── dto/                                      # 5 DTO files
│   ├── create-contractor.dto.ts              # Creation DTOs
│   ├── find-contractor.dto.ts                # Query DTOs
│   ├── getContractorByKeywordQuery.dto.ts    # Search DTOs
│   ├── update-contractor.dto.ts              # Update DTOs
│   └── upload-files-contractor.dto.ts        # File upload DTOs
├── entities/                                 # 2 entity files
│   ├── contractor.entity.ts                 # TypeORM entity (354 lines)
│   └── contractor.interface.ts              # Interface definition
├── responses/                                # 6 response types
│   ├── contractor.success.response.ts
│   ├── contractor-find-for-back-office.success.response.ts
│   ├── contractor-find-permissions.success.response.ts
│   ├── contractor-request-img.success.response.ts
│   ├── find-owner-participated-tong-place-permission-list-success.response.ts
│   └── search-contractor-tong-place.success.response.ts
├── schemas/                                  # MongoDB schema
│   └── contractor.schema.ts                 # Mongoose schema with geospatial indexing
└── utils/                                    # Search utilities
    └── searchContractorByKeywordConditionBuilder.ts
```

### Dependencies
**Internal Dependencies:**
- `RemoLoggerModule` - Structured logging system
- Minimal external module dependencies (self-contained design)

**Core Integration Services:**
- ContractorPermissionsService
- TongPlacePermissionsService  
- TongPlacePermissionProfilesService
- Multiple related permission and team services

## Core Implementation Details

### Entity Design (MySQL)
```typescript
@Entity()
export class Contractor extends RemoBaseParanoidVersioningEntity implements IContractor {
  // Basic Information
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  
  @Column({ nullable: true, default: PERMISSION_STATE.REQUESTED })
  allowState: PERMISSION_STATE;
  
  @Column({ nullable: true, default: INITIALIZATION_STATE.CREATED })
  initializationState: number;
  
  // Contact Information
  address?: string;
  addressDetail?: string;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  
  // Location Data (High Precision)
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude?: number;
  
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude?: number;
  
  // Business Information
  @Column({ nullable: false, unique: true })
  businessRegisterNumber: string;
  
  dunsNumber?: string;  // D-U-N-S Number
  
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;
  
  // File Management
  logoImg?: string;
  businessRegisterNumberImg?: string;
  requestBusinessRegisterNumberImg?: string | null;
  
  // Ownership & Relations
  @Column({ type: 'uuid', nullable: false })
  ownerUUID: string;
  
  @OneToOne(() => User)
  owner: User;
  
  // Complex Relationships (Promise-based lazy loading)
  contractorPermissionList: Promise<ContractorPermission[]>;
  contractorAttendanceList: Promise<ContractorAttendance[]>;
  contractorPermissionProfileList: Promise<ContractorPermissionProfile[]>;
  contractorAttendanceCountList: Promise<ContractorAttendanceCount[]>;
  partnerCompanyList: Promise<PartnerCompany[]>;
  tongPlaceList: Promise<TongPlace[]>;
  contractorJobTitleList: Promise<ContractorJobTitle[]>;
  contractorTeamList: Promise<ContractorTeam[]>;
  
  // Risk Management
  majorCategories: ContractorRiskMajorCategory[];
  
  // Transaction History
  requestCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[];
}
```

### MongoDB Schema (Geospatial)
```typescript
export class ContractorSchema extends RemoBaseSchema {
  uuid: string;
  name: string;
  
  // GeoJSON Point for spatial queries
  contractorCoordinated: {
    type: 'Point',
    coordinates: [longitude, latitude]
  };
  
  // Automatic timestamps
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  
  // 2dsphere index for geospatial queries
  static getSchema() {
    schema.index({ contractorCoordinated: '2dsphere' });
    return { schema, options };
  }
}
```

### Key Design Patterns

#### 1. Dual Database Strategy
- **MySQL**: Transactional data, business logic, relationships
- **MongoDB**: Geospatial data, document storage, search optimization
- **Synchronization**: Service layer ensures data consistency between databases

#### 2. State Management
```typescript
// Permission States
PERMISSION_STATE.REQUESTED   // Initial registration
PERMISSION_STATE.ALLOWED     // Approved for operations  
PERMISSION_STATE.DISALLOWED  // Denied/suspended

// Initialization States
INITIALIZATION_STATE.CREATED     // Basic entity created
INITIALIZATION_STATE.COMPLETED   // Template data initialized
```

#### 3. Promise-based Lazy Loading
```typescript
// Efficient relationship loading
contractorPermissionList: Promise<ContractorPermission[]>;
tongPlaceList: Promise<TongPlace[]>;
// Prevents N+1 queries while maintaining type safety
```

### Business Logic & Rules

#### Contractor Registration Flow
1. **User Registration**: User creates account
2. **Contractor Creation**: User creates contractor profile
3. **Document Upload**: Business registration, logo upload
4. **Approval Process**: Admin reviews and approves/denies
5. **Initialization**: Template data setup
6. **Operational State**: Full contractor operations enabled

#### File Management Rules
- **Logo Images**: Optional contractor branding
- **Business Registration**: Required legal documentation
- **Request Images**: Temporary storage during approval process
- **File Processing**: S3 integration with appropriate bucket management

#### Validation Rules
- **Business Registration Number**: Unique, format validation
- **Coordinates**: High precision decimal storage (-180 to 180, -90 to 90)
- **Email**: Standard email validation
- **Phone**: Locale-specific mobile phone validation
- **Name**: Required, length constraints

### API Endpoints & Capabilities

#### Core CRUD Operations
```typescript
// Basic repository operations with QueryRunner support
find(findManyOptions, queryRunner?)
findOne(findOneOptions, queryRunner?) 
save(params, queryRunner?)

// Business-specific operations
createContractor(params, queryRunner?, session?) // Dual DB creation
findContractor(params, queryRunner?)
findContractorWithOwnerProfile(params)
updateContractor(params, queryRunner?)
changeAllowState(params, queryRunner?)
```

#### File Management Operations
```typescript
uploadLogoImage(params, queryRunner?)
modifyLogoImage(params, queryRunner?)
removeLogoImage(params, queryRunner?)
setRequestBusinessRegisterNumberImg(params, queryRunner?)
```

#### Search & Discovery
```typescript
searchContractorByKeywordWithRelations(query, queryRunner?)
searchContractorTongPlaceByKeyword(query, queryRunner?)
getContractorByKeyword(query, queryRunner?)
```

#### Permission Integration
```typescript
findOwnerAndCoOwnerContractorPermission(params, queryRunner?)
searchOwnerAndCoOwnerContractorPermission(params, queryRunner?)
findOwnerParticipatedTongPlacePermissionList(params, queryRunner?)
```

### Search Capabilities

#### Keyword Search Builder
```typescript
export class SearchContractorByKeywordConditionBuilder {
  setAllowState(allowState: PermissionStateType)
  setKeywordFilterCondition(keyword: string)
  
  // Builds TypeORM WHERE conditions
  build() {
    return this.where;
  }
}
```

#### Search Features
- **Name-based Search**: LIKE queries on contractor names
- **State Filtering**: Filter by approval/permission states
- **Complex Conditions**: Combine multiple search criteria
- **Pagination Support**: Integrated with pagination utilities

### Data Transfer Objects

#### Create Contractor DTOs
```typescript
export class CreateContractorBodyDto {
  @IsString() @MinLength(1) @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  
  // Optional contact information
  address?: string;
  addressDetail?: string;
  email?: string;
  tel?: string;
  phone?: string;
  
  // Geolocation with high precision validation
  @IsNumber() @Min(-180) @Max(180)
  longitude?: number;
  
  @IsNumber() @Min(-90) @Max(90)
  latitude?: number;
  
  // Business information with custom validators
  @IsBusinessRegistrationNumber()
  businessRegisterNumber: string;
  
  dunsNumber?: string;
  
  @IsTimeZone() @IsEnum(TIME_ZONE)
  timeZoneLocale?: TIME_ZONE;
  
  // File upload support
  logoImg?: string;
  businessRegisterNumberImg?: string;
}

export class CreateContractorDto {
  @ValidateNested()
  body: CreateContractorBodyDto;
  
  @IsUUID(4)
  ownerUUID: string;
}
```

#### MongoDB Document DTO
```typescript
export class CreateContractorDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<ContractorDocument> {
  @IsUUID()
  uuid: string;
  
  @IsString()
  name: string;
  
  // GeoJSON Point structure
  contractorCoordinated: any; // [longitude, latitude] pair
}
```

### Service Layer Architecture

#### Core Service Methods
```typescript
@Injectable()
export class ContractorsService {
  constructor(
    @Inject(ContractorSchema.getModelInjectName())
    private contractorModel: Model<ContractorDocument>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
  ) {}
  
  // Dual database creation
  async createContractor(
    params: CreateContractorDto,
    queryRunner?: QueryRunner,
    session?: ClientSession,
  ): Promise<Contractor>
  
  // Advanced search with relations
  async searchContractorByKeywordWithRelations(
    query: GetContractorQueryDto,
    queryRunner?: QueryRunner,
  )
  
  // Permission-aware queries
  async findOwnerAndCoOwnerContractorPermission(
    params: FindContractorPermissionListDto,
    queryRunner?: QueryRunner,
  )
}
```

#### MongoDB Integration
- **Document Synchronization**: Automatic sync between MySQL and MongoDB
- **Geospatial Indexing**: 2dsphere indexes for location-based queries
- **Schema Validation**: UUID validation and coordinate validation
- **Session Support**: MongoDB transaction support via ClientSession

### File Management Integration

#### File Upload Capabilities
```typescript
// Logo image management
uploadLogoImage(params: UploadLogoImageToContractorDto, queryRunner?: QueryRunner)
modifyLogoImage(params: ModifyLogoImageToContractorParamDto, queryRunner?: QueryRunner)
removeLogoImage(params: RemoveLogoImageToContractorDto, queryRunner?: QueryRunner)

// Business registration documents
setRequestBusinessRegisterNumberImg(
  params: SetRequestBusinessRegisterNumberImageToContractorDto,
  queryRunner?: QueryRunner
)
```

#### S3 Integration
- **Private Bucket Storage**: Secure document storage
- **File URL Management**: Automatic URL generation and management
- **Request/Approval Flow**: Temporary storage during approval process

## Technical Specifications

### Database Design
- **Primary Keys**: UUID-based identification
- **Unique Constraints**: Business registration numbers
- **High Precision Coordinates**: Decimal(11,8) and Decimal(10,8) for GPS precision
- **Soft Deletes**: Paranoid entity with versioning support
- **Foreign Key Constraints**: Proper cascading and relationship management

### Performance Optimizations
- **Lazy Loading**: Promise-based relationship loading
- **Selective Queries**: Default select patterns for common queries
- **Geospatial Indexing**: MongoDB 2dsphere indexes for location queries
- **Query Builder Pattern**: Efficient search condition building
- **Pagination**: Built-in pagination support

### Validation & Security
- **Business Rules**: Custom validators for business registration numbers
- **Coordinate Validation**: Precise geographic coordinate validation
- **File Security**: Secure file upload and storage patterns
- **Input Validation**: Comprehensive DTO validation with class-validator
- **State Validation**: Proper state transition validation

### Error Handling
- **Database Errors**: Comprehensive error handling for both MySQL and MongoDB
- **Validation Errors**: Clear validation error messages
- **Business Logic Errors**: Domain-specific error handling
- **File Processing Errors**: Robust file upload error handling

## Integration Points

### Permission System Integration
- **Complex Permission Queries**: Owner, co-owner, manager role management
- **Permission Profile Management**: Integration with permission profile system
- **Role-based Access**: Hierarchical permission structure
- **Team Management**: Integration with contractor team systems

### TongPlace Integration
- **Workplace Association**: Contractors can be associated with multiple workplaces
- **Permission Management**: Workplace-specific permission management
- **Transaction History**: Track workplace creation requests

### Attendance System Integration
- **Attendance Tracking**: Individual contractor attendance management
- **Attendance Counting**: Statistical attendance data
- **Team Attendance**: Integration with team-based attendance

### Risk Management Integration
- **Risk Categories**: Association with major risk categories
- **Risk Assessment**: Integration with risk assessment documents
- **Safety Management**: Connection to safety education systems

## Reconstruction Guidelines

### Module Recreation Steps
1. **Database Setup**: Create both MySQL entity and MongoDB schema
2. **Service Layer**: Implement dual-database service operations
3. **Validation Layer**: Setup comprehensive DTO validation
4. **File Management**: Integrate S3 file upload capabilities
5. **Permission Integration**: Connect with permission management systems
6. **Search Implementation**: Build keyword search and filtering
7. **API Layer**: Create comprehensive REST API endpoints
8. **Testing**: Comprehensive test coverage for all operations

### Key Dependencies to Preserve
- **Dual Database**: Both TypeORM (MySQL) and Mongoose (MongoDB)
- **File Storage**: AWS S3 integration
- **Validation**: Class-validator with custom validators
- **Geospatial**: MongoDB geospatial indexing and queries
- **Permission System**: Deep integration with permission modules

### Critical Business Logic
1. **State Management**: Proper approval state transitions
2. **File Processing**: Secure file upload and approval workflows
3. **Permission Integration**: Complex permission relationship management
4. **Geospatial Data**: Accurate coordinate storage and querying
5. **Business Rules**: Unique business registration number validation
6. **Dual Database Sync**: Consistent data between MySQL and MongoDB

### Extension Points
- **Additional File Types**: Easy to extend file management
- **New Search Criteria**: Extensible search builder pattern
- **Additional States**: Configurable state management
- **Enhanced Geospatial**: Advanced location-based features
- **Integration APIs**: External system integration capabilities

## Domain Context

Within the HongTong system domain map:
- **Primary Domain**: Contractor Management (Core Business Entity)
- **Related Domains**: TongPlace Management, Permission System, Attendance Management
- **Supporting Systems**: File Management, Risk Management, Team Management

This module serves as a foundational entity that other systems build upon, demonstrating sophisticated dual-database architecture, comprehensive validation, and complex relationship management that serves as a model for other business entities in the platform.

The contractor module showcases the system's capability to handle complex business entities with multiple data storage requirements, comprehensive validation, and deep integration with other system components while maintaining high performance and data consistency.