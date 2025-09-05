# API Endpoints Documentation Structure

This directory contains detailed documentation for all 266 API endpoints discovered in Phase 2.

## Directory Organization

Each business domain has its own directory containing:
- Individual endpoint documentation files
- Domain-specific DTOs and schemas
- Authentication and authorization patterns
- Error handling specifications
- Integration examples

## Documentation Status (Phase 2 Complete)

- **Total HTTP Endpoints**: 266
- **WebSocket Handlers**: 6 
- **Queue Processors**: 6
- **Controller Files**: 59
- **Documentation Progress**: Ready for Phase 3

## Domain Directories

### Core Infrastructure
- `/core-infrastructure/` - App controllers, status management

### User Management & Administration  
- `/user-management/` - Users, admins, profiles (46 endpoints)

### Communication & Notifications
- `/communication/` - Announcements, emergency sirens (19 endpoints)

### Approval & Workflow Management
- `/approval-workflow/` - Approval lines, TongPlace approvals (10 endpoints)

### Resource Management & Quotas
- `/resource-management/` - Quotas, templates, subscriptions (7 endpoints)

### Safety & Incident Management
- `/safety-incident/` - Accidents, safety education (10 endpoints)

### Attendance Management
- `/attendance-management/` - All attendance-related endpoints (30 endpoints)

### Business Partnership Management
- `/business-partnership/` - Partner companies, partnerships (18 endpoints)

### Contractor Management
- `/contractor-management/` - Contractor operations (20 endpoints)

### TongPlace Management
- `/tongplace-management/` - TongPlace operations (34 endpoints)

### Document Management
- `/document-management/` - Document operations (8 endpoints)

### Employee Feedback
- `/employee-feedback/` - Feedback system (4 endpoints)

### File Sharing & Permissions
- `/file-sharing/` - File operations and permissions (1 endpoint)

### Job Title & Occupation
- `/job-title-management/` - Job titles (2 endpoints)

### Real-time Communication
- `/realtime-communication/` - WebSocket handlers
- `/websocket-events/` - WebSocket event documentation

### Calendar & Holiday Management
- `/calendar-holiday/` - National holidays (3 endpoints)

### Payment Processing
- `/payment-processing/` - Payment operations (14 endpoints)

### Permission Management
- `/permission-management/` - Permission systems (2 endpoints)

### Referral Code Management
- `/referral-codes/` - Referral operations (8 endpoints)

### Team Management
- `/team-management/` - Team operations (9 endpoints)

### Background Job Processing
- `/background-jobs/` - Queue processor documentation

## Phase 3 Documentation Requirements

Each endpoint will be documented with:

1. **Endpoint Metadata**
   - HTTP method and full path
   - Authentication requirements
   - Rate limiting information

2. **Business Logic**
   - Step-by-step process flow
   - Business rules and validations
   - Integration points

3. **Request/Response Schemas**
   - Complete DTO documentation
   - Validation rules
   - Example payloads

4. **Error Handling**
   - All possible error responses
   - Error codes and messages
   - Recovery strategies

5. **Database Operations**
   - Tables/collections affected
   - Transaction boundaries
   - Performance considerations

6. **Dependencies**
   - Service integrations
   - External API calls
   - Queue operations

---

**Last Updated**: 2025-08-20 (Phase 2 Complete)
**Next Phase**: Detailed endpoint documentation