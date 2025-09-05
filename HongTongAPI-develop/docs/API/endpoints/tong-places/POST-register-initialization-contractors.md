# POST /v1/tong-places/register-initialization/contractors/:resourceUUID/job-type/:jobType - Contractor Initialization Job Registration

## Overview

Registers background initialization jobs for contractors to set up essential metadata including job titles, teams, and risk assessment categories. This endpoint is part of the automated initialization system that ensures contractors have all necessary organizational data structures before they can fully operate within the construction management platform.

**Key Features:**
- Queue-based background job registration using BullMQ
- Prevents duplicate job registration for same resource and job type
- Returns immediate job status and contractor state
- Supports three initialization job types: JobTitle, Team, and RiskAssessment
- Handles already-initialized resources gracefully

**Business Context:**
- Essential for Korean construction industry organizational setup
- Ensures contractors have proper hierarchical structure (teams, job roles)
- Establishes risk assessment framework for safety compliance
- Part of the overall contractor onboarding and setup workflow
- Integrates with construction site permission and access control systems

## Technical Specification

**Endpoint:** `POST /v1/tong-places/register-initialization/contractors/:resourceUUID/job-type/:jobType`  
**Method:** `POST`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Authenticated users with contractor access  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `resourceUUID` | string | Yes | UUID of the contractor to initialize |
| `jobType` | string | Yes | Type of initialization job to register |

### Job Type Options

| Job Type | Description | Purpose |
|----------|-------------|---------|
| `JobTitle` | Job titles and roles setup | Creates default job positions for contractor organization |
| `Team` | Team structure initialization | Establishes team hierarchy and organizational units |
| `RiskAssessment` | Risk categories setup | Initializes safety risk assessment framework |

### Validation Rules

1. **Resource Validation**: Contractor UUID must exist and be accessible
2. **Job Type Validation**: Must be one of the three supported initialization types
3. **State Validation**: Jobs only registered for contractors not fully initialized
4. **Duplicate Prevention**: Existing jobs for same resource+type are not duplicated

## Response Schema

### Success Response (201 Created)
```json
{
  "jobId": "job_12345",
  "isActive": false,
  "contractor": {
    "uuid": "contractor-uuid",
    "name": "Construction Company Ltd.",
    "businessRegisterNumber": "1234567890",
    "allowState": "ALLOWED",
    "initializationState": "INITIALIZATION_IN_PROGRESS",
    "phoneNumber": "02-1234-5678",
    "locale": "ko-KR",
    "address": "Seoul Business District",
    "dunsNumber": "123456789",
    "ownerUUID": "user-uuid",
    "version": 2,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Response when Job Already Exists
```json
{
  "jobId": null,
  "isActive": true,
  "contractor": {
    "uuid": "contractor-uuid",
    "name": "Construction Company Ltd.",
    // ... contractor details
  }
}
```

### Response when Already Initialized
```json
{
  "jobId": null,
  "isActive": false,
  "contractor": {
    "uuid": "contractor-uuid",
    "name": "Construction Company Ltd.",
    "initializationState": "ALL_INITIALIZED",
    // ... contractor details
  }
}
```

### Error Responses

**400 Bad Request** (Invalid Resource UUID)
```json
{
  "statusCode": 400,
  "message": "invalid resourceUUID or resourceType",
  "error": "Bad Request"
}
```

**400 Bad Request** (Invalid Job Type)
```json
{
  "statusCode": 400,
  "message": "jobType must be one of: JobTitle, Team, RiskAssessment",
  "error": "Bad Request"
}
```

**404 Not Found** (Contractor Not Found)
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

## Business Logic Flow

### 1. Input Validation
- Validate contractor UUID exists and is accessible
- Validate job type is one of the supported initialization types
- Extract authenticated user context for permission checking

### 2. Contractor State Check
- Retrieve contractor entity and check current initialization state
- If `ALL_INITIALIZED`, return early with null jobId and isActive: false
- If not initialized, proceed with job registration logic

### 3. Job Duplication Check
- Generate job IDs for all three initialization types
- Check queue for existing jobs using generated job IDs
- If job already exists for requested type, return existing job status

### 4. Job Registration
- Generate job options using contractor data and job type
- Register job with BullMQ initialization queue
- Return job ID and status information

### 5. Error Handling
- Handle job registration failures gracefully
- Return appropriate status when job queue is unavailable
- Maintain contractor state consistency

## Initialization Job Types Details

### JobTitle Initialization
- **Purpose**: Creates default job titles and roles for contractor
- **Data Created**: Standard construction job positions, role hierarchies
- **Dependencies**: None (first step in initialization)
- **Duration**: Usually completes in seconds

### Team Initialization  
- **Purpose**: Establishes team structure and organizational units
- **Data Created**: Default teams, team hierarchies, organizational charts
- **Dependencies**: Typically runs after JobTitle initialization
- **Duration**: Usually completes in seconds

### RiskAssessment Initialization
- **Purpose**: Sets up risk assessment categories and safety frameworks
- **Data Created**: Risk categories, assessment templates, safety protocols
- **Dependencies**: May depend on JobTitle and Team structure
- **Duration**: Can take several minutes due to complex data relationships

## Database Operations

### Primary Operations
1. **Contractor Lookup**: Validate contractor exists and get current state
2. **Queue Query**: Check for existing jobs to prevent duplication
3. **Job Creation**: Register new background job with queue system

### Data Consistency
- Jobs are idempotent - safe to retry
- Initialization state updated by background processors
- Transaction boundaries maintained for data integrity

## Performance Considerations

### Queue Management
- Jobs processed asynchronously in background
- Queue configured with appropriate retry policies
- Job priorities set based on initialization type criticality

### Resource Usage
- Lightweight endpoint - main work done by background jobs
- Minimal database operations for validation
- Queue operations optimized for high throughput

## Security Considerations

### Authentication & Authorization
- JWT token validation required
- User must have access to the specified contractor
- Health status check enforced

### Data Protection
- Contractor data access controlled by permissions
- Job parameters sanitized before queue registration
- Queue job data encrypted in transit and at rest

## Usage Examples

### Example 1: Register JobTitle Initialization
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/register-initialization/contractors/contractor-uuid-123/job-type/JobTitle" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 2: Register Team Initialization
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/register-initialization/contractors/contractor-uuid-123/job-type/Team" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 3: Register RiskAssessment Initialization
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/register-initialization/contractors/contractor-uuid-123/job-type/RiskAssessment" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 4: Check Status with JavaScript
```javascript
async function registerContractorInitialization(contractorUUID, jobType) {
  try {
    const response = await fetch(`/v1/tong-places/register-initialization/contractors/${contractorUUID}/job-type/${jobType}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await response.json();
    
    if (result.jobId) {
      console.log(`Initialization job registered: ${result.jobId}`);
    } else if (result.isActive) {
      console.log('Initialization job already running');
    } else {
      console.log('Contractor already fully initialized');
    }
    
    return result;
  } catch (error) {
    console.error('Failed to register initialization job:', error);
  }
}
```

## Integration Notes

### Related APIs
- `POST /v1/tong-places/register-initialization/tong-places/:resourceUUID/job-type/:jobType` - TongPlace initialization
- `GET /v1/contractors/:contractorUUID` - Check contractor status
- `GET /v1/contractors/:contractorUUID/initialization-status` - Monitor initialization progress

### Background Job Integration
- **Queue System**: BullMQ with Redis backend
- **Job Processing**: Dedicated initialization processor handles all job types
- **Monitoring**: Job status can be monitored through queue management APIs
- **Retry Policy**: Failed jobs automatically retried with exponential backoff

### Workflow Dependencies
- **Contractor Creation**: Usually called after new contractor creation
- **Permission Setup**: May trigger permission profile creation jobs
- **Notification System**: Can trigger FCM notifications when complete
- **Audit System**: Job registration and completion logged for compliance

### State Management
- **Initialization States**: CREATED → INITIALIZATION_IN_PROGRESS → ALL_INITIALIZED
- **Progress Tracking**: Each job type completion updates overall state
- **Error Handling**: Failed jobs maintain contractor in INITIALIZATION_IN_PROGRESS state

This endpoint is crucial for ensuring contractors have all necessary organizational metadata before they can participate effectively in construction site management and collaboration workflows.