# Final Batch: Critical Safety, Document Management & System Integration APIs

## Emergency Siren Management APIs

### 1. Create Emergency Siren - `/v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID` (POST)

**Purpose**: Creates an emergency siren alert, generates evacuee list, and sends FCM notifications to all attendees

**Authentication**: JWT User Guard
**Authorization**: None specified

**Request Body**:
```typescript
{
  initiateMode: string,  // EmergencySettingsMode.ALL_DAYS or EmergencySettingsMode.WEEK_DAYS_ONLY
  // Additional properties from CreateEmergencySirenBodyDto
}
```

**Response**:
```typescript
{
  emergencySiren: {
    _id: string,
    tongPlaceUUID: string,
    tongPlaceName: string,
    accidentState: 'Activating',
    accidentStateName: 'Activating',
    initiatedAtLocal: Date,
    initiatedAtUTC: Date,
    initiatorUUID: string,
    initiatorName: string,
    initiatorPhone: string,
    initiatorJobTitle: string,
    initiatorAffiliatedCompany: string
  },
  emergencySirenSetting: EmergencySirenSetting,
  escapeTargetCount: {
    totalCount: number,
    isEscapedCount: number,
    isNotEscapedCount: number
  }
}
```

**Key Features**:
- Validates emergency siren settings and time constraints
- Creates evacuee target list from current attendance data  
- Sends multi-platform FCM notifications (Android, iOS, Web)
- Broadcasts WebSocket messages for real-time updates
- Supports both all-day and weekdays-only initiation modes

### 2. Deactivate Emergency Siren - `/v1/emergency-sirens/contractors/:contractorUUID/tong-places/:tongPlaceUUID/sirens/:emergencySirenId` (PATCH)

**Purpose**: Terminates an active emergency siren situation

**Authentication**: JWT User Guard + Role Guard
**Authorization**: Contractor OWNER, CO_OWNER, MANAGER roles

**Request Body**:
```typescript
{
  isForce: boolean  // Force deactivation even if not all evacuated
}
```

**Response**: Same as create, but with deactivated state

### 3. Get Emergency Siren Status - `/v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId` (GET)

**Purpose**: Retrieves current status of specific emergency siren

**Authentication**: JWT User Guard + Role Guard  
**Authorization**: All TongPlace roles (OWNER to VIEWER)

**Response**:
```typescript
{
  emergencySiren: {
    _id: string,
    accidentState: string,
    accidentStateName: string,
    // ... other siren details
  } | null
}
```

### 4. Get Evacuation Target Users - `/v1/emergency-sirens/tong-places/:tongPlaceUUID/sirens/:emergencySirenId/escape-target-users` (GET)

**Purpose**: Retrieves list of evacuation target users for emergency

**Authentication**: JWT User Guard + Role Guard
**Authorization**: All TongPlace roles

**Query Parameters**:
```typescript
{
  // Query parameters from GetEscapeTargetUsersQueryDto
}
```

**Response**:
```typescript
{
  escapeTargetUsers: Array<{
    userUUID: string,
    isEscape: boolean,
    locationHistory: Array<{
      latitude: number,
      longitude: number,
      timestamp: Date
    }>,
    permissionProfile: object,
    // ... additional user details
  }>
}
```

### 5. Update Evacuation Location - `/v1/emergency-sirens/sirens/:emergencySirenId/escape-targets/locations` (PATCH)

**Purpose**: Updates evacuation target user's location during emergency

**Authentication**: JWT User Guard

**Request Body**:
```typescript
{
  points: Array<{
    latitude: number,
    longitude: number,
    timestamp: Date
  }>
}
```

**Response**:
```typescript
{
  escapeTargetUser: {
    userUUID: string,
    locationHistory: Array<LocationPoint>,
    // ... updated user details
  }
}
```

### 6. Update Evacuation Status - `/v1/emergency-sirens/sirens/:emergencySirenId/escape-targets/escape-state` (PATCH)

**Purpose**: Updates user's evacuation status (escaped/not escaped)

**Authentication**: JWT User Guard

**Request Body**:
```typescript
{
  isEscape: boolean
}
```

**Response**:
```typescript
{
  emergencySirenDocument: object,
  escapeTargetUser: object,
  emergencySirenSetting: object
}
```

### 7. Emergency Siren Settings Management

#### Create Settings - `/v1/emergency-sirens/settings/tong-places/:tongPlaceUUID` (POST)

**Purpose**: Creates emergency siren configuration for a workplace

**Authentication**: JWT User Guard + Role Guard
**Authorization**: Multi-level (Contractor, PartnerCompany, TongPlace MANAGER+ roles)

**Request**: Multipart form with images and settings data

#### Update Settings - `/v1/emergency-sirens/settings/:tongPlaceUUID` (PATCH) 

**Purpose**: Updates emergency siren configuration

**Authentication**: JWT User Guard + Role Guard
**Authorization**: Multi-level MANAGER+ roles

---

## Attendance Accident Management APIs

### 1. Find Attendance Accident - `/v1/attendance-accidents/:tongPlaceAttendanceUUID` (GET)

**Purpose**: Retrieves accident details for specific attendance record

**Authentication**: JWT User Guard + Emergency Siren Guard

**Response**:
```typescript
{
  uuid: string,
  accidentReason: string,
  accidentMeasure: string | null,
  accidentOccurredAt: Date,
  register: {
    name: string,
    phone: string,
    affiliatedCompany: string,
    affiliatedCompanyType: string,
    jobTitle: string
  },
  responder: {
    contractorResponder: ContractorPermissionProfile | null,
    partnerCompanyResponder: PartnerCompanyPermissionProfile | null,
    tongPlaceResponder: TongPlacePermissionProfile | null
  }
}
```

### 2. Update Accident Measures - `/v1/attendance-accidents/update-measure/:resource/:resourceUUID` (PATCH)

**Purpose**: Updates accident response measures and marks as complete

**Authentication**: JWT User Guard + Emergency Siren Guard

**Path Parameters**:
- `resource`: contractor | partner-company | tong-place
- `resourceUUID`: UUID of the managing organization

**Request Body**:
```typescript
{
  tongPlaceAttendanceUUID: string,
  accidentMeasure: string,
  // Additional measure details
}
```

**Key Features**:
- Updates attendance notes to ACCIDENT_MEASURE_COMPLETE
- Updates all related attendance records (contractor, partner company, tong place)
- Associates responder permission profile with the response

### 3. Modify Accident Information - `/v1/attendance-accidents/modify/:resource/:resourceUUID` (PATCH)

**Purpose**: Modifies accident cause and response details

**Authentication**: JWT User Guard + Emergency Siren Guard

**Request Body**:
```typescript
{
  accidentReason?: string,
  accidentMeasure?: string
}
```

### 4. Get Accident List - `/v1/attendance-accidents/get-list/:tongPlaceUUID` (GET)

**Purpose**: Retrieves list of workplace accidents with filtering

**Authentication**: JWT User Guard + Emergency Siren Guard + Role Guard
**Authorization**: Hierarchical access (Contractor > PartnerCompany > TongPlace)

**Query Parameters**:
```typescript
{
  targetDay: Date,
  page?: number,
  count?: number
}
```

**Response**:
```typescript
{
  attendanceAccident: Array<{
    uuid: string,
    accidentReason: string,
    accidentMeasure: string | null,
    register: UserInfo,
    responder: ResponderInfo
  }>,
  count: number
}
```

---

## Safety Education Compliance APIs

### Safety Education Controller 

**Note**: Full controller analysis requires reading the safety-educations.controller.ts file, which wasn't included in this batch. Based on the file listing, this would handle:

- Safety education completion tracking
- Compliance reporting
- Educational content delivery
- Progress monitoring

---

## File Management APIs

### 1. Update File - `/v1/files/:fileUUID` (PATCH)

**Purpose**: Updates file metadata and shares across permission profiles

**Authentication**: JWT User Guard

**Request Body**:
```typescript
{
  name?: string,
  description?: string,
  profileUUID?: string,  // Optional: for profile context return
  tongPlacePermissionProfileUUID?: string,  // Optional: for tong place context
  // Additional update fields
}
```

**Response**: 
- If `profileUUID` provided: Returns profile with updated fileList
- If `tongPlacePermissionProfileUUID` provided: Returns tongPlacePermissionProfile and tongPlaceAttendanceInfo
- Otherwise: Returns updated file object

**Key Features**:
- Updates file metadata across all sharing contexts
- Batch updates file shares for contractor, partner company, and tong place permission profiles
- Supports contextual response based on requesting entity
- Maintains file sharing relationships

---

## Employee Feedback Management APIs

### 1. Create Employee Feedback - `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back` (POST)

**Purpose**: Creates employee feedback with before/after processing states

**Authentication**: JWT User Guard + Emergency Siren Guard + Role Guard
**Authorization**: Multi-level COMMON_MEMBER+ roles

**Request**: Multipart form with images and feedback data
**Request Body**:
```typescript
{
  content: string,
  place: string,
  isProcessing?: boolean,
  permissionProfileType: 'ContractorPermissionProfile' | 'PartnerCompanyPermissionProfile' | 'TongPlacePermissionProfile',
  permissionProfileUUID: string,
  // Image files handled via multipart
}
```

**Response**:
```typescript
{
  uuid: string,
  content: string,
  place: string,
  isProcessing: boolean,
  isPublic: boolean,
  authorUUID: string,
  permissionProfile: object,
  images: Array<File>,
  beforeFeedBack: object | null,
  afterFeedBack: object | null,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Toggle Feedback Visibility - `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID/is-public` (PATCH)

**Purpose**: Toggles public/private status of employee feedback

**Authentication**: JWT User Guard + Role Guard
**Authorization**: Contractor MANAGER+ roles only

### 3. Get Public Feedback Detail - `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:employeeFeedBackUUID` (GET)

**Purpose**: Retrieves detailed view of public feedback (or own private feedback)

**Authentication**: JWT User Guard + Role Guard
**Authorization**: All roles (VIEWER+) can access

### 4. Update Before/After Feedback - Multiple endpoints (PATCH)

**Before**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/before/:employeeFeedBackUUID/infos`
**After**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/after/:employeeFeedBackUUID/infos`

**Purpose**: Updates pre/post-processing feedback content with image management

**Authentication**: JWT User Guard + Role Guard
**Authorization**: Contractor MANAGER+ roles

**Request**: Multipart form with images and content updates
**Features**:
- Image upload/removal management
- Content and location updates
- Processing status updates
- Risk type classification (for after feedback)

### 5. Get Feedback Lists - Multiple endpoints (GET)

**Public List**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list`
**All List**: `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/all/list`

**Purpose**: Lists employee feedback with pagination and permission-based filtering

**Query Parameters**:
```typescript
{
  page: number,
  count: number
}
```

### 6. Delete Employee Feedback - `/v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID` (DELETE)

**Purpose**: Removes employee feedback and associated files

**Authentication**: JWT User Guard + Role Guard  
**Authorization**: Contractor MANAGER+ roles

---

## National Holidays Integration APIs

### 1. Get Holidays Metadata - `/v1/national-holli-days/meta-data` (GET)

**Purpose**: Retrieves Google Calendar holiday metadata (Internal use only)

**Authentication**: Internal Auth Guard
**Note**: For cron jobs and internal system use only

### 2. Upsert Holiday Data - `/v1/national-holli-days/meta-data` (PATCH) 

**Purpose**: Updates national holiday data from Google Calendar integration

**Authentication**: Internal Auth Guard
**Note**: For automated synchronization processes

### 3. Get National Holidays - `/v1/national-holli-days/list/:nationalCode` (GET)

**Purpose**: Retrieves stored national holidays for specific country

**Authentication**: Internal Auth Guard

**Path Parameters**:
- `nationalCode`: Country code (e.g., 'KR', 'US')

**Query Parameters**:
```typescript
{
  startOfYearDate?: string  // ISO date string, defaults to current year
}
```

**Response**:
```typescript
{
  nationalHolliDays: Array<{
    uuid: string,
    nationalCode: string,
    holyDayName: string,
    holyDayUTC0: Date,
    createdAt: Date,
    updatedAt: Date
  }>
}
```

---

## Payment Processing APIs

### 1. Payment Confirmation - `/v1/payments/confirm` (POST)

**Purpose**: Processes payment confirmation with Toss payment system

**Request Body**: `CreatePaymentDto`

### 2. Test Order ID Generation - `/v1/payments/test/orderId` (POST)

**Purpose**: Generates test order ID for development/testing

**Response**:
```typescript
{
  orderId: string  // UUID
}
```

### 3. Billing Key Management - `/v1/payments/request-billing-auth/:responseStatus` (GET)

**Purpose**: Handles billing key authentication flow with Toss

**Path Parameters**:
- `responseStatus`: Payment response status

**Query Parameters**:
```typescript
{
  customerKey: string,
  authKey: string
}
```

**Response**:
```typescript
{
  orderId: string,
  data: TossBillingKeyResponse
}
```

### 4. Test Documentation Endpoints - Multiple (POST)

**Purpose**: Provides test endpoints for Toss payment API documentation

Endpoints for testing:
- `/v1/payments/test/card-docs` - Card payment testing
- `/v1/payments/test/payment-docs` - General payment testing  
- `/v1/payments/test/billing-docs` - Billing system testing
- `/v1/payments/test/cash-receipt-docs` - Cash receipt testing
- `/v1/payments/test/settlement-docs` - Settlement testing
- `/v1/payments/test/transaction-docs` - Transaction testing

---

## Security & Compliance Features

### Common Authentication Patterns:
1. **JWT User Guard**: Standard user authentication
2. **Emergency Siren Guard**: Blocks access during active emergency situations
3. **Role Guard**: Hierarchical permission checking
4. **Internal Auth Guard**: System-internal authentication

### Permission Hierarchy:
```
OWNER > CO_OWNER > MANAGER > COMMON_MEMBER > VIEWER
```

### Multi-Level Authorization:
- **Contractor Level**: Highest authority
- **PartnerCompany Level**: Mid-level authority  
- **TongPlace Level**: Site-specific authority

### Emergency Safety Features:
- Real-time FCM notifications across all platforms
- WebSocket broadcasting for instant updates
- Location tracking during evacuations
- Hierarchical response management
- Audit trails for all safety actions

### File Management Security:
- Private S3 bucket storage
- Permission profile-based sharing
- File removal tracking
- Cross-entity file synchronization

### Compliance Tracking:
- Accident reporting and response documentation
- Employee feedback management with privacy controls
- Safety education progress monitoring
- National holiday integration for work scheduling

## API Integration Considerations

### Error Handling:
All APIs implement standardized error responses with appropriate HTTP status codes and descriptive messages.

### Transaction Management:
Critical operations use database transactions to ensure data consistency, especially for:
- Emergency siren creation and deactivation
- Accident reporting and response updates
- File updates across multiple entities

### Performance Optimization:
- Batch operations for permission profile updates
- Efficient query patterns for large datasets
- Caching strategies for frequently accessed data

### Real-time Features:
- WebSocket connections for emergency broadcasts
- FCM push notifications for critical alerts
- Location tracking during emergencies

This completes the documentation of the final batch of critical APIs covering emergency management, safety compliance, document handling, and system integration capabilities.