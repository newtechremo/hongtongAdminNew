# System Status APIs

System status management APIs for monitoring server health and operational state within the HongTong platform.

## Overview

The System Status APIs provide comprehensive functionality for managing system health monitoring, maintenance notifications, and operational status communication. These endpoints support both operational status tracking and general announcement management.

## API Endpoints

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `GET` | `/v1/status` | [List system statuses](./GET-status-list.md) | User JWT |
| `POST` | `/v1/status` | [Create system status](./POST-status-create.md) | Admin JWT |
| `PATCH` | `/v1/status` | [Update system status](./PATCH-status-update.md) | Admin JWT |
| `DELETE` | `/v1/status` | [Delete system status](./DELETE-status-remove.md) | Admin JWT |

## Key Features

### System Health Monitoring
- **Real-time Status**: Track current operational state of the system
- **Health Status Enum**: Standardized status values (OperatingNormally, InMaintenanceMode, ApplyingHotfix)
- **Operational Visibility**: Users can monitor system availability and planned maintenance

### Status Types

#### 1. System Status Records (`isNormalAnnouncement: false`)
- Operational status updates affecting system availability
- Associated with specific health status values
- Support for maintenance windows and hotfix operations
- Automatic status transition management

#### 2. Normal Announcements (`isNormalAnnouncement: true`)
- General system announcements and notifications
- File attachment support (up to 5 files)
- No impact on operational health status
- Support for document distribution

### Advanced Features

#### Parent-Child Status Relationships
- **Extensions**: Support for extending maintenance windows beyond initial estimates
- **Hierarchical Tracking**: Link child statuses to parent operations
- **Historical Context**: Maintain complete operation history

#### Automatic Status Management
- **Auto-Close Logic**: Creating "OperatingNormally" status automatically closes open issues
- **Transaction Safety**: Database transactions ensure data consistency
- **Soft Delete**: Preserve audit trail while removing records

## Business Logic

### Health Status Flow
```
Normal Operation → Maintenance/Hotfix → [Extensions] → Normal Operation
                                    ↓
                              Auto-close other statuses
```

### Status Lifecycle
1. **Creation**: Admin creates status with appropriate health level
2. **Updates**: Progress updates, timeline adjustments, description changes
3. **Extensions**: Child statuses for operations requiring more time
4. **Closure**: Mark as closed when operation completes
5. **Deletion**: Soft delete for cleanup (preserves audit trail)

## Authentication & Authorization

### User Access (`JWTUserGuard`)
- **GET /v1/status**: View system status information
- **Read-Only**: Users can monitor but not modify status

### Admin Access (`JWTBackOfficeAdminGuard`)
- **POST /v1/status**: Create new status records
- **PATCH /v1/status**: Update existing status records
- **DELETE /v1/status**: Remove status records
- **Full Control**: Complete management of system status

## File Management

### File Upload Support
- **Maximum Files**: 5 files per status record
- **Storage**: AWS S3 public bucket with status prefix
- **Encoding**: UTF-8 filename support
- **Usage**: Primarily for normal announcements

### File Structure
```json
{
  "name": "document.pdf",
  "srcURL": "https://s3.amazonaws.com/bucket/path/to/file",
  "distURL": "https://s3.amazonaws.com/bucket/path/to/file"
}
```

## Data Relationships

### Entity Structure
```
Status (Root)
├── parentStatus (nullable)
├── childStatusHistoryList (array)
├── files (array)
└── Standard fields (uuid, description, timestamps, etc.)
```

### Database Design
- **Soft Delete**: Records marked with `deletedAt` timestamp
- **Self-Referencing**: Parent-child relationships within same table
- **JSON Storage**: File metadata stored as JSON in database
- **Indexes**: Optimized for timestamp-based queries

## Common Use Cases

### Operational Monitoring
1. **Dashboard Display**: Show current system health on user interfaces
2. **Automated Monitoring**: API integration for monitoring systems
3. **Historical Analysis**: Review past maintenance patterns and durations

### Maintenance Management
1. **Planned Maintenance**: Schedule and communicate maintenance windows
2. **Emergency Repairs**: Quickly communicate critical system issues
3. **Extended Operations**: Handle maintenance that runs longer than expected

### Communication
1. **User Notifications**: Keep users informed about system availability
2. **Stakeholder Updates**: Provide operational updates to business stakeholders
3. **Document Distribution**: Share maintenance guides and update documentation

## Error Handling

All endpoints use standardized error responses:
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (missing or invalid authentication)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource doesn't exist)
- **500**: Internal Server Error (system issues)

## Best Practices

### Status Creation
- Use specific, descriptive titles and descriptions
- Set realistic estimated completion times
- Choose appropriate health status values
- Include relevant file attachments for announcements

### Status Updates
- Provide regular progress updates for long operations
- Update estimated completion times if delays occur
- Close statuses promptly when operations complete
- Use clear, user-friendly language in descriptions

### Status Management
- Avoid deleting historical maintenance records
- Use parent-child relationships for extended operations
- Monitor open status count to prevent confusion
- Maintain consistency in status descriptions and timing

## Integration Examples

### Monitoring System Integration
```bash
# Check if system is operating normally
curl -X GET "https://api.example.com/v1/status?healthStatus=OperatingNormally" \
  -H "Authorization: Bearer $USER_TOKEN"
```

### Admin Dashboard Integration
```bash
# Get all current statuses for admin dashboard
curl -X GET "https://api.example.com/v1/status?page=1&count=20" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Automated Maintenance Reporting
```bash
# Create maintenance status
curl -X POST "https://api.example.com/v1/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "description=Automated database optimization" \
  -F "healthStatus=InMaintenanceMode"
```

The System Status APIs provide essential infrastructure for maintaining operational transparency and effective communication about system health and availability.