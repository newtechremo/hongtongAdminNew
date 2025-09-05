# PATCH /v1/status - Update Status Record

Updates an existing system status or announcement record with new information. This endpoint provides administrative control over status modification and operational timeline adjustments.

## Endpoint Information

- **URL**: `/v1/status`
- **Method**: `PATCH`
- **Authentication**: `JWTBackOfficeAdminGuard` (Back-Office Admin required)
- **Content-Type**: `application/json`
- **Rate Limiting**: Applied via Redis-based throttling

## Business Context

### Administrative Status Management
This endpoint enables comprehensive status maintenance for the HongTong platform by providing:
- **Timeline Adjustments**: Update estimated completion times for maintenance operations
- **Content Updates**: Modify status descriptions and operational details
- **Status Transitions**: Change operational status between open/closed states
- **Real-time Communication**: Keep 625,000+ construction workers informed of changing conditions

### Administrative Workflow
```
Admin Authentication → Status Identification → Validation → Update Processing → User Notification
                                                      ↓
                              Real-time updates to monitoring systems and user interfaces
```

### Use Cases
- Extend maintenance windows beyond original estimates
- Update progress descriptions for ongoing operations
- Close completed maintenance or hotfix operations
- Correct information in existing announcements
- Adjust operational timelines based on real-world conditions

## Request

### Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `statusUUID` | `string` (UUID v4) | Yes | UUID of the status record to update |
| `description` | `string` | No | Updated status description |
| `isClosed` | `boolean` | No | Whether to mark operation as closed |
| `issuedAt` | `string` (ISO 8601) | No | Updated operation start time |
| `estimatedCompletionTime` | `string` (ISO 8601) | No | Updated expected completion time |

### Example Requests

#### 1. Update Maintenance Progress
```bash
curl -X PATCH "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440000",
    "description": "Database optimization 75% complete. Performance improvements already visible. Expected completion in 30 minutes.",
    "estimatedCompletionTime": "2024-01-15T15:30:00Z"
  }'
```

#### 2. Extend Maintenance Window
```bash
curl -X PATCH "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440001",
    "description": "Additional database migration required. Maintenance window extended by 1 hour to ensure data integrity.",
    "estimatedCompletionTime": "2024-01-15T05:00:00Z"
  }'
```

#### 3. Close Completed Operation
```bash
curl -X PATCH "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440002",
    "description": "Emergency hotfix completed successfully. All systems restored to normal operation. No user data affected.",
    "isClosed": true
  }'
```

#### 4. Update Announcement Content
```bash
curl -X PATCH "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440003",
    "description": "Updated safety guidelines are now available in the mobile app. All contractors must acknowledge receipt by January 31st. Training videos are also available in the resource section."
  }'
```

#### 5. Adjust Operation Start Time
```bash
curl -X PATCH "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "statusUUID": "550e8400-e29b-41d4-a716-446655440004",
    "description": "Maintenance start time moved earlier to minimize impact on peak usage hours.",
    "issuedAt": "2024-01-16T01:00:00Z",
    "estimatedCompletionTime": "2024-01-16T03:00:00Z"
  }'
```

## Response

### Success Response (200 OK)

#### Updated System Status
```json
{
  "status": {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "authorName": "관리자",
    "title": "Database Optimization Maintenance",
    "description": "Database optimization 75% complete. Performance improvements already visible. Expected completion in 30 minutes.",
    "isNormalAnnouncement": false,
    "isClosed": false,
    "healthStatus": "InMaintenanceMode",
    "issuedAt": "2024-01-15T12:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": "2024-01-15T15:30:00.000Z",
    "parentStatusUUID": null,
    "createdAt": "2024-01-15T12:00:00.000Z",
    "updatedAt": "2024-01-15T15:00:00.000Z"
  }
}
```

#### Closed Operation Status
```json
{
  "status": {
    "uuid": "550e8400-e29b-41d4-a716-446655440002",
    "authorName": "관리자",
    "title": "Emergency Database Hotfix",
    "description": "Emergency hotfix completed successfully. All systems restored to normal operation. No user data affected.",
    "isNormalAnnouncement": false,
    "isClosed": true,
    "healthStatus": "ApplyingHotfix",
    "issuedAt": "2024-01-15T10:00:00.000Z",
    "closedAt": "2024-01-15T15:00:00.000Z",
    "estimatedCompletionTime": "2024-01-15T14:30:00.000Z",
    "parentStatusUUID": null,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T15:00:00.000Z"
  }
}
```

#### Updated Normal Announcement
```json
{
  "status": {
    "uuid": "550e8400-e29b-41d4-a716-446655440003",
    "authorName": "관리자",
    "title": "Safety Guidelines Update",
    "description": "Updated safety guidelines are now available in the mobile app. All contractors must acknowledge receipt by January 31st. Training videos are also available in the resource section.",
    "isNormalAnnouncement": true,
    "isClosed": false,
    "healthStatus": null,
    "issuedAt": "2024-01-15T09:00:00.000Z",
    "closedAt": null,
    "estimatedCompletionTime": null,
    "files": [
      {
        "name": "Safety-Guidelines-2024.pdf",
        "srcURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440003/Safety-Guidelines-2024.pdf",
        "distURL": "https://s3.amazonaws.com/hongtongsystem-public/status/550e8400-e29b-41d4-a716-446655440003/Safety-Guidelines-2024.pdf"
      }
    ],
    "parentStatusUUID": null,
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-15T15:00:00.000Z"
  }
}
```

### Error Responses

#### 400 Bad Request - Validation Error
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID must be a valid UUID",
    "estimatedCompletionTime must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 400 Bad Request - Invalid Date Format
```json
{
  "statusCode": 400,
  "message": [
    "issuedAt must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 404 Not Found - Status Record Not Found
```json
{
  "statusCode": 404,
  "message": "Status record not found or has been deleted",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 500 Internal Server Error - System Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

## Request Schema

### UpdateStatusDto
```typescript
interface UpdateStatusDto {
  statusUUID: string;                     // Required: UUID of status to update
  description?: string;                   // Optional: Updated description
  isClosed?: boolean;                     // Optional: Closure status
  issuedAt?: string;                      // Optional: Updated start time (ISO 8601)
  estimatedCompletionTime?: string;       // Optional: Updated completion time (ISO 8601)
}
```

## Business Logic & Features

### Update Validation
The endpoint performs comprehensive validation before applying updates:

#### Field Validation
- **UUID Format**: Ensures `statusUUID` is valid UUID v4 format
- **Date Format**: Validates ISO 8601 date strings for timestamp fields
- **Optional Fields**: All update fields except `statusUUID` are optional
- **Logical Consistency**: Ensures `issuedAt` is before `estimatedCompletionTime`

#### Business Rules
1. **Existence Check**: Verifies status record exists and is not soft-deleted
2. **Type Consistency**: Maintains original status type (system status vs announcement)
3. **Closure Logic**: Setting `isClosed: true` automatically sets `closedAt` timestamp
4. **Timeline Validation**: Ensures logical timeline progression

### Automatic Field Updates
The system automatically manages certain fields during updates:

#### Timestamp Management
```typescript
// Automatic timestamp updates
if (updateData.isClosed && !originalStatus.isClosed) {
  updateData.closedAt = new Date();
}

// Always update modification timestamp
updateData.updatedAt = new Date();
```

#### Field Preservation
- **Immutable Fields**: `uuid`, `authorName`, `healthStatus`, `isNormalAnnouncement` cannot be changed
- **File Preservation**: File attachments preserved across updates
- **Relationship Preservation**: Parent-child relationships maintained

### Update Processing Logic
```typescript
// Service layer update implementation
async modifyStatus(updateStatusDto: UpdateStatusDto): Promise<Status> {
  const existingStatus = await this.statusRepository.findOne({
    where: { uuid: updateStatusDto.statusUUID },
    withDeleted: false
  });
  
  if (!existingStatus) {
    throw new NotFoundException('Status record not found');
  }
  
  // Apply updates with automatic field management
  const updateData = { ...updateStatusDto };
  delete updateData.statusUUID;
  
  if (updateData.isClosed && !existingStatus.isClosed) {
    updateData.closedAt = new Date();
  }
  
  await this.statusRepository.update(
    { uuid: updateStatusDto.statusUUID },
    updateData
  );
  
  return this.statusRepository.findOne({
    where: { uuid: updateStatusDto.statusUUID }
  });
}
```

## Technical Implementation

### Database Update Strategy
```typescript
// Efficient partial update implementation
await statusRepository.update(
  { uuid: statusUUID },
  {
    description: updateData.description,
    isClosed: updateData.isClosed,
    issuedAt: updateData.issuedAt ? new Date(updateData.issuedAt) : undefined,
    estimatedCompletionTime: updateData.estimatedCompletionTime 
      ? new Date(updateData.estimatedCompletionTime) 
      : undefined,
    updatedAt: new Date()
  }
);
```

### Transaction Safety
```typescript
// Transaction-safe update with audit logging
await this.dataSource.transaction(async (manager) => {
  // Update the status record
  await manager.update(Status, { uuid: statusUUID }, updateData);
  
  // Log the update action
  await manager.save(AuditLog, {
    action: 'STATUS_UPDATED',
    resourceId: statusUUID,
    adminId: requester.uuid,
    changes: updateData,
    timestamp: new Date()
  });
});
```

### Response Processing
```typescript
// Clean response data
const response = { status: updatedStatus };

// Remove sensitive relationship data for API response
delete response.status.parentStatus;
delete response.status.childStatusHistoryList;

return response;
```

## Integration Patterns

### Real-time Update Integration
```typescript
// Real-time status update with notification
async function updateStatusWithNotification(
  statusUUID: string, 
  updates: Partial<UpdateStatusDto>
): Promise<StatusResponse> {
  try {
    const response = await api.patch('/v1/status', {
      statusUUID,
      ...updates
    });
    
    // Trigger real-time notifications
    if (updates.isClosed) {
      await notificationService.broadcastStatusClosure(response.data.status);
    } else if (updates.estimatedCompletionTime) {
      await notificationService.broadcastTimelineUpdate(response.data.status);
    }
    
    return response.data;
  } catch (error) {
    console.error('Status update failed:', error);
    throw error;
  }
}
```

### Progress Tracking Integration
```typescript
// Maintenance progress tracking
class MaintenanceProgressTracker {
  async updateProgress(
    statusUUID: string, 
    progressPercent: number, 
    description: string,
    estimatedMinutesRemaining?: number
  ) {
    const updates: Partial<UpdateStatusDto> = {
      description: `${description} (${progressPercent}% complete)`
    };
    
    if (estimatedMinutesRemaining !== undefined) {
      const newETA = new Date(Date.now() + estimatedMinutesRemaining * 60000);
      updates.estimatedCompletionTime = newETA.toISOString();
    }
    
    if (progressPercent >= 100) {
      updates.isClosed = true;
      updates.description = `${description} - Operation completed successfully`;
    }
    
    return await api.patch('/v1/status', {
      statusUUID,
      ...updates
    });
  }
}
```

### Administrative Dashboard Integration
```typescript
// Dashboard status management interface
interface StatusUpdateInterface {
  updateDescription(statusUUID: string, description: string): Promise<void>;
  extendMaintenanceWindow(statusUUID: string, additionalMinutes: number): Promise<void>;
  closeOperation(statusUUID: string, summary?: string): Promise<void>;
  rescheduleOperation(statusUUID: string, newStartTime: Date, newEndTime: Date): Promise<void>;
}

class StatusManager implements StatusUpdateInterface {
  async updateDescription(statusUUID: string, description: string): Promise<void> {
    await api.patch('/v1/status', { statusUUID, description });
  }
  
  async extendMaintenanceWindow(statusUUID: string, additionalMinutes: number): Promise<void> {
    const currentStatus = await this.getStatus(statusUUID);
    const currentETA = new Date(currentStatus.estimatedCompletionTime);
    const newETA = new Date(currentETA.getTime() + additionalMinutes * 60000);
    
    await api.patch('/v1/status', {
      statusUUID,
      estimatedCompletionTime: newETA.toISOString(),
      description: `${currentStatus.description} - Maintenance window extended by ${additionalMinutes} minutes.`
    });
  }
  
  async closeOperation(statusUUID: string, summary?: string): Promise<void> {
    const updates: any = { statusUUID, isClosed: true };
    
    if (summary) {
      updates.description = summary;
    }
    
    await api.patch('/v1/status', updates);
  }
  
  async rescheduleOperation(statusUUID: string, newStartTime: Date, newEndTime: Date): Promise<void> {
    await api.patch('/v1/status', {
      statusUUID,
      issuedAt: newStartTime.toISOString(),
      estimatedCompletionTime: newEndTime.toISOString(),
      description: `Operation rescheduled to ${newStartTime.toLocaleDateString()} ${newStartTime.toLocaleTimeString()}`
    });
  }
}
```

## Security Considerations

### Access Control
- **Admin-Only Operation**: Restricted to back-office administrators only
- **JWT Authentication**: Requires valid admin authentication token
- **Permission Verification**: User role validated before update
- **Action Logging**: All update actions logged for security audit

### Data Integrity
- **Validation Layer**: Comprehensive input validation and sanitization
- **Transaction Safety**: Database transactions ensure consistency
- **Field Protection**: Critical fields protected from modification
- **Audit Trail**: Complete change history maintained

### Update Safety
- **Existence Verification**: Confirms record exists before update
- **Soft Delete Awareness**: Excludes soft-deleted records from updates
- **Partial Update**: Only specified fields updated, others preserved
- **Rollback Capability**: Transaction rollback on update failures

## Use Cases & Applications

### Maintenance Management
1. **Progress Updates**: Regular progress updates during long-running operations
2. **Timeline Adjustments**: Extend or modify completion estimates based on real conditions
3. **Status Communication**: Update descriptions with technical details and user impact
4. **Operation Closure**: Mark maintenance operations as completed

### Emergency Response
1. **Timeline Extension**: Extend emergency repair windows when additional work required
2. **Progress Communication**: Keep users informed during critical system repairs
3. **Impact Updates**: Update descriptions with current system impact assessment
4. **Resolution Communication**: Provide detailed resolution information upon completion

### Content Management
1. **Announcement Updates**: Modify announcement content for clarity or accuracy
2. **Information Correction**: Fix errors in previously published announcements
3. **Content Enhancement**: Add additional details or resources to existing announcements
4. **Deadline Adjustments**: Update compliance or action deadlines

### Administrative Oversight
1. **Quality Control**: Review and improve status communication quality
2. **Information Management**: Maintain accurate and current status information
3. **User Experience**: Ensure clear and helpful communication to platform users
4. **Operational Efficiency**: Streamline status management workflows

## Best Practices

### Update Guidelines
1. **Incremental Updates**: Provide regular progress updates for long operations
2. **Clear Communication**: Use clear, user-friendly language in descriptions
3. **Accurate Timelines**: Provide realistic estimated completion times
4. **Closure Confirmation**: Always close operations when completed

### Timeline Management
1. **Realistic Estimates**: Set conservative completion time estimates
2. **Proactive Extensions**: Extend timelines before deadlines are missed
3. **Regular Reviews**: Review and adjust timelines based on actual progress
4. **Buffer Time**: Include buffer time for unexpected complications

### Communication Standards
1. **Consistent Format**: Maintain consistent description formatting
2. **Progressive Detail**: Add more detail as operations progress
3. **User Impact**: Clearly communicate expected user impact
4. **Technical Balance**: Balance technical accuracy with user comprehension

This endpoint provides essential administrative control over status record maintenance, enabling effective communication and operational transparency across the HongTong construction workforce management platform.