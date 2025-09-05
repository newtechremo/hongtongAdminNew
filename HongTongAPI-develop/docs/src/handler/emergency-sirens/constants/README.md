# Emergency Sirens Constants Documentation

## 📋 Overview

The `emergency-sirens/constants` folder contains query filtering and field selection constants for the emergency siren system, which handles critical safety alerts and evacuation procedures in construction sites. This is part of the P1 core business functionality providing emergency response capabilities for the 현장통 (HongTong) workplace safety management system.

## 🏗 Component Architecture

### Directory Structure
```
src/handler/emergency-sirens/constants/
├── emergency-setting.default-select.ts       # Emergency siren settings field selection
├── emergency-siren-document.filter.ts        # Emergency siren document projections
├── escape-target-document.filter.ts          # Escape target document projections
└── fcm-transaction.default-select.ts         # FCM notification transaction field selection
```

### Technical Architecture
- **Layer**: Constants Layer (Query Configuration)
- **Pattern**: Field Selection & Projection Pattern
- **Databases**: Dual database support (MySQL TypeORM + MongoDB Mongoose)
- **Purpose**: Optimized field selection for emergency response queries

## 📄 Core Components

### 1. Emergency Settings Field Selection
**File**: `emergency-setting.default-select.ts`

#### Purpose
Defines TypeORM field selection constants for emergency siren settings entities, optimizing database queries by selecting only required fields.

#### Constants

##### EmergencySettingDefaultSelect
```typescript
FindOptionsSelect<EmergencySirenSettingsEntity> = {
  contractorUUID: true,                    // 시공사 식별자
  tongPlaceUUID: true,                     // 현장 식별자
  emergencyShelter: true,                  // 비상 대피소 정보
  emergencyShelterCoordinates: {           // 대피소 GPS 좌표
    longitude: true,
    latitude: true,
  },
  possibleInitiateStartedAt: true,         // 사이렌 발동 가능 시작 시간
  possibleInitiateEndedAt: true,           // 사이렌 발동 가능 종료 시간
  initiateMode: true,                      // 발동 모드
  initiateModeNumber: true,                // 발동 모드 번호
  createdAt: true,                         // 생성 시간
  updatedAt: true,                         // 수정 시간
  deletedAt: true,                         // 삭제 시간 (soft delete)
}
```

##### EmergencySirenSettingWithFileSelect
```typescript
// Includes all default fields plus:
images: FileWithEmergencySirenSettingSelect  // 비상사이렌 설정 관련 이미지 파일
```

#### Key Features
- **Geolocation Support**: Emergency shelter coordinates for evacuation planning
- **Time-Window Control**: Configurable activation time windows
- **Mode Configuration**: Multiple emergency response modes
- **File Attachments**: Support for emergency procedure images/documents
- **Audit Trail**: Complete timestamp tracking for compliance

### 2. Emergency Siren Document Filters
**File**: `emergency-siren-document.filter.ts`

#### Purpose
MongoDB projection filters for emergency siren documents, providing optimized field selection for different use cases.

#### Filters

##### EmergencySirenDocumentDefaultFilter
```typescript
ProjectionType<EmergencySirenDocument> = {
  _id: true,
  contractorUUID: true,                    // 시공사 식별자
  tongPlaceUUID: true,                     // 현장 식별자
  tongPlaceName: true,                     // 현장명
  
  // Initiator Information (사이렌 발동자)
  initiatorName: true,                     // 발동자 이름
  initiatorPhone: true,                    // 발동자 연락처
  initiatorJobTitle: true,                 // 발동자 직책
  initiatorAffiliatedCompany: true,        // 발동자 소속 회사
  initiatorUUID: true,                     // 발동자 UUID
  initiatorPermissionProfileUUID: true,    // 발동자 권한 프로필
  initiatorPermissionProfileType: true,    // 발동자 권한 타입
  
  // Accident Information (사고 정보)
  accidentLocationDescription: true,       // 사고 위치 설명
  accidentLocation: true,                  // 사고 GPS 좌표
  accidentStateName: true,                 // 사고 상태명
  accidentState: true,                     // 사고 상태 코드
  
  // Termination Information (상황 종료자)
  situationTerminatorName: true,           // 종료자 이름
  situationTerminatorPhone: true,          // 종료자 연락처
  situationTerminatorJobTitle: true,       // 종료자 직책
  situationTerminatorAffiliatedCompany: true, // 종료자 소속 회사
  situationTerminatorUUID: true,           // 종료자 UUID
  situationTerminatorPermissionProfileUUID: true, // 종료자 권한 프로필
  situationTerminatorPermissionProfileType: true, // 종료자 권한 타입
  
  // Timing Information (시간 정보)
  initiatedAtLocal: true,                  // 발동 시간 (현지 시간)
  initiatedAtUTC: true,                    // 발동 시간 (UTC)
  terminatedAtLocal: true,                 // 종료 시간 (현지 시간)
  terminatedAtUTC: true,                   // 종료 시간 (UTC)
  
  // Audit Fields
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
}
```

##### Specialized Filters
- **EmergencySirenDocumentInListFilter**: Optimized for list views (excludes UTC times)
- **EmergencySirenDocumentForCheckStateFilter**: Minimal fields for state checking
- **EmergencySirenDocumentForFirstCheckFilter**: Fields for initial emergency response

#### Key Features
- **Complete Audit Trail**: Full tracking of who initiated and terminated emergencies
- **Dual Timezone Support**: Local and UTC timestamps for accurate reporting
- **Permission Context**: Links to permission profiles for authorization
- **Geolocation Data**: GPS coordinates for precise incident location
- **Organizational Context**: Company affiliations and job titles for response coordination

### 3. Escape Target Document Filter
**File**: `escape-target-document.filter.ts`

#### Purpose
MongoDB projection filter for escape target documents, tracking individuals during emergency evacuations.

#### Structure
```typescript
EscapeTargetDocumentDefaultFilter: ProjectionType<EscapeTargetDocument> = {
  _id: true,
  contractorUUID: true,                    // 시공사 식별자
  partnerCompanyUUID: true,                // 협력사 식별자
  tongPlaceUUID: true,                     // 현장 식별자
  emergencySiren: true,                    // 관련 비상사이렌 참조
  
  // Personnel Information (대상자 정보)
  userUUID: true,                          // 사용자 식별자
  phone: true,                             // 연락처
  userName: true,                          // 사용자명
  jobTitle: true,                          // 직책
  affiliatedCompany: true,                 // 소속 회사
  role: true,                              // 역할
  permissionProfileUUID: true,             // 권한 프로필 UUID
  permissionProfileType: true,             // 권한 프로필 타입
  
  // Location & Evacuation Data (위치 및 대피 데이터)
  locationHistory: true,                   // 위치 이력
  attendanceAtLocal: true,                 // 출근 시간 (현지)
  attendanceAtUTC: true,                   // 출근 시간 (UTC)
  isEscape: true,                          // 대피 완료 여부
  escapedAtLocal: true,                    // 대피 시간 (현지)
  escapedAtUTC: true,                      // 대피 시간 (UTC)
  
  // Audit Fields
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
}
```

#### Key Features
- **Personnel Tracking**: Complete identification and contact information
- **Multi-Organization Support**: Contractors and partner company tracking
- **Location History**: GPS tracking for evacuation progress
- **Evacuation Status**: Boolean flag with timestamps for escape completion
- **Attendance Context**: Links evacuation to attendance records

### 4. FCM Transaction Field Selection
**File**: `fcm-transaction.default-select.ts`

#### Purpose
TypeORM field selection for Firebase Cloud Messaging transaction entities, supporting emergency notification delivery.

#### Constants

##### FcmTransactionDefaultSelect
```typescript
FindOptionsSelect<FcmTransactionEntity> = {
  uuid: true,                              // 트랜잭션 식별자
  messages: true,                          // FCM 메시지 내용
  isRetryTransaction: true,                // 재시도 트랜잭션 여부
  createdAt: true,                         // 생성 시간
  updatedAt: true,                         // 수정 시간
}
```

##### FCMTransactionGetOneForRetryDefaultSelect
```typescript
// Minimal fields for retry operations (excludes timestamps)
{
  uuid: true,
  messages: true,
  isRetryTransaction: true,
}
```

#### Key Features
- **Message Content**: Full FCM payload storage
- **Retry Logic**: Support for failed notification retry
- **Transaction Tracking**: UUID-based transaction identification
- **Performance Optimization**: Separate minimal select for retry operations

## 💼 Business Logic & Rules

### Emergency Response Workflow
1. **Emergency Detection**: Automatic or manual emergency siren activation
2. **Personnel Notification**: FCM notifications sent to all on-site personnel
3. **Evacuation Tracking**: Real-time tracking of personnel escape status
4. **Situation Management**: Authorized personnel can terminate emergency status
5. **Audit & Compliance**: Complete documentation for regulatory requirements

### Permission & Authorization
- **Initiator Permissions**: Only authorized personnel can activate emergency sirens
- **Termination Rights**: Different authorization level for emergency termination
- **Organization Scope**: Emergency response scoped to specific contractor/partner company
- **Role-Based Access**: Different response capabilities based on job titles and roles

### Data Integrity & Safety
- **Dual Timezone Storage**: Accurate time tracking across multiple time zones
- **Immutable Audit Trail**: Complete tracking of all emergency events
- **Location Verification**: GPS coordinates for incident and shelter locations
- **Communication Backup**: Multiple contact methods for emergency personnel

## 🔗 Dependencies

### Internal Dependencies
- `../entities/emergency-siren-setting.entity` - Emergency siren settings entity
- `../entities/fcm-transaction.entity` - FCM transaction entity
- `../schemas/emergency-siren.schema` - Emergency siren MongoDB schema
- `../schemas/escape-target.schema` - Escape target MongoDB schema
- `../../files/constants/file.default-select` - File selection constants

### External Dependencies
- `typeorm` - TypeORM FindOptionsSelect type
- `mongoose` - MongoDB ProjectionType

### Database Relations
- **EmergencySirenSettings**: MySQL entity with file attachments
- **EmergencySirenDocument**: MongoDB document with geolocation
- **EscapeTargetDocument**: MongoDB document linked to emergency sirens
- **FcmTransaction**: MySQL entity for notification tracking

## 🔧 Integration Points

### Service Layer Integration
```typescript
// Emergency settings query
const settings = await this.emergencyRepository.find({
  select: EmergencySettingDefaultSelect,
  where: { tongPlaceUUID: tongPlaceId }
});

// Emergency siren document query
const sirens = await this.emergencySirenModel.find(
  { tongPlaceUUID: tongPlaceId },
  EmergencySirenDocumentDefaultFilter
);

// Escape target tracking
const escapeTargets = await this.escapeTargetModel.find(
  { emergencySiren: sirenId },
  EscapeTargetDocumentDefaultFilter
);
```

### API Response Optimization
- **Reduced Payload**: Only necessary fields included in API responses
- **Performance**: Minimized database load and network transfer
- **Consistency**: Standardized field selection across different endpoints
- **Flexibility**: Different filters for different use cases (list vs. detail views)

### Real-Time Updates
- **WebSocket Integration**: Optimized projections for real-time emergency updates
- **FCM Notifications**: Efficient notification content generation
- **Location Tracking**: Streamlined GPS coordinate updates
- **Status Broadcasting**: Minimal field selection for status change notifications

## 📋 Technical Specifications

### Query Optimization
- **Index-Friendly**: Selected fields align with database indexes
- **Join Optimization**: Minimized relation loading for better performance
- **Projection Efficiency**: MongoDB projections reduce document transfer size
- **Caching Support**: Field selections suitable for Redis caching

### Security Considerations
- **Sensitive Data**: Phone numbers and personal information properly selected
- **Permission Context**: Authorization information included for access control
- **Audit Compliance**: All audit fields maintained for regulatory requirements
- **Data Minimization**: Only required fields exposed in each context

### Performance Characteristics
- **Database Load**: Reduced query execution time through field selection
- **Network Transfer**: Minimized payload size for mobile applications
- **Memory Usage**: Lower memory footprint for large result sets
- **Cache Efficiency**: Better cache hit rates with consistent field selection

## 🚀 Reconstruction Guidelines

### Adding New Field Selections
1. **Entity Analysis**: Understand the complete entity/schema structure
2. **Use Case Definition**: Define specific query requirements
3. **Performance Testing**: Validate query performance with field selection
4. **Documentation**: Update field selection rationale and usage

### Modifying Existing Selections
1. **Impact Analysis**: Check all dependent services and controllers
2. **Backward Compatibility**: Ensure existing API contracts are maintained
3. **Performance Validation**: Re-test query performance
4. **Documentation Update**: Reflect changes in API documentation

### Emergency Response Enhancement
1. **New Emergency Types**: Add field selections for new emergency scenarios
2. **Enhanced Tracking**: Include additional location/status fields
3. **Integration Fields**: Add fields for new external system integrations
4. **Audit Enhancement**: Expand audit trail fields for compliance

### Performance Optimization
1. **Index Alignment**: Ensure selected fields match database indexes
2. **Projection Tuning**: Optimize MongoDB projections for query patterns
3. **Caching Strategy**: Design field selections for effective caching
4. **Load Testing**: Validate performance under emergency load scenarios

## 🔍 Domain Context

### Emergency Management System
This constants module supports the comprehensive emergency management system within 현장통:
- **Critical Safety Infrastructure**: Core components for workplace emergency response
- **Real-Time Coordination**: Enable rapid response and personnel tracking
- **Regulatory Compliance**: Support safety regulations and incident documentation
- **Multi-Organization Response**: Coordinate between contractors, partner companies, and workplace management

### Operational Requirements
- **High Availability**: Constants support 24/7 emergency response capabilities
- **Performance Critical**: Optimized queries essential for emergency situations
- **Audit Requirements**: Complete field selection for regulatory compliance
- **Mobile Optimization**: Field selections optimized for mobile emergency applications

### Integration Ecosystem
- **FCM Notifications**: Emergency alerts pushed to all personnel mobile devices
- **GPS Tracking**: Real-time location monitoring during evacuations
- **WebSocket Updates**: Live emergency status updates to control systems
- **External Integrations**: Support for emergency service notifications and compliance reporting

This constants module ensures that the emergency siren system operates efficiently and reliably during critical safety situations, providing the necessary data optimization for rapid emergency response in construction environments.