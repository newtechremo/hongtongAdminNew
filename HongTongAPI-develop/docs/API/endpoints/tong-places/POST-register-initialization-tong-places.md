# POST /v1/tong-places/register-initialization/tong-places/:resourceUUID/job-type/:jobType - TongPlace Initialization Job Registration

## Overview

Registers background initialization jobs for construction sites (TongPlaces) to set up essential metadata including job titles, teams, and risk assessment categories. This endpoint is part of the automated initialization system that ensures construction sites have all necessary organizational data structures before they can fully operate with worker management, safety protocols, and collaboration features.

**Key Features:**
- Queue-based background job registration using BullMQ
- Site-specific metadata initialization separate from contractor data
- Prevents duplicate job registration for same site and job type
- Returns immediate job status and site initialization state
- Supports three initialization job types with site-specific implementation
- Handles already-initialized sites gracefully

**Business Context:**
- Essential for Korean construction site operational readiness
- Establishes site-specific organizational structure distinct from contractor setup
- Creates risk assessment framework tailored to specific construction site hazards
- Part of the overall construction site lifecycle management
- Enables site-specific worker assignments, safety protocols, and collaboration workflows

## Technical Specification

**Endpoint:** `POST /v1/tong-places/register-initialization/tong-places/:resourceUUID/job-type/:jobType`  
**Method:** `POST`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** Authenticated users with TongPlace access  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `resourceUUID` | string | Yes | UUID of the TongPlace (construction site) to initialize |
| `jobType` | string | Yes | Type of initialization job to register |

### Job Type Options

| Job Type | Description | Site-Specific Purpose |
|----------|-------------|----------------------|
| `JobTitle` | Site job titles setup | Creates construction site-specific job positions and roles |
| `Team` | Site team structure | Establishes site team hierarchy and work groups |
| `RiskAssessment` | Site risk categories | Initializes site-specific safety risk assessment framework |

### Site vs Contractor Initialization

| Aspect | Contractor Initialization | TongPlace Initialization |
|--------|--------------------------|--------------------------|
| **Scope** | Company-wide roles and teams | Site-specific roles and teams |
| **Job Titles** | General contractor positions | Construction site-specific positions |
| **Teams** | Company organizational units | Site work crews and project teams |
| **Risk Assessment** | General construction risks | Site-specific hazard categories |
| **Usage** | Used across multiple sites | Specific to individual construction site |

## Response Schema

### Success Response (201 Created)
```json
{
  "jobId": "tongplace_job_12345",
  "isActive": false,
  "tongPlace": {
    "uuid": "tongplace-uuid",
    "name": "Seoul Tower Construction Site",
    "state": "NOT_STARTED",
    "allowState": "ALLOWED",
    "initializationState": "INITIALIZATION_IN_PROGRESS",
    "industryClassification": "CONSTRUCTION",
    "placeClassification": "INITIAL_CONTRACTOR",
    "constructionStartDate": "2024-01-15T00:00:00.000Z",
    "constructionEndDate": "2024-12-31T23:59:59.999Z",
    "address": "Seoul, Gangnam District",
    "tongPlaceNumber": "02-1234-5678",
    "constructionType": "ARCHITECTURE",
    "constructionAmount": 8000,
    "timeZoneLocale": "Asia/Seoul",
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
  "tongPlace": {
    "uuid": "tongplace-uuid",
    "name": "Seoul Tower Construction Site",
    "initializationState": "INITIALIZATION_IN_PROGRESS",
    // ... tongplace details
  }
}
```

### Response when Already Initialized
```json
{
  "jobId": null,
  "isActive": false,
  "tongPlace": {
    "uuid": "tongplace-uuid",
    "name": "Seoul Tower Construction Site",
    "initializationState": "ALL_INITIALIZED",
    // ... tongplace details
  }
}
```

### Error Responses

**400 Bad Request** (Invalid TongPlace UUID)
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

**404 Not Found** (TongPlace Not Found)
```json
{
  "statusCode": 404,
  "message": "TongPlace not found",
  "error": "Not Found"
}
```

## Business Logic Flow

### 1. Input Validation & Authorization
- Validate TongPlace UUID exists and is accessible to authenticated user
- Validate job type is one of the supported initialization types
- Check user permissions for the specified construction site

### 2. TongPlace State Check
- Retrieve TongPlace entity and check current initialization state
- If `ALL_INITIALIZED`, return early with null jobId and isActive: false
- If not initialized, proceed with job registration logic

### 3. Job Duplication Prevention
- Generate job IDs for all three TongPlace initialization types
- Check queue for existing jobs using site-specific job IDs
- If job already exists for requested type, return existing job status

### 4. Job Registration & Queue Management
- Generate TongPlace-specific job options using site data and job type
- Register job with BullMQ initialization queue
- Return job ID and current site status

### 5. Error Recovery
- Handle job registration failures gracefully
- Return appropriate status when job queue is unavailable
- Maintain TongPlace initialization state consistency

## TongPlace Initialization Job Details

### JobTitle Initialization (Site-Specific)
- **Purpose**: Creates construction site-specific job titles and roles
- **Data Created**: Site foreman, safety officer, equipment operator, specialist roles
- **Site Context**: Tailored to construction type (architecture, civil engineering, plant)
- **Dependencies**: None (first step in site initialization)
- **Duration**: Usually completes in seconds

### Team Initialization (Site-Specific)
- **Purpose**: Establishes site-specific team structure and work groups
- **Data Created**: Construction crews, safety teams, supervisory groups
- **Site Context**: Organized by construction phases, specializations, and site layout
- **Dependencies**: May reference JobTitle initialization results
- **Duration**: Usually completes in seconds

### RiskAssessment Initialization (Site-Specific)
- **Purpose**: Sets up site-specific risk assessment categories and safety frameworks
- **Data Created**: Site hazard categories, risk assessment templates, safety protocols
- **Site Context**: Based on construction type, site conditions, and regulatory requirements
- **Dependencies**: May depend on JobTitle and Team structure for assignment roles
- **Duration**: Can take several minutes due to complex safety data relationships

## Site-Specific Data Creation

### Construction Type Considerations
- **Architecture Projects**: Focus on height-related risks, material handling
- **Civil Engineering**: Emphasize heavy machinery, excavation, traffic management
- **Plant Construction**: Include chemical hazards, specialized equipment, confined spaces
- **General Construction**: Comprehensive risk categories covering common hazards

### Geographic and Regulatory Context
- **Korean Safety Regulations**: Compliance with local construction safety laws
- **Site Environment**: Urban vs rural construction considerations
- **Weather Patterns**: Seasonal risk factors specific to site location
- **Local Resources**: Integration with local emergency services and facilities

## Database Operations

### Primary Operations
1. **TongPlace Lookup**: Validate site exists and get current initialization state
2. **Permission Check**: Verify user access to construction site
3. **Queue Query**: Check for existing jobs to prevent duplication
4. **Job Creation**: Register new background job with site-specific parameters

### Data Relationships
```
TongPlace Initialization Jobs
├── JobTitle Jobs → Site-specific positions
├── Team Jobs → Site work groups  
└── RiskAssessment Jobs → Site hazard categories

Integration Points:
├── TongPlace.initializationState updates
├── Site permission profiles
└── Worker assignment capabilities
```

## Performance Considerations

### Queue Optimization
- Site initialization jobs prioritized by construction timeline
- Resource-intensive risk assessment jobs scheduled during off-peak hours
- Job dependencies managed to optimize initialization sequence

### Resource Management
- Site initialization data cached for worker assignment operations
- Background job results indexed for quick site operational readiness checks
- Queue throughput optimized for multiple sites initializing simultaneously

## Security Considerations

### Site Access Control
- User must have appropriate permissions for the construction site
- Initialization jobs respect site permission hierarchies
- Job data includes site-specific access control information

### Data Isolation
- Site initialization data isolated from other construction sites
- Risk assessment data protected based on site sensitivity levels
- Job queue data encrypted with site-specific keys

## Usage Examples

### Example 1: Initialize Site Job Titles
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/register-initialization/tong-places/tongplace-uuid-123/job-type/JobTitle" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 2: Initialize Site Team Structure
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/register-initialization/tong-places/tongplace-uuid-123/job-type/Team" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 3: Initialize Site Risk Assessment
```bash
curl -X POST "https://api.tongpeople.com/v1/tong-places/register-initialization/tong-places/tongplace-uuid-123/job-type/RiskAssessment" \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json"
```

### Example 4: Complete Site Initialization Workflow
```javascript
async function initializeSiteMetadata(tongPlaceUUID) {
  const jobTypes = ['JobTitle', 'Team', 'RiskAssessment'];
  const results = [];
  
  for (const jobType of jobTypes) {
    try {
      const response = await fetch(
        `/v1/tong-places/register-initialization/tong-places/${tongPlaceUUID}/job-type/${jobType}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      const result = await response.json();
      results.push({ jobType, ...result });
      
      if (result.jobId) {
        console.log(`Site ${jobType} initialization job registered: ${result.jobId}`);
      } else if (result.isActive) {
        console.log(`Site ${jobType} initialization already running`);
      } else {
        console.log(`Site ${jobType} already initialized`);
      }
      
    } catch (error) {
      console.error(`Failed to initialize site ${jobType}:`, error);
    }
  }
  
  return results;
}
```

## Integration Notes

### Related APIs
- `POST /v1/tong-places/register-initialization/contractors/:resourceUUID/job-type/:jobType` - Contractor initialization
- `GET /v1/tong-places/:tongPlaceUUID` - Check site status and initialization state
- `GET /v1/tong-places/:tongPlaceUUID/initialization-progress` - Monitor site initialization

### Construction Site Lifecycle
1. **Site Creation**: TongPlace entity created
2. **Initialization Registration**: This endpoint called for each job type
3. **Background Processing**: Jobs execute asynchronously
4. **Operational Readiness**: Site ready for worker assignments and operations
5. **Ongoing Operations**: Initialized data used for daily site management

### Background Job Integration
- **Queue System**: BullMQ with Redis backend for reliable processing
- **Job Dependencies**: RiskAssessment jobs may depend on JobTitle/Team completion
- **Progress Tracking**: Site initialization state updated as jobs complete
- **Error Handling**: Failed jobs maintain site in INITIALIZATION_IN_PROGRESS state

### Worker Assignment Integration
- **Job Titles**: Available for worker role assignments after initialization
- **Teams**: Used for organizing workers into site-specific groups
- **Risk Assessment**: Enables worker-specific safety protocol assignments

This endpoint is essential for ensuring construction sites have all necessary organizational and safety metadata before workers can be assigned and site operations can begin effectively.