# Employee Feedback Module Documentation

## Overview
The Employee Feedback module manages employee feedback collection and tracking in the 현장통 (HongTong) construction site management system. This module handles both "before processing" and "after processing" feedback states, enabling a complete feedback lifecycle management system with risk assessment, image attachments, and permission-based access control.

## Module Architecture

### Module Structure
```
src/handler/employee-feedback/
├── employee-feedback.module.ts          # NestJS module definition
├── employee-feedback.controller.ts      # REST API endpoints (comprehensive)
├── employee-feedback.service.ts         # Business logic
├── employee-feedback.provider.ts        # Database repository provider
├── constants/                           # Constants and selectors
│   ├── employee-feedback.default-select.ts
│   └── employee-feedback.relation-select.ts
├── dto/                                 # Data Transfer Objects
│   ├── create-employee-feedback.dto.ts
│   ├── update-employee-feedback.dto.ts
│   ├── find-employee-feedback.dto.ts
│   └── delete-employee-feedback.dto.ts
├── entities/                            # TypeORM entities
│   └── employee-feedback.entity.ts
├── enum/                               # Enumerations
│   └── risk-type.enum.ts
└── responses/                          # API response types
    ├── create-employee-feedback.success.response.ts
    └── find-employee-feedback.success.response.ts
```

## Technical Architecture

### Dependencies
- **Internal Dependencies:**
  - `RemoLoggerModule` - Centralized logging
  - `PermissionsService` - Permission profile management
  - `FilesService` - File upload and management
  - `MulterService` - AWS S3 file upload
  - Multiple permission profile entities
  - Base entity classes from `src/base/`

- **External Dependencies:**
  - `@nestjs/common` - Core NestJS functionality
  - `@nestjs/swagger` - API documentation
  - `typeorm` - Database ORM
  - `class-validator` - DTO validation
  - `class-transformer` - Object transformation

### Database Schema
**Table:** `employee_feedback`
- **Primary Key:** `uuid` (UUID, auto-generated)
- **Foreign Keys:**
  - `authorUUID` → `users.uuid`
  - `tongPlaceUUID` → `tong_places.uuid`
  - `contractorUUID` → `contractors.uuid` (nullable)
  - `partnerCompanyUUID` → `partner_companies.uuid` (nullable)
  - `beforeFeedBackUUID` → `employee_feedback.uuid` (self-reference)
  - `afterFeedBackUUID` → `employee_feedback.uuid` (self-reference)

## Core Implementation

### Entity Structure
```typescript
@Entity()
export class EmployeeFeedback extends RemoBaseParanoidEntity {
  // Status fields
  isPublic: boolean;                    // Public visibility
  isProcessing: boolean;                // Processing state (before/after)
  
  // Content fields
  content: string;                      // Feedback content
  place: string;                        // Location description
  riskType: RiskType;                   // Risk category (0-10)
  
  // Permission profile fields
  permissionProfileUUID: string;        // Permission profile ID
  permissionProfileType: PermissionProfileAndAttendanceInfoType;
  
  // Relationship fields
  authorUUID: string;                   // Author user ID
  tongPlaceUUID: string;                // Workplace ID
  contractorUUID?: string;              // Contractor ID (optional)
  partnerCompanyUUID?: string;          // Partner company ID (optional)
  beforeFeedBackUUID?: string;          // Before feedback reference
  afterFeedBackUUID?: string;           // After feedback reference
  
  // Relationships
  author: User;                         // Author user
  tongPlace: TongPlace;                 // Workplace
  contractor?: Contractor;              // Contractor (optional)
  partnerCompany?: PartnerCompany;      // Partner company (optional)
  beforeFeedBack?: EmployeeFeedback;    // Before feedback
  afterFeedBack?: EmployeeFeedback;     // After feedback
  images: File[];                       // Attached images
}
```

### Risk Type Classification
```typescript
enum RiskTypeEnum {
  ENTANGLEMENT = 0,      // 협착
  FALLING = 1,           // 추락
  DROPPING = 2,          // 낙하
  TOPPING = 3,           // 전도
  COLLISION = 4,         // 충돌
  STABBING = 5,          // 찔림
  CUTTING = 6,           // 베임
  COLLAPSE = 7,          // 붕괴
  ELECTRIC_SHOCK = 8,    // 감전
  FIRE = 9,              // 화재
  OTHERS = 10            // 기타
}
```

### Processing States
1. **Before Processing** (`isProcessing: true`)
   - Initial feedback submission
   - Awaiting management review
   - No risk type classification required

2. **After Processing** (`isProcessing: false`)
   - Management response to feedback
   - Risk type classification required
   - Linked to original feedback via `beforeFeedBackUUID`

## Business Logic and Rules

### Feedback Lifecycle
1. **Initial Submission**: Employee submits feedback (`isProcessing: true`)
2. **Processing**: Management reviews and responds to feedback
3. **Response Creation**: Management creates "after processing" feedback
4. **Linking**: System links before/after feedback via UUID references
5. **State Update**: Original feedback marked as processed (`isProcessing: false`)

### Permission System Integration
- **Permission Profiles**: Three types supported:
  - `ContractorPermissionProfile`
  - `PartnerCompanyPermissionProfile`
  - `TongPlacePermissionProfile`
- **Dynamic Resolution**: System resolves permission profiles based on type
- **Access Control**: Role-based access with hierarchy support

### Visibility Control
- **Public/Private**: Feedback can be public or private
- **Author Override**: Authors can always see their own feedback
- **Management Access**: Contractor managers can see all feedback
- **Hierarchical Access**: Permission hierarchy determines access levels

## API Endpoints

### Core Operations
- `POST /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back`
  - Create new feedback with image upload
  - Role: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER

- `PATCH /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}/is-public`
  - Toggle feedback visibility
  - Role: OWNER, CO_OWNER, MANAGER (contractor only)

### Retrieval Operations
- `GET /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list`
  - List public feedback + user's own feedback
  - Role: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER

- `GET /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list`
  - List all feedback (manager access)
  - Role: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER

- `GET /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/public/list/{employeeFeedBackUUID}`
  - Get single public feedback detail
  - Role: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER, VIEWER

- `GET /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID}`
  - Get single feedback detail (manager access)
  - Role: OWNER, CO_OWNER, MANAGER (contractor only)

### Update Operations
- `PATCH /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/before/{employeeFeedBackUUID}/infos`
  - Update before processing feedback
  - Role: OWNER, CO_OWNER, MANAGER (contractor only)

- `PATCH /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/after/{employeeFeedBackUUID}/infos`
  - Update after processing feedback
  - Role: OWNER, CO_OWNER, MANAGER (contractor only)

### Delete Operations
- `DELETE /v1/employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{employeeFeedBackUUID}`
  - Delete feedback and associated after feedback
  - Role: OWNER, CO_OWNER, MANAGER (contractor only)

### Permission Profile Endpoints
- `GET /v1/employee-feedback/contractors/{contractorUUID}/permission-profiles/me`
- `GET /v1/employee-feedback/partner-companies/{partnerCompanyUUID}/permission-profiles/me`
- `GET /v1/employee-feedback/tong-places/{tongPlaceUUID}/permission-profiles/me`

## Service Implementation

### Key Features
1. **Dual State Management**: Handles both before/after processing states
2. **Permission Profile Resolution**: Dynamic permission profile mapping
3. **Image Management**: AWS S3 integration for file uploads
4. **Transactional Operations**: Database transaction support
5. **Soft Deletion**: Paranoid deletion with cascade handling
6. **Pagination**: Efficient pagination for large datasets

### Complex Operations
```typescript
// Create after-processing feedback
async createAfterEmployeeFeedBack(
  paramsDto: CreateAfterEmployeeFeedbackDto,
  queryRunner?: QueryRunner
)

// Toggle public state
async togglePublicState(
  params: ToggleEmployeeFeedBackPublicStateDto,
  queryRunner?: QueryRunner
)

// Update with type discrimination
async updateEmployeeFeedbackInformation(
  params: UpdateEmployeeFeedBackInformationBaseDto,
  queryRunner?: QueryRunner
)

// Cascade deletion handling
async removeEmployeeFeedBackByContractorManager(
  paramsDto: DeleteEmployeeFeedbackDto,
  queryRunner?: QueryRunner
)
```

## Integration Points

### With File Management
- **AWS S3 Integration**: Private file uploads to S3
- **Image Limitations**: Maximum 3 images per feedback
- **File Cleanup**: Automatic file removal on feedback deletion
- **File Association**: Links files to feedback entities

### With Permission System
- **Dynamic Resolution**: Permission profiles resolved at runtime
- **Type-based Access**: Different permission types for different entities
- **Role Hierarchy**: Hierarchical permission evaluation
- **Cross-Module Integration**: Integrates with multiple permission modules

### With Workplace Management
- **Workplace Context**: All feedback scoped to specific workplaces
- **Contractor/Partner Context**: Optional association with contractors/partners
- **Location Tracking**: Place field for location-specific feedback

## Technical Specifications

### Database Characteristics
- **Self-referential**: Before/after feedback linking
- **Soft Delete**: Paranoid deletion with cascade handling
- **Complex Queries**: Multi-condition queries for visibility control
- **Permission Integration**: Dynamic permission profile resolution

### Performance Considerations
- **Pagination**: Efficient pagination with skip/take
- **Selective Loading**: Field selection for optimized queries
- **Relationship Loading**: Eager loading for complex relationships
- **Transaction Management**: Comprehensive transaction support

### File Management
- **Upload Limits**: 3 images maximum per feedback
- **AWS S3 Integration**: Private bucket storage
- **File Cleanup**: Automatic cleanup on deletion
- **Format Support**: Standard image formats

## Security Features

### Access Control
- **Role-based Access**: Comprehensive role system
- **Permission Hierarchy**: Multi-level permission evaluation
- **Owner Override**: Authors can always access their content
- **Visibility Control**: Public/private feedback states

### Data Protection
- **JWT Authentication**: Secure API access
- **Permission Validation**: Dynamic permission checking
- **File Security**: Private S3 bucket storage
- **Input Validation**: Comprehensive DTO validation

## Reconstruction Guidelines

### Module Recreation Steps
1. **Create Module Structure**:
   ```bash
   mkdir -p src/handler/employee-feedback/{constants,dto,entities,enum,responses}
   ```

2. **Implement Core Files**:
   - Start with `employee-feedback.entity.ts` for database schema
   - Add `risk-type.enum.ts` for risk classification
   - Create comprehensive DTOs for all operations

3. **Add Service Layer**:
   - Implement `employee-feedback.service.ts` with complex business logic
   - Add repository provider in `employee-feedback.provider.ts`
   - Include transaction support throughout

4. **Create API Layer**:
   - Implement comprehensive controller with all endpoints
   - Add file upload interceptors
   - Include comprehensive error handling

5. **Configure Module**:
   - Wire all dependencies including external services
   - Register logger and file management services

### Dependencies to Install
```bash
# Core dependencies already available in project
npm install class-validator class-transformer
npm install @nestjs/swagger
npm install typeorm
npm install @nestjs/platform-express  # for file upload
```

### Configuration Requirements
- Database connection via TypeORM
- AWS S3 configuration for file storage
- Permission service integration
- Logger configuration
- Swagger documentation setup

## Domain Context

This module is part of the **Safety Management** domain within the 현장통 system, specifically handling employee feedback collection and risk assessment. It serves as a critical component for workplace safety monitoring and continuous improvement.

**Related Modules:**
- `permissions` - Permission profile management
- `files` - File upload and management
- `tong-places` - Workplace context
- `contractors` - Contractor management
- `partner-companies` - Partner company management
- `users` - User management

**Business Value:**
- Enables proactive safety management through employee feedback
- Provides risk assessment and categorization
- Maintains audit trail for safety compliance
- Supports continuous improvement processes
- Facilitates management response to safety concerns

**Priority Classification:** P2 (Supporting functionality for safety management)

## Future Enhancement Opportunities

### Immediate Priorities
1. **Analytics Dashboard**: Add feedback analytics and reporting
2. **Notification System**: Real-time notifications for new feedback
3. **Escalation Workflow**: Automated escalation for high-risk feedback
4. **Mobile Optimization**: Enhanced mobile interface for field workers

### Advanced Features
1. **AI Risk Assessment**: Automated risk category suggestion
2. **Predictive Analytics**: Trend analysis and risk prediction
3. **Integration APIs**: Third-party safety system integration
4. **Compliance Reporting**: Automated compliance report generation