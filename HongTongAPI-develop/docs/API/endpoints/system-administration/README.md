# System Administration APIs - StatusController

Enterprise-grade system health monitoring and administrative communication endpoints for the HongTong construction workforce management platform.

## Overview

The StatusController provides critical infrastructure for managing system health, maintenance communications, and administrative announcements across a platform serving 625,000+ construction workers. These APIs enable comprehensive system status monitoring, planned maintenance coordination, and emergency communication capabilities essential for maintaining platform reliability and user trust.

## Business Context

### Platform Scale & Criticality
- **User Base**: 625,000+ active construction workers
- **Business Impact**: System downtime affects entire construction projects
- **Communication Scope**: System-wide notifications to administrators and workers
- **Reliability Requirements**: High-availability platform with minimal downtime tolerance

### Administrative Operations
- **System Health Management**: Monitor and communicate operational status
- **Maintenance Coordination**: Schedule and manage planned maintenance windows
- **Emergency Communication**: Rapid deployment of critical system announcements
- **Administrative Oversight**: Back-office admin control over platform communications

## API Endpoints

| Method | Endpoint | Description | Authentication | Use Case |
|--------|----------|-------------|----------------|----------|
| `POST` | `/v1/status` | [Create System Status/Announcement](./POST-status-create-comprehensive.md) | Back-Office Admin | Create health status or announcement |
| `GET` | `/v1/status` | [List System Statuses](./GET-status-system-list.md) | User JWT | Monitor system health |
| `GET` | `/v1/status/normal-announcements` | [List Normal Announcements](./GET-status-announcements-list.md) | User JWT | View general announcements |
| `DELETE` | `/v1/status` | [Delete Status Record](./DELETE-status-comprehensive.md) | Back-Office Admin | Remove status records |
| `PATCH` | `/v1/status` | [Update Status Record](./PATCH-status-comprehensive.md) | Back-Office Admin | Modify existing status |

## Core Features

### 1. System Health Status Management

#### Health Status Enumeration
```typescript
enum HealthStatusEnum {
  'OperatingNormally' = 'OperatingNormally',      // System functioning normally
  'ApplyingHotfix' = 'ApplyingHotfix',            // Emergency maintenance
  'InMaintenanceMode' = 'InMaintenanceMode'        // Planned maintenance
}
```

#### Status Types
- **System Health Status** (`isNormalAnnouncement: false`): Affects operational availability
- **Normal Announcements** (`isNormalAnnouncement: true`): General communications without operational impact

#### Automatic Status Management
- Creating `OperatingNormally` status automatically closes other open maintenance statuses
- Hierarchical parent-child relationships for extended operations
- Transaction-safe status transitions

### 2. Administrative Communication System

#### File Upload Support
- **Capacity**: Up to 5 files per status/announcement
- **Storage**: AWS S3 public bucket with dedicated status prefix
- **Encoding**: Full UTF-8 filename support for international characters
- **Integration**: S3-based file management with automatic URL generation

#### Communication Scope
- **Platform-Wide**: System status visible to all users
- **Administrative**: Back-office admin control over communications
- **Multi-Channel**: Status information propagated through various platform channels

### 3. Enterprise Monitoring Integration

#### System Health API
- **Real-time Status**: Current operational state monitoring
- **Historical Tracking**: Complete maintenance history and patterns
- **Automated Integration**: API endpoints for monitoring systems
- **Dashboard Support**: Admin dashboard integration capabilities

#### Operational Workflow
```
Normal Operation → Issue Detection → Status Creation → Communication → Resolution → Status Closure
                                           ↓
                                    Auto-notify stakeholders
```

## Authentication & Authorization Architecture

### Back-Office Admin Access (`JWTBackOfficeAdminGuard`)
- **Full Control**: Create, update, delete system statuses
- **Administrative Oversight**: Complete platform communication control
- **Emergency Powers**: Rapid deployment of critical communications
- **Audit Trail**: All administrative actions logged and tracked

**Endpoints with Admin Access:**
- `POST /v1/status` - Create system status or announcement
- `PATCH /v1/status` - Update existing status records
- `DELETE /v1/status` - Remove status records

### User Access (`JWTUserGuard`)
- **Read-Only**: Monitor system health and view announcements
- **Platform Transparency**: Users can track system availability
- **Announcement Access**: View general platform communications

**Endpoints with User Access:**
- `GET /v1/status` - View system health statuses
- `GET /v1/status/normal-announcements` - View general announcements

## Technical Implementation

### Entity Structure
```typescript
interface Status {
  uuid: string;
  authorName: string;                    // Administrator name
  title?: string;                        // Optional title
  description: string;                   // Status description
  isNormalAnnouncement: boolean;         // Type flag
  isClosed: boolean;                     // Completion status
  healthStatus?: HealthStatusEnum;       // Health level (if not announcement)
  issuedAt?: Date;                       // Start time
  closedAt?: Date;                       // Completion time
  estimatedCompletionTime?: Date;        // ETA
  files?: StatusFileType[];              // Attachments
  parentStatusUUID?: string;             // Parent relationship
  parentStatus?: Status;                 // Parent entity
  childStatusHistoryList?: Status[];     // Child entities
}
```

### Data Flow Architecture
```
Client Request → Authentication → Validation → Business Logic → Database → S3 (files) → Response
                     ↓                ↓             ↓           ↓         ↓
            JWT Verification  → DTO Validation → Service Layer → TypeORM → AWS S3
```

### File Management System
```typescript
interface StatusFileType {
  name: string;        // Original filename (UTF-8)
  srcURL: string;      // S3 source URL
  distURL: string;     // S3 distribution URL
}
```

## Business Logic Rules

### Status Creation Logic
1. **Normal Announcement Creation**:
   - Set `isNormalAnnouncement: true`
   - Don't set `healthStatus`
   - Support file attachments
   - No automatic status closure

2. **Health Status Creation**:
   - Set appropriate `healthStatus` enum value
   - Set `isNormalAnnouncement: false`
   - If `OperatingNormally`: automatically close other open statuses
   - Support parent-child relationships for extended operations

### Hierarchical Status Management
- **Parent Status**: Original maintenance/hotfix operation
- **Child Status**: Extension or update to ongoing operation
- **Automatic Linking**: Child statuses reference parent via `parentStatusUUID`
- **Historical Preservation**: Complete operation history maintained

### Transaction Safety
- Database transactions ensure consistency
- File upload atomicity with rollback on failure  
- Status transition integrity maintained
- Audit trail preservation

## Error Handling & Responses

### HTTP Status Codes
- `200 OK`: Successful operation
- `400 Bad Request`: Validation errors, invalid parameters
- `401 Unauthorized`: Missing or invalid authentication token
- `403 Forbidden`: Insufficient permissions (non-admin accessing admin endpoints)
- `404 Not Found`: Status record not found
- `500 Internal Server Error`: System error, database issues

### Error Response Structure
```typescript
interface ErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
  timestamp: string;
  path: string;
}
```

## Integration Patterns

### Monitoring System Integration
```bash
# Health check for monitoring systems
curl -X GET "https://api.hongtongsystem.com/v1/status?healthStatus=OperatingNormally" \
  -H "Authorization: Bearer $MONITORING_TOKEN"
```

### Administrative Dashboard
```bash
# Get current system status overview
curl -X GET "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Emergency Communication
```bash
# Create emergency maintenance notification
curl -X POST "https://api.hongtongsystem.com/v1/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "description=Emergency database maintenance - 2 hour downtime expected" \
  -F "healthStatus=InMaintenanceMode" \
  -F "estimatedCompletionTime=2024-01-15T14:00:00Z"
```

## Platform Integration Points

### Construction Workforce Notifications
- Status changes trigger platform-wide notifications
- Mobile app integration for real-time updates
- Email notifications for critical maintenance windows
- Dashboard widgets showing current system health

### Business Process Integration
- Project planning systems check maintenance schedules
- Payroll systems account for system downtime
- Safety compliance systems monitor system availability
- Reporting systems track maintenance patterns

## Performance & Scalability

### Database Optimization
- Indexed timestamp columns for efficient querying
- Soft delete pattern preserves audit trails
- Optimized pagination with count queries
- Relationship loading optimized for common access patterns

### Caching Strategy
- System status cached for rapid health checks
- File URLs cached to reduce S3 API calls
- Admin dashboard data cached with smart invalidation
- Public announcement data cached for user access

### File Storage Scaling
- S3 bucket organization by status prefix
- CDN integration for file distribution
- Automatic cleanup of orphaned files
- Bandwidth optimization for large attachments

## Security Considerations

### Access Control
- Admin-only endpoints protected by `JWTBackOfficeAdminGuard`
- User endpoints protected by `JWTUserGuard`
- File access controlled through S3 bucket policies
- Audit logging for all administrative actions

### Data Validation
- DTO validation for all input data
- File type and size validation
- SQL injection prevention through TypeORM
- XSS protection on text fields

### Compliance & Audit
- Complete audit trail of status changes
- Administrator action logging
- Soft delete pattern preserves historical data
- GDPR-compliant data handling

The StatusController APIs provide enterprise-grade system health monitoring and communication infrastructure essential for maintaining operational transparency and reliability across the HongTong construction workforce management platform.