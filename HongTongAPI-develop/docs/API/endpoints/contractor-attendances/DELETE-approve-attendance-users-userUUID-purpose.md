# DELETE /contractor-attendances/approve-attendance/users/:userUUID/:purpose

## Overview
**Critical Life-Safety API** for rejecting contractor attendance approval requests. This endpoint is essential for maintaining safety and security by allowing authorized personnel to deny access to construction sites when personnel do not meet safety requirements or pose security risks. Critical for preventing unauthorized or unsafe individuals from entering construction zones.

## Technical Specification
- **Controller**: `ContractorAttendancesController`
- **Service Method**: `rejectOneContractorAttendanceWhatApproveWaitingAttendance`
- **Route**: `DELETE /v1/contractor-attendances/approve-attendance/users/:userUUID/:purpose`
- **Version**: v1

## Authentication & Authorization
- **Authentication**: Required (`JWTUserGuard`)
- **Health Check**: Required (`HealthStatusCheckGuard`)
- **Emergency Siren Guard**: Required (`EmergencySirenGuard`)
- **Authorization**: Role-based access control (`RoleGuard`)
- **Required Roles**:
  - **Contractor**: `OWNER`, `CO_OWNER`, `MANAGER` (Hierarchy Strength: 0)

## Request Specification

### Path Parameters
```typescript
interface PathParams {
  userUUID: string;                    // User UUID to reject (required)
  purpose: ATTENDANCE_APPROVE_ENUM;    // Approval purpose (required)
}

enum ATTENDANCE_APPROVE_ENUM {
  FIRST_ATTENDANCE = "FIRST_ATTENDANCE",               // First-time site access
  PERMISSION_EXIST_ATTENDANCE = "PERMISSION_EXIST_ATTENDANCE"  // Regular authorized attendance
}
```

### Request Body
```typescript
interface UpdateContractorAttendanceApproveDto {
  contractorUUID: string;     // Contractor UUID (required)
  tongPlaceUUID: string;      // TongPlace UUID (required)
  targetDay: Date;            // Target attendance date (required)
}
```

### Validation Rules
- `userUUID`: Must be valid UUID v4 format
- `purpose`: Must be valid ATTENDANCE_APPROVE_ENUM value
- `contractorUUID`: Must be valid UUID v4 format
- `tongPlaceUUID`: Must be valid UUID v4 format
- `targetDay`: Must be valid date-time format

## Response Specification

### Success Response (200 OK)
```typescript
interface ApproveContractorAttendanceSuccessResponse {
  message: string;  // "attendance reject completed"
}
```

### Business Logic Results
- **Permission Rejection**: Attendance approval request is denied
- **Access Revocation**: For first-time attendance, removes all site access permissions
- **Document Updates**: Updates risk assessment and safety education document confirmations
- **Queue Cleanup**: Removes scheduled attendance-related background jobs
- **Safety Compliance**: Maintains safety documentation integrity

### Error Responses
- **400 Bad Request**: Invalid parameters, user not found, or no pending attendance to reject
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient role permissions for contractor management
- **404 Not Found**: No attendance approval request found for specified user and purpose

## Business Logic Flow

### Primary Process
1. **Parameter Validation**
   - Validate user UUID and purpose parameter
   - Validate contractor and TongPlace UUIDs in request body
   - Check TongPlace operational status

2. **Authorization Check**
   - Verify user has contractor management permissions
   - Ensure emergency siren compatibility
   - Validate access to specified contractor and TongPlace

3. **Attendance Rejection Processing**
   - Find pending attendance approval for specified user and date
   - Reject TongPlace attendance record
   - Remove contractor attendance permissions if first-time access
   - Clean up partner company attendance records if applicable

4. **Safety Document Updates**
   - Remove user from risk assessment document confirmations
   - Update safety education document confirmations
   - Maintain document integrity across organizational levels

5. **System Cleanup**
   - Remove scheduled background jobs for rejected attendance
   - Clean up attendance count cache
   - Update attendance statistics

## Database Operations

### MySQL Transaction Operations
```typescript
// Reject attendance across all organizational levels
const { messageResponse, updatedTongPlaceAttendanceResult } =
  await executeQueryAndOperationWithTransaction(
    this.dataSource,
    async (queryRunner, session) => {
      // 1. Reject TongPlace attendance
      const updatedTongPlaceAttendanceResult =
        await this.attendancesService.rejectTongPlaceAttendanceData(
          findTongPlaceAttendanceParams,
          this.permissionsService,
          queryRunner,
        );

      // 2. Reject contractor attendance
      const updatedContractorAttendanceResult =
        await this.attendancesService.rejectContractorAttendanceData(
          updatedTongPlaceData,
          contractor,
          targetDay,
          body,
          this.permissionsService,
          queryRunner,
        );

      // 3. Reject partner company attendance
      const updatedPartnerCompanyAttendanceResult =
        await this.attendancesService.rejectPartnerCompaniesAttendanceData(
          updatedTongPlaceData,
          body,
          targetDay,
          this.permissionsService,
          queryRunner,
        );

      // 4. Update safety documents
      await Promise.all([
        this.documentsService.rejectRiskAssessmentConfirmAndUnConfirmList(...),
        this.safetyEducationsService.removeSafetyEducationConfirmAndUnConfirmList(...)
      ]);

      return {
        updatedTongPlaceAttendanceResult,
        messageResponse: { message: "attendance reject completed" }
      };
    }
  );
```

### Background Job Cleanup
```typescript
// Remove scheduled attendance-related jobs
await Promise.all(
  updatedTongPlaceAttendanceResult.srcTongPlaceAttendance.map(
    (tongPlaceAttendance: TongPlaceAttendance) => {
      return Array.from({
        length: Environment.Development
          ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
          : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
      }, (_k, v) => generateSystemLeaveJobId(tongPlaceAttendance, v))
      .map((jobId) => this.attendanceQueue.remove(jobId));
    }
  )
);
```

## Dependencies

### Internal Services
- `AttendancesService`: Multi-level attendance management
- `PermissionsService`: Permission management across organizations
- `DocumentsService`: Safety document management
- `SafetyEducationsService`: Safety education document management
- `TongPlacesService`: TongPlace operational status validation

### External Dependencies
- **MySQL**: Attendance and permission data storage
- **MongoDB**: Safety document storage
- **BullMQ**: Background job queue management
- **Redis**: Session and cache management

## Security Considerations

### Access Control Security
- Only contractor managers can reject attendance requests
- Cross-organizational permission validation
- Emergency state compatibility checks

### Safety Compliance Security
- Prevents unsafe personnel from accessing construction sites
- Maintains safety document integrity when rejecting access
- Ensures proper cleanup of safety-related permissions

### Audit Trail
- Complete audit trail of attendance rejections
- Safety document update tracking
- Permission revocation documentation

## Performance Characteristics

### Transaction Processing
- **Atomic Operations**: Full rollback on any failure
- **Multi-Level Updates**: Efficient batch processing across organizational levels
- **Background Job Management**: Asynchronous cleanup of scheduled tasks

### Optimization Notes
- Indexed queries on user, contractor, and TongPlace relationships
- Efficient document update operations
- Batch processing of permission removals

## Usage Examples

### cURL Request - Reject First-Time Attendance
```bash
curl -X DELETE \
  "https://api.hongtong.com/v1/contractor-attendances/approve-attendance/users/user-uuid-1234-5678-9abc-def012345678/FIRST_ATTENDANCE" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "12345678-1234-1234-1234-123456789abc",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "targetDay": "2024-08-24T00:00:00.000Z"
  }'
```

### cURL Request - Reject Regular Attendance
```bash
curl -X DELETE \
  "https://api.hongtong.com/v1/contractor-attendances/approve-attendance/users/user-uuid-1234-5678-9abc-def012345678/PERMISSION_EXIST_ATTENDANCE" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contractorUUID": "12345678-1234-1234-1234-123456789abc",
    "tongPlaceUUID": "87654321-4321-4321-4321-cba987654321",
    "targetDay": "2024-08-24T00:00:00.000Z"
  }'
```

### TypeScript Client
```typescript
interface RejectAttendanceRequest {
  userUUID: string;
  purpose: 'FIRST_ATTENDANCE' | 'PERMISSION_EXIST_ATTENDANCE';
  contractorUUID: string;
  tongPlaceUUID: string;
  targetDay: Date;
}

async function rejectAttendanceApproval(
  request: RejectAttendanceRequest
): Promise<ApproveContractorAttendanceSuccessResponse> {
  const response = await fetch(
    `/v1/contractor-attendances/approve-attendance/users/${request.userUUID}/${request.purpose}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contractorUUID: request.contractorUUID,
        tongPlaceUUID: request.tongPlaceUUID,
        targetDay: request.targetDay.toISOString()
      })
    }
  );
  
  if (!response.ok) {
    throw new Error(`Attendance rejection failed: ${response.status}`);
  }
  
  return await response.json();
}

// Attendance management integration
class AttendanceApprovalManager {
  async rejectUnsafeWorker(
    userUUID: string,
    contractorUUID: string,
    tongPlaceUUID: string,
    reason: string
  ) {
    try {
      // Check if this is first-time or regular attendance
      const attendanceType = await this.determineAttendanceType(userUUID, tongPlaceUUID);
      
      const result = await rejectAttendanceApproval({
        userUUID,
        purpose: attendanceType,
        contractorUUID,
        tongPlaceUUID,
        targetDay: new Date()
      });
      
      // Log safety rejection
      await this.logSafetyRejection(userUUID, reason, attendanceType);
      
      // Notify safety team
      await this.notifySafetyTeam({
        userUUID,
        reason,
        contractorUUID,
        tongPlaceUUID
      });
      
      console.log(`Attendance rejection completed: ${result.message}`);
      return result;
    } catch (error) {
      console.error('Failed to reject attendance:', error);
      throw error;
    }
  }
  
  async rejectMultipleAttendances(
    rejections: Array<{
      userUUID: string;
      reason: string;
    }>,
    contractorUUID: string,
    tongPlaceUUID: string
  ) {
    const results = [];
    
    for (const rejection of rejections) {
      try {
        const result = await this.rejectUnsafeWorker(
          rejection.userUUID,
          contractorUUID,
          tongPlaceUUID,
          rejection.reason
        );
        results.push({ userUUID: rejection.userUUID, success: true, result });
      } catch (error) {
        results.push({ 
          userUUID: rejection.userUUID, 
          success: false, 
          error: error.message 
        });
      }
    }
    
    return results;
  }
  
  private async determineAttendanceType(
    userUUID: string, 
    tongPlaceUUID: string
  ): Promise<'FIRST_ATTENDANCE' | 'PERMISSION_EXIST_ATTENDANCE'> {
    // Logic to determine if this is first-time or regular attendance
    const hasExistingPermission = await this.checkExistingPermission(userUUID, tongPlaceUUID);
    return hasExistingPermission ? 'PERMISSION_EXIST_ATTENDANCE' : 'FIRST_ATTENDANCE';
  }
}
```

### Response Example
```json
{
  "message": "attendance reject completed"
}
```

## Safety Compliance Notes

### Life-Safety Criticality
- **Access Control**: Prevents unsafe or unqualified personnel from entering hazardous construction areas
- **Safety Enforcement**: Enforces safety training and documentation requirements
- **Risk Mitigation**: Reduces workplace accident risks by controlling site access

### Regulatory Compliance
- **Safety Documentation**: Maintains proper safety document confirmations
- **Access Audit Trail**: Provides complete audit trail for safety inspections
- **Compliance Enforcement**: Ensures only properly authorized personnel access work sites

### Emergency Integration
- **Emergency Compatibility**: Integrates with emergency siren systems
- **Safety Priority**: Prioritizes safety over operational convenience
- **Risk Assessment Compliance**: Maintains risk assessment document integrity

## Attendance Management Integration

### Safety Workflow Integration
```typescript
// Complete safety-based attendance rejection workflow
class SafetyAttendanceManager {
  async performSafetyCheck(userUUID: string, contractorUUID: string, tongPlaceUUID: string) {
    // 1. Check safety training completion
    const safetyTrainingComplete = await this.checkSafetyTraining(userUUID);
    
    // 2. Verify risk assessment participation
    const riskAssessmentComplete = await this.checkRiskAssessment(userUUID, tongPlaceUUID);
    
    // 3. Check medical clearance
    const medicalClearance = await this.checkMedicalClearance(userUUID);
    
    // 4. Verify emergency contact information
    const emergencyContactComplete = await this.checkEmergencyContact(userUUID);
    
    if (!safetyTrainingComplete || !riskAssessmentComplete || 
        !medicalClearance || !emergencyContactComplete) {
      
      await this.rejectAttendanceApproval({
        userUUID,
        purpose: 'FIRST_ATTENDANCE',
        contractorUUID,
        tongPlaceUUID,
        targetDay: new Date()
      });
      
      return {
        approved: false,
        reason: 'Safety requirements not met',
        missingRequirements: {
          safetyTraining: !safetyTrainingComplete,
          riskAssessment: !riskAssessmentComplete,
          medicalClearance: !medicalClearance,
          emergencyContact: !emergencyContactComplete
        }
      };
    }
    
    return { approved: true };
  }
}
```

## Error Handling

### Safety-Specific Error Handling
- Clear messaging for safety requirement failures
- Detailed validation of attendance approval prerequisites
- Proper error responses for missing safety documentation

### System Reliability
- Transaction rollback on any failure during rejection process
- Consistent state maintenance across organizational levels
- Background job cleanup to prevent system resource leaks

---

**Status**: ✅ Verified  
**Priority**: Critical - Life Safety System  
**Last Updated**: 2024-08-24  
**API Version**: v1