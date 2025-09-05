# Update Emergency Siren Settings

## 1. Endpoint Overview

**Purpose:** Updates existing emergency siren configuration settings for a construction site, allowing modification of operational parameters, time windows, evacuation shelter information, activation modes, and supporting images. This API enables ongoing maintenance and updates of emergency response configurations as site conditions change.

**Business Context:** This endpoint supports the ongoing management of emergency preparedness by allowing authorized personnel to update evacuation procedures, modify emergency shelters, adjust operational time windows, and maintain current safety protocols. It ensures emergency configurations remain accurate and effective as construction sites evolve.

**Life-Safety Impact:** Critical for maintaining current and accurate emergency response configurations. Outdated or incorrect emergency settings can significantly compromise response effectiveness and worker safety. Regular updates ensure emergency procedures remain aligned with current site conditions and safety requirements.

## 2. HTTP Method & URL

```
PATCH /v1/emergency-sirens/settings/{tongPlaceUUID}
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
| `tongPlaceUUID` | string (UUID) | ✅ | Construction site UUID where emergency settings will be updated |

### Request Body (Multipart Form Data)

```typescript
{
  "emergencyShelter"?: string,
  "emergencyShelterCoordinates"?: PointBaseDto | null,
  "possibleInitiateStartedAt"?: Date,
  "possibleInitiateEndedAt"?: Date,
  "initiateMode"?: EmergencySettingsMode,
  "initiateModeNumber"?: number,
  "images"?: File[],
  "removeImageFileUUIDList"?: string[]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `emergencyShelter` | string | ❌ | Updated name/description of emergency evacuation shelter |
| `emergencyShelterCoordinates` | PointBaseDto \| null | ❌ | Updated GPS coordinates (null to remove coordinates) |
| `possibleInitiateStartedAt` | Date | ❌ | Updated emergency activation start time (timezone-aware) |
| `possibleInitiateEndedAt` | Date | ❌ | Updated emergency activation end time (timezone-aware) |
| `initiateMode` | EmergencySettingsMode | ❌ | Updated activation mode: ALL_DAYS or WEEK_DAYS_ONLY |
| `initiateModeNumber` | number | ❌ | Updated numeric mode: 0=ALL_DAYS, 1=WEEK_DAYS_ONLY |
| `images` | File[] | ❌ | New emergency shelter/evacuation route images to add |
| `removeImageFileUUIDList` | string[] | ❌ | UUIDs of existing images to remove |

### Update vs. Remove Logic

```typescript
// Partial update semantics
{
  "emergencyShelter": "New Shelter Name",        // Updates shelter name
  "emergencyShelterCoordinates": null,           // Removes coordinates (explicit null)
  "possibleInitiateStartedAt": "09:00:00",       // Updates start time
  "images": [newFile1, newFile2],                // Adds new images
  "removeImageFileUUIDList": ["uuid1", "uuid2"] // Removes specified images
}
```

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

## 5. Request/Response Examples

### Request Example - Comprehensive Update

```http
PATCH /v1/emergency-sirens/settings/987fcdeb-51a2-43d7-8c9f-123456789abc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=---WebKitFormBoundary7MA4YWxkTrZu0gW

---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyShelter"

후문 주차장 - 제2집결지 (업데이트됨)
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyShelterCoordinates[latitude]"

37.5670
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyShelterCoordinates[longitude]"

126.9785
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="possibleInitiateStartedAt"

2024-01-15T07:30:00.000Z
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="possibleInitiateEndedAt"

2024-01-15T19:00:00.000Z
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="initiateMode"

WEEK_DAYS_ONLY
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="initiateModeNumber"

1
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="removeImageFileUUIDList[]"

image-uuid-old-001
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="removeImageFileUUIDList[]"

image-uuid-old-002
---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="images"; filename="updated_shelter_map.jpg"
Content-Type: image/jpeg

[Binary image data]
---WebKitFormBoundary7MA4YWxkTrZu0gW
```

### Request Example - Minimal Update

```http
PATCH /v1/emergency-sirens/settings/987fcdeb-51a2-43d7-8c9f-123456789abc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=---WebKitFormBoundary7MA4YWxkTrZu0gW

---WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="possibleInitiateEndedAt"

2024-01-15T20:00:00.000Z
---WebKitFormBoundary7MA4YWxkTrZu0gW
```

### Success Response (201 Created)

```json
{
  "emergencySirenSetting": {
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
    "tongPlaceUUID": "987fcdeb-51a2-43d7-8c9f-123456789abc",
    "emergencyShelter": "후문 주차장 - 제2집결지 (업데이트됨)",
    "emergencyShelterCoordinates": {
      "latitude": 37.5670,
      "longitude": 126.9785
    },
    "possibleInitiateStartedAt": "2024-01-15T07:30:00.000Z",
    "possibleInitiateEndedAt": "2024-01-15T19:00:00.000Z",
    "initiateMode": "WEEK_DAYS_ONLY",
    "initiateModeNumber": 1,
    "images": [
      {
        "uuid": "image-uuid-new-001",
        "originalName": "updated_shelter_map.jpg",
        "url": "https://s3.amazonaws.com/bucket/emergency-settings/updated_shelter_map.jpg",
        "size": 356812,
        "mimeType": "image/jpeg",
        "createdAt": "2024-01-15T11:30:00.000Z"
      }
    ],
    "createdAt": "2024-01-10T10:00:00.000Z",
    "updatedAt": "2024-01-15T11:30:00.000Z"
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

#### 404 Not Found - Settings Don't Exist
```json
{
  "message": "Emergency siren settings not found for this TongPlace. Use POST to create settings first."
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
  "message": "Insufficient permissions. Only contractor OWNER, CO_OWNER, or MANAGER can update emergency settings"
}
```

#### 400 Bad Request - Invalid Time Window
```json
{
  "message": "Bad Request Exception. possibleInitiateEndedAt must be after possibleInitiateStartedAt"
}
```

#### 400 Bad Request - Invalid Image UUID
```json
{
  "message": "Bad Request Exception. Image with UUID 'invalid-uuid' not found or not associated with these settings"
}
```

## 6. Business Logic

### Pre-update Validations

1. **Authorization Validation:**
   - Verifies user has contractor permission profile
   - Confirms user has OWNER, CO_OWNER, or MANAGER role
   - Validates user is associated with the contractor that owns the settings
   - Ensures TongPlace belongs to the contractor

2. **Settings Existence Validation:**
   - Confirms emergency settings exist for the TongPlace
   - Returns 404 error if no settings found
   - Prevents creation through update endpoint

3. **Data Validation:**
   - Validates time window logic if both start and end times provided
   - Confirms initiate mode and number consistency if both provided
   - Validates GPS coordinate format and ranges if coordinates provided
   - Checks image file limits and formats for new images

### Settings Update Process

1. **Contractor Profile Resolution:**
   - Retrieves contractor permission profile
   - Validates contractor ownership of existing settings
   - Confirms authorization for settings modification

2. **Existing Settings Retrieval:**
   - Loads current emergency settings from database
   - Validates settings belong to the requesting contractor
   - Prepares baseline for partial updates

3. **Partial Update Application:**
   - Applies only provided fields to existing settings
   - Maintains existing values for unspecified fields
   - Handles null values as explicit removals where appropriate

4. **Image Management:**
   - **Image Removal:** Deletes specified images from S3 and database
   - **Image Addition:** Uploads new images to S3 and creates File entities
   - **Image Validation:** Ensures total image count doesn't exceed limits

5. **Settings Entity Update:**
   - Updates EmergencySirenSettingsEntity with new values
   - Maintains composite primary key (contractorUUID + tongPlaceUUID)
   - Updates modification timestamp

6. **Coordinate Processing:**
   - Handles coordinate updates with MySQL Point transformation
   - Supports explicit null to remove coordinates
   - Applies WGS84 spatial reference system (SRID 4326)

### Image Management Logic

```typescript
// Image update process
if (removeImageFileUUIDList) {
  // Remove specified images
  for (const uuid of removeImageFileUUIDList) {
    await deleteImageFromS3AndDatabase(uuid);
  }
}

if (newImages) {
  // Add new images
  for (const image of newImages) {
    const uploadedFile = await uploadToS3(image);
    await createFileEntity(uploadedFile, emergencySettings);
  }
}

// Validate total image count
const totalImages = existingImages.length - removedCount + addedCount;
if (totalImages > MAX_IMAGES) {
  throw new BadRequestException('Maximum image limit exceeded');
}
```

## 7. Error Handling

### Validation Errors

| Error Code | Condition | Resolution |
|------------|-----------|------------|
| 400 | Invalid contractor profile | User must be contractor member with valid permission profile |
| 403 | Insufficient role permissions | User must have OWNER, CO_OWNER, or MANAGER role |
| 404 | Settings don't exist | Use POST endpoint to create settings first |
| 400 | Invalid time window | Ensure end time is after start time if both provided |
| 400 | Invalid GPS coordinates | Verify latitude/longitude are within valid ranges |
| 400 | Invalid image UUID | Verify image UUIDs exist and belong to these settings |
| 400 | Too many images | Total images (existing + new - removed) must not exceed 10 |
| 400 | Invalid file format | Only image files (JPG, PNG, GIF) allowed |

### Business Logic Errors

- **Settings Ownership:** Only the owning contractor can update settings
- **Partial Update Validation:** Time window validation applies only when both times provided
- **Image Limits:** Total image count validation after additions and removals
- **Coordinate Handling:** Explicit null handling for coordinate removal

### System Failures

- **S3 Operation Failures:** Settings update fails if image operations fail
- **Database Transaction Errors:** Complete rollback of all update operations
- **File Processing Errors:** Invalid image files rejected with descriptive errors
- **Orphan Image Cleanup:** Failed transactions trigger cleanup of uploaded images

## 8. Database Operations

### MySQL Operations
- **Update:** EmergencySirenSettingsEntity with partial field updates
- **Delete:** File entity records for removed images
- **Insert:** File entity records for new images
- **Query:** Contractor and TongPlace validation
- **Query:** Existing settings retrieval and ownership validation

### Update Pattern

```typescript
// Partial update with only provided fields
const updateData: Partial<EmergencySirenSettingsEntity> = {};

if (emergencyShelter !== undefined) {
  updateData.emergencyShelter = emergencyShelter;
}

if (emergencyShelterCoordinates !== undefined) {
  updateData.emergencyShelterCoordinates = emergencyShelterCoordinates;
}

if (possibleInitiateStartedAt !== undefined) {
  updateData.possibleInitiateStartedAt = possibleInitiateStartedAt;
}

// Apply updates
await emergencySirenSettingsRepository.update({
  contractorUUID,
  tongPlaceUUID
}, updateData);
```

### Transaction Management

```typescript
// Transactional update process
await queryRunner.startTransaction();
try {
  // 1. Update settings entity
  await updateEmergencySettings(updateData);
  
  // 2. Remove specified images
  await removeImagesFromS3AndDatabase(removeImageUUIDs);
  
  // 3. Upload and add new images
  await uploadAndCreateNewImages(newImages);
  
  await queryRunner.commitTransaction();
} catch (error) {
  await queryRunner.rollbackTransaction();
  // Cleanup any uploaded images
  await cleanupFailedUploads();
  throw error;
}
```

### Entity Relationships

```
EmergencySirenSettingsEntity (Updated)
├── contractor (1:1) - MySQL Contractor via contractorUUID
├── tongPlace (1:1) - MySQL TongPlace via tongPlaceUUID  
├── images (1:N) - MySQL File entities (modified set)
└── updatedAt (timestamp) - Updated modification time
```

## 9. Integration Points

### External Services

1. **AWS S3 Integration**
   - Image removal from S3 storage
   - New image file upload and storage
   - Secure URL generation for updated images
   - File metadata and permission management

2. **File Management System**
   - File entity deletion for removed images
   - File entity creation for new images
   - MIME type validation and security scanning
   - Storage quota management and validation

3. **Coordinate Transformation**
   - WGS84 spatial reference system (SRID 4326) 
   - MySQL Point data type with spatial indexing
   - GPS coordinate validation and bounds checking
   - Null handling for coordinate removal

### Internal API Dependencies

- **ContractorPermissionProfilesService:** User authorization validation
- **ContractorsService:** Contractor information and validation
- **TongPlacesService:** Site information and ownership validation
- **FilesService:** Image management (upload/delete) and file operations
- **EmergencySirenSettingsService:** Core settings update management

## 10. Performance Considerations

### Optimization Strategies

1. **Partial Update Efficiency:**
   - Only updates specified fields, preserving existing values
   - Minimizes database write operations
   - Avoids unnecessary data transfers

2. **Image Processing Optimization:**
   - Parallel image upload/removal operations
   - Batch S3 operations for multiple image changes
   - Efficient file deletion with cleanup verification

3. **Database Performance:**
   - Transactional safety with rollback capabilities
   - Indexed lookups on composite primary key
   - Connection pooling for concurrent update requests

4. **Validation Efficiency:**
   - Early validation to prevent unnecessary processing
   - Cached contractor profile and permission lookups
   - Optimized settings existence checks

### Scalability Factors

- **Image Operations:** Support for simultaneous add/remove operations
- **Concurrent Updates:** Multiple authorized users can update different settings
- **Transaction Management:** Efficient rollback for failed operations
- **Storage Optimization:** Orphan cleanup and storage management

## 11. Security & Compliance

### Authorization Controls

1. **Strict Role-Based Access:**
   - Only contractor management (OWNER, CO_OWNER, MANAGER) authorized
   - Partner companies cannot update emergency settings
   - Individual contractor permission profile validation required

2. **Resource Ownership Validation:**
   - Settings can only be updated by owning contractor
   - No cross-contractor settings modification allowed
   - Composite key ensures data isolation

3. **Image Security:**
   - Image removal authorization (only own settings' images)
   - New image upload validation and virus scanning
   - Secure S3 storage with access controls

### Data Protection

1. **Coordinate Data Security:**
   - GPS coordinates encrypted in transit
   - Support for explicit coordinate removal (privacy)
   - Location information access controlled

2. **Image Data Handling:**
   - Secure S3 removal of deleted images
   - Secure upload of new images with encryption
   - Access logging for emergency shelter image changes

### Compliance Requirements

1. **Emergency Preparedness Standards:**
   - Updated evacuation shelter location documentation
   - Emergency response time window modification tracking
   - Safety protocol image update audit trail

2. **Construction Safety Compliance:**
   - Korean Occupational Safety and Health Act compliance
   - Emergency preparedness update documentation
   - Workplace safety configuration change tracking

3. **Data Retention:**
   - Emergency settings update history preservation
   - Image change audit trails for compliance
   - Configuration modification accountability

## Additional Notes

**Update Best Practices:**
- Partial updates allow flexible modification without affecting unchanged settings
- Image management supports both addition and removal in single operation
- Coordinate updates support explicit removal for privacy or relocation scenarios
- Time window updates should consider operational schedule changes

**Emergency Preparedness Maintenance:**
- Settings should be reviewed and updated regularly based on site changes
- Image documentation should be kept current with site modifications
- GPS coordinates should be reverified when site layout changes
- Time windows should align with current operational schedules

**Operational Considerations:**
- Updates take effect immediately for new emergency activations
- Active emergencies continue with original settings configuration
- Image updates should maintain evacuation route clarity and accuracy
- Coordinate changes should be tested for emergency navigation accuracy

**Testing and Validation:**
- Updated settings should be validated through emergency response drills
- New GPS coordinates should be tested for accuracy and accessibility
- Updated images should be reviewed for clarity and emergency usefulness
- Time window modifications should be tested against work schedule changes