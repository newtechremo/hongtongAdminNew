# Attendance Management APIs - Batch 7 Documentation

## Overview

This directory contains comprehensive documentation for the **5 Critical Priority Attendance Management APIs** that form the core workforce tracking and analytics capabilities of the HyeonJangTong construction site management platform.

## API Coverage

### Core Attendance Management APIs

| API Endpoint | Method | Documentation | Purpose |
|--------------|--------|---------------|---------|
| `/v1/tong-place-attendances/` | POST | [Core Attendance Creation](./POST-tong-place-attendances-core-attendance-creation.md) | Primary worker check-in system |
| `/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` | GET | [Attendance Search & Details](./GET-tong-place-attendances-attendance-details-tongPlaceUUID.md) | Attendance monitoring and search |
| `/v1/contractor-attendances/approve-attendance/{purpose}` | PATCH | [Contractor Attendance Approval](./PATCH-contractor-attendances-approve-attendance-purpose.md) | Contractor approval workflows |
| `/v1/partner-company-attendances/approve-attendance/{purpose}` | PATCH | [Partner Company Attendance Approval](./PATCH-partner-company-attendances-approve-attendance-purpose.md) | Partner company approval workflows |
| `/v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}` | GET | [Resource Attendance Aggregation](./GET-attendance-counts-resource-attendance-count-infos-tongPlaceUUID.md) | Real-time workforce analytics |

## Architecture Overview

### Multi-Tenant Attendance System

The HyeonJangTong attendance management system supports complex multi-organizational construction environments:

1. **Direct Site Workers** (`TONG_PLACE`) - Workers directly employed by the construction site
2. **Contractor Workers** (`CONTRACTOR`) - Workers employed by primary construction contractors  
3. **Partner Company Workers** (`PARTNER_COMPANY`) - Subcontracted workers from partner companies

### Key System Features

#### 1. QR-Based Attendance System
- **Standard Check-in**: Manual attendance creation requiring approval
- **QR Code Check-in**: Rapid attendance for pre-approved workers
- **Emergency Integration**: QR system disabled during emergency situations

#### 2. Timezone-Aware Processing
- **Local Time Conversion**: All attendance times converted to site-specific timezones
- **UTC Storage**: Consistent UTC storage for cross-timezone analytics
- **DST Handling**: Automatic daylight saving time transition support

#### 3. Approval Workflow System
- **Hierarchical Approvals**: Role-based approval authority (OWNER → CO_OWNER → MANAGER)
- **Cross-Organizational**: Partner company approvals with contractor oversight
- **Batch Processing**: Efficient bulk approval capabilities

#### 4. Real-Time Analytics
- **Live Headcount**: Real-time workforce counting and capacity monitoring
- **Multi-Dimensional Analytics**: Organizational, team, and role-based breakdowns
- **Safety Integration**: Emergency evacuation capacity and safety officer tracking

## Integration Architecture

### Core Dependencies

```typescript
// Authentication & Authorization Stack
JWTUserGuard → RoleGuard → EmergencySirenGuard

// Database Architecture
MySQL (Primary) ← TypeORM → MongoDB (Documents)
              ↓
        Redis (Caching & Sessions)

// Queue System
BullMQ → Background Processing → Notifications (FCM)

// External Integrations
AWS S3 ← File Storage
AWS SES ← Email Notifications
Firebase ← Push Notifications
```

### Data Flow Architecture

```mermaid
graph TD
    A[Mobile/Web Client] --> B[API Gateway]
    B --> C[Authentication Guards]
    C --> D[Attendance Controllers]
    D --> E[Business Logic Services]
    E --> F[Database Operations]
    F --> G[Queue Processing]
    G --> H[Real-time Updates]
    H --> I[WebSocket Broadcasts]
    
    E --> J[Emergency Integration]
    E --> K[Timezone Processing]
    E --> L[Analytics Engine]
    
    L --> M[Dashboard Updates]
    L --> N[Compliance Reporting]
```

## Security & Compliance Features

### Multi-Level Security

1. **Authentication Security**
   - JWT-based authentication with configurable expiration
   - Multi-factor authentication for high-privilege operations
   - Emergency override procedures for safety situations

2. **Authorization Controls**
   - Role-based access control (RBAC) with hierarchical permissions
   - Organizational data isolation
   - Cross-company approval validation

3. **Data Protection**
   - PII handling with privacy-aware processing
   - Audit trails for all attendance operations
   - GDPR-compliant data lifecycle management

### Construction Industry Compliance

1. **Safety Regulations**
   - OSHA compliance with real-time headcount verification
   - Emergency evacuation capacity monitoring
   - Safety officer presence validation

2. **Labor Law Compliance**
   - Working time tracking and validation
   - Overtime calculation and reporting
   - Multi-jurisdiction labor law support

3. **Financial Compliance**
   - Payroll integration with verified attendance
   - Contractor billing verification
   - Performance metrics for contract compliance

## Performance & Scalability

### High-Performance Features

1. **Database Optimization**
   - Compound indexes for multi-dimensional queries
   - Materialized views for complex aggregations
   - Partitioned tables for historical data

2. **Caching Strategy**
   - Multi-level caching (Application → Redis → Database)
   - Smart cache invalidation
   - Pre-computed aggregations

3. **Scalability Architecture**
   - Horizontal scaling with stateless design
   - Database read replicas for analytics
   - Queue-based background processing

### Real-Time Capabilities

1. **WebSocket Integration**
   - Live attendance count updates
   - Real-time approval notifications
   - Emergency status broadcasts

2. **Event-Driven Processing**
   - Attendance creation triggers analytics updates
   - Approval workflows trigger notifications
   - Emergency events trigger system-wide updates

## Emergency Response Integration

### Safety-First Design

The attendance system is deeply integrated with emergency response capabilities:

1. **Emergency Siren Integration**
   - Automatic attendance blocking during active emergencies
   - Real-time headcount for emergency personnel
   - Emergency evacuation capacity verification

2. **Emergency Overrides**
   - Special approval procedures during emergencies
   - Emergency personnel attendance tracking
   - Post-emergency attendance validation

3. **Safety Compliance**
   - Required safety officer presence validation
   - Emergency training status integration
   - Incident correlation with attendance records

## API Usage Patterns

### Common Workflow Examples

#### 1. Daily Attendance Management
```bash
# 1. Worker checks in via mobile app
POST /v1/tong-place-attendances/
# 2. Manager views pending approvals
GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}
# 3. Manager approves contractor attendance
PATCH /v1/contractor-attendances/approve-attendance/FIRST_ATTENDANCE_APPROVE
# 4. Dashboard updates with real-time counts
GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}
```

#### 2. QR Code-Based Check-in
```bash
# 1. Pre-approved worker scans QR code
POST /v1/tong-place-attendances/qr-attendance
# 2. Automatic approval for verified workers
# 3. Real-time analytics update
GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}
```

#### 3. Emergency Response Workflow
```bash
# 1. Emergency situation triggers siren
POST /v1/emergency-sirens/
# 2. Attendance system blocks new check-ins
# 3. Real-time headcount for emergency personnel
GET /v1/attendance-counts/resource-attendance-count-infos/{tongPlaceUUID}
# 4. Emergency resolution and system normalization
PATCH /v1/emergency-sirens/solved
```

## Error Handling Standards

### Consistent Error Response Format
```json
{
  "statusCode": 400,
  "message": "Detailed error description",
  "error": "Error Type",
  "timestamp": "2024-01-15T08:30:00.000Z",
  "path": "/v1/tong-place-attendances/",
  "details": {
    "additionalContext": "value"
  }
}
```

### Common HTTP Status Codes
- `200` - Successful operation
- `201` - Successful creation
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication failure)
- `403` - Forbidden (authorization failure)
- `404` - Not Found (resource not found)
- `409` - Conflict (duplicate attendance, approval conflicts)
- `410` - Gone (emergency situation blocking access)
- `429` - Too Many Requests (rate limiting)
- `503` - Service Unavailable (emergency siren active)

## Development Guidelines

### API Documentation Standards

Each API documentation includes 11 comprehensive sections:

1. **Endpoint Overview** - Purpose and use cases
2. **HTTP Method & URL** - Complete endpoint specification
3. **Authentication & Authorization** - Security requirements
4. **Request Parameters** - Complete parameter documentation
5. **Request/Response Examples** - Real-world JSON examples
6. **Business Logic** - Key rules and validation logic
7. **Error Handling** - Comprehensive error scenarios
8. **Database Operations** - Entity relationships and queries
9. **Integration Points** - Dependencies and related services
10. **Performance Considerations** - Optimization and scalability
11. **Security & Compliance** - Data protection and audit requirements

### Code Quality Standards

1. **TypeScript Best Practices**
   - Strong typing for all DTOs and entities
   - Comprehensive validation decorators
   - Interface-based dependency injection

2. **Database Best Practices**
   - Transaction-wrapped operations
   - Optimized query patterns
   - Proper index strategies

3. **Security Best Practices**
   - Input validation and sanitization
   - SQL injection prevention
   - Audit trail implementation

## Related Documentation

### System Architecture
- [Core Application Infrastructure](../../domains/DOMAIN_D05_CORE_APPLICATION_INFRASTRUCTURE.md)
- [Database Schema Documentation](../../DATABASE_SCHEMA.md)

### Related API Modules
- [Emergency Response Management](../safety-incident/)
- [Contractor Management](../contractor-management/)
- [Partner Company Management](../partner-company-management/)
- [Real-time Communication](../realtime-communication/)

### Domain Analysis
- [Attendance Management Core Domain](../../domains/DOMAIN_D15_ATTENDANCE_MANAGEMENT_CORE.md)
- [Safety Incident Management](../../domains/DOMAIN_D13_SAFETY_INCIDENT_MANAGEMENT.md)

---

**Last Updated:** 2024-01-15  
**Documentation Version:** Batch 7  
**API Coverage:** 5 Critical Priority Endpoints  
**Completion Status:** ✅ Complete