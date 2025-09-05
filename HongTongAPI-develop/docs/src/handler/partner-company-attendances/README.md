# Partner Company Attendances Component

## Component Overview

**Path**: `./src/handler/partner-company-attendances`  
**Type**: Business Domain Module (P1 Priority)  
**Purpose**: Manages partner company employee attendance tracking, approval workflows, and role management

This is one of the largest and most complex attendance modules in the system, handling comprehensive partner company attendance management including check-in/check-out tracking, approval workflows, document integration, safety compliance, and role-based access control.

## Technical Architecture

### Module Structure
```
partner-company-attendances/
├── partner-company-attendances.module.ts         # NestJS module definition
├── partner-company-attendances.controller.ts     # REST API (4 major endpoints)
├── partner-company-attendances.service.ts        # Business logic (25+ methods)
├── partner-company-attendances.provider.ts       # Database repository provider
├── entities/
│   └── partner-company-attendance.entity.ts      # TypeORM entity
├── constants/
│   ├── partner-company-attendance.default-select.ts     # Field selections
│   └── partner-company-attendance.relation-select.ts    # Selection with relations
├── responses/
│   └── partner-company-attendance.success.response.ts   # API response types
├── utils/
│   └── getPartnerCompanyAttendanceByKeywordCondition.ts # Query builders
└── *.spec.ts                                     # Test files
```

### Dependencies

#### Internal Dependencies
- **Base Classes**: `HongTongAttendanceEntity` from `src/base/hongTongBaseEntity`
- **Related Entities**: `User`, `PartnerCompany`, `TongPlace`, `JobTitle`, `Team`
- **Services**: 20+ service dependencies including:
  - `TongPlaceAttendancesService`, `AttendancesService`
  - `DocumentsService`, `SafetyEducationsService`
  - `FcmService`, `PermissionsService`
- **Queue System**: BullMQ for async job processing
- **Guards**: Comprehensive security guard chain

#### External Dependencies
- **Framework**: NestJS with full ecosystem
- **Database**: TypeORM with transaction support
- **Queue**: BullMQ for background processing
- **Date/Time**: moment-timezone for timezone handling
- **Utilities**: lodash for data manipulation

### Core Entity Definition

The `PartnerCompanyAttendance` entity extends `HongTongAttendanceEntity`:

```typescript
// Primary Key Components (Composite)
user: User (via userUUID)
partnerCompany: PartnerCompany (via partnerCompanyUUID)  
tongPlace: TongPlace (via tongPlaceUUID)

// Additional Relations
jobTitle: JobTitle         # Work position
team: Team                # Assigned team

// Inherited from HongTongAttendanceEntity
attendanceTime: Date      # Check-in timestamp
leaveWorkTime: Date       # Check-out timestamp
attendanceDateLocal: Date # Local date for timezone
attendanceDateUTC: Date   # UTC date for queries
attendanceApproved: boolean
isFirstAttendance: boolean
role: USER_TYPE
note: ATTENDANCE_NOTE
```

## Core Implementation Details

### Business Logic

#### 1. Attendance Creation
```typescript
async createPartnerCompanyAttendance(params: CreatePartnerCompanyAttendanceDto)
```
- **Timezone Handling**: Converts attendance time to both local and UTC dates
- **Entity Relations**: Validates and establishes relations to User, PartnerCompany, JobTitle, Team, TongPlace
- **Transaction Support**: Supports both transactional and non-transactional operations
- **Data Cleanup**: Removes sensitive relation data before return

#### 2. Attendance Querying (Multiple Methods)
```typescript
// Core finder methods
async findPartnerCompanyAttendance(params)           # Multiple records
async findOnePartnerCompanyAttendance(params)        # Single record
async findLatestPartnerCompanyAttendance(params)     # Most recent
async findFirstPartnerCompanyAttendance(params)      # Earliest record

// Specialized queries
async findBeforePartnerCompanyAttendanceByTargetDay(params)  # Historical lookups
async findLatestPartnerCompanyAttendanceNotTargetDay(params) # Excluding specific dates
```

#### 3. Approval Workflow Management
```typescript
async updatePartnerCompanyAttendanceApprove(attendance)      # Single approval
async updatePartnerCompanyAttendanceApproveList(uuidList)    # Batch approval
async rejectPartnerCompanyAttendanceApprove(attendance)      # Rejection handling
```

#### 4. Leave Work Time Management
```typescript
async updateLeaveWorkTime(params)
```
- **Validation**: Ensures attendance is approved before allowing checkout
- **Date Calculation**: Handles timezone conversion for leave work dates
- **Note Management**: Updates attendance notes during checkout
- **State Checks**: Prevents duplicate checkout operations

#### 5. Role Management
```typescript
async updatePartnerCompanyAttendanceRole(attendance, updateParams)
```
- Updates user roles within partner company context
- Maintains consistency across related attendance records

### API Endpoints

#### 1. GET `/attendance-details/:tongPlaceUUID` - Attendance Search
**Purpose**: Search and retrieve partner company attendance details for a TongPlace

**Key Features**:
- **Required Parameter**: `partnerCompanyUUID` in query
- **Flexible Filtering**: Team, accident status, approval status
- **Profile Integration**: Enriches attendance data with user profiles
- **Role Transformation**: Converts internal role structure to API format

**Business Flow**:
1. Validates partner company UUID requirement
2. Processes query filters (team, accident, approval status)
3. Retrieves TongPlace for timezone handling
4. Fetches attendance data via `TongPlaceAttendancesService`
5. Enriches with user profile information
6. Transforms role data for API response

#### 2. PATCH `/approve-attendance/:purpose` - Bulk Approval
**Purpose**: Approve all partner company attendances for a specific purpose

**Approval Types**:
- `FIRST_ATTENDANCE`: First-time workplace access approval
- `PERMISSION_EXIST_ATTENDANCE`: Regular attendance approval

**Complex Business Flow**:
1. **Validation**: Checks TongPlace operational status
2. **Multi-Entity Updates**: Updates TongPlace, Contractor, and PartnerCompany attendance
3. **Permission Management**: Handles role-based permission updates
4. **Document Integration**: Manages risk assessment and safety education documents
5. **Count Updates**: Updates various attendance count statistics
6. **Notification System**: Triggers FCM notifications for document requirements

**Integration Points**:
- Document management system
- Safety education system
- Permission management system
- Notification system (FCM)

#### 3. PATCH `/approve-attendance/users/:userUUID/:purpose` - Single User Approval
**Purpose**: Approve specific user's attendance with same comprehensive workflow as bulk approval

**Differences from Bulk**:
- Targets specific user via `userUUID` parameter
- Same complex business logic as bulk approval
- Same integration points and notification system

#### 4. DELETE `/approve-attendance/users/:userUUID/:purpose` - Attendance Rejection
**Purpose**: Reject and potentially remove user's attendance approval

**Rejection Logic**:
- **Document Cleanup**: Removes associated risk assessment and safety documents
- **Permission Revocation**: Removes granted permissions
- **Queue Management**: Cancels scheduled system leave jobs
- **State Restoration**: Reverts attendance to previous state

#### 5. PATCH `/change-role/:role` - Role Management
**Purpose**: Change user roles within partner company context

**Role Types**:
- `CO_OWNER`: Administrator role
- `COMMON_MEMBER`: Regular worker role

**Complex Role Change Logic**:
1. **Attendance Validation**: Ensures latest attendance is approved
2. **Multi-Entity Role Updates**: Updates roles across TongPlace, PartnerCompany attendance
3. **Permission System Integration**: Updates permission profiles
4. **Count Adjustments**: Recalculates attendance counts based on new role
5. **Age-Based Logic**: Handles elderly worker count adjustments (65+ age)

### Integration Points

#### 1. Document Management System
- **Risk Assessment Documents**: Upserts and manages occasional risk assessment documents
- **TBM Documents**: Handles Tool Box Meeting document requirements
- **Safety Education**: Integrates with safety education document system
- **Document Notifications**: Triggers notifications for unconfirmed documents

#### 2. Safety and Compliance
- **Safety Education Service**: Manages safety training requirements
- **Risk Assessment**: Handles workplace risk assessment compliance
- **Emergency Systems**: Integrates with emergency siren systems

#### 3. Queue and Background Processing
- **BullMQ Integration**: Manages background job processing
- **System Leave Jobs**: Handles automated leave work scheduling
- **Job Cancellation**: Manages job cleanup during rejection workflows

#### 4. Notification System
- **FCM Service**: Firebase Cloud Messaging for push notifications
- **Document Alerts**: Notifies users of required document confirmations
- **Multi-Target Notifications**: Supports both general and specific user notifications

#### 5. Permission and Role Management
- **Permission Service**: Manages role-based access control
- **Profile Management**: Integrates with user profile system
- **Hierarchical Permissions**: Handles complex permission inheritance

## Technical Specifications

### Database Schema
**Table**: `partner_company_attendances`
**Primary Key**: Composite (`userUUID`, `partnerCompanyUUID`, `tongPlaceUUID`)
**Key Indexes**:
- Primary key constraint
- Foreign key indexes
- Attendance date indexes for time-based queries

### Performance Optimizations
- **Selective Field Loading**: Optimized select statements
- **Batch Operations**: Efficient bulk approval operations
- **Query Builders**: Specialized query builders for complex searches
- **Pagination Support**: Built-in pagination for large datasets

### Complex Business Rules

#### Age-Based Processing
- **Elderly Worker Tracking**: Special handling for workers 65+ years old
- **Count Adjustments**: Separate counting for elderly administrators and workers
- **Profile Integration**: Uses birth date from user profiles

#### Timezone Management
- **Multi-Timezone Support**: Handles different TongPlace timezones
- **Date Conversion**: Maintains both local and UTC dates
- **Moment.js Integration**: Uses moment-timezone for accurate conversions

#### Attendance State Transitions
- **First Attendance → Approved**: Full permission grant and document setup
- **Regular Attendance → Approved**: Standard approval workflow
- **Approved → Rejected**: Complex rollback with cleanup
- **Role Changes**: Permission and count recalculation

### Error Handling and Validation
- **Comprehensive Validation**: Multi-level input validation
- **Transaction Rollback**: Automatic rollback on failures
- **Error Serialization**: Structured error handling and logging
- **State Consistency**: Ensures data consistency across related entities

## Reconstruction Guidelines

### Prerequisites
1. **Complete Infrastructure**: All base entities and services must be available
2. **Queue System**: BullMQ must be configured and operational
3. **Notification System**: FCM and notification infrastructure
4. **Document System**: Document management system must be functional
5. **Permission System**: Role-based access control system

### Implementation Priority

#### Phase 1: Core Attendance (Essential)
```typescript
// Basic entity and CRUD operations
PartnerCompanyAttendance entity
Basic service methods (create, find, update)
Simple controller endpoints
```

#### Phase 2: Approval Workflows (Critical)
```typescript
// Approval and rejection logic
Approval workflow implementation
Permission integration
Basic role management
```

#### Phase 3: Advanced Features (Important)
```typescript
// Document and safety integration
Document management integration
Safety education integration
Queue system integration
```

#### Phase 4: Notifications and Analytics (Enhancement)
```typescript
// Notification and reporting
FCM notification system
Analytics and reporting
Performance optimizations
```

### Testing Strategy
- **Unit Tests**: Service method isolation testing
- **Integration Tests**: Multi-service workflow testing
- **End-to-End Tests**: Complete approval workflow testing
- **Performance Tests**: Large dataset handling
- **Transaction Tests**: Database consistency verification

### Monitoring and Alerting
- **Approval Workflow Metrics**: Track approval success rates
- **Document Compliance**: Monitor document completion rates
- **Queue Processing**: Monitor background job processing
- **Error Rates**: Track validation and business logic errors
- **Performance Metrics**: Monitor complex query performance

---

This module represents one of the most sophisticated attendance management systems in the HongTong platform, handling the complete lifecycle of partner company employee attendance with extensive integration points and complex business logic.