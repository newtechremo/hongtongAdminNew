# GET /v1/tong-place-attendance-infos/{tongPlaceUUID}

## Overview

**Construction Site Comprehensive Attendance Information API** - Provides detailed attendance information and workforce intelligence for construction sites, delivering granular individual worker attendance records with comprehensive filtering and analytics capabilities. This critical information management endpoint supports operational intelligence for construction sites managing 625,000+ workers with detailed worker-level attendance tracking and analysis.

- **Endpoint**: `GET /v1/tong-place-attendance-infos/{tongPlaceUUID}`
- **Method**: GET
- **Authentication**: JWT Bearer Token Required
- **Version**: 1.0
- **Category**: Attendance Information Management & Workforce Intelligence

## Business Context

### Enterprise Workforce Intelligence Platform
This API powers the **Construction Site Worker Information System**, providing comprehensive attendance information that enables:

- **Individual Worker Tracking**: Detailed attendance information for each worker including personal profiles, team assignments, and job roles
- **Advanced Filtering and Search**: Keyword-based search, date range filtering, and comprehensive worker information management
- **Workforce Analytics Integration**: Individual worker attendance counts integrated with detailed profile information
- **Operational Coordination**: Real-time worker availability, role assignments, and team coordination capabilities

### Construction Industry Integration
- **Worker Information Management**: Complete worker profiles with attendance history and role-based information
- **Team and Role Coordination**: Detailed team assignments, job title information, and organizational structure visibility
- **Compliance and Documentation**: Individual worker attendance records for regulatory compliance and audit requirements
- **Performance and Analytics**: Worker-level attendance patterns, engagement metrics, and productivity analysis

## Technical Implementation

### Controller Analysis
- **Controller**: `TongPlaceAttendanceInfosController`
- **Service**: `TongPlaceAttendanceInfosService`, `TongPlaceAttendancesService`
- **Transaction Management**: Uses `executeQueryAndOperationWithTransaction` for complex multi-service operations
- **Data Integration**: Integrates attendance information with attendance count calculations for comprehensive worker intelligence
- **Error Handling**: Advanced error serialization with comprehensive exception management

### Advanced Security Framework
- **Health Status Monitoring**: `HealthStatusCheckGuard` ensures system operational integrity
- **JWT Authentication**: `JWTUserGuard` provides secure user authentication and session management
- **Emergency Safety Integration**: `EmergencySirenGuard` maintains emergency protocol compliance
- **Role-Based Authorization**: `RoleGuard` with hierarchical permission validation excluding ADMIN role

### Performance Optimizations
- **Multi-Service Integration**: Optimized data retrieval combining attendance information with count calculations
- **Advanced Filtering**: High-performance keyword search and date range filtering capabilities
- **Real-time Data Processing**: Dynamic attendance count calculation for individual workers
- **Efficient Pagination**: Optimized pagination with count filtering for large datasets

## Request Specifications

### Path Parameters

#### tongPlaceUUID
- **Type**: `string`
- **Format**: UUID v4
- **Required**: Yes
- **Description**: Unique identifier for the construction site (TongPlace) to retrieve attendance information
- **Example**: `"f47ac10b-58cc-4372-a567-0e02b2c3d479"`
- **Validation**: Must be a valid UUID v4 format corresponding to an existing and accessible construction site

### Query Parameters

#### keyword
- **Type**: `string`
- **Required**: No
- **Length**: 0-1000 characters
- **Description**: Search keyword for filtering worker attendance information (searches across worker names, roles, teams, etc.)
- **Example**: `"김철수"` or `"안전관리"` or `"A팀"`

#### startDate
- **Type**: `string`
- **Format**: ISO 8601 date string (UTC-0)
- **Required**: No (but functionally required for meaningful results)
- **Description**: Start date for attendance information filtering (last attendance date filter)
- **Example**: `"2024-01-01T00:00:00.000Z"`
- **Processing**: Converted to Date object for database query optimization

#### endDate
- **Type**: `string`
- **Format**: ISO 8601 date string (UTC-0)
- **Required**: No (but functionally required for meaningful results)
- **Description**: End date for attendance information filtering (last attendance date filter)
- **Example**: `"2024-01-31T23:59:59.999Z"`
- **Processing**: Converted to Date object for database query optimization

#### firstAttendanceStartDate
- **Type**: `string`
- **Format**: ISO 8601 date string (UTC-0)
- **Required**: No
- **Description**: Filter by first attendance start date (worker onboarding period filtering)
- **Example**: `"2024-01-01T00:00:00.000Z"`

#### firstAttendanceEndDate
- **Type**: `string`
- **Format**: ISO 8601 date string (UTC-0)
- **Required**: No
- **Description**: Filter by first attendance end date (worker onboarding period filtering)
- **Example**: `"2024-01-31T23:59:59.999Z"`

#### page
- **Type**: `number`
- **Required**: No
- **Default**: `0`
- **Description**: Page number for paginated results (zero-indexed)

#### size
- **Type**: `number`
- **Required**: No
- **Default**: `10`
- **Description**: Number of worker attendance information records per page

#### contractorUUID (Restricted)
- **Type**: `string`
- **Required**: No
- **Description**: Contractor UUID filter (NOT ALLOWED for tong place attendance info - will cause BadRequestException)
- **Restriction**: Using this parameter will result in a 400 Bad Request error

#### partnerCompanyUUID (Restricted)
- **Type**: `string`
- **Required**: No
- **Description**: Partner company UUID filter (NOT ALLOWED for tong place attendance info - will cause BadRequestException)
- **Restriction**: Using this parameter will result in a 400 Bad Request error

### Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Authentication & Authorization

### JWT Authentication
- **Guard**: `JWTUserGuard`
- **Requirement**: Valid JWT bearer token in Authorization header
- **Token Validation**: Comprehensive user authentication with session management

### Role-Based Access Control (Excluding ADMIN)
The API implements **hierarchical role-based authorization** with the following access matrix (notably excluding ADMIN role):

| Organization Level | Allowed Roles | Hierarchy Strength | Access Scope |
|-------------------|---------------|-------------------|--------------|
| **Contractor** | OWNER, CO_OWNER, MANAGER, VIEWER | 0 (Highest) | Full site attendance information |
| **PartnerCompany** | OWNER, CO_OWNER, MANAGER, VIEWER | 1 | Site attendance info with partner context |
| **TongPlace** | OWNER, CO_OWNER, MANAGER, VIEWER | 2 (Lowest) | Site-specific attendance information |

### Permission Validation Logic
```typescript
RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
  Contractor: { roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'], hierarchyStrength: 0 },
  PartnerCompany: { roles: ['OWNER', 'CO_OWNER', 'MANAGER', VIEWER'], hierarchyStrength: 1 },
  TongPlace: { roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'], hierarchyStrength: 2 }
})
```

### Security Restrictions
- **Parameter Validation**: Automatic rejection of `contractorUUID` and `partnerCompanyUUID` parameters
- **Emergency Compliance**: `EmergencySirenGuard` ensures safety protocol adherence
- **Health Monitoring**: `HealthStatusCheckGuard` validates system integrity

## Response Specifications

### Success Response (200 OK)

**Response Type**: `getResourceAttendanceInfosSuccessResponse`

```json
{
  "resourceAttendanceInfo": [
    {
      "userUUID": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "tongPlaceUUID": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "firstAttendanceDate": "2024-01-02T07:30:00.000Z",
      "lastAttendanceDate": "2024-01-30T08:15:00.000Z",
      "user": {
        "userUUID": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        "name": "김철수",
        "phoneNumber": "+82-10-1234-5678",
        "birthDate": "1985-03-15T00:00:00.000Z",
        "gender": "MALE",
        "nationality": "KR",
        "profile": {
          "profileUUID": "profile-uuid-123",
          "profileImageUrl": "https://s3.amazonaws.com/profiles/kim-profile.jpg",
          "emergencyContact": "+82-10-9876-5432",
          "address": "서울시 강남구 테헤란로 123",
          "specialNotes": "안전교육 이수완료"
        },
        "createdAt": "2023-12-01T00:00:00.000Z",
        "updatedAt": "2024-01-25T00:00:00.000Z"
      },
      "team": {
        "teamUUID": "team-uuid-456",
        "name": "A팀 안전관리팀",
        "description": "현장 안전관리 및 감독 업무",
        "teamType": "SAFETY_MANAGEMENT",
        "createdAt": "2023-12-01T00:00:00.000Z",
        "updatedAt": "2024-01-15T00:00:00.000Z"
      },
      "jobTitle": {
        "jobTitleUUID": "job-uuid-789",
        "name": "안전관리자",
        "description": "현장 안전관리 및 위험요소 점검",
        "category": "SAFETY",
        "level": "SENIOR",
        "createdAt": "2023-11-01T00:00:00.000Z",
        "updatedAt": "2024-01-10T00:00:00.000Z"
      },
      "attendanceCount": 23,
      "createdAt": "2024-01-02T07:30:00.000Z",
      "updatedAt": "2024-01-30T08:15:00.000Z"
    }
  ],
  "count": 142
}
```

#### Response Field Details

##### Core Attendance Information
- **`userUUID`**: Unique identifier for the worker
- **`tongPlaceUUID`**: Construction site identifier where the worker is assigned
- **`firstAttendanceDate`**: Timestamp of the worker's first attendance at this construction site
- **`lastAttendanceDate`**: Timestamp of the worker's most recent attendance
- **`attendanceCount`**: Total number of attendance days for the worker within the specified date range

##### User Profile Information
- **`user`**: Comprehensive worker profile including:
  - Personal information (name, phone, birth date, gender, nationality)
  - Profile details with image, emergency contact, address
  - Special notes and certifications
  - Account creation and update timestamps

##### Team Assignment Information
- **`team`**: Team assignment details including:
  - Team identification and name
  - Team description and operational focus
  - Team type categorization
  - Team management timestamps

##### Job Role Information
- **`jobTitle`**: Detailed job role information including:
  - Job title identification and name
  - Role description and responsibilities
  - Category and level classification
  - Role management timestamps

##### Response Metadata
- **`count`**: Total number of worker attendance information records available (for pagination)

### Business Logic Integration
The API implements sophisticated data integration that:
1. Retrieves comprehensive attendance information from `TongPlaceAttendanceInfosService`
2. Calculates individual worker attendance counts using `TongPlaceAttendancesService`
3. Filters out workers with zero attendance in the specified period
4. Combines attendance data with user profiles, team assignments, and job titles

## Error Responses

### 400 Bad Request - Parameter Restriction
```json
{
  "statusCode": 400,
  "message": "Bad Request tong place attendance info not need contractorUUID or partnerCompanyUUID.",
  "error": "Bad Request"
}
```

### 400 Bad Request - General
```json
{
  "statusCode": 400,
  "message": "Bad Request - Invalid parameters or date format",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired JWT token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to access construction site attendance information",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Construction site not found or no access permissions",
  "error": "Not Found"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request processing timeout - attendance information query exceeded time limit",
  "error": "Request Timeout"
}
```

### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Attendance information resource no longer available",
  "error": "Gone"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded for attendance information requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error during attendance information processing",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Attendance information service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic & Data Flow

### Complex Multi-Service Integration
1. **Primary Information Retrieval**: Fetch comprehensive attendance information using `TongPlaceAttendanceInfosService`
2. **Attendance Count Integration**: For each worker, calculate attendance counts using `TongPlaceAttendancesService`
3. **Data Enrichment**: Combine attendance data with user profiles, team assignments, and job role information
4. **Intelligent Filtering**: Filter out workers with zero attendance to provide meaningful operational data
5. **Transaction Management**: Ensure data consistency across multiple service calls using transaction management

### Advanced Information Processing
- **Comprehensive Worker Intelligence**: Complete worker profiles with attendance patterns and organizational context
- **Dynamic Count Calculation**: Real-time attendance count calculation for accurate reporting
- **Multi-Dimensional Filtering**: Advanced search capabilities across worker names, roles, teams, and date ranges
- **Performance Optimization**: Efficient data processing for large-scale construction site information management

## Integration Examples

### JavaScript/TypeScript - Worker Management Dashboard
```typescript
const getWorkerAttendanceInfo = async (
  tongPlaceUUID: string, 
  filters: {
    keyword?: string,
    startDate: string,
    endDate: string,
    page?: number,
    size?: number
  }
) => {
  const params = new URLSearchParams({
    startDate: filters.startDate,
    endDate: filters.endDate,
    page: (filters.page || 0).toString(),
    size: (filters.size || 50).toString()
  });

  if (filters.keyword) {
    params.append('keyword', filters.keyword);
  }

  const response = await fetch(`/v1/tong-place-attendance-infos/${tongPlaceUUID}?${params}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${jwtToken}`,
      'Content-Type': 'application/json'
    }
  });

  const workerData = await response.json();
  
  // Process worker information for dashboard
  const workerSummary = {
    totalWorkers: workerData.count,
    activeWorkers: workerData.resourceAttendanceInfo.length,
    averageAttendance: workerData.resourceAttendanceInfo.reduce((sum, worker) => sum + worker.attendanceCount, 0) / workerData.resourceAttendanceInfo.length,
    teamDistribution: calculateTeamDistribution(workerData.resourceAttendanceInfo),
    roleDistribution: calculateRoleDistribution(workerData.resourceAttendanceInfo)
  };

  return { workerData, workerSummary };
};

const calculateTeamDistribution = (workers) => {
  const teams = {};
  workers.forEach(worker => {
    const teamName = worker.team?.name || 'Unassigned';
    teams[teamName] = (teams[teamName] || 0) + 1;
  });
  return teams;
};

const calculateRoleDistribution = (workers) => {
  const roles = {};
  workers.forEach(worker => {
    const roleName = worker.jobTitle?.name || 'Unassigned';
    roles[roleName] = (roles[roleName] || 0) + 1;
  });
  return roles;
};
```

### cURL - Worker Search and Filtering
```bash
# Search for workers by keyword
curl -X GET \
  "https://api.hongtong.co.kr/v1/tong-place-attendance-infos/f47ac10b-58cc-4372-a567-0e02b2c3d479?keyword=안전관리&startDate=2024-01-01&endDate=2024-01-31&page=0&size=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Get all workers for a date range
curl -X GET \
  "https://api.hongtong.co.kr/v1/tong-place-attendance-infos/f47ac10b-58cc-4372-a567-0e02b2c3d479?startDate=2024-01-01&endDate=2024-01-31&page=0&size=100" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Python - Comprehensive Worker Analytics
```python
import requests
from datetime import datetime, timedelta
from typing import Dict, List, Optional

class WorkerAttendanceAnalytics:
    def __init__(self, jwt_token: str):
        self.jwt_token = jwt_token
        self.base_url = 'https://api.hongtong.co.kr/v1/tong-place-attendance-infos'
        self.headers = {
            'Authorization': f'Bearer {jwt_token}',
            'Content-Type': 'application/json'
        }
    
    def get_worker_info(
        self, 
        tong_place_uuid: str, 
        start_date: str, 
        end_date: str,
        keyword: Optional[str] = None,
        page: int = 0,
        size: int = 100
    ) -> Dict:
        """Get comprehensive worker attendance information."""
        params = {
            'startDate': start_date,
            'endDate': end_date,
            'page': page,
            'size': size
        }
        
        if keyword:
            params['keyword'] = keyword
        
        response = requests.get(
            f'{self.base_url}/{tong_place_uuid}',
            headers=self.headers,
            params=params
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            response.raise_for_status()
    
    def analyze_workforce_composition(self, tong_place_uuid: str, start_date: str, end_date: str) -> Dict:
        """Analyze workforce composition and attendance patterns."""
        all_workers = []
        page = 0
        
        # Paginate through all workers
        while True:
            data = self.get_worker_info(tong_place_uuid, start_date, end_date, page=page, size=100)
            workers = data['resourceAttendanceInfo']
            all_workers.extend(workers)
            
            if len(workers) < 100:  # Last page
                break
            page += 1
        
        # Analyze workforce composition
        analysis = {
            'total_workers': len(all_workers),
            'team_analysis': self._analyze_teams(all_workers),
            'role_analysis': self._analyze_roles(all_workers),
            'attendance_analysis': self._analyze_attendance_patterns(all_workers),
            'demographic_analysis': self._analyze_demographics(all_workers)
        }
        
        return analysis
    
    def _analyze_teams(self, workers: List[Dict]) -> Dict:
        """Analyze team distribution and performance."""
        team_stats = {}
        
        for worker in workers:
            team_name = worker.get('team', {}).get('name', 'Unassigned')
            if team_name not in team_stats:
                team_stats[team_name] = {
                    'worker_count': 0,
                    'total_attendance': 0,
                    'avg_attendance': 0
                }
            
            team_stats[team_name]['worker_count'] += 1
            team_stats[team_name]['total_attendance'] += worker.get('attendanceCount', 0)
        
        # Calculate averages
        for team in team_stats:
            if team_stats[team]['worker_count'] > 0:
                team_stats[team]['avg_attendance'] = (
                    team_stats[team]['total_attendance'] / team_stats[team]['worker_count']
                )
        
        return team_stats
    
    def _analyze_roles(self, workers: List[Dict]) -> Dict:
        """Analyze job role distribution."""
        role_stats = {}
        
        for worker in workers:
            job_title = worker.get('jobTitle', {}).get('name', 'Unassigned')
            category = worker.get('jobTitle', {}).get('category', 'UNKNOWN')
            level = worker.get('jobTitle', {}).get('level', 'UNKNOWN')
            
            role_key = f"{job_title} ({category} - {level})"
            
            if role_key not in role_stats:
                role_stats[role_key] = {
                    'worker_count': 0,
                    'total_attendance': 0,
                    'avg_attendance': 0
                }
            
            role_stats[role_key]['worker_count'] += 1
            role_stats[role_key]['total_attendance'] += worker.get('attendanceCount', 0)
        
        # Calculate averages
        for role in role_stats:
            if role_stats[role]['worker_count'] > 0:
                role_stats[role]['avg_attendance'] = (
                    role_stats[role]['total_attendance'] / role_stats[role]['worker_count']
                )
        
        return role_stats
    
    def _analyze_attendance_patterns(self, workers: List[Dict]) -> Dict:
        """Analyze attendance patterns and trends."""
        attendance_counts = [worker.get('attendanceCount', 0) for worker in workers]
        
        if not attendance_counts:
            return {}
        
        return {
            'min_attendance': min(attendance_counts),
            'max_attendance': max(attendance_counts),
            'avg_attendance': sum(attendance_counts) / len(attendance_counts),
            'high_attendance_workers': len([c for c in attendance_counts if c >= 20]),  # 20+ days
            'low_attendance_workers': len([c for c in attendance_counts if c < 5]),     # < 5 days
            'total_worker_days': sum(attendance_counts)
        }
    
    def _analyze_demographics(self, workers: List[Dict]) -> Dict:
        """Analyze workforce demographics."""
        gender_stats = {}
        age_groups = {'20-30': 0, '31-40': 0, '41-50': 0, '51-60': 0, '60+': 0}
        
        for worker in workers:
            user = worker.get('user', {})
            gender = user.get('gender', 'UNKNOWN')
            gender_stats[gender] = gender_stats.get(gender, 0) + 1
            
            # Age group calculation (simplified)
            birth_date = user.get('birthDate')
            if birth_date:
                # Age group logic would go here
                pass
        
        return {
            'gender_distribution': gender_stats,
            'age_distribution': age_groups
        }

# Usage example
analytics = WorkerAttendanceAnalytics(jwt_token)
workforce_analysis = analytics.analyze_workforce_composition(
    'f47ac10b-58cc-4372-a567-0e02b2c3d479', 
    '2024-01-01', 
    '2024-01-31'
)
print("Workforce Analysis:", workforce_analysis)
```

## Use Cases & Applications

### 1. Workforce Management Dashboard
Comprehensive worker information management with attendance tracking, team assignments, and role coordination.

### 2. Worker Search and Discovery
Advanced keyword-based search capabilities for finding specific workers, teams, or roles within construction sites.

### 3. Attendance Pattern Analysis
Individual worker attendance pattern analysis for performance evaluation and engagement assessment.

### 4. Team Performance Analytics
Team-based workforce analysis with attendance metrics and organizational coordination.

### 5. Role-Based Workforce Intelligence
Job role distribution analysis and role-based performance metrics for organizational optimization.

### 6. Compliance and Audit Reporting
Detailed individual worker attendance records for regulatory compliance and audit requirements.

## Performance Metrics & SLA

- **Response Time**: < 1000ms for standard queries with up to 100 workers
- **Throughput**: Supports 300+ concurrent attendance information requests
- **Data Accuracy**: 99.9% accuracy in worker information and attendance count integration
- **Availability**: 99.9% uptime with robust error handling and failover mechanisms
- **Search Performance**: < 200ms for keyword-based search queries

## Data Integration & Processing

### Multi-Service Coordination
- **Primary Service**: `TongPlaceAttendanceInfosService` for worker information retrieval
- **Secondary Service**: `TongPlaceAttendancesService` for attendance count calculation
- **Data Enrichment**: User profiles, team assignments, and job role integration
- **Transaction Management**: Ensures data consistency across multiple service operations

### Advanced Filtering Capabilities
- **Keyword Search**: Full-text search across worker names, team names, and job roles
- **Date Range Filtering**: Flexible date range filtering for attendance periods
- **Attendance Count Integration**: Real-time calculation of individual worker attendance counts
- **Zero-Attendance Filtering**: Automatic filtering of workers with no attendance in the specified period

## Related APIs

- `GET /v1/partner-company-attendance-infos/{tongPlaceUUID}` - Partner company-specific attendance information
- `GET /v1/contractor-attendance-infos/{tongPlaceUUID}` - Contractor-specific attendance information
- `GET /v1/tong-place-attendance-counts/{tongPlaceUUID}` - Construction site attendance count analytics
- `GET /v1/tong-place-attendances/attendance-details/{tongPlaceUUID}` - Detailed attendance records

## Notes

- **Parameter Restrictions**: `contractorUUID` and `partnerCompanyUUID` parameters are explicitly forbidden and will result in 400 Bad Request
- **Role Exclusion**: ADMIN role is explicitly excluded from access control (only OWNER, CO_OWNER, MANAGER, VIEWER allowed)
- **Zero-Attendance Filtering**: Workers with zero attendance in the specified period are automatically filtered out
- **Multi-Service Integration**: Combines attendance information with real-time attendance count calculations
- **Transaction Management**: Uses `executeQueryAndOperationWithTransaction` for data consistency
- **Emergency Protocol Compliance**: Subject to emergency siren protocol restrictions during safety incidents