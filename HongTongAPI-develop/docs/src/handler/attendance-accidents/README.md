# Attendance Accidents Module Documentation

## 📋 Module Overview

The `attendance-accidents` module manages workplace accident records and response procedures within the HongTong construction site management system. This P1 (core business functionality) module provides comprehensive accident tracking, incident response coordination, and administrative oversight for workplace safety incidents.

## 🏗️ Technical Architecture

### Module Structure
```
attendance-accidents/
├── attendance-accidents.module.ts        # NestJS module definition
├── attendance-accidents.controller.ts    # REST API endpoints
├── attendance-accidents.service.ts       # Business logic
├── attendance-accidents.provider.ts      # Repository providers
├── constants/                           # Configuration constants
│   ├── attendance-accident.default-select.ts
│   └── attendance-accident.relation-select.ts
├── dto/                                 # Data transfer objects
│   ├── create-attendance-accident.dto.ts
│   ├── find-attendance-accident.dto.ts
│   ├── get-attendance-accident.dto.ts
│   ├── modify-attendance-accident.dto.ts
│   └── update-attendance-accident.dto.ts
├── entities/                            # TypeORM entities
│   ├── attendance-accident.entity.ts
│   └── attendance-accident.interface.ts
├── enum/                               # Enumerations
│   └── attendance-accident-responder.enum.ts
├── responses/                          # API response types
│   ├── attendance-accident.success.response.ts
│   ├── find-attendance-accident-responder-profile.response.ts
│   └── find-attendance-accident.success.response.ts
└── utils/                             # Utility functions
    └── getAttendanceAccidentConditionBuilder.ts
```

### Dependencies
- **Internal Dependencies**:
  - `RemoLoggerModule` - Structured logging system
  - `tong-place-attendances` - Attendance record linkage
  - `contractor-permission-profiles` - Contractor responder management
  - `partner-company-permission-profiles` - Partner company responder management
  - `tong-place-permission-profiles` - Site responder management
  - `contractor-attendances` - Individual contractor attendance updates
  - `partner-company-attendances` - Partner company attendance updates

- **External Dependencies**:
  - TypeORM - Database ORM
  - NestJS - Framework components
  - class-validator - Input validation
  - date-fns - Date manipulation

## 📊 Data Model

### AttendanceAccident Entity

The core entity extends `RemoBaseParanoidEntity` providing UUID-based identification, soft deletion, and timestamping.

```typescript
@Entity()
export class AttendanceAccident extends RemoBaseParanoidEntity {
  // Search and indexing fields
  tongPlaceUUID: string              // Site identifier for filtering
  attendanceDateLocal: Date          // Local timezone attendance date
  attendanceDateUTC: Date           // UTC attendance date for search
  
  // Incident details
  accidentOccurTime: Date           // When accident occurred
  accidentMeasureTime: Date         // When response was completed
  accidentReason: string            // Cause of accident
  accidentMeasure: string           // Response actions taken
  
  // Relationships
  tongPlaceAttendance: TongPlaceAttendance                    // One-to-one with attendance record
  responderContractorPermissionProfile: ContractorPermissionProfile      // Contractor responder
  responderPartnerCompanyPermissionProfile: PartnerCompanyPermissionProfile  // Partner responder
  responderTongPlacePermissionProfile: TongPlacePermissionProfile        // Site responder
}
```

### Key Relationships
1. **One-to-One with TongPlaceAttendance**: Each accident is linked to exactly one attendance record
2. **Many-to-One with Permission Profiles**: Flexible responder assignment across organizational levels
3. **Cascade Deletion**: Accidents are removed when attendance records are deleted

## 🔗 Business Logic

### Accident Lifecycle

```mermaid
graph TD
    A[Attendance Check-in] --> B[Accident Occurs]
    B --> C[Accident Registered]
    C --> D[Responder Assigned]
    D --> E[Measures Implemented]
    E --> F[Attendance Note Updated]
    F --> G[Accident Closed]
```

### Core Operations

#### 1. Accident Registration
- **Trigger**: Manual registration during attendance
- **Data**: Occurrence time, reason, linked attendance
- **Validation**: Attendance record must exist and be active
- **Side Effects**: None initially (waiting for response)

#### 2. Response Assignment
- **Authority Levels**: Site > Partner Company > Contractor
- **Validation**: Responder must have appropriate permissions
- **Flexibility**: Multiple responder types supported simultaneously

#### 3. Incident Response
- **Actions**: Measure time recording, response description
- **Attendance Updates**: All related attendance records marked as "ACCIDENT_MEASURE_COMPLETE"
- **Cross-System Updates**: TongPlace, Contractor, and PartnerCompany attendance sync

#### 4. Response Modification
- **Permitted Changes**: Reason and measure descriptions only
- **Authority**: Same permission validation as initial response
- **Audit Trail**: Full update history maintained

## 🚀 API Endpoints

### 1. Get Accident Details
```http
GET /api/v1/attendance-accidents/{tongPlaceAttendanceUUID}
```
- **Purpose**: Retrieve accident details for specific attendance
- **Authentication**: JWT User Guard + Emergency Siren Guard
- **Response**: Complete accident record with responder information

### 2. Get Responder Profile
```http
GET /api/v1/attendance-accidents/responder-permission-profile/{resource}/{resourceUUID}
```
- **Purpose**: Validate and retrieve responder permission profile
- **Parameters**:
  - `resource`: CONTRACTOR | PARTNER_COMPANY | TONG_PLACE
  - `resourceUUID`: Organization identifier
- **Response**: Permission profile without sensitive user data

### 3. Update Accident Response
```http
PATCH /api/v1/attendance-accidents/update-measure/{resource}/{resourceUUID}
```
- **Purpose**: Record accident response measures
- **Transaction**: Complex multi-table update ensuring consistency
- **Side Effects**: Updates all related attendance records

### 4. Modify Accident Details
```http
PATCH /api/v1/attendance-accidents/modify/{resource}/{resourceUUID}
```
- **Purpose**: Edit accident reason and response measures
- **Restrictions**: Cannot modify occurrence/response times
- **Validation**: Responder permission verification

### 5. List Accidents
```http
GET /api/v1/attendance-accidents/get-list/{tongPlaceUUID}
```
- **Purpose**: Paginated accident listing for site management
- **Filters**: Date, contractor, partner company, team, user type
- **Authorization**: Role-based access (OWNER, CO_OWNER, MANAGER)
- **Response**: Accident list with responder details

## 🔐 Security & Authorization

### Authentication Layers
1. **HealthStatusCheckGuard**: System health verification
2. **JWTUserGuard**: User authentication via JWT token
3. **EmergencySirenGuard**: Emergency state awareness
4. **RoleGuard**: Permission-based access control (list endpoint only)

### Permission Matrix
| Role | View Details | Respond | Modify | List All |
|------|-------------|---------|--------|----------|
| OWNER | ✅ | ✅ | ✅ | ✅ |
| CO_OWNER | ✅ | ✅ | ✅ | ✅ |
| MANAGER | ✅ | ✅ | ✅ | ✅ |
| VIEWER | ✅ | ❌ | ❌ | ❌ |
| COMMON_MEMBER | ✅ | ❌ | ❌ | ❌ |

### Responder Validation
- Validates responder has active permission profile in specified organization
- Removes sensitive user data from responder profiles
- Supports cross-organizational response (site can respond to contractor accidents)

## 📈 Advanced Features

### Query Builder System
The `GetAttendanceAccidentConditionBuilder` provides flexible filtering:

```typescript
// Example usage
const builder = new GetAttendanceAccidentConditionBuilder();
builder.setTongPlaceCondition(siteUUID);
builder.setTargetDayCondition(targetDate);
builder.setContractorCondition(contractorUUID);
builder.setSearchUserTypeCondition(SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR);
const conditions = builder.build();
```

### Supported Filters
- **Temporal**: Specific date filtering
- **Organizational**: Site, contractor, partner company
- **Team**: Team-based filtering
- **User Type**: Administrator vs common member vs all

### Transaction Management
- **Complex Updates**: Multi-table consistency using QueryRunner
- **Error Handling**: Comprehensive error transformation and logging
- **Rollback Support**: Automatic transaction rollback on failures

## 🎯 Integration Points

### Attendance System Integration
- **Upstream**: Receives accident reports from attendance check-in process
- **Downstream**: Updates attendance notes across all related systems
- **Synchronization**: Ensures TongPlace, Contractor, and PartnerCompany attendance consistency

### Permission System Integration
- **Validation**: Real-time permission profile verification
- **Authorization**: Dynamic responder eligibility checking
- **Hierarchy**: Respects organizational hierarchy for response authority

### Notification System (Implied)
- **Emergency Siren**: Integration with emergency alert system
- **Status Updates**: Attendance note changes trigger downstream notifications

## 🚨 Error Handling

### Business Logic Errors
- **ConflictException**: Duplicate accident registration attempts
- **NotFoundException**: Missing attendance records or permission profiles
- **ValidationException**: Invalid responder assignments

### Data Integrity
- **Foreign Key Constraints**: Maintains referential integrity
- **Cascade Rules**: Proper cleanup on attendance deletion
- **Transaction Boundaries**: Prevents partial updates

## 📊 Performance Considerations

### Database Optimization
- **Indexes**: tongPlaceUUID and attendanceDateUTC for efficient filtering
- **Relations**: Selective loading of related entities
- **Pagination**: Built-in support for large result sets

### Query Patterns
- **Single Record**: UUID-based lookup with full relations
- **List Queries**: Optimized with condition builder and pagination
- **Permission Lookup**: Cached permission profile validation

## 🔄 Data Flow Examples

### Accident Registration Flow
```typescript
// 1. Validate attendance exists
const attendance = await findTongPlaceAttendance(attendanceUUID);

// 2. Create accident record
const accident = new AttendanceAccident({
  tongPlaceAttendanceUUID: attendanceUUID,
  accidentOccurTime: now,
  accidentReason: "Equipment malfunction",
  tongPlaceUUID: attendance.tongPlace.uuid,
  attendanceDateUTC: attendance.attendanceDateUTC
});

// 3. Save with duplicate prevention
await repository.save(accident);
```

### Response Assignment Flow
```typescript
// 1. Validate responder permissions
const responderProfile = await findResponderPermissionProfile({
  resource: 'TONG_PLACE',
  resourceUUID: siteUUID
}, userUUID);

// 2. Update accident with response
const updated = await updateAttendanceAccident({
  tongPlaceAttendanceUUID: attendanceUUID,
  accidentMeasureTime: now,
  accidentMeasure: "Safety equipment replaced"
}, null, null, responderProfile);

// 3. Update all related attendance records
await updateAttendanceNotes(ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE);
```

## 🏆 Best Practices Implemented

### Security
- Multi-layer authentication and authorization
- Sensitive data removal from API responses
- Permission-based responder validation

### Data Consistency
- Transactional updates across multiple tables
- Referential integrity maintenance
- Soft deletion support

### API Design
- RESTful endpoint structure
- Comprehensive input validation
- Detailed Swagger documentation
- Consistent error response format

### Performance
- Efficient query building with condition patterns
- Pagination for large datasets
- Selective relation loading

## 🔮 Reconstruction Guidelines

### Database Schema Recreation
1. Create AttendanceAccident table with proper foreign keys
2. Set up indexes on tongPlaceUUID and attendanceDateUTC
3. Configure cascade rules for attendance relationship
4. Implement proper constraints for responder profiles

### API Implementation
1. Implement all five core endpoints with proper guards
2. Set up transaction boundaries for update operations
3. Implement comprehensive input validation
4. Add proper error handling and transformation

### Business Logic Recreation
1. Implement accident lifecycle management
2. Create flexible responder assignment system
3. Build query condition builder for flexible filtering
4. Implement attendance note synchronization

### Integration Requirements
1. Connect with attendance system for data linkage
2. Integrate with permission system for responder validation
3. Set up emergency siren guard integration
4. Implement comprehensive logging

---

*This documentation covers the complete attendance-accidents module, providing all necessary information for understanding, maintaining, and reconstructing this critical safety management component of the HongTong system.*