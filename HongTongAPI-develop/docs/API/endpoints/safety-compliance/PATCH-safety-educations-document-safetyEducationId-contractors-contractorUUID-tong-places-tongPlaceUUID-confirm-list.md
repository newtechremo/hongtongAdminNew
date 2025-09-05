# PATCH /v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list

## 1. Endpoint Overview

The Contractor Safety Education Confirmation API enables comprehensive tracking and management of safety education completion status for construction workers. This endpoint processes bulk confirmation updates, manages user confirmation lists, and maintains regulatory compliance records for safety training completion. It supports both individual and bulk confirmation operations while integrating with attendance systems and worker certification processes.

**Key Features:**
- Bulk safety education completion confirmation for multiple workers
- Real-time confirmation status tracking with timestamp recording
- Integration with attendance management systems for worker verification
- Regulatory compliance documentation for safety training completion
- Support for both confirmed and unconfirmed status management
- Worker certification integration with safety education completion
- Audit trail maintenance for safety compliance monitoring
- Mobile-first design for on-site confirmation operations

## 2. HTTP Method & URL

```http
PATCH /v1/safety-educations/document/{safetyEducationId}/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/confirm-list
```

**Path Parameters:**
- `safetyEducationId` (required): MongoDB ObjectId of the safety education document
- `contractorUUID` (required): UUID of the contractor organization managing the confirmation
- `tongPlaceUUID` (required): UUID of the construction site where safety education was conducted

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Permissions**: Contractor management permissions for the specified contractor
- **Access Control**: Users must have confirmation management permissions for the contractor organization
- **Resource Validation**: System validates contractor ownership of safety education document

**Permission Matrix:**
| User Role | Required Permission | Access Level |
|-----------|-------------------|--------------|
| Contractor Owner | Full contractor permissions | Complete confirmation management |
| Site Manager | Site management permissions | Worker confirmation management |
| Safety Manager | Safety management permissions | Safety education confirmation |
| Supervisor | Limited contractor permissions | Assigned worker confirmation |

## 4. Request Parameters

### Path Parameters
```typescript
{
  safetyEducationId: string;  // MongoDB ObjectId, safety education document
  contractorUUID: string;     // UUID v4, contractor organization
  tongPlaceUUID: string;      // UUID v4, construction site
}
```

### Request Body
```typescript
{
  // Confirmation Management
  confirmList?: Array<{                              // Optional: Users to mark as confirmed
    userUUID: string;                                // User UUID to confirm
    confirmedAt?: string;                            // Optional: ISO datetime (defaults to current time)
    confirmationMethod?: 'DIGITAL' | 'MANUAL' | 'ATTENDANCE'; // Confirmation method
    notes?: string;                                  // Optional: Confirmation notes
  }>;
  
  unConfirmList?: Array<{                            // Optional: Users to mark as unconfirmed
    userUUID: string;                                // User UUID to unconfirm
    reason?: string;                                 // Optional: Reason for unconfirmation
    unconfirmedAt?: string;                         // Optional: ISO datetime (defaults to current time)
  }>;
  
  // Bulk Operations
  confirmAllAttendees?: boolean;                     // Optional: Confirm all attendees from attendance records
  resetAllConfirmations?: boolean;                   // Optional: Reset all confirmations (admin only)
  
  // System Configuration
  timeZone?: TIME_ZONE;                             // Optional: Client timezone (IANA identifier)
  checkWorkingDate?: string;                        // Optional: Specific date for attendance integration
}
```

### Confirmation Methods
- `DIGITAL`: Digital confirmation via mobile app or web interface
- `MANUAL`: Manual confirmation by supervisor or safety manager
- `ATTENDANCE`: Automatic confirmation based on attendance records

### Validation Rules
- All UUIDs must be valid UUID v4 format
- `safetyEducationId` must be valid MongoDB ObjectId
- Safety education document must exist and belong to contractor
- User must have contractor permissions for the specified contractor
- At least one of `confirmList` or `unConfirmList` must be provided
- Users in confirmation lists must be associated with the contractor
- Cannot confirm and unconfirm the same user in single request
- `checkWorkingDate` must match safety education date if provided

## 5. Request/Response Examples

### Request Example - Individual Worker Confirmations
```http
PATCH /v1/safety-educations/document/60f7b2c8e1b2a3d4e5f6g7h8/contractors/550e8400-e29b-41d4-a716-446655440000/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/confirm-list
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "confirmList": [
    {
      "userUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
      "confirmedAt": "2024-01-20T10:30:00Z",
      "confirmationMethod": "DIGITAL",
      "notes": "Completed full safety training session"
    },
    {
      "userUUID": "6ba7b815-9dad-11d1-80b4-00c04fd430c8", 
      "confirmationMethod": "MANUAL",
      "notes": "Confirmed by site supervisor"
    },
    {
      "userUUID": "6ba7b816-9dad-11d1-80b4-00c04fd430c8",
      "confirmationMethod": "ATTENDANCE"
    }
  ],
  "unConfirmList": [
    {
      "userUUID": "6ba7b817-9dad-11d1-80b4-00c04fd430c8",
      "reason": "Left early, incomplete training",
      "unconfirmedAt": "2024-01-20T10:15:00Z"
    }
  ],
  "timeZone": "Asia/Seoul",
  "checkWorkingDate": "2024-01-20"
}
```

### Request Example - Bulk Attendance-Based Confirmation
```http
PATCH /v1/safety-educations/document/60f7b2c8e1b2a3d4e5f6g7h8/contractors/550e8400-e29b-41d4-a716-446655440000/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/confirm-list
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "confirmAllAttendees": true,
  "checkWorkingDate": "2024-01-20",
  "timeZone": "Asia/Seoul"
}
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "confirmationResults": {
    "confirmed": [
      {
        "userUUID": "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Kim Min-soo",
        "confirmedAt": "2024-01-20T10:30:00.000Z",
        "confirmationMethod": "DIGITAL",
        "confirmedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8",
        "notes": "Completed full safety training session"
      },
      {
        "userUUID": "6ba7b815-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Lee Su-jin",
        "confirmedAt": "2024-01-20T10:30:15.000Z",
        "confirmationMethod": "MANUAL",
        "confirmedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8",
        "notes": "Confirmed by site supervisor"
      },
      {
        "userUUID": "6ba7b816-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Park Dong-hyun",
        "confirmedAt": "2024-01-20T10:30:30.000Z",
        "confirmationMethod": "ATTENDANCE",
        "confirmedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8"
      }
    ],
    "unconfirmed": [
      {
        "userUUID": "6ba7b817-9dad-11d1-80b4-00c04fd430c8",
        "userName": "Choi Jung-woo",
        "unconfirmedAt": "2024-01-20T10:15:00.000Z",
        "reason": "Left early, incomplete training",
        "unconfirmedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8"
      }
    ]
  },
  "confirmationSummary": {
    "totalConfirmed": 3,
    "totalUnconfirmed": 1,
    "newConfirmations": 3,
    "removedConfirmations": 1,
    "totalTargetUsers": 18,
    "completionRate": 88.89
  },
  "safetyEducationStatus": {
    "_id": "60f7b2c8e1b2a3d4e5f6g7h8",
    "educationDate": "2024-01-20T00:00:00.000Z",
    "educationCategory": "NORMAL_EDUCATION",
    "isApproved": true,
    "confirmedCount": 16,
    "unconfirmedCount": 2,
    "totalTargetCount": 18,
    "completionRate": 88.89,
    "lastConfirmationUpdate": "2024-01-20T10:30:30.000Z"
  },
  "attendanceIntegration": {
    "attendanceDate": "2024-01-20",
    "totalAttendees": 18,
    "confirmedFromAttendance": 15,
    "manualConfirmations": 1,
    "attendanceMatchRate": 83.33
  }
}
```

### Error Response Examples

**400 Bad Request - Empty Confirmation Lists**
```json
{
  "statusCode": 400,
  "message": "At least one of confirmList or unConfirmList must be provided",
  "error": "Bad Request"
}
```

**403 Forbidden - Insufficient Contractor Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST not allowed access this resource data. Not Contractor User",
  "error": "Forbidden"
}
```

**404 Not Found - Safety Education Document**
```json
{
  "statusCode": 404,
  "message": "Safety education document not found for specified contractor",
  "error": "Not Found"
}
```

**422 Unprocessable Entity - User Not Found**
```json
{
  "statusCode": 422,
  "message": "User 6ba7b817-9dad-11d1-80b4-00c04fd430c8 not found in contractor organization",
  "error": "Unprocessable Entity"
}
```

## 6. Business Logic

### Safety Education Confirmation Processing Flow
```typescript
// 1. Document and permission validation
const safetyEducation = await this.safetyEducationService.findContractorDocument(
  safetyEducationId,
  contractorUUID
);

const hasPermission = req.decodedToken.user.permission.Contractor?.[contractorUUID];
if (!hasPermission) {
  throw new ForbiddenException("Not Contractor User");
}

// 2. Attendance integration (if required)
let attendanceRecords;
if (confirmAllAttendees || checkWorkingDate) {
  attendanceRecords = await this.attendanceService.findByDateAndContractor(
    checkWorkingDate || safetyEducation.educationDate,
    contractorUUID,
    tongPlaceUUID
  );
}

// 3. Confirmation processing
const confirmationResults = {
  confirmed: [],
  unconfirmed: [],
  errors: []
};

// Process confirmations
if (confirmList) {
  for (const confirmation of confirmList) {
    try {
      const result = await this.processConfirmation(
        safetyEducationId,
        confirmation,
        req.decodedToken.user
      );
      confirmationResults.confirmed.push(result);
    } catch (error) {
      confirmationResults.errors.push({ userUUID: confirmation.userUUID, error: error.message });
    }
  }
}

// Process unconfirmations
if (unConfirmList) {
  for (const unconfirmation of unConfirmList) {
    try {
      const result = await this.processUnconfirmation(
        safetyEducationId,
        unconfirmation,
        req.decodedToken.user
      );
      confirmationResults.unconfirmed.push(result);
    } catch (error) {
      confirmationResults.errors.push({ userUUID: unconfirmation.userUUID, error: error.message });
    }
  }
}
```

### Confirmation List Management
- **Confirmed List Updates**: MongoDB collection for confirmed users with timestamp and method tracking
- **Unconfirmed List Updates**: Separate collection for unconfirmed users with reason tracking
- **Real-time Statistics**: Confirmation counts updated in real-time for dashboard display
- **Audit Trail**: Complete history of confirmation changes for compliance purposes

### Attendance Integration
- **Automatic Confirmation**: Users with attendance records can be auto-confirmed
- **Attendance Matching**: System matches attendance records with safety education participants
- **Date Validation**: Confirmation dates validated against attendance dates
- **Override Capabilities**: Manual confirmations can override attendance-based confirmations

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Confirmation updates processed successfully
- **400 Bad Request**: Invalid request parameters or empty confirmation lists
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient contractor permissions or access violations
- **404 Not Found**: Safety education document or contractor not found
- **422 Unprocessable Entity**: User validation errors or business logic violations
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Database update or system processing errors

### Confirmation Processing Errors
1. **User Not Found**: Specified user UUID not found in contractor organization
2. **Duplicate Confirmations**: Attempt to confirm already confirmed user
3. **Date Validation Errors**: Confirmation dates outside acceptable ranges
4. **Attendance Mismatch**: User not present in attendance records when required
5. **Permission Violations**: User lacks permissions to confirm specific workers
6. **Document State Errors**: Safety education document in non-confirmable state

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main document with confirmation statistics
  - `RiskAssessmentConfirmedList`: Individual user confirmations with details
  - `RiskAssessmentUnConfirmedList`: Unconfirmed users with reasons
  - `SafetyEducationLatestConfirm`: Latest confirmation status cache
- **MySQL Tables**:
  - `contractors`: Contractor organization information
  - `tong_place_attendances`: Attendance records for integration
  - `users`: User information for validation

### Confirmation Processing Operations
```javascript
// Confirmation record creation
const confirmationRecord = {
  document: ObjectId(safetyEducationId),
  checkWorkingDate: moment.tz(educationDate, tongPlace.timeZoneLocale).startOf('day').toDate(),
  confirmedUsers: confirmList.map(conf => ({
    userUUID: conf.userUUID,
    confirmedAt: conf.confirmedAt ? new Date(conf.confirmedAt) : new Date(),
    confirmationMethod: conf.confirmationMethod || 'MANUAL',
    confirmedBy: req.decodedToken.user.uuid,
    notes: conf.notes
  }))
};

await this.confirmedListModel.updateOne(
  { document: ObjectId(safetyEducationId) },
  { $set: confirmationRecord },
  { upsert: true }
);

// Real-time statistics update
const confirmationStats = await this.calculateConfirmationStatistics(safetyEducationId);
await this.safetyEducationModel.updateOne(
  { _id: ObjectId(safetyEducationId) },
  { 
    $set: {
      confirmedCount: confirmationStats.confirmed,
      unconfirmedCount: confirmationStats.unconfirmed,
      totalTargetCount: confirmationStats.total,
      completionRate: (confirmationStats.confirmed / confirmationStats.total) * 100,
      lastConfirmationUpdate: new Date()
    }
  }
);
```

### Confirmation Statistics Calculation
```typescript
// Real-time confirmation count calculation
const calculateConfirmationStatistics = async (safetyEducationId: string) => {
  const [confirmedList, unconfirmedList, targetUsers] = await Promise.all([
    this.confirmedListModel.findOne({ document: ObjectId(safetyEducationId) }),
    this.unconfirmedListModel.findOne({ document: ObjectId(safetyEducationId) }),
    this.getTargetUsersForSafetyEducation(safetyEducationId)
  ]);

  const confirmedCount = confirmedList?.confirmedUsers?.length || 0;
  const unconfirmedCount = unconfirmedList?.unconfirmedUsers?.length || 0;
  const totalTargetCount = targetUsers.length;

  return {
    confirmed: confirmedCount,
    unconfirmed: unconfirmedCount,
    total: totalTargetCount,
    completionRate: totalTargetCount > 0 ? (confirmedCount / totalTargetCount) * 100 : 0
  };
};
```

## 9. Integration Points

### External Services
- **Attendance Management System**: Integration for automatic confirmation based on attendance
- **User Management Service**: User validation and information retrieval
- **Contractor Service**: Permission validation and organization information
- **Notification Service**: Confirmation status notifications to stakeholders
- **Compliance Reporting Service**: Safety education completion data for regulatory reports

### Related APIs
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List safety education with confirmation status
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`: View detailed confirmation information
- `PATCH /v1/safety-educations/document/{safetyEducationId}/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/confirm-list`: Partner company confirmations
- `GET /v1/safety-educations/over-month/{monthCount}/list/{tongPlaceUUID}`: Historical confirmation data

### Workflow Integration
- **Mobile App Updates**: Real-time confirmation updates synchronized to mobile applications
- **Dashboard Refresh**: Safety compliance dashboards updated with new confirmation data
- **Certification Systems**: Worker safety certifications updated based on confirmation status
- **Audit Reports**: Confirmation data feeds into regulatory compliance reports

## 10. Performance Considerations

### Confirmation Processing Optimization
- **Batch Operations**: Multiple confirmations processed in single database transaction
- **Concurrent Processing**: Parallel processing of confirmation and unconfirmation lists
- **Cache Updates**: Real-time cache updates for frequently accessed confirmation statistics
- **Index Optimization**: Database indexes optimized for confirmation queries

### Scalability Factors
- **Connection Pooling**: Efficient database connection management during bulk operations
- **Memory Management**: Optimized memory usage for large confirmation lists
- **Queue Processing**: Background queue processing for attendance integration
- **Statistics Caching**: Confirmation statistics cached for dashboard performance

### Performance Monitoring Metrics
- **Confirmation Processing Time**: Monitor time to process bulk confirmation requests
- **Database Query Performance**: Track query performance for confirmation statistics
- **Cache Hit Rates**: Monitor cache effectiveness for confirmation data
- **Attendance Integration Performance**: Track attendance matching operation performance

## 11. Security & Compliance

### Access Control Security
- **Permission-Based Confirmation**: Strict validation of user permissions before processing confirmations
- **Cross-Organization Protection**: Prevention of confirmation access to other contractors' data
- **Audit Trail Maintenance**: Complete logging of all confirmation activities for security auditing
- **User Validation**: Comprehensive validation of user existence and contractor association

### Data Protection
- **Confirmation Data Integrity**: Immutable confirmation records with timestamp protection
- **Personal Information Protection**: User data access limited to authorized personnel only
- **Secure Confirmation Methods**: Multiple confirmation methods with appropriate security levels
- **Data Retention Compliance**: Confirmation records maintained according to regulatory requirements

### Construction Safety Compliance
- **Regulatory Documentation**: Confirmation records serve as proof of safety training completion
- **Worker Certification Support**: Confirmation data supports worker safety certification processes
- **Audit Trail Requirements**: Complete confirmation history maintained for regulatory audits
- **Compliance Reporting**: Real-time confirmation data feeds into safety compliance reports

### Business Compliance
- **Safety Training Verification**: Confirmation system ensures verifiable safety training completion
- **Liability Protection**: Proper confirmation documentation protects organizations from liability
- **Insurance Requirements**: Confirmation records support insurance compliance for construction projects
- **Quality Assurance**: Confirmation tracking ensures quality and completeness of safety training programs

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0