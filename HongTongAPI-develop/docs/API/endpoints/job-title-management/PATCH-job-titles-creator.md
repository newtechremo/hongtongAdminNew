# PATCH /v1/job-titles/:creator

## Overview
Creates a new job title in the system based on the creator type (contractor or workplace). This endpoint supports creating job titles for either contractors or specific TongPlaces, with transaction-based processing to ensure data consistency.

## Authentication
- **Required**: Yes
- **Type**: Bearer Token (JWT)
- **Guards**: 
  - `HealthStatusCheckGuard` - System health validation
  - `JWTUserGuard` - User authentication
  - `EmergencySirenGuard` - Emergency state check

## Request

### HTTP Method
```
PATCH /v1/job-titles/:creator
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `creator` | string | Yes | Job title creator type. Must be one of:<br/>• `CONTRACTOR` - For contractor-specific job titles<br/>• `TONG_PLACE` - For workplace-specific job titles |

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Body
```json
{
  "category": 0,
  "position": "현장소장",
  "occupation": "건축기사",
  "default": false,
  "version": 1,
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "tongPlaceUUID": null
}
```

#### Body Parameters
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `category` | number | Yes | Job title category:<br/>• `0` - Position (직책)<br/>• `1` - Architecture (건축)<br/>• `2` - Civil Engineering (토목)<br/>• `3` - Plant (플랜트) |
| `position` | string | No | Position title (required if category is 0) |
| `occupation` | string | No | Occupation title (required if category is not 0) |
| `default` | boolean | No | Whether this is a default job title template |
| `version` | number | No | Excel template version number |
| `contractorUUID` | string | No | Contractor UUID (required when creator is `CONTRACTOR`) |
| `tongPlaceUUID` | string | No | TongPlace UUID (required when creator is `TONG_PLACE`) |

### Validation Rules
- If `creator` is `CONTRACTOR`, `contractorUUID` must be provided
- If `creator` is `TONG_PLACE`, `tongPlaceUUID` must be provided
- Category 0 (Position) requires `position` field
- Categories 1-3 (Occupations) require `occupation` field
- UUID fields must be valid UUIDv4 format

## Response

### Success Response (201 Created)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "position": "현장소장",
  "occupation": "건축기사",
  "category": 0,
  "default": false,
  "version": 1,
  "createdAt": "2023-12-01T10:00:00.000Z",
  "updatedAt": "2023-12-01T10:00:00.000Z",
  "deletedAt": null
}
```

#### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique identifier for the created job title |
| `position` | string | Position title (nullable) |
| `occupation` | string | Occupation title (nullable) |
| `category` | number | Job title category |
| `default` | boolean | Whether this is a default template |
| `version` | number | Excel template version |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string | Deletion timestamp (nullable for soft delete) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request: category need occupation or position.",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access - invalid or missing token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - insufficient permissions",
  "error": "Forbidden"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request timeout - operation took too long",
  "error": "Request Timeout"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict - job title already exists",
  "error": "Conflict"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests - rate limit exceeded",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic

### Transaction Processing
1. **Job Title Creation**: Creates the base job title record
2. **Association Creation**: Based on creator type:
   - **CONTRACTOR**: Creates `ContractorJobTitle` association
   - **TONG_PLACE**: Creates `TongPlaceJobTitle` association
3. **Atomic Operation**: All operations are wrapped in a database transaction

### Category Rules
- **Position (0)**: Used for hierarchical positions like manager, supervisor
- **Architecture (1)**: Construction architecture-related occupations
- **Civil Engineering (2)**: Infrastructure and civil engineering roles
- **Plant (3)**: Industrial plant and facility management roles

### Creator Types
- **CONTRACTOR**: Job titles specific to contractor organizations
- **TONG_PLACE**: Job titles specific to individual worksites

## Usage Examples

### Create Contractor Position
```bash
curl -X PATCH "https://api.example.com/v1/job-titles/CONTRACTOR" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "category": 0,
    "position": "현장소장",
    "default": false,
    "version": 1,
    "contractorUUID": "123e4567-e89b-12d3-a456-426614174000"
  }'
```

### Create TongPlace Occupation
```bash
curl -X PATCH "https://api.example.com/v1/job-titles/TONG_PLACE" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "category": 1,
    "occupation": "건축기사",
    "default": false,
    "version": 1,
    "tongPlaceUUID": "987fcdeb-51a2-43d1-9876-543210987654"
  }'
```

## Notes
- All job title operations are performed within database transactions for consistency
- The system supports both position-based (hierarchical) and occupation-based (skill-based) job classifications
- Default job titles serve as templates for common roles in the construction industry
- Version numbers track template iterations and updates