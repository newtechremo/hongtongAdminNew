# DELETE /v1/status - Delete Status Record

Deletes a system status or announcement record from the platform. This endpoint provides administrative control over status record lifecycle management with audit trail preservation.

## Endpoint Information

- **URL**: `/v1/status`
- **Method**: `DELETE`
- **Authentication**: `JWTBackOfficeAdminGuard` (Back-Office Admin required)
- **Content-Type**: `application/json`
- **Rate Limiting**: Applied via Redis-based throttling

## Business Context

### Administrative Status Management
This endpoint enables comprehensive status lifecycle management for the HongTong platform by providing:
- **Record Cleanup**: Remove obsolete or incorrect status records
- **Data Management**: Maintain clean and relevant status history
- **Administrative Control**: Back-office admin oversight of platform communications
- **Audit Compliance**: Soft delete pattern preserves audit trails while removing public visibility

### Administrative Workflow
```
Admin Authentication → Status Identification → Validation → Soft Delete → Audit Logging
                                                      ↓
                              Record marked as deleted but preserved in database
```

### Use Cases
- Remove incorrectly created status records
- Clean up duplicate or test announcements
- Archive outdated policy announcements
- Maintain database hygiene while preserving audit trails
- Comply with data retention and cleanup policies

## Request

### Headers
```http
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `statusUUID` | `string` (UUID v4) | Yes | UUID of the status record to delete |

### Example Requests

#### 1. Delete System Health Status
```bash
curl -X DELETE "https://api.hongtongsystem.com/v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### 2. Delete Normal Announcement
```bash
curl -X DELETE "https://api.hongtongsystem.com/v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440001" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### 3. Delete Status with Files
```bash
curl -X DELETE "https://api.hongtongsystem.com/v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440002" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### 4. Delete Child Status (Extended Operation)
```bash
curl -X DELETE "https://api.hongtongsystem.com/v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440003" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

## Response

### Success Response (200 OK)

#### Successful Deletion
```json
{
  "isSuccess": true
}
```

### Error Responses

#### 400 Bad Request - Invalid UUID Format
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID must be a valid UUID"
  ],
  "error": "Bad Request",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "path": "/v1/status"
}
```

#### 400 Bad Request - Missing Required Parameter
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID should not be empty"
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
  "message": "Status record not found",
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

## Business Logic & Features

### Soft Delete Implementation
The endpoint uses a soft delete pattern for data integrity and audit compliance:

#### Soft Delete Behavior
- **Record Preservation**: Physical database record remains intact
- **Logical Deletion**: `deletedAt` timestamp marks record as deleted
- **Query Exclusion**: Deleted records excluded from normal queries
- **Audit Trail**: Complete deletion history maintained for compliance

#### Database Implementation
```typescript
// Soft delete operation
await statusRepository.softDelete({ uuid: statusUUID });

// Equivalent SQL operation
// UPDATE status SET deletedAt = CURRENT_TIMESTAMP WHERE uuid = ?
```

### Deletion Validation
The system performs comprehensive validation before deletion:

1. **Record Existence**: Verifies status record exists
2. **UUID Validation**: Ensures proper UUID format
3. **Permission Check**: Confirms admin authorization
4. **Relationship Impact**: Considers parent-child status relationships

### File Cleanup Considerations
When deleting statuses with file attachments:
- **S3 Files**: Attached files remain in S3 (configurable cleanup policy)
- **File References**: Database file references marked as deleted
- **Access Control**: File URLs become inaccessible through platform
- **Cleanup Jobs**: Background jobs can remove orphaned files

## Technical Implementation

### Service Layer Implementation
```typescript
// StatusService.deleteOne method
async deleteOne(deleteStatusDto: DeleteStatusDto): Promise<boolean> {
  try {
    const result = await this.statusRepository.softDelete({
      uuid: deleteStatusDto.statusUUID
    });
    
    return result.affected > 0;
  } catch (error) {
    this.logger.error('Failed to delete status', error);
    throw new InternalServerErrorException('Failed to delete status record');
  }
}
```

### Database Transaction Safety
```typescript
// Transaction-safe deletion with audit logging
await this.dataSource.transaction(async (manager) => {
  // Perform soft delete
  await manager.softDelete(Status, { uuid: statusUUID });
  
  // Log deletion action
  await manager.save(AuditLog, {
    action: 'STATUS_DELETED',
    resourceId: statusUUID,
    adminId: requester.uuid,
    timestamp: new Date()
  });
});
```

### Validation Logic
```typescript
// DTO validation for delete request
export class DeleteStatusDto {
  @IsUUID(4)
  statusUUID: string;
}

// Controller validation
@Query(new ValidationPipe({ validateCustomDecorators: true }))
query: DeleteStatusDto
```

## Security Considerations

### Access Control
- **Admin-Only Operation**: Restricted to back-office administrators only
- **JWT Authentication**: Requires valid admin authentication token
- **Permission Verification**: User role validated before deletion
- **Action Logging**: All deletion attempts logged for security audit

### Data Integrity
- **Soft Delete Pattern**: Prevents accidental data loss
- **Transaction Safety**: Database transactions ensure consistency
- **Relationship Preservation**: Parent-child relationships maintained in deleted records
- **Rollback Capability**: Deleted records can be restored if needed

### Audit Compliance
- **Deletion Tracking**: Complete audit trail of all deletion actions
- **Admin Attribution**: Links deletion action to specific administrator
- **Timestamp Recording**: Precise deletion time recording
- **Compliance Reporting**: Support for regulatory audit requirements

### File Security
- **S3 Cleanup**: Configurable cleanup policies for attached files
- **Access Revocation**: File access revoked immediately upon deletion
- **Orphan Prevention**: Background jobs identify and clean orphaned files
- **Storage Optimization**: Regular cleanup maintains storage efficiency

## Integration Patterns

### Administrative Dashboard Integration
```typescript
// Admin dashboard deletion functionality
async function deleteStatusRecord(statusUUID: string): Promise<boolean> {
  try {
    const response = await api.delete('/v1/status', {
      params: { statusUUID }
    });
    
    return response.data.isSuccess;
  } catch (error) {
    console.error('Failed to delete status:', error);
    throw new Error(`Deletion failed: ${error.response?.data?.message || error.message}`);
  }
}

// Batch deletion with confirmation
async function batchDeleteStatus(statusUUIDs: string[]): Promise<{
  successful: string[];
  failed: { uuid: string; error: string }[];
}> {
  const results = await Promise.allSettled(
    statusUUIDs.map(uuid => deleteStatusRecord(uuid))
  );
  
  const successful = [];
  const failed = [];
  
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value) {
      successful.push(statusUUIDs[index]);
    } else {
      failed.push({
        uuid: statusUUIDs[index],
        error: result.status === 'rejected' ? result.reason.message : 'Unknown error'
      });
    }
  });
  
  return { successful, failed };
}
```

### Data Cleanup Integration
```typescript
// Automated cleanup workflow
async function performStatusCleanup(olderThanDays: number = 90) {
  // Get old announcements (not system status)
  const oldAnnouncements = await api.get('/v1/status/normal-announcements', {
    params: { count: 1000 }
  });
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
  
  const outdatedAnnouncements = oldAnnouncements.data.statuses.filter(status => 
    new Date(status.createdAt) < cutoffDate && 
    status.title?.includes('[OUTDATED]')
  );
  
  const cleanupResults = await Promise.allSettled(
    outdatedAnnouncements.map(announcement => 
      deleteStatusRecord(announcement.uuid)
    )
  );
  
  return {
    totalProcessed: outdatedAnnouncements.length,
    successful: cleanupResults.filter(r => r.status === 'fulfilled').length,
    failed: cleanupResults.filter(r => r.status === 'rejected').length
  };
}
```

### Audit System Integration
```typescript
// Audit trail monitoring
interface DeletionAuditEntry {
  statusUUID: string;
  deletedAt: Date;
  deletedBy: string;
  statusType: 'system_health' | 'announcement';
  originalTitle?: string;
  reason?: string;
}

async function trackDeletion(statusUUID: string, context: any): Promise<void> {
  // Record deletion in audit system
  await auditService.recordAction({
    action: 'STATUS_DELETED',
    resourceType: 'status',
    resourceId: statusUUID,
    adminId: context.user.uuid,
    timestamp: new Date(),
    metadata: {
      adminName: context.user.name,
      userAgent: context.request.headers['user-agent'],
      ipAddress: context.request.ip
    }
  });
}
```

## Use Cases & Applications

### Administrative Cleanup
1. **Test Record Removal**: Delete test or development status records
2. **Duplicate Cleanup**: Remove accidentally created duplicate announcements
3. **Outdated Content**: Archive outdated policy announcements and guidelines
4. **Error Correction**: Remove incorrectly configured status records

### Content Management
1. **Lifecycle Management**: Implement content lifecycle policies for announcements
2. **Version Control**: Remove superseded versions of policy documents
3. **Seasonal Cleanup**: Archive seasonal or event-specific announcements
4. **Compliance**: Meet data retention and cleanup requirements

### Data Maintenance
1. **Database Optimization**: Reduce active record count for performance
2. **Storage Management**: Clean up associated file attachments
3. **Historical Archival**: Move old records to archived state
4. **Quality Control**: Remove low-quality or irrelevant content

### Security & Compliance
1. **Incident Response**: Remove inappropriate or security-sensitive content
2. **Legal Compliance**: Respond to data deletion requests
3. **Audit Preparation**: Clean up records before audit reviews
4. **Privacy Protection**: Remove records containing sensitive information

## Best Practices

### Pre-Deletion Validation
1. **Content Review**: Verify record content before deletion
2. **Impact Assessment**: Consider dependencies and relationships
3. **Backup Verification**: Ensure adequate backup coverage
4. **Stakeholder Notification**: Inform relevant parties of planned deletions

### Deletion Guidelines
1. **Selective Deletion**: Delete only when necessary, prefer archiving
2. **Batch Processing**: Group related deletions for efficiency
3. **Documentation**: Document reason for deletion
4. **Confirmation**: Use confirmation dialogs for critical deletions

### Post-Deletion Actions
1. **Verification**: Confirm successful deletion
2. **Notification**: Notify relevant administrators of deletion
3. **Cleanup**: Trigger related cleanup processes
4. **Monitoring**: Monitor for any related system impacts

### Data Recovery
1. **Recovery Procedures**: Document recovery process for soft-deleted records
2. **Backup Strategy**: Maintain adequate backups for emergency recovery
3. **Timeline**: Define recovery timeline limitations
4. **Authorization**: Establish clear recovery authorization procedures

This endpoint provides essential administrative control over status record lifecycle while maintaining data integrity and audit compliance across the HongTong construction workforce management platform.