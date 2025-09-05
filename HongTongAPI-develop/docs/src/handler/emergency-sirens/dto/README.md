# Emergency Sirens DTO Documentation

## 📋 Component Overview

**Path**: `./src/handler/emergency-sirens/dto`  
**Type**: FOLDER (P1 - Core Business Functionality)  
**Domain**: Safety Management - Emergency Response System  
**Last Updated**: 2025-01-14

## 🎯 Purpose

The emergency-sirens DTO module defines **Data Transfer Objects** for the emergency siren system that handles workplace safety emergencies. This module manages emergency alerts, evacuee tracking, FCM notifications, and emergency shelter configurations within the 현장통 (HongTong) construction site management platform.

## 🏗️ Technical Architecture

### Core Components Structure
```
dto/
├── create-emergency-siren.dto.ts         # Emergency siren creation & settings
├── send-emergency-siren.dto.ts           # Emergency siren broadcasting
├── find-emergency-siren.dto.ts           # Emergency siren queries
├── target-user.dto.ts                    # Evacuee tracking & management
├── FCM Notification System/
│   ├── create-fcm-notification.dto.ts    # FCM notification creation
│   ├── create-fcm-transaction.dto.ts     # FCM transaction handling
│   ├── fcm-module-*.dto.ts              # Platform-specific FCM configs
│   └── remo-fcm-base-dto.ts             # Base FCM DTO class
├── update-emergency-siren.dto.ts         # Emergency siren updates
└── remo-coordinate-base.dto.ts           # Geolocation utilities
```

### Domain Integration
- **TongPlace Integration**: Links to `./src/handler/tong-places/`
- **User Management**: Links to `./src/handler/contractors/`, `./src/handler/partner-companies/`
- **Permissions**: Links to `./src/handler/permissions/`
- **Documents**: Links to `./src/handler/documents/` (review-item.schema)
- **Files**: Links to `./src/handler/files/` for image attachments

## 📊 Core DTOs Analysis

### 1. Emergency Siren Creation (`create-emergency-siren.dto.ts`)

**Primary Classes**:
- `CreateEmergencySirenSettingBodyDto` - Emergency shelter settings
- `CreateEmergencySirenBodyDto` - Emergency activation request
- `CreateEmergencySirenDto` - Complete emergency event
- `CreateEscapeTargetListDto` - Evacuee tracking registration
- `CheckHolidayDto` - Holiday validation for emergency timing

**Key Features**:
- **Geolocation Support**: WGS84 coordinate system with SRID 4326
- **Time Zone Management**: UTC+0 storage with local timezone conversion
- **Emergency Modes**: 3 activation modes (NONE/WEEK_DAYS_ONLY/ALL_DAYS)
- **Multi-User Tracking**: Contractor, Partner Company, and User roles
- **Image Attachments**: Emergency shelter images with file count limits

**Business Logic**:
```typescript
// Emergency activation with dual timestamp tracking
initiatedAtLocal: Date;    // Timezone-applied UTC 0 time
initiatedAtUTC: Date;      // Raw UTC 0 time

// Emergency termination tracking
terminatedAtLocal?: Date;  // Optional termination time
terminatedAtUTC?: Date;

// Accident state tracking
accidentState: AccidentState;          // 0=Activating, 1=DeActivated
accidentStateName: AccidentStateNameType; // 'Activating'|'DeActivated'
```

### 2. Emergency Siren Broadcasting (`send-emergency-siren.dto.ts`)

**Primary Classes**:
- `SendEmergencySirenDto` - FCM notification wrapper

**Architecture Pattern**:
- Extends `RemoFcmDataBaseDto<EmergencySirenDocument>`
- Supports single/multiple receiver targeting
- Resource type classification for message routing

### 3. Evacuee Management (`target-user.dto.ts`)

**Primary Classes**:
- `GetEscapeTargetUsersDto` - Pagination queries
- `GetEscapeTargetUsersSpecificOrgDto` - Organization-filtered queries
- `AddLocationsToEscapeTargetUserDto` - Real-time location tracking
- `UpdateEscapeStateToEscapeTargetUserDto` - Evacuation status updates

**Key Features**:
- **Cursor-based Pagination**: MongoDB cursor navigation
- **Organization Filtering**: Contractor vs Partner Company separation
- **Location Tracking**: GPS coordinate arrays (max 100 points)
- **Evacuation Status**: Boolean flag with automatic timestamp recording

### 4. FCM Notification System

**Platform-Specific DTOs**:
- `fcm-module-android.dto.ts` - Android-specific configurations
- `fcm-module-ios.dto.ts` - iOS APNS configurations  
- `fcm-module-web-push.dto.ts` - Web push notifications
- `fcm-module-base.dto.ts` - Cross-platform base classes

**Message Types**:
```typescript
enum FcmMessageTypeEnum {
  SINGLE,      // Single device token
  TOPIC,       // Topic subscription
  CONDITIONAL, // Condition-based targeting
  MULTICAST    // Multiple device tokens
}
```

### 5. Query & Search DTOs (`find-emergency-siren.dto.ts`)

**Primary Classes**:
- `FindEmergencySirenSettingDto` - Settings lookup
- `FindEmergencySirensDto` - Paginated emergency lists
- `GetEmergencySirenForStateCheckParamsDto` - Status validation
- Role-specific DTOs for Contractor/PartnerCompany/TongPlace access patterns

## 🔗 Dependencies & Integration

### Internal Dependencies
```typescript
// Core utilities
import { transformWrapper } from '../../../utils/transformWrapper';
import { generateGFMTable, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

// Base classes
import { PageNation, MongoCursorWithUpdatedAtDto } from '../../../base/pageNation';
import { PointBaseDto } from './remo-coordinate-base.dto';

// Domain models
import { EmergencySirenDocument } from '../schemas/emergency-siren.schema';
import { PointDocument } from '../schemas/point.schema';
import { USER_TYPE } from '../../users/enum/user-type.enum';
```

### External Dependencies
```typescript
// NestJS framework
import { ApiProperty } from '@nestjs/swagger';

// Validation library
import { IsUUID, IsString, IsEnum, IsBoolean, IsDateString } from 'class-validator';
import { Transform, Type, plainToInstance } from 'class-transformer';

// MongoDB
import { Types } from 'mongoose';
```

## 🛡️ Security & Validation

### Input Validation Patterns
```typescript
// UUID validation for resource identification
@IsUUID(4)
contractorUUID: string;

// Enum validation for emergency modes
@IsEnum(EmergencySettingsMode)
initiateMode: EmergencySettingsMode;

// Date validation with timezone handling
@IsDateString()
possibleInitiateStartedAt: Date;

// Boolean validation with transformation
@Transform(transformWrapper(Boolean), { toClassOnly: true })
@IsBoolean()
isEscape: boolean;
```

### Permission Integration
- **Role-based Access**: Integration with permission profiles
- **Organization Scoping**: Contractor/Partner Company boundary enforcement
- **Resource Ownership**: TongPlace-scoped emergency management

## 🌐 Geolocation Features

### Coordinate System
- **Standard**: WGS84 (SRID 4326)
- **Format**: Point(Longitude, Latitude) in MySQL
- **TypeORM**: Point(Latitude, Longitude) - reversed for TypeORM compatibility
- **Spatial Features**: Emergency shelter locations, evacuee tracking

### Location Tracking
```typescript
// Real-time location arrays
locationHistory: Types.DocumentArray<PointDocument>;

// Batch location updates (max 100 points)
@ArrayMinSize(1)
@ArrayMaxSize(100)
points: Array<PointBaseDto>;
```

## 📱 FCM Notification Architecture

### Cross-Platform Support
- **Android**: Custom notification configs, light settings, FCM options
- **iOS**: APNS payload, critical sounds, alert configurations
- **Web Push**: Browser notifications, action buttons, FCM options

### Message Deduplication
```typescript
// Prevents duplicate processing across platforms
public transactionUUID?: string;

// Platform identification
public readonly isRemoFCM = true;
```

## ⏰ Time Management

### Dual Timezone Architecture
```typescript
// All emergency events store both timezone versions
initiatedAtLocal: Date;    // User's timezone converted to UTC
initiatedAtUTC: Date;      // Raw UTC timestamp

// Emergency activation windows
possibleInitiateStartedAt: Date;  // UTC start time
possibleInitiateEndedAt: Date;    // UTC end time
```

### Emergency Scheduling Modes
1. **NONE (0)**: Default mode, same as ALL_DAYS
2. **WEEK_DAYS_ONLY (1)**: Monday-Friday activation only
3. **ALL_DAYS (2)**: 24/7 activation including weekends/holidays

## 🔄 State Management

### Emergency Lifecycle
```typescript
enum AccidentState {
  Activating = 0,    // Emergency is active
  DeActivated = 1    // Emergency has been resolved
}

// State tracking with user attribution
initiatorName: string;              // Who activated
initiatorPermissionProfileUUID: string;
situationTerminatorName?: string;   // Who resolved (optional)
situationTerminatorPermissionProfileUUID?: string;
```

### Evacuee Status Tracking
```typescript
// Evacuation completion status
isEscape: boolean;           // true = evacuated, false = not evacuated
escapedAtLocal?: Date;       // Set when isEscape becomes true
escapedAtUTC?: Date;         // UTC version of evacuation time
```

## 📊 Pagination & Queries

### MongoDB Cursor Pagination
```typescript
// Efficient large dataset navigation
cursor?: MongoCursorWithUpdatedAtDto;
count?: number = DEFAULT_PAGE_ITEM_COUNT; // Default 20

// Organization-specific filtering
contractorUUID?: string;      // Contractor scope
partnerCompanyUUID?: string;  // Partner company scope
isEscape?: boolean;           // Evacuation status filter
```

### Traditional Page-based Pagination
```typescript
// Legacy pagination support
page: number = DEFAULT_PAGE_NO;  // Default 1
count: number = DEFAULT_PAGE_ITEM_COUNT; // Default 20
```

## 🔧 Technical Specifications

### File Upload Constraints
- **Image Limit**: `EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT` files
- **File Type**: Binary format with S3 storage integration
- **Validation**: File entity integration through `./src/handler/files/`

### Constructor Patterns
```typescript
// Consistent optional constructor pattern
constructor(props?: {
  tongPlaceUUID: string;
  contractorUUID?: string;
  // ... other properties
}) {
  if (props) {
    this.tongPlaceUUID = props.tongPlaceUUID;
    if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
  }
}
```

### Transform Utilities
```typescript
// String to object transformation for coordinates
@Transform(
  ({ value }) => {
    if (!value) return value;
    if (!(value instanceof PointBaseDto)) {
      return plainToInstance(PointBaseDto, JSON.parse(value));
    }
    return value;
  },
  { toClassOnly: true }
)
emergencyShelterCoordinates: PointBaseDto | null;
```

## 🧩 Integration Points

### With Other Modules
1. **TongPlaces**: Emergency scope and location validation
2. **Contractors/PartnerCompanies**: User authorization and organization filtering
3. **Permissions**: Role-based access control for emergency activation
4. **Files**: Image attachment management for emergency shelters
5. **Documents**: Permission profile integration
6. **National Holidays**: Emergency activation scheduling

### External Services
1. **FCM (Firebase Cloud Messaging)**: Multi-platform push notifications
2. **MongoDB**: Document storage for emergency events and location tracking
3. **MySQL**: Relational data for emergency settings and configurations

## 📈 Performance Considerations

### Query Optimization
- **Cursor Pagination**: Efficient for large evacuee datasets
- **Index Strategy**: MongoDB _id + updatedAt compound indexes
- **Organization Filtering**: Early filtering by contractor/partner company UUIDs

### Location Tracking
- **Batch Updates**: Maximum 100 location points per request
- **Spatial Indexing**: WGS84 spatial reference system optimization
- **Real-time Updates**: WebSocket integration for live tracking

## 🛠️ Reconstruction Guidelines

### 1. DTO Validation Layer
```typescript
// Always include comprehensive validation
@ApiProperty({ description: 'Clear business description' })
@IsUUID(4)              // Type validation
@IsString()             // Additional constraints
propertyName: string;
```

### 2. Constructor Implementation
```typescript
// Provide optional constructor with full property mapping
constructor(props?: { [key: string]: any }) {
  if (props) {
    // Map all properties with proper type checking
    Object.assign(this, props);
  }
}
```

### 3. Transform Integration
```typescript
// Use transform utilities for complex data types
@Transform(transformWrapper(Boolean), { toClassOnly: true })
@Type(() => PointBaseDto)
@ValidateNested({ each: true })
```

### 4. Documentation Standards
```typescript
// Include comprehensive Swagger documentation
@ApiProperty({
  description: 'Business context description',
  required: true,
  nullable: false,
  enum: EnumType,  // For enums
  type: () => RelatedClass,  // For complex types
})
```

## 🔍 Code Quality Metrics

- **File Count**: 14 DTO files
- **Primary Classes**: 35+ DTO classes
- **Validation Coverage**: 100% with class-validator decorators
- **Documentation**: Full Swagger API documentation
- **Type Safety**: Strong TypeScript typing throughout
- **Integration Depth**: 6+ module dependencies

## 🎯 Business Rules

1. **Emergency Activation**: Only permitted during configured time windows
2. **Organization Scoping**: Users can only manage emergencies within their organization
3. **Role-based Actions**: Emergency termination requires appropriate permissions
4. **Geolocation Accuracy**: All coordinates use WGS84 standard for consistency
5. **Time Tracking**: Dual timezone storage for accurate event timing
6. **Evacuation Management**: Real-time status updates with automatic timestamping

---

**Note**: This DTO module serves as the **data contract layer** for the emergency siren system, ensuring type safety, validation, and proper documentation for all emergency management operations within the 현장통 platform.