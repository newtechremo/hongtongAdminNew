# DELETE /v1/status

Delete a system status record using soft delete to maintain audit trail.

## Overview

This endpoint allows back office administrators to delete system status records. The deletion is implemented as a "soft delete" operation, which means the record is marked as deleted but remains in the database for audit and historical purposes. This preserves the integrity of status history and related references.

## Authentication

**Required:** Yes  
**Type:** JWT Back Office Admin Authentication  
**Guard:** `JWTBackOfficeAdminGuard`

Only back office administrators can delete system status records.

## HTTP Request

```
DELETE /v1/status
```

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `statusUUID` | `string` | Yes | UUID of the status record to delete |

## Request Headers

```http
Authorization: Bearer <admin_jwt_token>
```

## Response Format

### Success Response (200 OK)

```json
{
  "isSuccess": true
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `isSuccess` | `boolean` | Indicates whether the deletion was successful |

## Business Logic

### Soft Delete Implementation

The delete operation follows these steps:

1. **Soft Delete**: Uses TypeORM's `softDelete()` method
2. **UUID Validation**: Ensures the provided UUID exists in the database
3. **Affected Rows Check**: Verifies that exactly one record was affected
4. **Success Validation**: Returns success status based on affected row count

### What Happens During Soft Delete

- **Record Preservation**: The actual record remains in the database
- **Deletion Timestamp**: Sets `deletedAt` field to current timestamp
- **Query Exclusion**: Soft-deleted records are automatically excluded from normal queries
- **Relationship Integrity**: Maintains foreign key relationships and prevents data corruption
- **Audit Trail**: Preserves complete history for compliance and debugging

### Validation Logic

- **Existence Check**: If no record matches the UUID, returns 404 Not Found
- **Single Record**: Ensures only one record is affected by the operation
- **Success Confirmation**: Returns `true` only if deletion was successful

## Example Requests

### Delete a Status Record
```bash
curl -X DELETE "https://api.example.com/v1/status?statusUUID=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### URL Encoded Example
```bash
curl -X DELETE "https://api.example.com/v1/status" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -G \
  --data-urlencode "statusUUID=550e8400-e29b-41d4-a716-446655440000"
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "statusUUID must be a UUID"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found: status"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred while deleting status"
}
```

## Use Cases

1. **Remove Incorrect Entries**: Delete status records created by mistake
2. **Clean Up Test Data**: Remove test or duplicate status entries
3. **Content Moderation**: Remove inappropriate or obsolete announcements
4. **Data Management**: Maintain clean status history by removing unnecessary records
5. **Error Correction**: Remove status records with incorrect information
6. **Administrative Cleanup**: Periodic cleanup of outdated status information

## Important Considerations

### Soft Delete Benefits

1. **Data Integrity**: Preserves referential integrity with related records
2. **Audit Trail**: Maintains complete history of all status changes
3. **Recovery**: Deleted records can potentially be recovered if needed
4. **Analytics**: Historical data remains available for reporting and analysis
5. **Compliance**: Meets audit requirements for data retention

### Impact on Related Data

- **Parent-Child Relationships**: Soft-deleted parents may still have active children
- **Query Results**: Deleted records are automatically excluded from list operations
- **File Attachments**: Associated S3 files are not automatically deleted
- **Historical References**: Other systems may still reference the UUID

### Performance Considerations

- **Database Size**: Soft-deleted records continue to consume database space
- **Query Performance**: May impact query performance if many records are soft-deleted
- **Index Maintenance**: Database indexes must account for soft-deleted records

### Administrative Guidelines

#### When to Delete Status Records

- **Duplicate Entries**: Remove accidentally created duplicates
- **Test Data**: Clean up development or testing records
- **Incorrect Information**: Remove records with fundamentally wrong information
- **Obsolete Announcements**: Remove outdated or superseded announcements

#### When NOT to Delete Status Records

- **Completed Maintenance**: Historical maintenance records should be preserved
- **Closed Incidents**: Past incidents provide valuable historical context
- **Reference Data**: Records referenced by other systems or reports
- **Audit Requirements**: Records required for compliance or audit purposes

### Recovery Scenarios

While this API provides deletion functionality, recovery of soft-deleted records typically requires:
- Direct database access
- Administrative tools
- Database migration scripts
- Careful consideration of data consistency

## Security Notes

- **Admin Only**: Only back office administrators can delete status records
- **UUID Validation**: Prevents injection attacks through UUID validation
- **Authorization Check**: JWT token validation ensures proper authentication
- **Audit Logging**: All deletion operations should be logged for security audit

## Related Operations

After deleting a status record:
- Use `GET /v1/status` to verify the record no longer appears in lists
- Parent-child relationships may need manual review
- Consider creating a replacement status if the deletion was corrective

This endpoint provides essential administrative functionality while maintaining data integrity and audit requirements through soft delete implementation.