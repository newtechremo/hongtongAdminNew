# Emergency Sirens Responses Documentation

## Component Overview

The `responses` component defines comprehensive API response structures for the emergency sirens domain, providing standardized data contracts for REST API endpoints and WebSocket communications. These response types ensure consistent data formatting across emergency siren operations, escape target management, and real-time evacuation tracking.

**Location**: `./src/handler/emergency-sirens/responses/`  
**Type**: API Response Definition Component  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Emergency Sirens (비상사이렌) - Safety Management

## Architecture

### Component Structure
```
responses/
├── emergency-sirens.success.response.ts
├── escape-target.success.response.ts  
├── find-emergency-sirens.success.response.ts
└── point.success.response.ts
```

### Dependencies

#### Internal Dependencies
- `@nestjs/swagger` - API documentation decorators
- `../../../base/remoBaseEntity` - Base entity structures
- `../../../base/responseBaseClass` - MongoDB response base classes
- `../../../base/pageNation` - Pagination utilities
- `../schemas/` - MongoDB schema types
- `../dto/` - Data transfer objects
- `../enum/` - Emergency siren enumerations
- `../../message-gate-way/responses/` - WebSocket response base classes

#### External Dependencies
- `@nestjs/swagger` - OpenAPI documentation support

## Core Implementation

### 1. Emergency Sirens Success Responses

**File**: `emergency-sirens.success.response.ts`

#### EmergencySirenSettingDefaultSuccessResponse
The foundational response type for emergency siren configuration data.

```typescript
class EmergencySirenSettingDefaultSuccessResponse extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  contractorUUID: string;                    // 시공사 UUID
  tongPlaceUUID: string;                     // 현장 UUID
  emergencyShelter: string;                  // 대피 집결 장소 이름
  emergencyShelterCoordinates: PointBaseDto | null;  // 집결 장소 좌표
  possibleInitiateStartedAt: Date;           // 발동 가능 시작 시간
  possibleInitiateEndedAt: Date;             // 발동 가능 마감 시간
  initiateMode: EmergencySettingsMode;       // 발동 모드
  initiateModeNumber: number;                // 발동 모드 인덱스
  images: FileEmergencySirenSuccessResponse[]; // 이미지 파일 목록
  removeImages: FileEmergencySirenSuccessResponse[]; // 삭제된 이미지 목록
}
```

**Key Features:**
- **Geospatial Support**: Uses WGS84 coordinate system with Point geometry
- **Time Zone Handling**: UTC-0 storage with timezone locale support
- **File Management**: Includes both active and deleted image references
- **Mode Configuration**: Enumerated emergency initiation modes with numeric indexing

#### EmergencySirenDocumentSuccessResponse
Core emergency siren incident data structure.

```typescript
class EmergencySirenDocumentSuccessResponse {
  contractorUUID: string;                    // 시공사 UUID (optional)
  tongPlaceUUID: string;                     // 현장 UUID
  initiatorUUID: string;                     // 발동자 UUID
  initiatorPermissionProfileUUID: string;    // 발동자 권한 프로필 UUID
  initiatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
  accidentLocationDescription?: string;       // 사고 위치 설명
  accidentLocation?: PointDocument;          // 사고 위치 좌표
  accidentStateName: string;                 // 사고 진행 상태명
  accidentStateState: number;                // 사고 진행 상태 번호
  situationTerminatorUUID?: string;          // 상황 종료자 UUID
  situationTerminatorPermissionProfileUUID?: string;
  situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  initiatedAtLocal: Date;                    // 발동시간 (타임존 적용)
  initiatedAtUTC: Date;                      // 발동시간 (UTC)
  terminatedAtLocal?: Date;                  // 종료시간 (타임존 적용)  
  terminatedAtUTC?: Date;                    // 종료시간 (UTC)
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

**Key Features:**
- **Lifecycle Tracking**: Complete incident lifecycle from initiation to termination
- **Permission Integration**: Links to permission profile system for authorization
- **Dual Timezone**: Maintains both local and UTC timestamps
- **Geolocation**: Optional accident location with coordinate data
- **Audit Trail**: Full audit trail with creator and terminator identification

#### Composite Response Types

##### CreateEmergencySirenSuccessResponse
```typescript
class CreateEmergencySirenSuccessResponse {
  emergencySirenDocument: EmergencySirenDocumentSuccessResponse;
  emergencySirenSetting: EmergencySirenSettingDefaultSuccessResponse;
  escapeTargetCount: number;                 // 생성된 대피자 명단 인원수
}
```

##### DeActivateEmergencySirenSuccessResponse
```typescript
class DeActivateEmergencySirenSuccessResponse {
  emergencySirenDocument: EmergencySirenDocumentSuccessResponse;
  escapeTargetCount: number;                 // 대피자 명단 인원수
}
```

##### EmergencySirenSocketDefaultResponse
```typescript
class EmergencySirenSocketDefaultResponse extends RemoSocketBaseSuccessResponse {
  emergencySiren: EmergencySirenDocumentSuccessResponse;
}
```

### 2. Escape Target Success Responses

**File**: `escape-target.success.response.ts`

#### EscapeTargetSuccessBaseResponse
Comprehensive escape target individual data.

```typescript
class EscapeTargetSuccessBaseResponse extends MongoDBModelBaseResponse {
  contractorUUID?: string;                   // 시공사 UUID
  partnerCompanyUUID?: string;               // 협력사 UUID
  tongPlaceUUID: string;                     // 현장 UUID
  emergencySiren: CreateEmergencySirenSuccessResponse | string;
  userUUID: string;                          // 대피 대상자 UUID
  phone: string;                             // 전화번호
  userName: string;                          // 이름
  jobTitle: string;                          // 직책직종
  affiliatedCompany: string;                 // 소속 회사
  role: string;                              // 권한 역할
  permissionProfileUUID: string;             // 권한 프로필 UUID
  permissionProfileType: PermissionProfileAndAttendanceInfoType;
  locationHistory: [PointMongoBaseResponse]; // 위치 이력
  attendanceAtLocal: Date;                   // 출근시간 (타임존 적용)
  attendanceAtUTC: Date;                     // 출근시간 (UTC)
  isEscape: boolean;                         // 대피 완료 여부
  escapedAtLocal?: Date;                     // 대피 완료 시간 (타임존)
  escapedAtUTC?: Date;                       // 대피 완료 시간 (UTC)
}
```

**Key Features:**
- **Organization Flexibility**: Supports both contractor and partner company scenarios
- **Location Tracking**: Historical location data for evacuation route analysis
- **Evacuation Status**: Boolean flag with timestamp tracking for completion
- **Permission Integration**: Links to comprehensive permission system
- **Attendance Context**: Correlates with daily attendance data

#### Specialized Response Types

##### EscapeTargetItemResponseForList
```typescript
class EscapeTargetItemResponseForList extends OmitType(
  EscapeTargetSuccessBaseResponse,
  ['permissionProfileType', 'permissionProfileUUID', 'locationHistory', 
   'escapedAtLocal', 'escapedAtUTC', 'createdAt', 'updatedAt', 'deletedAt',
   'attendanceAtUTC', 'attendanceAtLocal']
) {}
```
- **Purpose**: Optimized for list views with reduced data payload
- **Performance**: Omits detailed fields not needed in list contexts

##### API vs Socket Response Variants
```typescript
class GetEscapeTargetUsersSocketSuccessResponse extends RemoSocketBaseSuccessResponse {
  targetUsers: EscapeTargetItemResponseForList[];
}

class GetEscapeTargetUsersAPISuccessResponse extends OmitType(
  GetEscapeTargetUsersSocketSuccessResponse,
  ['message']
) {}
```
- **Pattern**: Socket responses include message field, API responses exclude it
- **Consistency**: Maintains same data structure across communication methods

##### Organization-Specific Response
```typescript
class GetEscapeTargetUsersSpecificOrgAPISuccessResponse extends OmitType(
  GetEscapeTargetUsersSocketSuccessResponse,
  ['message']
) {
  totalCount: number;                        // 대피 대상자 수
  isEscapedCount: number;                    // 대피자 수
  isNotEscapedCount: number;                 // 미대피자 수
}
```
- **Statistics**: Adds evacuation progress metrics
- **Organization Scope**: Provides counts specific to organization context

### 3. Find Emergency Sirens Responses

**File**: `find-emergency-sirens.success.response.ts`

#### EmergencySirenSuccessBaseResponse
Base emergency siren data for search results.

```typescript
class EmergencySirenSuccessBaseResponse extends MongoDBModelBaseResponse {
  contractorUUID?: string;
  tongPlaceUUID: string;
  initiatorUUID: string;
  initiatorPermissionProfileUUID: string;
  initiatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
  accidentLocationDescription?: string;
  accidentLocation?: PointDocument;
  accidentStateName: string;
  accidentState: number;
  situationTerminatorUUID?: string;
  situationTerminatorPermissionProfileUUID?: string;
  situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  initiatedAtLocal: Date;
  initiatedAtUTC: Date;
  terminatedAtLocal?: Date;
  terminatedAtUTC?: Date;
  deletedAt?: Date | null;
}
```

#### Enhanced Response Types

##### EmergencySirenMappingUUIDDataResponse
```typescript
class EmergencySirenMappingUUIDDataResponse extends EmergencySirenSuccessBaseResponse {
  tongPlaceName: string;                     // 현장명
  initiatorName?: string;                    // 발동자 이름
  initiatorPhone?: string;                   // 발동자 전화번호
  initiatorJobTitle?: string;                // 발동자 직책
  initiatorAffiliatedCompany?: string;       // 발동자 소속
  situationTerminatorName?: string;          // 종료자 이름
  situationTerminatorPhone?: string;         // 종료자 전화번호
  situationTerminatorJobTitle?: string;      // 종료자 직책
  situationTerminatorAffiliatedCompany?: string; // 종료자 소속
}
```
- **UUID Resolution**: Converts UUIDs to human-readable names and details
- **Display Ready**: Prepared for frontend display with resolved references

##### FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse
```typescript
class FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse 
  extends FindEmergencySirenSuccessBaseResponse {
  totalTargetCount: number;                  // 총 대상자 수
  evacueeCount: number;                      // 대피완료자 수
  NonEvacueeCount: number;                   // 대피 미완료자 수
}
```
- **Aggregated Data**: Includes evacuation statistics with base siren data
- **Performance**: Pre-computed counts to avoid real-time aggregation

##### Specialized View Responses
```typescript
class GetEmergencySirenForStateResponse extends PickType(
  EmergencySirenSuccessBaseResponse,
  ['_id', 'contractorUUID', 'tongPlaceUUID', 'accidentStateName', 
   'accidentState', 'createdAt', 'updatedAt', 'deletedAt']
) {}

class GetEmergencySirenForFirstCheckResponse extends PickType(
  EmergencySirenMappingUUIDDataResponse,
  ['_id', 'contractorUUID', 'tongPlaceUUID', 'tongPlaceName', 
   'initiatorName', 'initiatorPhone', 'initiatorJobTitle', 
   'initiatorAffiliatedCompany', 'initiatorUUID', 
   'initiatorPermissionProfileUUID', 'initiatorPermissionProfileType',
   'accidentStateName', 'accidentState', 'accidentLocation',
   'accidentLocationDescription', 'createdAt', 'updatedAt', 'deletedAt']
) {}
```
- **Purpose-Built**: Optimized responses for specific UI views
- **Minimal Data**: Only includes fields needed for particular use cases

### 4. Point Success Response

**File**: `point.success.response.ts`

#### PointMongoBaseResponse
```typescript
class PointMongoBaseResponse {
  type: 'Point';                             // GeoJSON 타입
  coordinates: number[];                     // [longitude, latitude]
}
```
- **GeoJSON Standard**: Follows GeoJSON Point format specification
- **Coordinate Order**: Longitude first, latitude second (GeoJSON standard)
- **MongoDB Compatibility**: Direct compatibility with MongoDB geospatial operations

## API Integration Patterns

### REST API Response Patterns
```typescript
// GET /emergency-sirens/{id} 
→ FindEmergencySirenSuccessBaseResponse

// POST /emergency-sirens
→ CreateEmergencySirenSuccessResponse  

// PUT /emergency-sirens/{id}/deactivate
→ DeActivateEmergencySirenSuccessResponse

// GET /emergency-sirens/{id}/escape-targets
→ GetEscapeTargetUsersSpecificOrgAPISuccessResponse
```

### WebSocket Response Patterns
```typescript
// Socket event: 'emergency-siren-created'
→ EmergencySirenSocketDefaultResponse

// Socket event: 'escape-target-updated'  
→ BroadCastSingleEscapeTargetUsersSuccessResponse

// Socket event: 'evacuation-status-changed'
→ BroadCastIsEscapeSingleEscapeTargetUsersSuccessResponse
```

### Response Optimization Strategies

#### Data Reduction for Lists
- Use `OmitType` to remove unnecessary fields for list views
- Provide separate detail and summary response types
- Pre-compute aggregation data to avoid real-time calculations

#### UUID Resolution
- Resolve UUIDs to human-readable names in display responses
- Maintain both raw UUID and resolved name versions
- Optimize database queries for resolved data

#### Timezone Handling
- Provide both local timezone and UTC versions of timestamps
- Use consistent timezone handling across all date fields
- Support client-side timezone conversion

## Technical Specifications

### Swagger Documentation Integration
All response types include comprehensive `@ApiProperty` decorators with:
- Korean language descriptions for business context
- Enum value tables using GFM (GitHub Flavored Markdown)
- Required/optional field specifications
- Nullable field handling
- Type references for complex nested objects

### TypeScript Type Safety
- Generic type parameters for flexible payload types
- Inheritance hierarchies for code reuse
- Utility types (`OmitType`, `PickType`) for response optimization
- Strict typing for all nested objects and arrays

### MongoDB Integration
- Direct compatibility with MongoDB document structures
- Support for geospatial data types (Point)
- Aggregation pipeline result mapping
- Efficient cursor-based pagination support

## Usage Examples

### Creating Emergency Siren Response
```typescript
const response: CreateEmergencySirenSuccessResponse = {
  emergencySirenDocument: {
    contractorUUID: "contractor-123",
    tongPlaceUUID: "tongplace-456", 
    initiatorUUID: "user-789",
    accidentStateName: "진행중",
    accidentState: 1,
    initiatedAtLocal: new Date(),
    initiatedAtUTC: new Date(),
    // ... other fields
  },
  emergencySirenSetting: {
    emergencyShelter: "건물 A 앞 광장",
    emergencyShelterCoordinates: {
      type: 'Point',
      coordinates: [126.9780, 37.5665]
    },
    // ... other settings
  },
  escapeTargetCount: 45
};
```

### WebSocket Event Response
```typescript
const socketResponse: EmergencySirenSocketDefaultResponse = {
  message: "Emergency siren activated",
  emergencySiren: emergencySirenDocumentData
};
```

### Escape Target List Response
```typescript
const listResponse: GetEscapeTargetUsersSpecificOrgAPISuccessResponse = {
  targetUsers: [
    {
      userUUID: "user-123",
      userName: "김철수",
      phone: "010-1234-5678",
      jobTitle: "안전관리자",
      affiliatedCompany: "ABC건설",
      isEscape: false
    }
  ],
  totalCount: 50,
  isEscapedCount: 35,
  isNotEscapedCount: 15
};
```

## Reconstruction Guidelines

### Dependencies Installation
```bash
npm install @nestjs/swagger
npm install class-transformer class-validator
```

### Response Structure Creation
1. **Base Responses**: Start with base entity response structures
2. **Domain Responses**: Add emergency-siren-specific fields
3. **Composite Responses**: Combine related data for complete responses
4. **Optimized Variants**: Create list and detail view optimizations

### Swagger Documentation
1. **Field Descriptions**: Add Korean descriptions for business context
2. **Enum Tables**: Use `generateGFMTable` for enum documentation
3. **Type References**: Use `type: () => ClassName` for circular references
4. **Examples**: Provide clear example values

### TypeScript Best Practices
1. **Inheritance**: Use base classes for common fields
2. **Utility Types**: Leverage `OmitType` and `PickType` for variants
3. **Optional Fields**: Proper handling of optional vs required fields
4. **Generic Types**: Use generics for flexible response structures

## Security Considerations

### Data Exposure Control
- Separate internal and external response types
- Remove sensitive fields in public API responses
- UUID-based identification to prevent data leakage

### Response Validation
- Strict TypeScript typing prevents malformed responses
- Swagger documentation enforces API contracts
- Response transformation ensures consistent formatting

---

These response definitions form the backbone of the emergency sirens API, providing type-safe, well-documented, and optimized data structures for critical safety operations in construction site management.