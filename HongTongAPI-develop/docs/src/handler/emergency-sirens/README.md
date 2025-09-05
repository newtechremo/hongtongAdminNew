# Emergency Sirens Module Documentation

## 📋 Module Overview

The `emergency-sirens` module is a comprehensive emergency response system that manages critical safety incidents within construction sites. This P1 (core business functionality) module provides emergency alert broadcasting, evacuation management, real-time location tracking, and multi-platform notification capabilities for workplace emergencies.

## 🏗️ Technical Architecture

### Module Structure
```
emergency-sirens/
├── emergency-sirens.module.ts                    # NestJS module definition
├── emergency-sirens.controller.ts                # REST API endpoints (1963 lines)
├── emergency-sirens.service.ts                   # Core business logic (1223 lines)
├── emergency-siren-target-users.service.ts       # Evacuation user management
├── fcm.service.ts                                # Firebase Cloud Messaging service
├── constants/                                   # Configuration constants
│   ├── emergency-setting.default-select.ts      # Database selection configs
│   ├── emergency-siren-document.filter.ts       # MongoDB query filters
│   ├── escape-target-document.filter.ts         # Evacuation target filters
│   └── fcm-transaction.default-select.ts        # FCM transaction configs
├── dto/                                         # Data transfer objects (14 files)
│   ├── create-emergency-siren.dto.ts            # Emergency creation DTOs
│   ├── create-fcm-notification.dto.ts           # FCM notification DTOs
│   ├── find-emergency-siren.dto.ts              # Query/search DTOs
│   ├── target-user.dto.ts                       # Evacuation user DTOs
│   └── update-emergency-siren.dto.ts            # Update/deactivation DTOs
├── entities/                                    # TypeORM entities
│   ├── emergency-siren-setting.entity.ts        # Emergency settings config
│   └── fcm-transaction.entity.ts                # FCM transaction records
├── enum/                                        # Enumerations (5 files)
│   ├── emergency-siren.enum.ts                  # Emergency states
│   ├── emergency-settings.enum.ts               # Configuration modes
│   ├── fcm-android.enum.ts                      # Android FCM options
│   ├── fcm-message.enum.ts                      # Message types
│   └── fcm-web.enum.ts                          # Web push options
├── filter-query-generators/                     # Query builders
│   └── escape-target-cursor-filter-query-generator.ts
├── interface/                                   # Type definitions
│   ├── emergency-siren-service-method-return-type.ts
│   └── receiveFCMMessageDataPayload.interface.ts
├── responses/                                   # API response types (4 files)
└── schemas/                                     # MongoDB schemas (7 files)
    ├── emergency-siren.schema.ts                # Emergency document schema
    ├── emergency-siren-send-transaction.schema.ts
    ├── escape-target.schema.ts                  # Evacuation target schema
    ├── fcm-device-token-group.schema.ts         # FCM device management
    ├── fcm-device-token.schema.ts
    ├── fcm-send-transaction.schema.ts
    └── point.schema.ts                          # Geospatial coordinates
```

### Dependencies
- **Internal Dependencies**:
  - `RemoLoggerModule` - Structured logging system
  - `NationalHolidaysModule` - Holiday validation for weekday-only mode
  - `TongPlaceAttendancesModule` - Attendance data for evacuation lists
  - `PartnerCompaniesModule` - Partner company management
  - `FilesService` - File upload/management for emergency plans
  - `UsersService` - User and device token management
  - `TongPlacesService` - Site configuration and timezone handling

- **External Dependencies**:
  - Firebase Admin SDK - FCM push notifications
  - Mongoose - MongoDB document management
  - TypeORM - MySQL relational data
  - Socket.IO - Real-time WebSocket communications
  - AWS S3 - Emergency plan file storage
  - moment-timezone - Timezone-aware date handling

## 📊 Data Model

### Dual Database Architecture

#### MySQL Entities
**EmergencySirenSettingsEntity**
```typescript
@Entity()
export class EmergencySirenSettingsEntity {
  contractorUUID: string;           // Composite primary key
  tongPlaceUUID: string;            // Composite primary key
  emergencyShelter: string;         // Assembly point name
  emergencyShelterCoordinates: PointBaseDto; // GPS coordinates (WGS84)
  possibleInitiateStartedAt: Date;  // Activation time window start
  possibleInitiateEndedAt: Date;    // Activation time window end
  initiateMode: EmergencySettingsMode; // ALL_DAYS | WEEK_DAYS_ONLY
  initiateModeNumber: number;       // Numeric mode for indexing
  
  // Relations
  contractor: Contractor;           // One-to-one with contractor
  tongPlace: TongPlace;            // One-to-one with site
  images: File[];                  // Emergency plan images (max 10)
}
```

#### MongoDB Documents
**EmergencySirenDocument**
```typescript
export class EmergencySirenSchema {
  contractorUUID?: string;          // Optional contractor reference
  tongPlaceUUID: string;           // Site identifier
  tongPlaceName: string;           // Site name for notifications
  
  // Initiator information
  initiatorName: string;           // Who triggered the emergency
  initiatorPhone: string;
  initiatorJobTitle: string;
  initiatorAffiliatedCompany: string;
  initiatorUUID: string;
  initiatorPermissionProfileUUID: string;
  initiatorPermissionProfileType: PermissionProfileType;
  
  // Emergency details
  accidentLocationDescription?: string;
  accidentLocation?: PointDocument; // GPS coordinates
  accidentState: AccidentState;     // Activating | DeActivated
  accidentStateName: AccidentStateNameType;
  
  // Terminator information (when resolved)
  situationTerminatorName?: string;
  situationTerminatorPhone?: string;
  situationTerminatorJobTitle?: string;
  situationTerminatorAffiliatedCompany?: string;
  situationTerminatorUUID?: string;
  situationTerminatorPermissionProfileUUID?: string;
  situationTerminatorPermissionProfileType?: PermissionProfileType;
  
  // Timestamps
  initiatedAtLocal: Date;          // Site timezone
  initiatedAtUTC: Date;           // UTC timezone
  terminatedAtLocal?: Date;        // Resolution time (site timezone)
  terminatedAtUTC?: Date;         // Resolution time (UTC)
}
```

**EscapeTargetDocument**
```typescript
export class EscapeTargetSchema {
  emergencySiren: EmergencySirenDocument; // Reference to emergency
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  tongPlaceUUID: string;
  
  // User information
  userUUID: string;
  userName: string;
  phone: string;
  jobTitle: string;
  affiliatedCompany: string;
  role: string;
  permissionProfileUUID: string;
  permissionProfileType: PermissionProfileType;
  
  // Evacuation status
  isEscape: boolean;              // Has evacuated
  attendanceAtLocal: Date;        // When they checked in
  escapedAtLocal?: Date;          // When they evacuated
  escapedAtUTC?: Date;
  
  // Location tracking
  latestLocationCapturedAt?: Date;
  locationHistory: PointDocument[]; // GPS tracking history
}
```

### Emergency Lifecycle States
```mermaid
graph TD
    A[Emergency Settings Created] --> B[Incident Occurs]
    B --> C[Emergency Activated]
    C --> D[Evacuation List Generated]
    D --> E[FCM Notifications Sent]
    E --> F[Real-time Tracking Active]
    F --> G[Users Report Evacuation Status]
    G --> H[All Users Evacuated?]
    H -->|No| I[Continue Monitoring]
    H -->|Yes| J[Emergency Deactivated]
    I --> G
    J --> K[Post-Incident Reporting]
```

## 🚀 Core Business Logic

### 1. Emergency Settings Management

#### Configuration Modes
- **ALL_DAYS**: Emergency can be triggered 24/7
- **WEEK_DAYS_ONLY**: Only on weekdays, excludes weekends and national holidays

#### Time Window Validation
```typescript
isSirenActivationTime(current: Date, tongPlace: TongPlace, settings: EmergencySirenSettingsEntity): {
  isBetween: boolean;
  currentTimeString: string;
  possibleInitiateStartedAtString: string;
  possibleInitiateEndedAtString: string;
}
```

### 2. Emergency Activation Process

#### Validation Chain
1. **Settings Validation**: Emergency settings must exist
2. **Conflict Check**: No other active emergency in the site
3. **Mode Validation**: Current mode matches settings
4. **Time Window Check**: Current time within allowed window
5. **Attendance Verification**: Initiator must be checked in
6. **Holiday Check** (weekday mode): Not weekend or national holiday

#### Evacuation List Generation
```typescript
async createEscapeTargetByTongPlaceAttendances(
  tongPlaceUUID: string,
  tongPlaceAttendances: TongPlaceAttendance[],
  emergencySirenDocument: EmergencySirenDocument,
  // Services for permission profile lookup
): Promise<{ escapeTargetList: EscapeTargetDocument[], escapeTargetCount: number }>
```

**Process Flow:**
1. Get all checked-in users from attendance system
2. Lookup permission profiles for contractor/partner company users
3. Create evacuation target documents with user details
4. Batch insert up to 1000 documents at a time for performance
5. Return total count for notifications

### 3. Multi-Platform Notification System

#### FCM Configuration by Platform
```typescript
// Android Configuration
messageParam.android = {
  priority: AndroidMessagePriorityEnum.high,
  notification: {
    title: `위급사이렌 발동`,
    body: `위급사이렌 발동`,
    priority: FCMNotificationPriorityEnum.max,
  },
  data: emergencySirenData,
};

// iOS Configuration  
messageParam.apns = {
  headers: {
    'apns-expiration': '0',
    'apns-priority': '10',
  },
  payload: {
    aps: {
      contentAvailable: true,
      alert: { title: `위급사이렌 발동`, body: `위급사이렌 발동` },
      sound: { name: '위급사이렌 사운드', critical: true, volume: 1.0 },
      category: 'EMERGENCY_SIREN_CATEGORY',
    },
    data: emergencySirenData,
  },
};

// Web Push Configuration
messageParam.webpush = {
  notification: {
    title: `위급사이렌 발동`,
    body: `위급사이렌 발동`,
    lang: 'ko-KR',
    timestamp: Date.now(),
    requireInteraction: true,
    vibrate: [200],
  },
  data: emergencySirenData,
};
```

#### Device Token Collection
```typescript
const androidDeviceToken = userListForToken
  .filter((user: User) => user.deviceToken)
  .map((user: User) => user.deviceToken);
const appleDeviceToken = userListForToken
  .filter((user: User) => user.appleDeviceToken)
  .map((user: User) => user.appleDeviceToken);
const webDeviceToken = userListForToken
  .filter((user: User) => user.webDeviceToken)
  .map((user: User) => user.webDeviceToken);
```

### 4. Real-Time Location Tracking

#### Location History Updates
```typescript
async addLocationHistoryToUser(
  params: AddLocationsToEscapeTargetUserDto,
  session?: ClientSession,
): Promise<EscapeTargetDocument>
```

**Features:**
- GPS coordinate storage with WGS84 spatial indexing
- Location history array for movement tracking
- Latest location timestamp for real-time display
- WebSocket broadcast for live updates

#### Evacuation Status Management
```typescript
async updateEscapeStateToUser(
  params: UpdateEscapeStateToEscapeTargetUserDto,
  session?: ClientSession,
): Promise<EscapeTargetDocument>
```

**Process:**
1. Update user's evacuation status (`isEscape: true/false`)
2. Record evacuation timestamp
3. Trigger real-time broadcast to all connected clients
4. Update emergency statistics

### 5. Emergency Deactivation

#### Validation Options
- **Normal Deactivation**: Requires all users to be evacuated
- **Force Deactivation**: Admin override for partial evacuations

```typescript
async deactivateEmergencySiren(
  params: DeactivateEmergencySirenDto,
  isForce = false,
  session?: ClientSession,
): Promise<{ emergencySiren: EmergencySirenDocument, escapeTargetCount: number }>
```

## 🚀 API Endpoints

### Emergency Management
```http
POST /api/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```
- **Purpose**: Activate emergency siren
- **Validation**: Complex multi-stage validation process
- **Side Effects**: Creates evacuation list, sends FCM notifications, WebSocket broadcasts

```http
PATCH /api/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}
```
- **Purpose**: Deactivate emergency
- **Authorization**: Only contractor OWNER/CO_OWNER/MANAGER
- **Options**: Normal or force deactivation

### Emergency Status Monitoring
```http
GET /api/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}
```
- **Purpose**: Get emergency status for all users
- **Authorization**: All site users (OWNER to VIEWER)

```http
GET /api/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens-in-tong-place
```
- **Purpose**: Check if any active emergency in site
- **Used by**: Emergency Siren Guard

### Evacuation User Management
```http
GET /api/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users
```
- **Purpose**: List all evacuation targets
- **Response**: Complete user list with evacuation status

```http
GET /api/v1/emergency-sirens/tong-places/{tongPlaceUUID}/sirens/{emergencySirenId}/escape-target-users/organizations
```
- **Purpose**: Get evacuation statistics by organization
- **Filters**: Contractor or partner company specific data

```http
PATCH /api/v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/locations
```
- **Purpose**: Update user location during emergency
- **Real-time**: Triggers WebSocket broadcast

```http
PATCH /api/v1/emergency-sirens/sirens/{emergencySirenId}/escape-targets/escape-state
```
- **Purpose**: Report evacuation status
- **Real-time**: Updates statistics and broadcasts

### Settings Management
```http
POST /api/v1/emergency-sirens/settings/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}
```
- **Purpose**: Create emergency settings for contractor
- **Upload**: Supports emergency plan images (max 10)

```http
POST /api/v1/emergency-sirens/settings/tong-places/{tongPlaceUUID}
```
- **Purpose**: Create emergency settings for site
- **Auto-resolve**: Automatically finds contractor from site

```http
PATCH /api/v1/emergency-sirens/settings/{tongPlaceUUID}
```
- **Purpose**: Update emergency settings
- **File Management**: Add/remove emergency plan images

### List Views
```http
GET /api/v1/emergency-sirens/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/siren-list
```
- **Purpose**: Emergency history for contractors
- **Aggregation**: Includes evacuation statistics

```http
GET /api/v1/emergency-sirens/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/siren-list
```
- **Purpose**: Emergency history for partner companies
- **Filtering**: Only emergencies relevant to partner company

## 🔐 Security & Authorization

### Multi-Layer Authentication
1. **HealthStatusCheckGuard**: System health verification
2. **JWTUserGuard**: User authentication via JWT
3. **EmergencySirenGuard**: Emergency state awareness
4. **RoleGuard**: Permission-based access control

### Permission Matrix
| Action | Contractor | Partner Company | Site Admin | Common User |
|--------|------------|-----------------|------------|-------------|
| Create Emergency | OWNER/CO_OWNER/MANAGER | ❌ | ❌ | ❌ |
| Deactivate Emergency | OWNER/CO_OWNER/MANAGER | ❌ | ❌ | ❌ |
| View Emergency Status | ALL | ALL | ALL | ALL |
| Update Location | ALL | ALL | ALL | ALL |
| Report Evacuation | ALL | ALL | ALL | ALL |
| Manage Settings | OWNER/CO_OWNER/MANAGER | OWNER/CO_OWNER/MANAGER | OWNER/CO_OWNER/MANAGER | ❌ |
| View Emergency List | OWNER/CO_OWNER/MANAGER | OWNER/CO_OWNER/MANAGER | OWNER/CO_OWNER/MANAGER | ❌ |

### Emergency Siren Guard
```typescript
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
```
**Purpose**: Blocks certain API calls during active emergencies to prioritize emergency response

## 📈 Advanced Features

### Geospatial Data Management
- **Coordinate System**: WGS84 (SRID 4326)
- **Indexing**: MongoDB 2dsphere index for efficient location queries
- **Dual Storage**: MySQL Point columns + MongoDB embedded documents

### Real-Time Communications
#### WebSocket Integration
```typescript
// Emergency activation broadcast
await this.tongPlacesGateway.sendEmergencySirenIssued(tongPlaceUUID, socketMessage);
await this.tongPlacesApproveAttendancesGateway.sendEmergencySirenIssued(tongPlaceUUID, socketMessage);

// Location update broadcast
await this.tongPlacesApproveAttendancesGateway.broadCastLocationUpdatedSingleEscapeTargetInfo(escapeTargetUser);

// Evacuation status broadcast
await this.tongPlacesApproveAttendancesGateway.broadCastIsEscapeUpdatedSingleEscapeTargetInfo(result);
```

### Timezone Handling
```typescript
// Site-specific timezone calculations
const attendanceTargetDay = moment
  .tz(current, tongPlace.timeZoneLocale)
  .startOf('day')
  .toDate();

// Activation time window validation
const isBetween = currentTimeMoment.isBetween(
  possibleInitiateStartedAtMoment,
  possibleInitiateEndedAtMoment,
  null,
  '[]'
);
```

### Performance Optimizations

#### Batch Processing
- **Evacuation List Creation**: Batch insert 1000 documents at a time
- **FCM Notifications**: Single multicast message to all devices
- **MongoDB Aggregation**: Efficient evacuation statistics calculation

#### Query Optimization
```typescript
// MongoDB indexes for performance
schema.index({ 'accidentLocation.coordinates': '2dsphere' });
schema.index({ initiatedAtLocal: -1, accidentStateState: 1 });
schema.index({ terminatedAtLocal: -1, accidentStateState: -1 });
```

## 📊 Data Aggregation System

### Evacuation Statistics
```typescript
interface evacueeCountAggregationResultItemType {
  _id: Types.ObjectId;              // Emergency ID
  totalTargetCount: number;         // Total people to evacuate
  evacueeCount: number;             // Successfully evacuated
  NonEvacueeCount: number;          // Still need to evacuate
}
```

### Organization-Level Aggregation
```typescript
// Contractor evacuation statistics
const contractorAggregateStage: PipelineStage = {
  $group: {
    _id: '$contractorUUID',
    contractorUUID: { $first: '$contractorUUID' },
    totalTargetCount: { $sum: 1 },
    evacueeCount: { $sum: { $cond: [{ $eq: ['$isEscape', true] }, 1, 0] } },
    NonEvacueeCount: { $sum: { $cond: [{ $eq: ['$isEscape', false] }, 1, 0] } },
  },
};
```

## 🔄 Integration Points

### Attendance System Integration
- **Source Data**: Real-time attendance records for evacuation list generation
- **User Validation**: Ensures emergency initiator is actually on-site
- **Permission Profiles**: Links to contractor/partner company permission systems

### File Management Integration
- **Emergency Plans**: S3-based storage for emergency evacuation plans
- **Image Upload**: Support for up to 10 emergency plan images per site
- **File Lifecycle**: Automatic cleanup when settings are updated

### National Holidays Integration
- **Weekday Validation**: Prevents emergency activation on weekends/holidays in weekday-only mode
- **Timezone Awareness**: Holiday checking respects site timezone

### WebSocket Gateway Integration
- **Real-time Updates**: Live emergency status updates
- **Location Tracking**: Real-time user location updates
- **Status Broadcasting**: Evacuation status changes

## 🚨 Business Rules & Constraints

### Emergency Activation Rules
1. **Single Active Emergency**: Only one emergency per site at a time
2. **Time Window Compliance**: Must be within configured activation hours
3. **Mode Compliance**: Weekday-only mode respects holidays and weekends
4. **Attendance Requirement**: Initiator must be checked in to site
5. **Settings Requirement**: Emergency settings must be configured

### Evacuation Rules
1. **Automatic List Generation**: All checked-in users automatically included
2. **Permission Profile Lookup**: Each user linked to their organizational permission profile
3. **Real-time Tracking**: Location updates tracked throughout emergency
4. **Status Reporting**: Users can self-report evacuation status

### Deactivation Rules
1. **Authority Validation**: Only contractor managers can deactivate
2. **Completion Check**: Normal deactivation requires all users evacuated
3. **Force Override**: Managers can force deactivation if needed
4. **Audit Trail**: Complete record of who activated/deactivated and when

## 🔮 Reconstruction Guidelines

### Database Schema Recreation
1. **MySQL Tables**:
   - Create `EmergencySirenSettingsEntity` with composite primary key
   - Set up spatial columns with proper SRID (4326)
   - Configure file relationships for emergency plan images

2. **MongoDB Collections**:
   - Create emergency siren documents with proper indexing
   - Set up escape target collection with geospatial indexes
   - Configure FCM transaction tracking

### Service Implementation Priority
1. **Settings Management**: Core configuration system
2. **Emergency Activation**: Complex validation and creation logic
3. **FCM Integration**: Multi-platform notification system
4. **Location Tracking**: Real-time geospatial updates
5. **Evacuation Management**: Status tracking and aggregation
6. **Deactivation Logic**: Completion validation and cleanup

### API Development Sequence
1. **Settings CRUD**: Create, read, update emergency settings
2. **Emergency Lifecycle**: Activation and deactivation endpoints
3. **Status Monitoring**: Real-time status checking endpoints
4. **User Management**: Evacuation list and status updates
5. **Real-time Features**: WebSocket integration and FCM notifications

### Integration Requirements
1. **Attendance System**: Real-time attendance data access
2. **Permission System**: User permission profile validation
3. **File Management**: S3 integration for emergency plans
4. **WebSocket System**: Real-time communication channels
5. **FCM Service**: Multi-platform push notification system
6. **National Holidays**: Holiday validation service

---

*This documentation provides complete coverage of the emergency-sirens module, enabling full understanding and reconstruction of this critical safety management component in the HongTong construction site management system.*