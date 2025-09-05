# Partner Companies Module

## Overview
The partner-companies module is a comprehensive system for managing partner companies (협력업체) in the HongTong construction site management platform. This module handles the complete lifecycle of partner companies including creation, management, permissions, file operations, and integration with construction sites (TongPlaces). It serves as one of the core business domains alongside contractors and provides extensive API endpoints for partner company operations.

## Technical Architecture

### Module Structure
```
partner-companies/
├── partner-companies.module.ts              # NestJS module definition
├── partner-companies.controller.ts          # Comprehensive REST API endpoints
├── partner-companies.service.ts             # Core business logic service
├── partner-companies.provider.ts            # Database repository provider
├── partner-company-model.provider.ts        # MongoDB model provider
├── partner-companies.controller.spec.ts     # Controller integration tests
├── partner-companies.service.spec.ts        # Service unit tests
├── constants/
│   ├── partner-company.default-select.ts    # Default query selections
│   └── partner-company.relation-select.ts   # Relation query selections
├── dto/
│   ├── create-partner-company.dto.ts         # Creation and document DTOs
│   ├── find-partner-company.dto.ts           # Query and search DTOs
│   ├── getPartnerCompanyByKeywordQuery.dto.ts # Advanced search DTO
│   ├── partner-companies-remove.dto.ts      # Removal operation DTO
│   └── update-partner-company.dto.ts         # Update operation DTOs
├── entities/
│   ├── partner-company.entity.ts            # TypeORM entity definition
│   └── partner-company.interface.ts         # TypeScript interface
├── responses/
│   ├── partner-company.success.response.ts  # Standard API responses
│   ├── partner-company-find-permissions.success.response.ts # Permission responses
│   ├── partner-company-remove.success.response.ts # Removal responses
│   ├── partner-company-update.success.response.ts # Update responses
│   └── search-partner-company-tong-place.success.response.ts # Search responses
├── schemas/
│   └── partner-company.schema.ts            # MongoDB schema for geospatial data
└── utils/
    └── searchPartnerCompanyByKeywordConditionBuilder.ts # Search query builder
```

### Dependencies
**Internal Dependencies:**
- `contractors` module - For contractor relationships and validation
- `teams` module - For team management and default team creation
- `tong-places` module - For construction site integration
- `users` module - For owner and user management
- `permissions` module - For permission system integration
- `partner-company-permissions` module - For partner company specific permissions
- `partner-company-join-to-tong-place` module - For site association
- `aws` module - For file storage and Cognito token management
- `logger` module - For structured logging

**External Dependencies:**
- `@nestjs/common` - NestJS core functionality
- `typeorm` - Relational database ORM
- `mongoose` - MongoDB ODM for geospatial data
- `@nestjs/swagger` - API documentation
- `class-validator` - DTO validation
- `@aws-sdk/client-cognito-identity` - AWS Cognito integration

## Core Implementation

### Entity Definition (partner-company.entity.ts)
```typescript
@Entity()
export class PartnerCompany extends RemoBaseParanoidVersioningEntity implements IPartnerCompany {
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;

  @Column({ nullable: false, unique: true })
  businessRegisterNumber: string;

  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;

  // Geospatial data
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude?: number;
  
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude?: number;

  // File storage
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  logoImg?: string;
  
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  businessRegisterNumberImg?: string;

  // Relationships
  @ManyToOne(() => User, (owner) => owner.partnerCompanyList)
  owner: User;

  @ManyToOne(() => Contractor, (contractor) => contractor.partnerCompanyList)
  contractor: Promise<Contractor>;

  @OneToMany(() => PartnerCompanyPermission, (permission) => permission.partnerCompany)
  partnerCompanyPermissionList: Promise<PartnerCompanyPermission[]>;

  // Additional relationships...
}
```

**Key Features:**
- Extends `RemoBaseParanoidVersioningEntity` (versioning support)
- Unique business registration number constraint
- Geospatial coordinates for location tracking
- File storage integration (logo and business registration document)
- Comprehensive relationship mapping with permissions, attendances, teams

### MongoDB Schema for Geospatial Data
```typescript
export class PartnerCompanySchema extends RemoBaseSchema {
  uuid: string;
  name: string;
  partnerCompanyCoordinated: any; // [longitude, latitude] pair with 2dsphere index

  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const schema = new Schema({
      uuid: { type: String, required: true, validate: uuidValidator },
      name: { type: String, required: true },
      partnerCompanyCoordinated: {
        type: { type: String, enum: ['Point'] },
        coordinates: { type: [Number], required: false }
      }
    });
    schema.index({ partnerCompanyCoordinated: '2dsphere' });
    return { schema, options };
  };
}
```

### Service Layer (partner-companies.service.ts)
The service provides comprehensive partner company management:

#### Core CRUD Operations
- **createPartnerCompany**: Creates partner company with dual database storage
- **findPartnerCompany**: Retrieves partner company with flexible filtering
- **updatePartnerCompany**: Updates partner company data with versioning
- **softRemovePartnerCompany**: Soft deletion with cleanup

#### Advanced Search Capabilities
- **getPartnerCompany**: Keyword-based search with pagination
- Advanced query building with multiple filter conditions
- Geospatial search capabilities through MongoDB integration

### Controller Layer (partner-companies.controller.ts)
The controller provides extensive API endpoints:

#### 1. Partner Company Management
```typescript
@Post('/')
@UseInterceptors(FileFieldsInterceptor([...]))
async createPartnerCompany(
  @Body() body: CreatePartnerCompanyBodyDto,
  @UploadedFiles() files: { logoImg?: Express.Multer.File; businessRegisterNumberImg?: Express.Multer.File }
)
```
- **Purpose**: Creates partner company with file uploads
- **Features**:
  - Handles logo and business registration document uploads
  - Conflict resolution for existing companies
  - Default team creation
  - Permission profile setup
  - TongPlace association

#### 2. Information Retrieval
```typescript
@Get('/infos')
@Roles([RoleGuardDTOFactory.build(...)])
async findPartnerCompany(@RequestQuery() query: FindPartnerCompanyDto)
```
- Role-based access control
- Flexible query parameters
- Hierarchical permission validation

#### 3. Update Operations
```typescript
@Patch('/partnerCompany/:partnerCompanyUUID/name')
async updatePartnerCompanyName(...)

@Patch('/update-infos')
async updatePartnerCompany(...)
```
- Specialized name update endpoint
- General information update
- File update restrictions (handled separately)

#### 4. TongPlace Integration
```typescript
@Get('/search-tong-place/:partnerCompanyUUID')
async searchPartnerCompanyTongPlace(...)
```
- **Purpose**: Lists all construction sites associated with partner company
- **Features**:
  - State filtering (active/inactive)
  - Owner information inclusion
  - Permission-based filtering

#### 5. Permission Management
```typescript
@Get('/owner-and-co-owner/:partnerCompanyUUID')
async findPartnerCompanyOwnerAndCoOwnerAndManager(...)

@Get('/owner-and-co-owner/:partnerCompanyUUID/search')
async searchPartnerCompanyOwnerAndCoOwnerAndManager(...)
```
- **Purpose**: Manages partner company administrators
- **Features**:
  - Role-based user listing (Owner, Co-Owner, Manager)
  - Keyword search across user profiles
  - Pagination support

#### 6. AWS Cognito Integration
```typescript
@Get('/access-tokens/cognito')
async getCognitoTokenForPartnerCompany(...)
```
- **Purpose**: Issues temporary access tokens for private file resources
- **Features**:
  - 15-minute token duration
  - Partner company scoped access
  - S3 private bucket integration

### Data Transfer Objects

#### CreatePartnerCompanyBodyDto
```typescript
export class CreatePartnerCompanyBodyDto {
  @MinLength(1) @MaxLength(NAME_LENGTH_CONSTANT) name: string;
  @IsBusinessRegistrationNumber() businessRegisterNumber: string;
  @IsOptional() @Min(-180) @Max(180) longitude?: number;
  @IsOptional() @Min(-90) @Max(90) latitude?: number;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsLocaleMobile() locale?: ValidatorJS.MobilePhoneLocale;
  @IsUUID(4) tongPlaceUUID: string; // Required association
  @IsOptional() @IsUUID(4) contractorUUID?: string; // Optional contractor association
}
```

#### Advanced Query DTOs
- **GetPartnerCompanyQueryDto**: Keyword search with pagination
- **FindResourcePermissionsQueryDto**: Permission-based queries
- **SearchResourcePermissionsWithKeywordQueryDto**: Advanced permission search

## Business Logic and Rules

### Partner Company Lifecycle
1. **Creation Process**:
   - Validates business registration number uniqueness
   - Handles file uploads (logo, business registration document)
   - Creates default teams (company name + "무소속")
   - Sets up owner permissions and permission profiles
   - Associates with TongPlace

2. **Conflict Resolution**:
   - If partner company exists, retrieves existing instead of creating
   - Prevents duplicate team creation for existing companies
   - Maintains data consistency during concurrent operations

3. **Permission Hierarchy**:
   - Owner: Full control over partner company
   - Co-Owner: Administrative privileges
   - Manager: Operational management
   - Viewer: Read-only access

### File Management
- **Logo Images**: Stored in public S3 bucket
- **Business Registration Documents**: Stored in private S3 bucket
- **Access Control**: Cognito tokens for private file access
- **File Updates**: Separate endpoints for security

### Geospatial Integration
- **Dual Storage**: MySQL for relational data, MongoDB for geospatial queries
- **Coordinate System**: WGS84 (longitude/latitude pairs)
- **Indexing**: 2dsphere index for efficient geospatial queries

## Integration Points

### With TongPlaces Module
- **Association Management**: `partner-company-join-to-tong-place` relationship
- **Site Discovery**: Partner companies can be associated with multiple sites
- **Permission Inheritance**: Site-level permissions affect partner company access

### With Contractors Module
- **Optional Association**: Partner companies can be linked to contractors
- **Hierarchical Relationships**: Contractor permissions take precedence

### With Permission System
- **Multi-level Permissions**: Partner company, TongPlace, and system-level permissions
- **Role-based Access**: Comprehensive RBAC implementation
- **Permission Profiles**: Pre-configured permission sets

### With AWS Services
- **S3 Integration**: File storage with public/private bucket separation
- **Cognito Integration**: Temporary access token generation
- **SES Integration**: Email notifications for partner company events

## API Endpoints

### Core Operations
- `POST /v1/partner-companies/` - Create partner company with files
- `GET /v1/partner-companies/infos` - Get partner company information
- `PATCH /v1/partner-companies/partnerCompany/:uuid/name` - Update name
- `PATCH /v1/partner-companies/update-infos` - Update general information
- `DELETE /v1/partner-companies/soft/:uuid` - Soft delete

### Search and Discovery
- `GET /v1/partner-companies/search-tong-place/:uuid` - List associated sites
- `GET /v1/partner-companies/:uuid/participants` - List all participants

### Permission Management
- `GET /v1/partner-companies/owner-and-co-owner/:uuid` - List administrators
- `GET /v1/partner-companies/owner-and-co-owner/:uuid/search` - Search administrators
- `GET /v1/partner-companies/owner-and-co-owner/:uuid/users/:userUUID` - Get specific user
- `GET /v1/partner-companies/owner-and-co-owner/participants/:userUUID/tong-places/:uuid` - User's participated sites

### AWS Integration
- `GET /v1/partner-companies/access-tokens/cognito` - Get Cognito access token

## Error Handling

### Exception Types
- `ConflictException`: Business registration number conflicts
- `NotFoundException`: Partner company or related entities not found
- `BadRequestException`: Invalid file uploads or parameter validation
- `ForbiddenException`: Insufficient permissions for operation

### Validation Rules
- Business registration number must be unique and valid format
- Geospatial coordinates must be within valid ranges
- File uploads must meet size and type restrictions
- TongPlace association is mandatory for partner companies

## Security Features

### Authentication and Authorization
- JWT-based authentication for all endpoints
- Role-based access control with hierarchical permissions
- Guard chains: `HealthStatusCheckGuard` + `JWTUserGuard` + `RoleGuard`
- Emergency siren guard for critical operations

### File Security
- Separate public/private S3 buckets
- Cognito-based temporary access tokens
- 15-minute token expiration for security
- Partner company scoped file access

### Data Protection
- Soft deletion for audit trails
- Versioning support for data integrity
- Transaction management for consistency
- Input validation and sanitization

## Performance Considerations

### Database Optimization
- Indexed business registration numbers for fast lookups
- Geospatial indexing for location-based queries
- Promise-based lazy loading for relationships
- Optimized query selection constants

### File Operations
- Asynchronous file uploads
- CDN integration for public files
- Presigned URLs for private file access
- Efficient file size validation

### Caching Strategies
- Selection constant optimization
- Relationship caching through promises
- Query result optimization

## Testing Strategy

### Test Coverage
- **Controller Tests**: Full API endpoint testing
- **Service Tests**: Business logic validation
- **Integration Tests**: Multi-module workflow testing
- **File Upload Tests**: Multipart form data handling

### Test Scenarios
- Partner company creation with/without conflicts
- File upload and update operations
- Permission management workflows
- Search and pagination functionality
- Error handling and edge cases

## Reconstruction Guidelines

### Setting Up the Module
1. **Database Setup**: Ensure both MySQL and MongoDB are configured
2. **AWS Configuration**: Set up S3 buckets and Cognito identity pool
3. **File Storage**: Configure multer service with appropriate buckets
4. **Dependencies**: Ensure all related modules are properly imported
5. **Permissions**: Set up permission system integration

### Key Implementation Points
1. **Dual Database Pattern**: Maintain consistency between MySQL and MongoDB
2. **Transaction Management**: Use proper transaction handling for complex operations
3. **File Upload Handling**: Implement proper multipart form data processing
4. **Permission Integration**: Ensure proper role-based access control
5. **Error Handling**: Implement comprehensive error handling for all scenarios

### Extension Points
- Add geofencing capabilities for partner companies
- Implement partner company rating and review system
- Add integration with external business verification services
- Support for multiple business registration documents
- Advanced analytics and reporting features

## Common Use Cases

1. **Partner Company Onboarding**: Complete registration process with document upload
2. **Site Association**: Link partner companies to construction sites
3. **Team Management**: Create and manage partner company teams
4. **Permission Administration**: Manage user roles and access levels
5. **Document Access**: Secure access to business registration documents
6. **Search and Discovery**: Find partner companies by various criteria
7. **Compliance Tracking**: Monitor partner company compliance status

## Monitoring and Maintenance

### Key Metrics
- Partner company registration rate
- File upload success/failure rates
- Permission grant/revoke frequency
- Search query performance
- API endpoint usage patterns

### Maintenance Tasks
- Regular cleanup of orphaned file uploads
- Monitoring of S3 storage usage
- Cognito token usage analysis
- Database performance optimization
- Security audit of file access patterns

---

**Module Type**: P1 - Core Business Functionality  
**Last Updated**: 2024-07-14  
**Dependencies**: contractors, teams, tong-places, users, permissions, aws modules  
**Database Tables**: partner_company (MySQL), partnercompanys (MongoDB)  
**API Endpoints**: 11 comprehensive endpoints covering full lifecycle  
**File Storage**: AWS S3 (public/private buckets)  
**Security**: JWT + Role-based access control + AWS Cognito integration