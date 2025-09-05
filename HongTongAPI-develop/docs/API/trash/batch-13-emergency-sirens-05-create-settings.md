# Emergency Sirens API - Create Emergency Siren Settings

## API Overview
**Endpoint:** `POST /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}`  
**Purpose:** Creates or updates emergency siren configuration settings for a construction site, including shelter location, activation schedule, and safety images  
**Scope:** Emergency preparedness infrastructure configuration  

## Business Context
This API establishes the foundational emergency response configuration for construction sites. It defines critical safety parameters including designated emergency shelter locations with GPS coordinates, operational time windows for emergency activation, and supporting safety documentation through uploaded images. These settings serve as the blueprint for all emergency response activities at the site.

## Authentication & Authorization

### Authentication Method
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <token>`

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication validation
- `RoleGuard` - Role-based authorization enforcement

### Authorization Requirements
- **Entity:** TongPlace (Construction Site)
- **Roles:** OWNER, CO_OWNER, MANAGER
- **Hierarchy Strength:** 0 (management-level access required)
- **Permission Context:** Only site administrators can configure emergency settings

## Request Specification

### HTTP Method & URL
```http
POST /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | Construction site identifier |

### Request Content Type
```http
Content-Type: multipart/form-data
```

### Form Data Fields

#### Required Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `emergencyShelter` | string | Yes | Name/description of emergency shelter location |
| `emergencyShelterCoordinates` | JSON string | Yes | GPS coordinates in Point format |
| `possibleInitiateStartedAt` | ISO Date | Yes | Start time for emergency activation window |
| `possibleInitiateEndedAt` | ISO Date | Yes | End time for emergency activation window |
| `initiateMode` | enum | Yes | Emergency activation mode |
| `initiateModeNumber` | number | Yes | Numeric representation of activation mode |

#### Optional Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `images` | file[] | No | Safety instruction images (max 5 files) |

### Field Specifications

#### Emergency Shelter Coordinates
```json
{
  "latitude": number,
  "longitude": number
}
```
- **Coordinate System**: WGS84 (World Geodetic System)
- **Format**: Decimal degrees
- **Precision**: Recommended minimum 6 decimal places for meter-level accuracy

#### Activation Modes
| Mode | Value | Number | Description |
|------|-------|--------|-------------|
| `ALL_DAYS` | "ALL_DAYS" | 0 | Emergency can be activated any day |
| `WEEK_DAYS_ONLY` | "WEEK_DAYS_ONLY" | 1 | Emergency activation limited to weekdays |

#### Time Window Configuration
- **Timezone Handling**: Times are converted to UTC based on construction site's timezone locale
- **24-Hour Operations**: Set start time 00:00:00 and end time 23:59:59 for round-the-clock availability
- **Restricted Hours**: Configure specific windows for regular working hours

#### Image Upload Specifications
- **File Types**: JPEG, PNG, GIF
- **Maximum Count**: 5 images per emergency setting
- **Size Limit**: Standard file upload limits apply
- **Storage**: AWS S3 private bucket with contractor-specific prefixes

### Request Example (multipart/form-data)
```bash
curl -X POST \
  'https://api.hongtong.com/v1/emergency-sirens/settings/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'emergencyShelter=Main Assembly Point - Parking Lot A' \
  -F 'emergencyShelterCoordinates={"latitude": 37.5665, "longitude": 126.9780}' \
  -F 'possibleInitiateStartedAt=2024-01-01T00:00:00.000Z' \
  -F 'possibleInitiateEndedAt=2024-01-01T23:59:59.000Z' \
  -F 'initiateMode=ALL_DAYS' \
  -F 'initiateModeNumber=0' \
  -F 'images=@emergency_evacuation_map.jpg' \
  -F 'images=@shelter_location_photo.jpg'
```

## Response Specification

### Success Response (201 Created)
```json
{
  "emergencySirenSetting": {
    "uuid": "string",
    "contractorUUID": "string",
    "tongPlaceUUID": "string",
    "emergencyShelter": "Main Assembly Point - Parking Lot A",
    "emergencyShelterCoordinates": {
      "latitude": 37.5665,
      "longitude": 126.9780
    },
    "possibleInitiateStartedAt": "2024-01-01T00:00:00.000Z",
    "possibleInitiateEndedAt": "2024-01-01T23:59:59.000Z",
    "initiateMode": "ALL_DAYS",
    "initiateModeNumber": 0,
    "images": [
      {
        "uuid": "string",
        "originalFileName": "emergency_evacuation_map.jpg",
        "mimeType": "image/jpeg",
        "size": 1024000,
        "url": "https://s3.amazonaws.com/bucket/contractor/uuid/file-uuid.jpg",
        "createdAt": "2024-01-01T09:00:00.000Z",
        "updatedAt": "2024-01-01T09:00:00.000Z"
      }
    ],
    "removeImages": [],
    "createdAt": "2024-01-01T09:00:00.000Z",
    "updatedAt": "2024-01-01T09:00:00.000Z"
  }
}
```

### Response Field Descriptions

#### Core Configuration
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique identifier for emergency settings |
| `contractorUUID` | string | Construction company identifier |
| `tongPlaceUUID` | string | Construction site identifier |
| `emergencyShelter` | string | Emergency assembly point name |
| `emergencyShelterCoordinates` | object | GPS coordinates of shelter location |

#### Operational Parameters
| Field | Type | Description |
|-------|------|-------------|
| `possibleInitiateStartedAt` | Date | Start of emergency activation window (UTC) |
| `possibleInitiateEndedAt` | Date | End of emergency activation window (UTC) |
| `initiateMode` | enum | Day-based activation restrictions |
| `initiateModeNumber` | number | Numeric mode for efficient processing |

#### Media Assets
| Field | Type | Description |
|-------|------|-------------|
| `images` | array | Uploaded safety instruction images |
| `removeImages` | array | Previously removed images (for updates) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "BAD_REQUEST invalid coordinates format",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- Invalid GPS coordinates format
- Missing required fields
- Invalid time window (end time before start time)
- Unsupported image file format
- Image file size exceeds limits

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

#### 413 Payload Too Large
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum allowed",
  "error": "Payload Too Large"
}
```

## Business Logic & Validation

### Core Validation Rules
1. **Shelter Location Validation**
   - GPS coordinates must be valid decimal degrees
   - Latitude range: -90 to 90 degrees
   - Longitude range: -180 to 180 degrees
   - Coordinates should be reasonable for construction site location

2. **Time Window Validation**
   - End time must be after start time
   - Both times converted to UTC for storage
   - Supports both 24-hour and restricted-hour operations
   - Time zone conversion based on construction site locale

3. **Image Upload Validation**
   - File type restrictions: JPEG, PNG, GIF
   - Maximum file count: 5 images per setting
   - File size limitations apply
   - Virus scanning for uploaded files

4. **Configuration Consistency**
   - Initiate mode must match initiate mode number
   - Settings applied immediately to emergency system
   - Existing settings are updated, not duplicated

### Geospatial Processing
- **Coordinate System**: WGS84 standard for global compatibility
- **Storage Format**: MySQL Point geometry type
- **Precision**: Maintains decimal precision for accurate location services
- **Validation**: Coordinates verified for reasonable geographic bounds

### File Management System
- **S3 Integration**: Private bucket storage with contractor-specific organization
- **Access Control**: Files accessible only to authorized site personnel
- **URL Generation**: Secure, time-limited access URLs for image retrieval
- **Cleanup**: Automated removal of orphaned files

## Technical Implementation Details

### Database Operations
- **Primary Storage**: MySQL (Emergency Siren Settings entity)
- **File References**: S3 URLs stored in MySQL with metadata
- **Transaction Safety**: Atomic operations ensuring data consistency
- **Upsert Logic**: Creates new settings or updates existing configuration

### File Upload Processing
- **Multipart Handling**: Efficient processing of form data with files
- **Asynchronous Upload**: Non-blocking S3 upload operations
- **Error Recovery**: Rollback capabilities for failed upload scenarios
- **Metadata Extraction**: File size, type, and original name preservation

### Timezone Management
- **Locale Detection**: Automatic timezone identification from construction site data
- **UTC Conversion**: Standardized storage format for global operations
- **Display Formatting**: Local time presentation in user interfaces
- **DST Handling**: Automatic daylight saving time adjustments

## Integration Points

### Construction Site Management
- **Site Configuration**: Integration with main construction site settings
- **Timezone Data**: Automatic locale detection and time conversion
- **Access Control**: Leverages existing site permission structures

### Emergency Response System
- **Settings Validation**: Emergency activation validates against these settings
- **Time Window Enforcement**: Automatic restriction based on configured hours
- **Shelter Integration**: GPS navigation to designated emergency shelters

### File Storage Services
- **AWS S3**: Secure private bucket storage
- **CDN Integration**: Optimized delivery for safety instruction images
- **Access Management**: Contractor-specific file organization and permissions

## Safety & Compliance Considerations

### Emergency Preparedness Standards
- **Regulatory Compliance**: Meets construction site safety requirements
- **Documentation Requirements**: Proper emergency procedure documentation
- **Accessibility**: Clear shelter location identification and access routes

### Operational Readiness
- **24/7 Availability**: Support for round-the-clock emergency response
- **Quick Access**: Optimized configuration for rapid emergency activation
- **Clear Instructions**: Visual aids through uploaded safety images

### Data Accuracy
- **GPS Precision**: High-accuracy coordinates for emergency navigation
- **Regular Updates**: Administrative capability for settings maintenance
- **Validation Checks**: Automatic verification of configuration consistency

## Performance Considerations

### File Upload Optimization
- **Parallel Processing**: Multiple image uploads processed concurrently
- **Progress Tracking**: Real-time upload progress for large files
- **Compression**: Automatic image optimization for storage efficiency
- **Caching**: CDN integration for fast image delivery

### Database Performance
- **Index Optimization**: Spatial indexing for GPS coordinate queries
- **Query Efficiency**: Optimized lookups for emergency settings validation
- **Connection Pooling**: Efficient database resource management

## Security Measures

### File Upload Security
- **Virus Scanning**: Automatic malware detection for uploaded files
- **File Type Validation**: Strict enforcement of allowed file formats
- **Size Limitations**: Protection against resource exhaustion attacks
- **Access Controls**: Private bucket storage with restricted access

### Data Protection
- **Sensitive Information**: Secure handling of location and operational data
- **Access Logging**: Complete audit trail for configuration changes
- **Encryption**: At-rest and in-transit encryption for all data

## Related APIs
- **Update Emergency Settings**: `PATCH /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}`
- **Get Emergency Settings**: `GET /v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}`
- **Create Emergency Siren**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`

## Usage Examples

### Complete Emergency Settings Configuration
```bash
#!/bin/bash

# Emergency shelter configuration with images
curl -X POST \
  'https://api.hongtong.com/v1/emergency-sirens/settings/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'emergencyShelter=Primary Assembly Point - West Parking Area' \
  -F 'emergencyShelterCoordinates={"latitude": 37.5665, "longitude": 126.9780}' \
  -F 'possibleInitiateStartedAt=2024-01-01T08:00:00.000Z' \
  -F 'possibleInitiateEndedAt=2024-01-01T18:00:00.000Z' \
  -F 'initiateMode=WEEK_DAYS_ONLY' \
  -F 'initiateModeNumber=1' \
  -F 'images=@evacuation_routes.jpg' \
  -F 'images=@assembly_point_photo.jpg' \
  -F 'images=@emergency_procedures.png'
```

### 24-Hour Emergency Configuration
```bash
curl -X POST \
  'https://api.hongtong.com/v1/emergency-sirens/settings/tong-places/987fcdeb-51a2-43d1-9c4f-123456789abc' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F 'emergencyShelter=24-Hour Security Station' \
  -F 'emergencyShelterCoordinates={"latitude": 37.5665, "longitude": 126.9780}' \
  -F 'possibleInitiateStartedAt=2024-01-01T00:00:00.000Z' \
  -F 'possibleInitiateEndedAt=2024-01-01T23:59:59.000Z' \
  -F 'initiateMode=ALL_DAYS' \
  -F 'initiateModeNumber=0'
```

### JavaScript Implementation
```javascript
async function configureEmergencySettings(tongPlaceUUID, settings, imageFiles) {
  const formData = new FormData();
  
  // Add required configuration fields
  formData.append('emergencyShelter', settings.emergencyShelter);
  formData.append('emergencyShelterCoordinates', JSON.stringify({
    latitude: settings.latitude,
    longitude: settings.longitude
  }));
  formData.append('possibleInitiateStartedAt', settings.startTime);
  formData.append('possibleInitiateEndedAt', settings.endTime);
  formData.append('initiateMode', settings.mode);
  formData.append('initiateModeNumber', settings.modeNumber);
  
  // Add image files if provided
  imageFiles.forEach(file => {
    formData.append('images', file);
  });
  
  try {
    const response = await fetch(
      `/v1/emergency-sirens/settings/tong-places/${tongPlaceUUID}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        },
        body: formData
      }
    );
    
    if (response.ok) {
      const result = await response.json();
      console.log('Emergency settings configured successfully');
      return result.emergencySirenSetting;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to configure emergency settings:', error);
    throw error;
  }
}

// Usage example
const settings = {
  emergencyShelter: 'Main Assembly Point',
  latitude: 37.5665,
  longitude: 126.9780,
  startTime: '2024-01-01T08:00:00.000Z',
  endTime: '2024-01-01T18:00:00.000Z',
  mode: 'WEEK_DAYS_ONLY',
  modeNumber: 1
};

const imageFiles = [
  document.getElementById('evacuation-map').files[0],
  document.getElementById('shelter-photo').files[0]
];

configureEmergencySettings('987fcdeb-51a2-43d1-9c4f-123456789abc', settings, imageFiles);
```

## Best Practices

### Configuration Management
- **Regular Updates**: Periodically review and update emergency settings
- **Site Surveys**: Verify GPS coordinates with physical site visits
- **Documentation**: Maintain clear emergency procedure documentation
- **Testing**: Regular emergency drills to validate configuration effectiveness

### Image Management
- **Quality Standards**: Use high-resolution images for clear visibility
- **Multiple Angles**: Provide comprehensive views of shelter locations
- **Accessibility**: Ensure images are accessible to all site personnel
- **Updates**: Keep images current with site layout changes

### Operational Readiness
- **Staff Training**: Ensure administrators understand configuration options
- **Backup Procedures**: Document emergency procedures independent of digital systems
- **Communication**: Clear communication of emergency settings to all site personnel