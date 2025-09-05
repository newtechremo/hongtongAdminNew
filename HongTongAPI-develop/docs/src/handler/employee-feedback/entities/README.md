# Employee Feedback Entity

## Overview
This folder contains the TypeORM entity definition for the employee-feedback module. The EmployeeFeedback entity represents a comprehensive feedback system for workplace safety and employee input management, implementing a sophisticated before/after processing workflow with rich metadata and relationship management.

## Technical Architecture

### File Structure
```
entities/
└── employee-feedback.entity.ts    # Main EmployeeFeedback entity definition
```

## Core Implementation

### EmployeeFeedback Entity

The EmployeeFeedback entity extends `RemoBaseParanoidEntity`, inheriting base functionality for:
- UUID-based primary keys
- Created/updated timestamps
- Soft delete support (paranoid entity)
- Standard entity lifecycle management

#### Core Properties

**Status Management**
- `isPublic: boolean` - Public/private visibility control (default: false)
- `isProcessing: boolean` - Processing state flag (default: true)
  - `true`: "Before" processing state (initial feedback)
  - `false`: "After" processing state (resolution feedback)

**Content Fields**
- `content: string` - Main feedback content (length: EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
- `place: string` - Location description (length: EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
- `riskType: RiskType` - Risk categorization (0-10 enum values, default: OTHERS)

**Permission System**
- `permissionProfileUUID: string` - UUID of permission profile
- `permissionProfileType: PermissionProfileAndAttendanceInfoType` - Profile type indicator
  - Supports: ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile

#### Entity References

**Core Relationships**
- `authorUUID: string` - Author identifier (required)
- `tongPlaceUUID: string` - Workplace context (required)
- `contractorUUID: string | null` - Optional contractor reference
- `partnerCompanyUUID: string | null` - Optional partner company reference

**Feedback Chain**
- `beforeFeedBackUUID: string | null` - Links to previous feedback (creates chain)
- `afterFeedBackUUID: string | null` - Links to subsequent feedback (bidirectional)

#### TypeORM Relationships

**Many-to-One Relations**
```typescript
@ManyToOne(() => User)
@JoinColumn({ referencedColumnName: 'uuid', name: 'authorUUID' })
author: User | (User & string) | string;

@ManyToOne(() => TongPlace)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
tongPlace: TongPlace | (TongPlace & string) | string;

@ManyToOne(() => Contractor)
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
contractor: Contractor | (Contractor & string) | string | null;

@ManyToOne(() => PartnerCompany)
@JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
partnerCompany: PartnerCompany | (PartnerCompany & string) | string | null;
```

**One-to-One Relations (Self-referencing)**
```typescript
@OneToOne(() => EmployeeFeedback)
@JoinColumn({ referencedColumnName: 'uuid', name: 'beforeFeedBackUUID' })
beforeFeedBack: EmployeeFeedback | null;

@OneToOne(() => EmployeeFeedback)
@JoinColumn({ referencedColumnName: 'uuid', name: 'afterFeedBackUUID' })
afterFeedBack: EmployeeFeedback | null;
```

**One-to-Many Relations**
```typescript
@OneToMany(() => File, (file) => file.employeeFeedBack)
images: File[];
```

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity class with common functionality
- `../../../constants/VarcharConstants` - Length constraints for text fields
- `../enum/risk-type.enum` - Risk type definitions and enums
- `../../../utils/MarkDownUtils` - Documentation formatting utilities
- `../../../utils/EnumUtil` - Enum processing utilities

### Entity Dependencies
- `../../users/entities/user.entity` - User entity for author relationship
- `../../tong-places/entities/tong-place.entity` - TongPlace entity for workplace context
- `../../contractors/entities/contractor.entity` - Contractor entity for contractor context
- `../../partner-companies/entities/partner-company.entity` - PartnerCompany entity for partner context
- `../../files/entities/file.entity` - File entity for image attachments
- `../../documents/schemas/review-item.schema` - Permission profile type definitions

### External Dependencies
- `typeorm` - ORM decorators and functionality
- `@nestjs/swagger` - API documentation decorators

## Business Logic

### Feedback Processing Workflow

The entity implements a sophisticated two-stage feedback system:

1. **Initial Feedback (Before Processing)**
   - `isProcessing: true`
   - Contains initial concern/observation
   - Optional risk type classification
   - No `beforeFeedBackUUID` reference

2. **Resolution Feedback (After Processing)**
   - `isProcessing: false`
   - Contains resolution/action taken
   - Required risk type classification
   - References original feedback via `beforeFeedBackUUID`

3. **Bidirectional Linking**
   - Original feedback updated with `afterFeedBackUUID`
   - Creates complete audit trail
   - Enables chronological tracking

### Permission System Integration

Multi-level permission management:
- **Profile-based Access**: Different permission profiles for different user types
- **Entity Context**: Feedback can be created by contractors, partner companies, or workplace staff
- **Hierarchical Permissions**: TongPlace > PartnerCompany > Contractor hierarchy
- **Search Optimization**: Permission UUIDs grouped by type for efficient queries

### Risk Assessment Framework

Comprehensive risk categorization:
- **Risk Types**: 0-10 enumerated risk levels
- **Dynamic Documentation**: Swagger tables generated from enum definitions
- **Default Handling**: Default to "OTHERS" for initial feedback
- **Mandatory for Resolution**: Risk type required for after-processing feedback

## Technical Specifications

### Database Schema

**Table Name**: `employee_feedback` (auto-generated from entity name)

**Key Columns**:
- `id` (int, primary key, auto-increment)
- `uuid` (varchar, unique, generated)
- `isPublic` (boolean, default: false)
- `isProcessing` (boolean, default: true)
- `content` (varchar, length constrained)
- `place` (varchar, length constrained)
- `riskType` (int, enum values 0-10)
- `permissionProfileUUID` (uuid, not null)
- `permissionProfileType` (varchar, enum)
- `authorUUID` (uuid, not null, foreign key)
- `tongPlaceUUID` (uuid, not null, foreign key)
- `contractorUUID` (uuid, nullable, foreign key)
- `partnerCompanyUUID` (uuid, nullable, foreign key)
- `beforeFeedBackUUID` (uuid, nullable, foreign key)
- `afterFeedBackUUID` (uuid, nullable, foreign key)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)
- `deletedAt` (timestamp, nullable)

### Indexing Strategy

Recommended indexes for optimal performance:
- `tongPlaceUUID` - Workspace-based queries
- `authorUUID` - Author-based queries
- `permissionProfileUUID` - Permission-based filtering
- `isPublic` - Public/private filtering
- `isProcessing` - Processing state filtering
- `beforeFeedBackUUID` - Chain navigation
- `afterFeedBackUUID` - Chain navigation

### Constraints

**Data Integrity**:
- UUID format validation for all reference fields
- Length constraints on text fields
- Enum validation for risk types and permission types
- Null constraints where appropriate

**Business Rules**:
- Feedback chain integrity (before/after linking)
- Permission profile type consistency
- Risk type requirement for after-processing feedback

## Integration Points

### Service Layer
The entity integrates with:
- Employee feedback service for CRUD operations
- Permission service for access control
- File service for image management
- Risk category service for risk assessment

### Related Entities
- **User**: Author relationship and permission validation
- **TongPlace**: Workplace context and access control
- **Contractor**: Individual contractor context
- **PartnerCompany**: Corporate entity context
- **File**: Image attachment management

### External Systems
- **Permission Profiles**: Integration with permission management
- **Risk Categories**: Integration with risk assessment system
- **File Storage**: AWS S3 integration for image storage

## Reconstruction Guidelines

### Entity Modifications
1. **Adding Fields**:
   - Add column with appropriate TypeORM decorators
   - Include Swagger documentation
   - Add validation constraints
   - Update related DTOs and services

2. **Relationship Changes**:
   - Modify join column configurations
   - Update foreign key constraints
   - Test cascade operations
   - Update select constants

3. **Index Optimization**:
   - Analyze query patterns
   - Add composite indexes for complex queries
   - Monitor performance impact
   - Document index rationale

### Migration Strategy
1. **Database Changes**:
   - Generate TypeORM migrations
   - Test in development environment
   - Plan rollback procedures
   - Coordinate with dependent services

2. **API Compatibility**:
   - Maintain backward compatibility
   - Version API changes appropriately
   - Update client documentation
   - Test integration points

### Best Practices
- Use UUID references for all foreign keys
- Implement proper soft delete handling
- Add comprehensive API documentation
- Test relationship loading performance
- Validate business rule enforcement

## Security Considerations

### Data Protection
- Soft delete prevents accidental data loss
- UUID-based references prevent enumeration attacks
- Permission-based access control enforced
- Audit trail through timestamps

### Access Control
- Permission profile validation at entity level
- Multi-level permission hierarchy support
- Author-based access restrictions
- Workplace-scoped data access

### Data Integrity
- Foreign key constraints prevent orphaned records
- Enum validation ensures data consistency
- Required field validation prevents incomplete records
- Chain integrity validation prevents broken workflows

## Performance Considerations

### Query Optimization
- Lazy loading for related entities
- Selective field loading through constants
- Indexed fields for common queries
- Pagination support for large datasets

### Relationship Loading
- Efficient join strategies for complex queries
- Cached permission profile lookups
- Optimized file loading for images
- Proper cascade configuration

### Scalability
- UUID-based keys support horizontal scaling
- Soft delete maintains referential integrity
- Indexed queries support high concurrency
- File references enable external storage

---

*Part of the HongTong employee feedback management system, this entity provides a robust foundation for workplace feedback collection, processing, and management while maintaining data integrity, security, and performance at scale.*