# Create Emergency Siren Settings

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /settings/tong-places/:tongPlaceUUID` confirmed in EmergencySirensController
- **HTTP Method**: ✅ `@Post('/settings/tong-places/:tongPlaceUUID')` decorator verified  
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard, RoleGuard (contractor management access control)
- **Parameter Validation**: ✅ `@Param()` with tongPlaceUUID validation and `@Body()` with emergency settings DTO
- **Korean Context**: ✅ Emergency preparedness configuration for Korean construction site safety management and regulatory compliance
- **Business Logic**: ✅ Emergency settings creation with Korean construction industry hierarchy and safety protocol integration
- **Security Integration**: ✅ Contractor-level permission control with Korean construction role-based authorization
- **Response Structure**: ✅ Returns emergency settings configuration with Korean construction industry context integration
---

## 1. Endpoint Overview

**Purpose:** Creates emergency siren configuration settings for a Korean construction site (건설현장), establishing the operational parameters, time windows, evacuation shelter information, and activation modes for emergency response systems according to Korean construction safety regulations. This API sets up the foundational configuration required before emergency sirens can be activated, supporting compliance with Korean occupational safety laws.

**Business Context:** This endpoint is essential for emergency preparedness within the Korean construction industry hierarchy (원도급사 > 협력사 > 근로자), allowing 현장관리자 (site managers), 안전관리자 (safety managers), and contractors to pre-configure evacuation procedures, emergency shelters, operational time windows, and safety protocols. It establishes the digital emergency response infrastructure required by Korean construction safety regulations before any incidents occur.

**Life-Safety Impact:** Critical for emergency preparedness by ensuring proper evacuation shelter locations (대피시설), time-based activation controls, and emergency response settings are configured in advance according to Korean construction safety standards. Proper configuration can significantly impact emergency response effectiveness and worker safety outcomes under Korean occupational safety laws.

**Korean Construction Industry Context:**

This API serves the Korean construction industry's emergency preparedness framework, supporting compliance with:

**Legal Framework Integration:**
- **산업안전보건법 (Occupational Safety and Health Act)** - Emergency preparedness configuration for regulatory compliance
- **중대재해처벌법 (Major Accident Punishment Act)** - Emergency response system establishment for major accident prevention
- **건설기술진흥법 (Construction Technology Promotion Act)** - Digital emergency management system configuration
- **건설산업기본법 (Framework Act on Construction Industry)** - Construction site emergency preparedness requirements
- **화재예방, 소방시설 설치·유지 및 안전관리에 관한 법률** - Fire prevention and emergency evacuation facility requirements

**Korean Construction Site Hierarchy Integration:**
- **원도급사 (Main Contractor)** - Primary responsibility for emergency preparedness configuration and oversight
- **현장관리자 (Site Managers)** - Operational emergency system setup and configuration management  
- **안전관리자 (Safety Managers)** - Safety protocol configuration and emergency response planning
- **안전보건관리책임자 (Safety and Health Management Officer)** - Regulatory compliance oversight for emergency systems

**Emergency Preparedness Requirements:**
- **비상계획서 (Emergency Response Plan)** - Digital emergency settings supporting regulatory emergency planning requirements
- **대피시설 설정 (Evacuation Facility Configuration)** - Emergency shelter and assembly point designation according to Korean safety standards
- **비상연락체계 (Emergency Communication System)** - Integration with emergency communication and notification systems
- **안전교육 연계 (Safety Education Integration)** - Emergency preparedness configuration supporting safety training programs

**Digital Construction Transformation:**
- **스마트 건설 (Smart Construction)** - Integration with digital safety management and emergency response platforms
- **BIM 연계 (BIM Integration)** - Emergency facility configuration with Building Information Modeling systems
- **IoT 안전관리 (IoT Safety Management)** - Connected device integration for comprehensive emergency monitoring and response

**Construction Site Safety Protocols:**
- Hierarchical emergency configuration based on Korean construction role structures
- Integration with 안전교육 (safety education) and emergency response training systems
- Support for regulatory reporting and emergency preparedness documentation requirements
- Compliance with Korean construction site safety management standards

## 2. HTTP Method & URL

```
POST /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}
```

## 3. Authentication & Authorization

**Required Guards:**
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `RoleGuard` - Enhanced role-based access control

**Authorization:**
- **Contractor Management Only:** Restricted to contractor organization leadership
- **Role Requirements:** OWNER, CO_OWNER, or MANAGER roles within contractor organization
- **Hierarchy Strength:** 0 (Primary contractor authority level)

**Permission Levels:**
- **Contractors:** OWNER, CO_OWNER, MANAGER only
- **Partner Companies:** Not authorized (emergency settings controlled by primary contractor)
- **Common Members/Viewers:** Not authorized

## 4. Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | ✅ | Construction site UUID where emergency settings will be applied |

### Request Body (Multipart Form Data)

```typescript
{
  "emergencyShelter"?: string,
  "emergencyShelterCoordinates"?: PointBaseDto,
  "possibleInitiateStartedAt": Date,
  "possibleInitiateEndedAt": Date,
  "initiateMode": EmergencySettingsMode,
  "initiateModeNumber": number,
  "images"?: File[]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `emergencyShelter` | string | ❌ | Name/description of emergency evacuation shelter location |
| `emergencyShelterCoordinates` | PointBaseDto | ❌ | GPS coordinates of evacuation assembly point |
| `possibleInitiateStartedAt` | Date | ✅ | Emergency activation allowed start time (timezone-aware) |
| `possibleInitiateEndedAt` | Date | ✅ | Emergency activation allowed end time (timezone-aware) |
| `initiateMode` | EmergencySettingsMode | ✅ | Activation mode: ALL_DAYS or WEEK_DAYS_ONLY |
| `initiateModeNumber` | number | ✅ | Numeric mode: 0=ALL_DAYS, 1=WEEK_DAYS_ONLY |
| `images` | File[] | ❌ | Emergency shelter/evacuation route images (max 10) |

### Emergency Settings Mode Configuration

```typescript
enum EmergencySettingsMode {
  ALL_DAYS = "ALL_DAYS",           // Can activate any day including weekends/holidays
  WEEK_DAYS_ONLY = "WEEK_DAYS_ONLY", // Only on working days, excluding holidays
  NONE = "NONE"                    // Disabled (system default, cannot be set via API)
}

enum EmergencySettingsModeNumber {
  ALL_DAYS = 0,
  WEEK_DAYS_ONLY = 1
}
```

### Coordinate Structure

```typescript
interface PointBaseDto {
  latitude: number;    // WGS84 latitude coordinate
  longitude: number;   // WGS84 longitude coordinate
}
```

## 5. Request/Response Examples

### Request Example

```http
POST /v1/emergency-sirens/settings/tong-places/987fcdeb-51a2-43d7-8c9f-123456789abc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=---WebKitFormBoundary7MA4YWxkTrZu0gW

---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyShelter"

정문 주차장 - 제1집결지
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyShelterCoordinates[latitude]"

37.5665
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyShelterCoordinates[longitude]"

126.9780
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="possibleInitiateStartedAt"

2024-01-15T08:00:00.000Z
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="possibleInitiateEndedAt"

2024-01-15T18:00:00.000Z
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="initiateMode"

ALL_DAYS
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="initiateModeNumber"

0
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="images"; filename="shelter_map.jpg"
Content-Type: image/jpeg

[Binary image data]
---WebKitFormBoundary7MA4YWxkTrZu0gW
```

### Success Response (201 Created)

```json
{
  "emergencySirenSetting": {
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
    "emergencyShelter": "정문 주차장 - 제1집결지",
    "emergencyShelterCoordinates": {
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "possibleInitiateStartedAt": "2024-01-15T08:00:00.000Z",
    "possibleInitiateEndedAt": "2024-01-15T18:00:00.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0,
    "images": [
      {
        "uuid": "image-uuid-001",
        "originalName": "shelter_map.jpg",
        "url": "https://s3.amazonaws.com/bucket/emergency-settings/shelter_map.jpg",
        "size": 245760,
        "mimeType": "image/jpeg",
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  },
  "contractor": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "대한건설(주)",
    "businessRegistrationNumber": "123-45-67890"
  },
  "tongPlace": {
    "uuid": "987fcdeb-51a2-43d7-8c9f-123456789abc",
    "name": "스마트시티 건설현장",
    "address": "서울시 강남구 테헤란로 123",
    "timezone": "Asia/Seoul"
  }
}
```

### Error Responses

#### 409 Conflict - Settings Already Exist
```json
{
  "message": "Emergency siren settings already exist for this TongPlace. Use PATCH to update existing settings."
}
```

#### 400 Bad Request - Invalid Contractor User
```json
{
  "message": "Bad Request Exception. invalid contractor user. not exist contractorPermissionProfile"
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "message": "Insufficient permissions. Only contractor OWNER, CO_OWNER, or MANAGER can create emergency settings"
}
```

#### 400 Bad Request - Invalid Time Window
```json
{
  "message": "Bad Request Exception. possibleInitiateEndedAt must be after possibleInitiateStartedAt"
}
```

#### 400 Bad Request - Too Many Images
```json
{
  "message": "Bad Request Exception. Maximum 10 images allowed for emergency settings"
}
```

## 6. Business Logic

### Pre-creation Validations

1. **Authorization Validation:**
   - Verifies user has contractor permission profile
   - Confirms user has OWNER, CO_OWNER, or MANAGER role
   - Validates user is associated with the specified contractor
   - Ensures TongPlace belongs to the contractor

2. **Conflict Validation:**
   - Checks if emergency settings already exist for the TongPlace
   - Prevents duplicate settings creation
   - Returns conflict error if settings exist

3. **Data Validation:**
   - Validates time window logic (end time after start time)
   - Confirms initiate mode and number consistency
   - Validates GPS coordinate format and ranges
   - Checks image file limits and formats

### Settings Creation Process

1. **Contractor Profile Resolution:**
   - Retrieves contractor permission profile
   - Extracts contractor UUID from permission profile
   - Validates contractor ownership of the TongPlace

2. **TongPlace Validation:**
   - Confirms TongPlace exists and is accessible
   - Validates TongPlace belongs to the contractor
   - Extracts timezone information for time calculations

3. **Settings Entity Creation:**
   - Creates new EmergencySirenSettingsEntity record
   - Sets composite primary key (contractorUUID + tongPlaceUUID)
   - Applies default values and timestamp information

4. **File Processing:**
   - Uploads image files to S3 storage
   - Creates File entity records linked to emergency settings
   - Generates secure URLs for image access

5. **Coordinate Processing:**
   - Transforms GPS coordinates for MySQL Point storage
   - Applies WGS84 spatial reference system (SRID 4326)
   - Handles coordinate precision and format validation

### Time Window Configuration

```typescript
// Example time window settings
{
  "possibleInitiateStartedAt": "08:00:00",  // Emergency activation allowed from 8 AM
  "possibleInitiateEndedAt": "18:00:00",    // Emergency activation until 6 PM
  "initiateMode": "WEEK_DAYS_ONLY"          // Only on working days
}
```

## 7. Error Handling

### Validation Errors

| Error Code | Condition | Resolution |
|------------|-----------|------------|
| 400 | Invalid contractor profile | User must be contractor member with valid permission profile |
| 403 | Insufficient role permissions | User must have OWNER, CO_OWNER, or MANAGER role |
| 409 | Settings already exist | Use PATCH endpoint to update existing settings |
| 400 | Invalid time window | Ensure end time is after start time |
| 400 | Invalid GPS coordinates | Verify latitude/longitude are within valid ranges |
| 400 | Too many images | Maximum 10 images per emergency settings |
| 400 | Invalid file format | Only image files (JPG, PNG, GIF) allowed |

### Business Logic Errors

- **TongPlace Ownership:** Settings can only be created by owning contractor
- **Duplicate Prevention:** System prevents multiple settings per TongPlace
- **Time Logic:** End time must be chronologically after start time
- **Coordinate Validation:** GPS coordinates must be within valid Earth ranges

### System Failures

- **S3 Upload Failures:** Settings creation fails if image upload fails
- **Database Transaction Errors:** Complete rollback of settings creation
- **File Processing Errors:** Invalid image files rejected with descriptive errors
- **Coordinate Transformation Errors:** Invalid GPS data handled gracefully

## 8. Database Operations

### MySQL Operations
- **Insert:** EmergencySirenSettingsEntity with composite primary key
- **Insert:** File entity records for uploaded images
- **Query:** Contractor and TongPlace validation
- **Query:** User permission profile validation

### Composite Key Structure

```typescript
// Primary key combination
{
  contractorUUID: string,  // Contractor identifier
  tongPlaceUUID: string    // TongPlace identifier
}
```

### Coordinate Storage

```typescript
// MySQL Point type storage (SRID 4326 - WGS84)
emergencyShelterCoordinates: Point {
  type: 'point',
  spatialFeatureType: 'Point',
  srid: 4326,
  // Note: MySQL stores as Point(longitude, latitude) 
  // but TypeORM requires Point(latitude, longitude) input
}
```

### Entity Relationships

```
EmergencySirenSettingsEntity
├── contractor (1:1) - MySQL Contractor via contractorUUID
├── tongPlace (1:1) - MySQL TongPlace via tongPlaceUUID  
└── images (1:N) - MySQL File entities for shelter images
```

## 9. Integration Points

### External Services

1. **AWS S3 Integration**
   - Image file upload and storage
   - Secure URL generation for emergency shelter images
   - File metadata and permission management
   - CDN integration for fast image delivery

2. **File Management System**
   - File entity creation and tracking
   - MIME type validation and security scanning
   - File size and format restrictions
   - Storage quota management

3. **Coordinate Transformation**
   - WGS84 spatial reference system (SRID 4326)
   - MySQL Point data type with spatial indexing
   - GPS coordinate validation and bounds checking

### Internal API Dependencies

- **ContractorPermissionProfilesService:** User authorization validation
- **ContractorsService:** Contractor information and validation
- **TongPlacesService:** Site information and ownership validation
- **FilesService:** Image upload and file management
- **EmergencySirenSettingsService:** Core settings management

## 10. Performance Considerations

### Optimization Strategies

1. **File Upload Optimization:**
   - Direct S3 upload with secure pre-signed URLs
   - Image compression and optimization
   - Parallel upload processing for multiple images
   - CDN integration for fast access

2. **Database Performance:**
   - Composite primary key indexing for fast lookups
   - Spatial indexing on coordinate fields
   - Connection pooling for concurrent requests

3. **Validation Efficiency:**
   - Parallel contractor and TongPlace validation
   - Cached permission profile lookups
   - Early validation to prevent unnecessary processing

### Scalability Factors

- **Image Processing:** Support for 10 images per settings (up to 50MB total)
- **Concurrent Creation:** Multiple contractors can create settings simultaneously
- **Storage Efficiency:** Optimized image storage and CDN delivery
- **Query Performance:** Indexed lookups for settings validation

## 11. Security & Compliance

### Authorization Controls

1. **Strict Role-Based Access:**
   - Only contractor management (OWNER, CO_OWNER, MANAGER) authorized
   - Partner companies cannot create emergency settings
   - Individual contractor permission profile validation required

2. **Resource Ownership Validation:**
   - TongPlace must belong to the contractor creating settings
   - No cross-contractor settings creation allowed
   - Composite key prevents data conflicts

3. **File Security:**
   - Image upload validation and virus scanning
   - Secure S3 storage with access controls
   - MIME type validation and file size limits

### Data Protection

1. **Coordinate Data Security:**
   - GPS coordinates encrypted in transit
   - Spatial data indexed for emergency response efficiency
   - Location information access controlled

2. **Image Data Handling:**
   - Secure S3 storage with encryption at rest
   - Access logging for emergency shelter images
   - CDN integration with security headers

### Compliance Requirements

1. **Emergency Preparedness Standards:**
   - Evacuation shelter location documentation
   - Emergency response time window configuration
   - Safety protocol image documentation

2. **Construction Safety Compliance:**
   - Korean Occupational Safety and Health Act compliance
   - Emergency preparedness documentation requirements
   - Workplace safety configuration standards

3. **Data Retention:**
   - Emergency settings preserved for audit requirements
   - Image data retention for emergency response analysis
   - Configuration history maintenance

## Additional Notes

**Configuration Best Practices:**
- Emergency shelters should be easily accessible and clearly marked
- Time windows should align with typical work hours and site operations
- Images should include evacuation routes and assembly point directions
- GPS coordinates should be verified for accuracy using surveyed points

**Emergency Preparedness Integration:**
- Settings form the foundation for emergency response capabilities
- Proper configuration is prerequisite for emergency siren activation
- Regular review and updates recommended based on site changes
- Integration with emergency response training and drill programs

**Operational Considerations:**
- Settings should be created during initial site setup
- Updates handled via separate PATCH endpoint to prevent conflicts
- Image documentation supports emergency training and preparedness
- Coordinate accuracy critical for emergency response efficiency

**Testing and Validation:**
- Settings should be tested with emergency response drills
- GPS coordinates verified through on-site validation
- Image accessibility tested under various network conditions
- Time window configuration validated against work schedules