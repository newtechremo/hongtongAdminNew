# Attendances Module

## Overview

The Attendances module serves as the central orchestration layer for attendance management in the HongTong construction site management system. This module acts as a service facade that coordinates attendance operations across three distinct entity types: contractors (시공사), partner companies (협력사), and construction sites (현장, TongPlace). It implements complex business logic for attendance tracking, approval workflows, and permission management across the multi-tenant construction environment.

## Component Purpose

The Attendances module provides:
- **Unified Attendance Interface**: Single entry point for all attendance operations regardless of entity type
- **Complex Business Logic**: Handles attendance approval workflows, first-time attendance detection, and role management
- **Cross-Entity Coordination**: Orchestrates operations across contractor, partner company, and TongPlace attendance systems
- **Permission Integration**: Manages attendance-based permission creation and updates
- **Queue Processing**: Supports asynchronous attendance processing for performance optimization

## Technical Architecture

### Module Structure
```
attendances/
├── dto/
│   ├── create-attendance.dto.ts                        # Attendance creation DTOs for all entity types
│   ├── create-attendance-info.dto.ts                   # Attendance info creation DTOs
│   ├── find-attendance.dto.ts                          # Query DTOs for attendance retrieval
│   ├── find-attendance-info.dto.ts                     # Query DTOs for attendance info
│   ├── find-attendance-for-add-announcement.dto.ts     # Announcement integration DTOs
│   ├── find-attendance-for-init-confirm-list.dto.ts    # Confirmation workflow DTOs
│   ├── getAttendanceByKeywordQuery.dto.ts              # Search functionality DTOs
│   ├── getAttendanceInfoByKeywordQuery.dto.ts          # Info search DTOs
│   ├── remove-attendance.dto.ts                        # Attendance removal DTOs
│   ├── update-attendance-approve.dto.ts                # Approval workflow DTOs
│   ├── update-attendance-info.dto.ts                   # Info update DTOs
│   ├── update-attendance-role.dto.ts                   # Role management DTOs
│   └── update-leave-work-time.dto.ts                   # Work completion DTOs
├── enum/
│   ├── attendance-approve.enum.ts                      # Approval state enumerations
│   ├── attendance-note.enum.ts                         # Attendance note types
│   └── attendance-search-user-type.enum.ts             # Search user type categories
├── attendances.service.ts                              # Core business logic implementation
└── attendances.service.spec.ts                         # Unit tests
```

### Service Architecture

The AttendancesService orchestrates operations across specialized attendance services:

```typescript
@Injectable()
export class AttendancesService {
  constructor(
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly contractorAttendanceInfosService: ContractorAttendanceInfosService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,
  ) {}
}
```

## Dependencies

### Internal Service Dependencies
- `TongPlaceAttendancesService` - Construction site attendance operations
- `TongPlaceAttendanceInfosService` - Construction site attendance metadata
- `ContractorAttendancesService` - Contractor attendance operations
- `ContractorAttendanceInfosService` - Contractor attendance metadata
- `PartnerCompanyAttendancesService` - Partner company attendance operations
- `PartnerCompanyAttendanceInfosService` - Partner company attendance metadata
- `PermissionsService` - Permission management integration
- `AttendanceCountsService` (multiple variants) - Statistical tracking

### External Dependencies
- `@nestjs/common` - Core NestJS functionality
- `typeorm` - Database operations and transaction management
- `class-validator` - DTO validation framework
- `class-transformer` - Object transformation utilities
- `date-fns` - Date manipulation for attendance time calculations
- `moment-timezone` - Timezone-aware date operations

## Core Implementation Details

### 1. Attendance Creation Workflow

#### Multi-Entity Support
The module supports three distinct attendance creation patterns:

```typescript
// Contractor Attendance
export class CreateContractorAttendanceDto {
  body: CreateContractorAttendanceBodyDto;
  userUUID: string;
}

// Partner Company Attendance
export class CreatePartnerCompanyAttendanceDto {
  body: CreatePartnerCompanyAttendanceBodyDto;
  userUUID: string;
}

// TongPlace Attendance (most complex)
export class CreateTongPlaceAttendanceDto {
  body: CreateTongPlaceAttendanceBodyDto;  // Includes affiliatedCompanyType
  userUUID: string;
}
```

#### Complex Business Logic Implementation

```typescript
async contractorAttendanceAndAttendanceInfo(
  params: CreateContractorAttendanceDto,
  queryRunner: QueryRunner,
) {
  // 1. Create attendance record
  const contractorAttendance = await this.contractorAttendancesService
    .createContractorAttendance(params, queryRunner);

  // 2. Handle attendance info with complex state management
  const findParams = new FindContractorAttendanceInfoDto({
    userUUID: params.userUUID,
    contractorUUID: params.body.contractorUUID,
    tongPlaceUUID: params.body.tongPlaceUUID,
  });

  const existingInfo = await this.contractorAttendanceInfosService
    .findOneContractorAttendanceInfo(findParams, true, queryRunner);

  let contractorAttendanceInfo: ContractorAttendanceInfo;

  if (existingInfo) {
    if (existingInfo.deletedAt) {
      // Scenario 1: Recover soft-deleted info
      const recovered = await this.contractorAttendanceInfosService
        .recoverContractorAttendanceInfo(existingInfo, queryRunner);
      contractorAttendanceInfo = await this.contractorAttendanceInfosService
        .updateContractorAttendanceInfo(recovered, updateDto, queryRunner);
    } else if (!this.attendanceInfoIsFirstAttendance(params.body.isFirstAttendance)) {
      // Scenario 2: Update existing info for subsequent attendance
      contractorAttendanceInfo = await this.contractorAttendanceInfosService
        .updateContractorAttendanceInfo(existingInfo, updateDto, queryRunner);
    } else {
      // Scenario 3: Update for first attendance
      contractorAttendanceInfo = await this.contractorAttendanceInfosService
        .updateContractorAttendanceInfo(existingInfo, firstTimeDto, queryRunner);
    }
  } else {
    // Scenario 4: Create new attendance info
    contractorAttendanceInfo = await this.contractorAttendanceInfosService
      .createContractorAttendanceInfo(createDto, queryRunner);
  }

  return { contractorAttendance, contractorAttendanceInfo };
}
```

### 2. Attendance State Management

#### Attendance Notes Enumeration
```typescript
export enum ATTENDANCE_NOTE {
  USER_OUT = 'USER_OUT',                    // 무사고 퇴근 (Safe checkout)
  ACCIDENT_OUT = 'ACCIDENT_OUT',            // 사고 발생 퇴근 (Accident checkout)
  SYSTEM_OUT = 'SYSTEM_OUT',                // 시스템 퇴근 (System checkout)
  ACCIDENT_MEASURE_COMPLETE = 'ACCIDENT_MEASURE_COMPLETE',  // 사고 조치 완료
}
```

#### Approval State Management
```typescript
export enum ATTENDANCE_APPROVE_ENUM {
  FIRST_ATTENDANCE = 'FIRST_ATTENDANCE',                // First-time attendance
  PERMISSION_EXIST_ATTENDANCE = 'PERMISSION_EXIST_ATTENDANCE',  // Subsequent attendance
}
```

### 3. Advanced Search and Query Capabilities

#### Search User Types
```typescript
export enum SEARCH_ATTENDANCE_USER_TYPE {
  ADMINISTRATOR = 'ADMINISTRATOR',  // Admin-level searches
  COMMON_MEMBER = 'COMMON_MEMBER',  // Regular user searches
  ALL = 'ALL',                      // Comprehensive searches
}
```

#### Flexible Query DTOs
```typescript
export class FindAttendanceDefaultDto {
  uuid?: string;                    // Specific attendance lookup
  targetDay?: Date;                 // Local time queries
  targetDayUTC?: Date;             // UTC time queries
  userUUID?: string;               // User-specific queries
  attendanceApproved?: boolean;    // Approval status filtering
  isFirstAttendance?: boolean;     // First-time attendance filtering
  tongPlaceUUID?: string;          // Site-specific queries
}
```

## Business Logic and Rules

### 1. Attendance Approval Workflow

#### First Attendance Logic
- **Detection**: System automatically detects first-time attendance based on historical records
- **Approval Requirements**: First-time attendees require explicit approval
- **Permission Creation**: Successful first attendance triggers permission record creation

#### Subsequent Attendance Logic
- **QR Code Access**: Only pre-approved users can use QR code attendance
- **Automatic Approval**: Users with existing permissions get automatic approval
- **Role Inheritance**: Previous attendance roles are inherited unless explicitly changed

### 2. Multi-Entity Coordination

#### TongPlace Attendance Complexity
```typescript
export class CreateTongPlaceAttendanceBodyDto extends CreateAttendanceDefaultBodyDto {
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;  // CONTRACTOR | PARTNER_COMPANY | TONG_PLACE
  contractorUUID?: string;                         // If affiliated with contractor
  partnerCompanyUUID?: string;                     // If affiliated with partner company
  contractorRole?: string;                         // Contractor-specific role
  partnerCompanyRole?: string;                     // Partner company-specific role
}
```

#### Permission Integration
The module automatically manages permissions based on attendance patterns:
- Creates new permissions for first-time attendees
- Updates existing permissions based on role changes
- Maintains permission hierarchy across different entity types

### 3. Time and Timezone Management

#### Multi-Timezone Support
- **Local Time Queries**: `targetDay` for user's local timezone
- **UTC Standardization**: `targetDayUTC` for system-wide consistency
- **Timezone Conversion**: Automatic conversion between local and UTC times

#### Attendance Time Validation
- Age verification using `differenceInYears` for compliance
- Work hour validation against site-specific schedules
- Overlap detection for multi-site attendance

## Integration Points

### With Queue System
```typescript
// Asynchronous processing support
ContractorAttendanceJobItemType,
PartnerCompanyAttendanceJobItemType,
TongPlaceAttendanceJobItemType,
```

### With Permission System
- Automatic permission creation for new attendees
- Role-based access control updates
- Permission state management (`PERMISSION_STATE`)

### With Announcement System
- Attendance-based announcement targeting
- Confirmation workflow integration
- Communication trigger support

### With Statistical Systems
- Real-time attendance count updates
- Statistical aggregation across multiple entities
- Performance metrics calculation

## Technical Specifications

### Data Transfer Object Patterns

#### Hierarchical DTO Structure
```typescript
// Base attendance DTO
CreateAttendanceDefaultBodyDto
├── CreateContractorAttendanceBodyDto
├── CreatePartnerCompanyAttendanceBodyDto
└── CreateTongPlaceAttendanceBodyDto (most complex)
```

#### Validation Rules
- **UUID Validation**: All entity references use UUID v4 format
- **Time Validation**: ISO 8601 date string format required
- **Boolean Logic**: Explicit true/false for critical flags
- **Enum Validation**: Strict enumeration value enforcement

### Transaction Management

#### Complex Transaction Patterns
```typescript
async contractorAttendanceAndAttendanceInfo(
  params: CreateContractorAttendanceDto,
  queryRunner: QueryRunner,  // Required for transaction safety
) {
  // All operations within single transaction
  // Automatic rollback on any failure
  // Consistent state across multiple tables
}
```

### Performance Considerations

#### Query Optimization
- Selective field loading for large datasets
- Index-optimized query patterns
- Pagination support for bulk operations

#### Caching Strategy
- Attendance info caching for frequent lookups
- Permission state caching for access control
- Statistical data caching for dashboard operations

## Error Handling and Validation

### Exception Management
```typescript
// Standardized error responses
throw new NotFoundException({
  message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance info.`,
});
```

### Validation Framework
- **Input Validation**: Class-validator decorators for all DTOs
- **Business Rule Validation**: Custom validation logic in service methods
- **Cross-Entity Validation**: Referential integrity across related entities

### Transaction Error Handling
- **Atomic Operations**: All multi-step operations within transactions
- **Rollback Safety**: Automatic rollback on any operation failure
- **Error Propagation**: Consistent error handling across service layers

## Reconstruction Guidelines

### To Recreate This Module

#### 1. Service Architecture Setup
```bash
# Create orchestrating service
- Design facade pattern for multiple attendance services
- Implement dependency injection for all related services
- Configure transaction management for atomic operations
```

#### 2. DTO Design Implementation
```bash
# Create hierarchical DTO structure
- Design base DTOs for common functionality
- Extend for entity-specific requirements
- Implement comprehensive validation rules
```

#### 3. Business Logic Implementation
```bash
# Core attendance workflow
- Implement attendance creation with state management
- Design attendance info lifecycle management
- Create permission integration workflows
- Build approval and role management systems
```

#### 4. Integration Development
```bash
# External system integration
- Queue system integration for async processing
- Permission system coordination
- Statistical system updates
- Announcement system triggers
```

### Database Considerations
```sql
-- Ensure proper indexing for performance
CREATE INDEX idx_attendance_user_date ON attendances(userUUID, targetDay);
CREATE INDEX idx_attendance_site_approved ON attendances(tongPlaceUUID, attendanceApproved);
CREATE INDEX idx_attendance_info_lookup ON attendance_infos(userUUID, entityUUID, tongPlaceUUID);
```

### Testing Strategy
- **Unit Tests**: Individual method testing with mocked dependencies
- **Integration Tests**: Cross-service coordination testing
- **Transaction Tests**: Rollback scenario validation
- **Performance Tests**: Large dataset operation testing

## Security Considerations

### Access Control
- **Role-Based Permissions**: Integration with permission system for attendance access
- **Entity Isolation**: Strict UUID-based entity separation
- **Approval Workflows**: Multi-level approval requirements for sensitive operations

### Data Protection
- **Soft Deletion**: Audit trail preservation through soft deletion
- **UUID References**: Prevention of enumeration attacks through UUID usage
- **Transaction Safety**: Data consistency through atomic operations

### Input Validation
- **DTO Validation**: Comprehensive input validation at API boundary
- **Business Rule Enforcement**: Server-side validation of attendance rules
- **Cross-Reference Validation**: Entity existence verification before operations

## Future Enhancement Opportunities

### Functional Enhancements
1. **Real-Time Notifications**: Push notifications for attendance events
2. **Advanced Analytics**: Machine learning for attendance pattern analysis
3. **Mobile Integration**: Enhanced mobile app support for field operations
4. **Biometric Integration**: Fingerprint or facial recognition for attendance

### Performance Improvements
1. **Caching Strategy**: Redis-based caching for frequent operations
2. **Background Processing**: Move heavy operations to background queues
3. **Database Optimization**: Query optimization and index tuning
4. **Connection Pooling**: Optimize database connection management

### Integration Enhancements
1. **External Systems**: Integration with payroll and HR systems
2. **IoT Integration**: Hardware attendance devices support
3. **Reporting System**: Advanced reporting and dashboard integration
4. **Compliance Tools**: Regulatory compliance and audit trail enhancements

## Performance Metrics and Monitoring

### Key Performance Indicators
- **Attendance Processing Time**: Average time for attendance creation
- **Approval Workflow Efficiency**: Time from submission to approval
- **System Availability**: Uptime during peak attendance hours
- **Error Rates**: Failed attendance submissions and system errors

### Monitoring Recommendations
- **Real-Time Dashboards**: Live attendance tracking and system status
- **Alert Systems**: Automated alerts for system issues or anomalies
- **Performance Tracking**: Regular monitoring of response times and throughput
- **Capacity Planning**: Monitoring for scaling requirements during peak usage

---

*This documentation represents the comprehensive analysis of the Attendances module, which serves as the central orchestration layer for all attendance-related operations in the HongTong construction management system. The module's sophisticated design enables complex multi-entity attendance workflows while maintaining data consistency and business rule compliance.*