# GET /v1/contractor-permission-profiles

## 1. Endpoint Overview

**⚠️ IMPLEMENTATION STATUS: NOT IMPLEMENTED**

This endpoint would list contractor permission profiles with filtering and search capabilities. Currently, this endpoint does not exist in the codebase - the controller exists but has no implemented endpoints. This is part of the recommended complete REST API interface for contractor permission profile management.

**Purpose**: Retrieve a paginated list of contractor permission profiles, providing detailed worker information for contractors including demographics, qualifications, and permission status.

## 2. HTTP Method & URL

- **Method**: `GET`
- **URL**: `/v1/contractor-permission-profiles`
- **Content-Type**: `application/json`

## 3. Authentication & Authorization

### Required Guards (Recommended)
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - User authentication via JWT token
- `EmergencySirenGuard` - Emergency state checks

### Authorization Rules (Recommended)
Access to contractor permission profiles should be restricted based on organizational relationships:

| Requester Role | Access Scope |
|----------------|--------------|
| Contractor OWNER/CO_OWNER | All profiles in owned contractors |
| Contractor MANAGER | All profiles in managed contractors |
| TongPlace OWNER/CO_OWNER/MANAGER | Profiles of workers in associated TongPlaces |
| Partner Company OWNER/CO_OWNER/MANAGER | Profiles of workers in collaborative projects |
| Individual Users | Own permission profiles only |

## 4. Request Parameters

### Query Parameters
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| contractorUUID | string (UUID) | No | Filter by specific contractor | None |
| userUUID | string (UUID) | No | Filter by specific user | None |
| state | enum | No | Filter by permission state (ALLOWED, DISALLOWED, REQUESTED) | None |
| gender | enum | No | Filter by gender (MAN, WOMAN) | None |
| ageRange | string | No | Filter by age range (e.g., "20-30", "30-40") | None |
| keyword | string | No | Search by name, phone, or affiliation | None |
| page | number | No | Page number for pagination | 0 |
| count | number | No | Items per page | 20 |
| withCount | boolean | No | Include total count in response | false |
| includeDeleted | boolean | No | Include soft-deleted profiles | false |

### Age Range Format
- Format: "min-max" (e.g., "25-35")
- Special values: "under20", "over60"
- Multiple ranges: Use comma separation "20-30,40-50"

## 5. Request/Response Examples

### Request Example
```
GET /v1/contractor-permission-profiles?contractorUUID=contractor1&state=ALLOWED&keyword=John&page=0&count=10&withCount=true
```

### Success Response (200 OK)
```json
{
  "contractorPermissionProfiles": [
    {
      "uuid": "profile123-e89b-12d3-a456-426614174001",
      "userUUID": "user123-e89b-12d3-a456-426614174002",
      "contractorUUID": "contractor1-e89b-12d3-a456-426614174003",
      "name": "John Doe",
      "phone": "+821234567890",
      "birthDay": "1985-06-15",
      "gender": "MAN",
      "affiliation": "Construction Company A",
      "state": "ALLOWED",
      "address": "Seoul, South Korea",
      "nationality": "KR",
      "emergencyContactName": "Jane Doe",
      "emergencyContactPhone": "+820987654321",
      "emergencyContactRelation": "SPOUSE",
      "career": 10,
      "representativeIndustry": "Construction",
      "createdAt": "2024-01-15T09:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "user": {
        "uuid": "user123-e89b-12d3-a456-426614174002",
        "email": "john.doe@construction.com"
      },
      "contractor": {
        "uuid": "contractor1-e89b-12d3-a456-426614174003",
        "name": "ABC Construction Ltd",
        "businessRegisterNumber": "123-45-67890"
      },
      "team": {
        "uuid": "team123-e89b-12d3-a456-426614174004",
        "name": "Safety Team"
      },
      "jobTitle": {
        "uuid": "job123-e89b-12d3-a456-426614174005",
        "name": "Site Manager"
      }
    }
  ],
  "genderStatistics": {
    "manCount": 45,
    "womanCount": 12
  },
  "ageStatistics": {
    "teenager": 2,
    "twenties": 15,
    "thirties": 20,
    "forties": 12,
    "fifties": 7,
    "overSixties": 1
  },
  "totalCount": 57
}
```

### Success Response (200 OK) - No Results
```json
{
  "contractorPermissionProfiles": [],
  "genderStatistics": {
    "manCount": 0,
    "womanCount": 0
  },
  "ageStatistics": {
    "teenager": 0,
    "twenties": 0,
    "thirties": 0,
    "forties": 0,
    "fifties": 0,
    "overSixties": 0
  },
  "totalCount": 0
}
```

### Error Response (403 Forbidden)
```json
{
  "statusCode": 403,
  "message": "권한이 없습니다. Cannot access contractor permission profiles.",
  "error": "Forbidden"
}
```

## 6. Business Logic (Recommended)

### Filtering Logic
1. **Contractor-based Filtering**: Show only profiles for accessible contractors
2. **Permission-based Access**: Filter based on requester's permission levels
3. **Search Functionality**: Support keyword search across names, phones, and affiliations
4. **Demographic Filtering**: Support filtering by gender and age ranges

### Statistical Calculations
1. **Gender Distribution**: Real-time calculation of gender statistics
2. **Age Demographics**: Dynamic age group categorization based on birth dates
3. **Profile Counts**: Accurate counting considering filters and access permissions

### Access Control Logic
1. **Organizational Boundaries**: Strict enforcement of contractor-level access
2. **Role-based Visibility**: Higher roles see more profile details
3. **Privacy Protection**: Filter sensitive information based on access level
4. **Multi-tenant Isolation**: Prevent cross-contractor data access

### Age Range Processing
```javascript
// Age calculation logic
const calculateAge = (birthDay) => {
  const today = new Date();
  const birth = new Date(birthDay);
  return today.getFullYear() - birth.getFullYear() + 1; // Korean age system
};

// Age group categorization
const categorizeAge = (age) => {
  if (age < 20) return 'teenager';
  if (age < 30) return 'twenties';
  if (age < 40) return 'thirties';
  if (age < 50) return 'forties';
  if (age < 60) return 'fifties';
  return 'overSixties';
};
```

## 7. Error Handling

| Status Code | Condition | Message Pattern |
|-------------|-----------|-----------------|
| 400 | Invalid query parameters | "잘못된 요청입니다. Invalid parameter: {parameter}" |
| 400 | Invalid age range format | "잘못된 요청입니다. Invalid age range format. Use 'min-max' format." |
| 400 | Invalid pagination | "잘못된 요청입니다. Page and count must be non-negative." |
| 401 | Missing authentication | "인증이 필요합니다." |
| 403 | Access denied | "권한이 없습니다. Cannot access contractor permission profiles." |
| 404 | Contractor not found | "찾을 수 없습니다. contractor." |
| 429 | Rate limit exceeded | "너무 많은 요청입니다." |
| 500 | Internal server error | "서버 내부 오류입니다." |

## 8. Database Operations (Recommended)

### Query Optimization
```sql
SELECT 
  cpp.*,
  u.email,
  c.name as contractor_name,
  c.businessRegisterNumber,
  t.name as team_name,
  jt.name as job_title_name
FROM contractor_permission_profile cpp
LEFT JOIN user u ON cpp.userUUID = u.uuid
LEFT JOIN contractor c ON cpp.contractorUUID = c.uuid
LEFT JOIN team t ON cpp.teamUUID = t.uuid
LEFT JOIN job_title jt ON cpp.jobTitleUUID = jt.uuid
WHERE {access_control_conditions}
  AND {filter_conditions}
ORDER BY cpp.name ASC
LIMIT ? OFFSET ?
```

### Statistical Queries
```sql
-- Gender statistics
SELECT 
  gender,
  COUNT(*) as count
FROM contractor_permission_profile 
WHERE {filter_conditions}
GROUP BY gender;

-- Age-based statistics (calculated in application layer)
SELECT birthDay 
FROM contractor_permission_profile 
WHERE {filter_conditions};
```

### Performance Indexes
- `idx_contractor_permission_profile_contractor_state` on (contractorUUID, state)
- `idx_contractor_permission_profile_user` on (userUUID)
- `idx_contractor_permission_profile_search` on (name, phone)
- `idx_contractor_permission_profile_gender` on (gender)

## 9. Integration Points

### Service Dependencies (Recommended)
- **ContractorPermissionProfilesService**: Core profile listing and search functionality
- **AuthorizationService**: Access control validation
- **ContractorsService**: Contractor relationship validation
- **StatisticsService**: Demographic calculation services
- **SearchService**: Advanced search capabilities

### Related Endpoints
- **Contractor Details**: Link to contractor information
- **User Profiles**: Connection to user management
- **Permission Management**: Integration with permission systems
- **Team Management**: Team assignment details

## 10. Performance Considerations

### Caching Strategy
- **Profile Lists**: Cache frequently accessed profile lists
- **Statistics**: Cache demographic statistics with TTL
- **Search Results**: Cache common search queries
- **Access Permissions**: Cache user access levels

### Database Optimization
- **Efficient Joins**: Optimize joins for related entity data
- **Pagination**: Implement cursor-based pagination for large datasets
- **Index Usage**: Utilize composite indexes for common filter combinations
- **Query Batch Processing**: Batch demographic calculations

### Scalability Factors
- Support for large contractor organizations (1000+ workers)
- Efficient handling of complex search queries
- Optimized statistical calculations for real-time demographics
- Minimal memory footprint for large result sets

## 11. Security & Compliance

### Data Protection
- **Personal Information**: Careful handling of worker personal data
- **GDPR Compliance**: Implement data protection controls
- **Access Logging**: Log all profile access for audit purposes
- **Data Minimization**: Return only necessary profile information

### Privacy Controls
- **Sensitive Data Filtering**: Remove sensitive information based on access level
- **Consent Management**: Respect user privacy preferences
- **Data Anonymization**: Support anonymized data views for statistics
- **Cross-border Data**: Handle international data transfer regulations

### Audit Requirements
- **Profile Access Tracking**: Log who accessed which profiles when
- **Search Pattern Analysis**: Monitor for unusual access patterns
- **Compliance Reporting**: Generate audit reports for regulatory requirements
- **Data Breach Detection**: Alert on suspicious data access patterns

### Security Best Practices
- **Input Validation**: Comprehensive validation of search parameters
- **SQL Injection Prevention**: Parameterized queries and ORM usage
- **Rate Limiting**: Prevent excessive profile enumeration
- **Access Pattern Monitoring**: Detect and prevent unauthorized data harvesting

### Construction Industry Specific
- **Worker Safety Records**: Integration with safety compliance systems
- **Qualification Tracking**: Link to certification and training records
- **Insurance Verification**: Support for worker insurance validation
- **Regulatory Compliance**: Align with construction industry regulations

---

**Implementation Notes**: This endpoint should be implemented using the existing `ContractorPermissionProfilesService.searchContractorPermissionProfile()` method as the foundation, with additional statistical calculation methods `findGenderCountWithContractorUUID()` and `findAgeCountWithContractorUUID()` for demographic data. The controller currently exists but needs endpoint implementation.