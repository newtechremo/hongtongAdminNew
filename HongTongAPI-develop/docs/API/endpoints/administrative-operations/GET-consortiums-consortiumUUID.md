# GET /v1/consortiums/:consortiumUUID - Get Consortium Details

## Overview
**Endpoint:** `GET /v1/consortiums/:consortiumUUID`  
**Description:** Retrieves detailed information about a specific construction consortium including member companies, projects, and organizational structure  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT User Token (varies by consortium access level)
- **Guard:** Context-dependent (JWTUserGuard, JWTBackOfficeAdminGuard)
- **Access Control:** Role-based access depending on consortium membership

## Request Parameters

### Path Parameters
| Parameter      | Type   | Required | Description                    |
|----------------|--------|----------|--------------------------------|
| consortiumUUID | string | Yes      | UUID of the consortium to retrieve |

### Query Parameters
| Parameter     | Type    | Required | Default | Description                           |
|---------------|---------|----------|---------|---------------------------------------|
| includeMembers| boolean | No       | true    | Include consortium member details     |
| includeProjects| boolean | No       | true   | Include associated project information|
| includeFinancials| boolean | No    | false   | Include financial information (admin only) |

### Example Request
```http
GET /v1/consortiums/123e4567-e89b-12d3-a456-426614174000?includeMembers=true&includeProjects=true
Authorization: Bearer <user_jwt_token>
```

## Response Format

### Success Response (200)
```json
{
  "consortium": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "한강 건설 컨소시엄",
    "businessNumber": "123-45-67890",
    "establishedDate": "2024-01-15T00:00:00Z",
    "leadCompany": {
      "uuid": "456e7890-e89b-12d3-a456-426614174001",
      "name": "대한건설 주식회사",
      "role": "LEAD_CONTRACTOR",
      "contribution": {
        "percentage": 60,
        "amount": 12000000000,
        "currency": "KRW"
      }
    },
    "memberCompanies": [
      {
        "uuid": "789e0123-e89b-12d3-a456-426614174002",
        "name": "동부건설 주식회사",
        "role": "PARTNER_CONTRACTOR",
        "joinDate": "2024-01-20T00:00:00Z",
        "contribution": {
          "percentage": 25,
          "amount": 5000000000,
          "currency": "KRW"
        },
        "specializations": ["토목공사", "교량건설"]
      },
      {
        "uuid": "012e3456-e89b-12d3-a456-426614174003",
        "name": "서울기계설비",
        "role": "SPECIALIZED_CONTRACTOR",
        "joinDate": "2024-01-25T00:00:00Z",
        "contribution": {
          "percentage": 15,
          "amount": 3000000000,
          "currency": "KRW"
        },
        "specializations": ["기계설비", "전기공사"]
      }
    ],
    "projects": [
      {
        "uuid": "345e6789-e89b-12d3-a456-426614174004",
        "name": "한강교 재건축 프로젝트",
        "status": "IN_PROGRESS",
        "startDate": "2024-03-01T00:00:00Z",
        "expectedCompletionDate": "2026-12-31T00:00:00Z",
        "contractAmount": 20000000000,
        "currency": "KRW",
        "location": {
          "address": "서울특별시 용산구 한강대로",
          "coordinates": {
            "latitude": 37.5326,
            "longitude": 127.0246
          }
        },
        "progressPercentage": 35.5
      }
    ],
    "legalStructure": {
      "type": "JOINT_VENTURE",
      "registrationNumber": "JV-2024-001",
      "registrationDate": "2024-02-01T00:00:00Z",
      "governingLaw": "KOREAN_COMMERCIAL_LAW"
    },
    "contactInformation": {
      "primaryContact": {
        "name": "김현장",
        "position": "프로젝트 총괄",
        "phone": "+82-2-1234-5678",
        "email": "project.manager@consortium.co.kr"
      },
      "address": {
        "street": "서울특별시 강남구 테헤란로 123",
        "city": "서울",
        "postalCode": "06142",
        "country": "대한민국"
      }
    },
    "status": "ACTIVE",
    "createdAt": "2024-01-15T09:30:00Z",
    "updatedAt": "2024-08-28T14:20:00Z"
  },
  "metadata": {
    "totalMemberCount": 3,
    "totalContractValue": 20000000000,
    "activeProjectCount": 1,
    "completedProjectCount": 0,
    "lastActivityDate": "2024-08-28T10:15:00Z"
  }
}
```

### Error Responses

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Consortium with UUID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

#### 403 Forbidden - Access Denied
```json
{
  "statusCode": 403,
  "message": "Access denied. Insufficient permissions to view consortium details",
  "error": "Forbidden",
  "details": {
    "requiredRole": "CONSORTIUM_MEMBER",
    "userRole": "EXTERNAL"
  }
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized. Valid authentication token required",
  "error": "Unauthorized"
}
```

## Business Logic & Features

### Consortium Management
- **Organizational Structure:** Detailed hierarchy of lead company and member companies
- **Project Association:** Links consortiums to their associated construction projects
- **Financial Tracking:** Contribution percentages and amounts for each member
- **Role Management:** Defines roles and responsibilities within the consortium

### Access Control
- **Member Access:** Consortium members can view full details
- **Admin Access:** Back office administrators have unrestricted access
- **External Access:** Limited information available to non-members
- **Financial Privacy:** Financial information restricted to authorized personnel

### Data Relationships
- **Company Integration:** Links to existing contractor and partner company records
- **Project Mapping:** Associates consortiums with active construction projects
- **Contact Management:** Maintains up-to-date contact information
- **Status Tracking:** Real-time status updates and activity monitoring

## Korean Construction Industry Context

### Legal Framework
- **Joint Venture Law:** Complies with Korean joint venture and consortium regulations
- **Construction Industry Law:** Adheres to Korean construction industry legal requirements
- **Business Registration:** Integrates with Korean business registration systems
- **Contract Law:** Supports Korean commercial law for consortium agreements

### Industry Standards
- **Public Works:** Supports Korean public construction project consortium requirements
- **Private Development:** Handles private sector consortium structures
- **International Projects:** Accommodates international construction joint ventures
- **Qualification Management:** Tracks consortium qualifications for project bidding

## Implementation Notes

### Performance Considerations
- **Lazy Loading:** Optional inclusion of related data to optimize response times
- **Caching Strategy:** Consortium data cached with appropriate TTL
- **Query Optimization:** Efficient database queries for complex consortium structures
- **Data Aggregation:** Pre-calculated metadata for improved performance

### Security Features
- **Data Sanitization:** Sensitive information filtered based on user permissions
- **Audit Logging:** All consortium data access logged for compliance
- **Role Validation:** Dynamic permission checking based on consortium membership
- **Privacy Protection:** Personal information protected according to data privacy laws

## Usage Examples

### Basic Consortium Retrieval
```javascript
const response = await fetch(
  '/v1/consortiums/123e4567-e89b-12d3-a456-426614174000',
  {
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    }
  }
);
const consortiumData = await response.json();
```

### Comprehensive Consortium Information
```javascript
const response = await fetch(
  '/v1/consortiums/123e4567-e89b-12d3-a456-426614174000?includeMembers=true&includeProjects=true&includeFinancials=true',
  {
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Processing Member Information
```javascript
const consortium = await response.json();
consortium.consortium.memberCompanies.forEach(member => {
  console.log(`${member.name}: ${member.contribution.percentage}% (${member.role})`);
  console.log(`Specializations: ${member.specializations.join(', ')}`);
});
```

## Related APIs
- `PATCH /v1/consortiums/:consortiumUUID` - Update consortium information
- `POST /v1/consortiums` - Create new consortium
- `GET /v1/consortiums` - List all accessible consortiums
- `GET /v1/consortiums/:consortiumUUID/projects` - Get consortium projects
- `GET /v1/consortiums/:consortiumUUID/members` - Get consortium members

## Notes
⚠️ **Implementation Status:** This endpoint appears to be planned but may not be fully implemented in the current codebase. The consortium controller exists but specific route handlers may need to be added.

💡 **Business Impact:** Critical for managing large-scale construction projects that require multiple company collaboration in the Korean construction industry.