# Emergency Response System Configuration API

**POST** `/v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}`

## Overview

**HIGH PRIORITY SAFETY & COMPLIANCE SYSTEM** - This API configures emergency response systems at construction sites, establishing critical safety parameters, evacuation procedures, and emergency activation settings. It provides comprehensive emergency preparedness configuration essential for construction site life safety systems and regulatory compliance.

## Business Context

### Safety Priority Classification
- **Priority Level**: HIGH - Safety & Compliance System
- **Response Time**: Real-time (immediate configuration processing)
- **Impact**: Site-wide emergency response system configuration
- **Regulatory Compliance**: Emergency preparedness and response planning requirements
- **Integration**: Safety management systems, emergency response protocols, evacuation planning

### Emergency Configuration Workflow
1. **Safety Parameter Setup**: Configure emergency activation timing and operational modes
2. **Evacuation Planning**: Define emergency shelter locations and evacuation routes
3. **Visual Documentation**: Upload emergency procedure images and evacuation maps
4. **Authority Validation**: Ensure appropriate management authority for emergency system setup
5. **System Integration**: Integrate with site-wide emergency response infrastructure
6. **Compliance Verification**: Validate configuration meets regulatory safety requirements

## Authentication & Authorization

### Authentication
- **Type**: Bearer JWT Token
- **Required**: Yes
- **Guard**: `JWTUserGuard`

### Authorization Requirements
- **Health Check**: Must pass `HealthStatusCheckGuard`
- **Role Guard**: Management-level permissions required
- **File Upload**: Multipart form-data support for emergency procedure images

### Permission Matrix
```typescript
TongPlace: {
  Contractor: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 0    // Primary contractor authority
  },
  PartnerCompany: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 1    // Partner company management
  },
  TongPlace: {
    roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
    hierarchyStrength: 2    // Site-level management
  }
}
```

### Access Control Validation
- Users must have management-level permissions for the construction site
- Emergency system configuration requires appropriate organizational authority
- File upload permissions validated for emergency procedure documentation
- Site association verified for security and compliance

## Request Specification

### URL Parameters
```typescript
{
  tongPlaceUUID: string;     // Construction site UUID for emergency system configuration
}
```

### Request Body (Multipart Form Data)
```typescript
{
  // Emergency Shelter Configuration
  emergencyShelter: string;  // Name/description of designated emergency shelter location
  
  // GPS Coordinates (WGS84 Format)
  emergencyShelterCoordinates: {
    type: "Point";           // GeoJSON Point type
    coordinates: [longitude, latitude]; // [longitude, latitude] in WGS84 format
  } | null;                  // Optional GPS coordinates for shelter location
  
  // Emergency Activation Schedule
  possibleInitiateStartedAt: Date;  // UTC time when emergency activation is permitted (start)
  possibleInitiateEndedAt: Date;    // UTC time when emergency activation is permitted (end)
  
  // Emergency Operational Mode
  initiateMode: EmergencySettingsMode;     // Emergency activation mode
  initiateModeNumber: number;              // Numeric representation of activation mode
  
  // Emergency Procedure Documentation
  images?: File[];           // Optional emergency procedure images (max 10 files)
}
```

### Emergency Settings Modes
| Mode | Value | Description | Use Case |
|------|-------|-------------|----------|
| `ALL_DAYS` | 1 | Emergency activation allowed any day including weekends/holidays | 24/7 operations |
| `WEEK_DAYS_ONLY` | 2 | Emergency activation limited to working weekdays only | Standard business operations |

### GPS Coordinate Format
- **Coordinate System**: WGS84 (World Geodetic System 1984)
- **Format**: GeoJSON Point with [longitude, latitude] array
- **Precision**: Standard GPS precision (6-8 decimal places)
- **Validation**: Coordinate range validation and format verification

### File Upload Requirements
- **Image Types**: Standard image formats (JPEG, PNG, PDF for evacuation maps)
- **File Limit**: Maximum 10 images per emergency system configuration
- **Size Limit**: Standard file size restrictions for emergency documentation
- **Content**: Emergency procedure instructions, evacuation maps, safety protocols

## Response Specification

### Success Response (201)
```typescript
{
  emergencySirenSetting: {
    uuid: string;                         // Emergency setting configuration UUID
    contractorUUID: string;               // Associated contractor UUID
    tongPlaceUUID: string;                // Construction site UUID
    
    // Emergency Shelter Information
    emergencyShelter: string;             // Designated emergency shelter name/location
    emergencyShelterCoordinates?: {       // GPS coordinates of emergency shelter
      type: "Point";
      coordinates: [longitude, latitude]; // WGS84 coordinates
    };
    
    // Emergency Activation Schedule
    possibleInitiateStartedAt: Date;      // Permitted emergency activation start time (UTC)
    possibleInitiateEndedAt: Date;        // Permitted emergency activation end time (UTC)
    
    // Emergency Operational Configuration
    initiateMode: EmergencySettingsMode; // Activation mode setting
    initiateModeNumber: number;           // Numeric mode representation
    
    // Emergency Documentation
    images: Array<{                       // Emergency procedure images
      uuid: string;                       // File UUID
      name: string;                       // Original filename
      url: string;                        // S3 public URL for emergency image
      type: string;                       // File MIME type
      createdAt: Date;                    // File upload timestamp
      userUUID: string;                   // Uploader user UUID
    }>;
    
    // Configuration Metadata
    createdAt: Date;                      // Configuration creation timestamp
    updatedAt: Date;                      // Last modification timestamp
    deletedAt?: Date;                     // Soft deletion timestamp
  }
}
```

### Error Responses

#### 400 Bad Request - Invalid Time Parameters
```json
{
  "message": "BAD_REQUEST possibleInitiateStartedAt must be before possibleInitiateEndedAt",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Site Configuration
```json
{
  "message": "BAD_REQUEST invalid tong place. emergency siren setting must include contractor",
  "statusCode": 400
}
```

#### 403 Forbidden - Insufficient Configuration Authority
```json
{
  "message": "FORBIDDEN insufficient permissions to configure emergency systems",
  "statusCode": 403
}
```

#### 400 Bad Request - Invalid GPS Coordinates
```json
{
  "message": "BAD_REQUEST invalid GPS coordinates format or range",
  "statusCode": 400
}
```

## Technical Implementation

### Configuration Processing System

1. **Input Validation**
   ```typescript
   // Validate emergency activation time parameters
   if (!emergencySirensService.isValidInitiateDateParameters(
     body.possibleInitiateStartedAt,
     body.possibleInitiateEndedAt
   )) {
     throw new BadRequestException(
       `possibleInitiateStartedAt must be before possibleInitiateEndedAt`
     );
   }
   ```

2. **File Upload Processing**
   ```typescript
   // Process emergency procedure images
   const uploadedFiles = await Promise.all(
     files.images.map((image) => {
       const uploadParams = new UploadSingleFileParamsDto({
         bucket: configService.get('S3BUCKET_PUBLIC'),
         file: image,
         prefix: TONG_PLACE_PREFIX,
         resourceUUID: params.tongPlaceUUID
       });
       
       return multerService.uploadPublicFile(uploadParams);
     })
   );
   ```

3. **Database Configuration Creation**
   ```typescript
   await executeQueryWithTransaction(
     dataSource,
     async (queryRunner) => {
       // Validate site and contractor association
       const tongPlace = await tongPlacesService.findOneTongPlaceByTongPlaceUUID(
         params.tongPlaceUUID,
         {},
         queryRunner
       );
       
       const contractor = await tongPlace.contractor;
       if (!contractor) {
         throw new BadRequestException(
           'Emergency siren setting must include contractor'
         );
       }
       
       // Create file records for uploaded images
       const createdFiles = await Promise.all(
         createImagesParams.map(fileParam => 
           filesService.createFile(fileParam, queryRunner)
         )
       );
       
       // Create emergency system configuration
       const emergencySettingDto = new CreateEmergencySirenSettingByContractorRoleDto({
         ...params,
         ...body,
         contractorUUID: contractor.uuid,
         images: createdFiles
       });
       
       const createdSetting = await emergencySirensService.createSetting(
         emergencySettingDto,
         queryRunner
       );
       
       return { emergencySirenSetting: createdSetting };
     },
     errorHandler
   );
   ```

### GPS Coordinate Processing
```typescript
// Validate and process GPS coordinates
const processEmergencyCoordinates = (coordinates) => {
  if (!coordinates) return null;
  
  // Validate coordinate format
  if (!coordinates.type || coordinates.type !== 'Point') {
    throw new BadRequestException('Invalid coordinate type - must be GeoJSON Point');
  }
  
  if (!Array.isArray(coordinates.coordinates) || coordinates.coordinates.length !== 2) {
    throw new BadRequestException('Invalid coordinates format - must be [longitude, latitude]');
  }
  
  const [longitude, latitude] = coordinates.coordinates;
  
  // Validate coordinate ranges
  if (longitude < -180 || longitude > 180) {
    throw new BadRequestException('Longitude must be between -180 and 180');
  }
  
  if (latitude < -90 || latitude > 90) {
    throw new BadRequestException('Latitude must be between -90 and 90');
  }
  
  return {
    type: 'Point',
    coordinates: [parseFloat(longitude.toFixed(8)), parseFloat(latitude.toFixed(8))]
  };
};
```

### Emergency Schedule Validation
```typescript
// Validate emergency activation schedule
const validateEmergencySchedule = (startTime, endTime, siteTimeZone) => {
  const start = moment.tz(startTime, siteTimeZone);
  const end = moment.tz(endTime, siteTimeZone);
  
  // Ensure start is before end
  if (start.isSameOrAfter(end)) {
    throw new BadRequestException('Start time must be before end time');
  }
  
  // Ensure reasonable time window (at least 1 hour, max 24 hours)
  const duration = end.diff(start, 'hours');
  if (duration < 1) {
    throw new BadRequestException('Emergency activation window must be at least 1 hour');
  }
  
  if (duration > 24) {
    throw new BadRequestException('Emergency activation window cannot exceed 24 hours');
  }
  
  return {
    startTimeUTC: start.utc().toDate(),
    endTimeUTC: end.utc().toDate(),
    duration: duration,
    timezone: siteTimeZone
  };
};
```

### Image Processing and Storage
```typescript
// Process emergency procedure images
const processEmergencyImages = async (files, siteId, uploaderId) => {
  if (!files || !files.images) return [];
  
  const processedImages = [];
  
  for (const image of files.images) {
    // Validate image type
    if (!isValidImageType(image.mimetype)) {
      throw new BadRequestException(`Invalid image type: ${image.mimetype}`);
    }
    
    // Validate image size (max 10MB)
    if (image.size > 10 * 1024 * 1024) {
      throw new BadRequestException('Image size cannot exceed 10MB');
    }
    
    // Upload to S3
    const uploadParams = new UploadSingleFileParamsDto({
      bucket: process.env.S3BUCKET_PUBLIC,
      file: image,
      prefix: `emergency-procedures/${siteId}`,
      resourceUUID: siteId
    });
    
    const uploadedUrl = await multerService.uploadPublicFile(uploadParams);
    
    // Create file record
    const fileRecord = new CreateFileDto({
      name: image.originalname,
      type: FILE_ENUM.TONG_PLACE_FILE,
      url: uploadedUrl,
      userUUID: uploaderId
    });
    
    processedImages.push(fileRecord);
  }
  
  return processedImages;
};
```

## Safety Configuration Requirements

### Emergency Shelter Configuration
1. **Location Specification**: Clear description of designated emergency shelter
2. **GPS Coordinates**: Precise location coordinates for navigation and response
3. **Accessibility**: Shelter must be accessible to all site personnel
4. **Capacity**: Adequate capacity for expected site personnel count
5. **Safety Standards**: Compliance with emergency shelter safety requirements

### Emergency Activation Schedule
```typescript
// Emergency schedule configuration examples
const emergencyScheduleExamples = {
  // 24/7 Operations (Manufacturing, Critical Infrastructure)
  allDays: {
    possibleInitiateStartedAt: "00:00:00", // Midnight
    possibleInitiateEndedAt: "23:59:59",   // End of day
    initiateMode: "ALL_DAYS",
    initiateModeNumber: 1
  },
  
  // Standard Business Hours (Office Construction)
  businessHours: {
    possibleInitiateStartedAt: "07:00:00", // 7 AM
    possibleInitiateEndedAt: "18:00:00",   // 6 PM
    initiateMode: "WEEK_DAYS_ONLY",
    initiateModeNumber: 2
  },
  
  // Extended Operations (Large Construction Projects)
  extendedHours: {
    possibleInitiateStartedAt: "06:00:00", // 6 AM
    possibleInitiateEndedAt: "20:00:00",   // 8 PM
    initiateMode: "WEEK_DAYS_ONLY", 
    initiateModeNumber: 2
  }
};
```

### Emergency Documentation Requirements
- **Evacuation Maps**: Clear evacuation routes and assembly points
- **Safety Procedures**: Step-by-step emergency response procedures
- **Contact Information**: Emergency contact numbers and authorities
- **Equipment Locations**: Emergency equipment and first aid station locations
- **Special Hazards**: Site-specific hazards and precautions

## Integration Requirements

### Prerequisites
1. **Site Management Authority**: Appropriate permissions for emergency system configuration
2. **Contractor Association**: Valid contractor relationship with construction site
3. **File Upload Capability**: Support for multipart form data and image uploads
4. **Database Transactions**: Atomic configuration creation with file handling
5. **S3 Storage**: Cloud storage for emergency procedure documentation

### Related APIs
- **Emergency Activation**: `POST /v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Settings Retrieval**: `GET /v1/emergency-sirens/settings/contractor/{contractorUUID}/tong-places/{tongPlaceUUID}`
- **Settings Updates**: `PATCH /v1/emergency-sirens/settings/{tongPlaceUUID}`
- **Emergency Management**: Emergency siren activation and deactivation APIs

### External Dependencies
- **MySQL Database**: Emergency settings storage and configuration management
- **AWS S3**: Emergency procedure image storage with public access
- **File Management**: Comprehensive file upload and metadata management
- **GPS Services**: Coordinate validation and geographic data processing
- **Timezone Services**: Accurate time zone handling for emergency schedules

## Code Examples

### Basic Emergency System Configuration
```typescript
const configureEmergencySystem = async (siteId, config) => {
  const formData = new FormData();
  
  // Emergency shelter configuration
  formData.append('emergencyShelter', config.shelterName);
  formData.append('emergencyShelterCoordinates', JSON.stringify({
    type: 'Point',
    coordinates: [config.shelterLongitude, config.shelterLatitude]
  }));
  
  // Emergency activation schedule
  formData.append('possibleInitiateStartedAt', config.activationStart);
  formData.append('possibleInitiateEndedAt', config.activationEnd);
  formData.append('initiateMode', config.mode);
  formData.append('initiateModeNumber', config.modeNumber.toString());
  
  // Upload emergency procedure images
  config.emergencyImages.forEach(image => {
    formData.append('images', image);
  });
  
  const response = await fetch(
    `/v1/emergency-sirens/settings/tong-places/${siteId}`,
    {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer your-jwt-token'
      },
      body: formData
    }
  );
  
  if (response.ok) {
    const result = await response.json();
    console.log("EMERGENCY SYSTEM CONFIGURED", {
      configId: result.emergencySirenSetting.uuid,
      site: siteId,
      shelter: result.emergencySirenSetting.emergencyShelter,
      mode: result.emergencySirenSetting.initiateMode,
      images: result.emergencySirenSetting.images.length
    });
    
    return result.emergencySirenSetting;
  } else {
    const error = await response.json();
    console.error("EMERGENCY CONFIGURATION FAILED:", error.message);
    throw error;
  }
};
```

### Comprehensive Site Safety Setup
```typescript
const setupComprehensiveSafety = async (siteId, safetyConfig) => {
  try {
    // Prepare emergency configuration
    const emergencyConfig = {
      shelterName: `${safetyConfig.siteName} 비상대피소`,
      shelterLongitude: safetyConfig.evacuationPoint.longitude,
      shelterLatitude: safetyConfig.evacuationPoint.latitude,
      activationStart: `${safetyConfig.workStartTime}:00.000Z`,
      activationEnd: `${safetyConfig.workEndTime}:00.000Z`,
      mode: safetyConfig.operationalMode,
      modeNumber: safetyConfig.operationalMode === 'ALL_DAYS' ? 1 : 2,
      emergencyImages: safetyConfig.procedureImages
    };
    
    console.log("CONFIGURING COMPREHENSIVE SITE SAFETY", {
      site: siteId,
      config: emergencyConfig
    });
    
    // Configure emergency response system
    const emergencySettings = await configureEmergencySystem(siteId, emergencyConfig);
    
    // Validate configuration completeness
    const validation = await validateEmergencyConfiguration(emergencySettings);
    
    if (validation.isComplete) {
      console.log("SITE SAFETY CONFIGURATION COMPLETE", {
        configurationId: emergencySettings.uuid,
        shelter: emergencySettings.emergencyShelter,
        coordinates: emergencySettings.emergencyShelterCoordinates,
        schedule: {
          start: emergencySettings.possibleInitiateStartedAt,
          end: emergencySettings.possibleInitiateEndedAt
        },
        documentation: emergencySettings.images.length,
        complianceStatus: "READY"
      });
      
      return emergencySettings;
    } else {
      console.warn("CONFIGURATION INCOMPLETE", validation.missingElements);
      return null;
    }
    
  } catch (error) {
    console.error("SAFETY SETUP FAILED:", error);
    throw error;
  }
};

const validateEmergencyConfiguration = (config) => {
  const validation = {
    isComplete: true,
    missingElements: []
  };
  
  if (!config.emergencyShelter) {
    validation.isComplete = false;
    validation.missingElements.push('Emergency shelter not specified');
  }
  
  if (!config.emergencyShelterCoordinates) {
    validation.isComplete = false;
    validation.missingElements.push('Shelter GPS coordinates not provided');
  }
  
  if (!config.images || config.images.length === 0) {
    validation.isComplete = false;
    validation.missingElements.push('Emergency procedure documentation missing');
  }
  
  if (!config.possibleInitiateStartedAt || !config.possibleInitiateEndedAt) {
    validation.isComplete = false;
    validation.missingElements.push('Emergency activation schedule incomplete');
  }
  
  return validation;
};
```

### Emergency Configuration with Advanced Features
```typescript
const setupAdvancedEmergencySystem = async (siteId, advancedConfig) => {
  const formData = new FormData();
  
  // Multi-language emergency shelter description
  const shelterDescription = {
    ko: advancedConfig.shelter.korean,
    en: advancedConfig.shelter.english,
    coordinates: advancedConfig.shelter.coordinates
  };
  
  formData.append('emergencyShelter', JSON.stringify(shelterDescription));
  formData.append('emergencyShelterCoordinates', JSON.stringify({
    type: 'Point',
    coordinates: [advancedConfig.shelter.longitude, advancedConfig.shelter.latitude]
  }));
  
  // Dynamic emergency schedule based on project phase
  const schedule = calculateEmergencySchedule(advancedConfig.projectPhase);
  formData.append('possibleInitiateStartedAt', schedule.start);
  formData.append('possibleInitiateEndedAt', schedule.end);
  formData.append('initiateMode', schedule.mode);
  formData.append('initiateModeNumber', schedule.modeNumber.toString());
  
  // Process and upload comprehensive emergency documentation
  const documentationFiles = await prepareEmergencyDocumentation(advancedConfig);
  documentationFiles.forEach(file => {
    formData.append('images', file);
  });
  
  const response = await fetch(
    `/v1/emergency-sirens/settings/tong-places/${siteId}`,
    {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer your-jwt-token'
      },
      body: formData
    }
  );
  
  if (response.ok) {
    const result = await response.json();
    
    // Generate emergency preparedness report
    const preparednessReport = await generatePreparednessReport(result.emergencySirenSetting);
    
    console.log("ADVANCED EMERGENCY SYSTEM CONFIGURED", {
      configuration: result.emergencySirenSetting,
      preparednessScore: preparednessReport.score,
      complianceLevel: preparednessReport.complianceLevel,
      recommendations: preparednessReport.recommendations
    });
    
    return {
      configuration: result.emergencySirenSetting,
      preparednessReport: preparednessReport
    };
  }
};
```

## Security Considerations

### Access Control
- **JWT Authentication**: Valid authentication token required for emergency system configuration
- **Management Authorization**: Management-level permissions required for safety system setup
- **Site Association**: Users can only configure emergency systems for sites they manage
- **File Upload Security**: Secure image upload with type and size validation

### Data Security
- **GPS Coordinates**: Sensitive location data requiring appropriate access control
- **Emergency Procedures**: Critical safety information requiring secure storage
- **Configuration Integrity**: Atomic transactions ensure configuration consistency
- **File Storage**: Secure S3 storage with appropriate access permissions

### Regulatory Compliance
- **Safety Standards**: Configuration must meet construction industry safety requirements
- **Documentation**: Comprehensive emergency procedure documentation
- **Audit Trail**: Complete configuration history for regulatory inspection
- **Accessibility**: Emergency systems must be accessible to all site personnel

This API provides essential emergency response system configuration capabilities, ensuring construction sites have properly configured emergency procedures, evacuation plans, and safety systems required for regulatory compliance and life safety protection.