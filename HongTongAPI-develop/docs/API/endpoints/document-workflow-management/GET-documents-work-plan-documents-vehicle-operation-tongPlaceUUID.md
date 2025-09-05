# GET /v1/documents/work-plan-documents/vehicle-operation/:tongPlaceUUID - Get Vehicle Work Plans

## Overview
**Endpoint:** `GET /v1/documents/work-plan-documents/vehicle-operation/:tongPlaceUUID`  
**Description:** Retrieves vehicle operation work plan documents for construction sites, supporting safety compliance and equipment management  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT User Token with construction site access
- **Guard:** `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Minimum Role:** OWNER, CO_OWNER, MANAGER, VIEWER, COMMON_MEMBER
- **Access Control:** Role-based access with hierarchical permissions

## Request Parameters

### Path Parameters
| Parameter     | Type   | Required | Description                        |
|---------------|--------|----------|------------------------------------|
| tongPlaceUUID | string | Yes      | UUID of the construction site      |

### Query Parameters
| Parameter        | Type    | Required | Default | Description                           |
|------------------|---------|----------|---------|---------------------------------------|
| contractorUUID   | string  | No       | null    | Filter by specific contractor         |
| partnerCompanyUUID| string | No       | null    | Filter by specific partner company    |
| workingDay       | string  | No       | null    | Filter by working day (YYYY-MM-DD)   |
| sortKey          | string  | No       | createdAt | Sort field (createdAt, updatedAt, workingDay) |
| page             | number  | No       | 1       | Page number for pagination            |
| count            | number  | No       | 20      | Number of documents per page          |

### Example Request
```http
GET /v1/documents/work-plan-documents/vehicle-operation/123e4567-e89b-12d3-a456-426614174000?contractorUUID=456e7890-e89b-12d3-a456-426614174001&workingDay=2024-08-28&page=1&count=10
Authorization: Bearer <user_jwt_token>
```

## Response Format

### Success Response (200)
```json
{
  "documents": [
    {
      "_id": "66d4e8f5c1234567890abcde",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
      "workingDay": "2024-08-28",
      "vehicleOperationPlan": {
        "planTitle": "굴삭기 작업 계획서",
        "operationDate": "2024-08-28T06:00:00Z",
        "shiftDuration": "8시간",
        "vehicles": [
          {
            "vehicleId": "EXC-001",
            "vehicleType": "굴삭기",
            "model": "현대 HX260L",
            "registrationNumber": "서울 바 1234",
            "operator": {
              "name": "김기사",
              "licenseNumber": "굴삭기운전기능사-123456",
              "licenseExpiryDate": "2026-12-31",
              "experienceYears": 5
            },
            "maintenanceStatus": "정상",
            "fuelLevel": "90%",
            "lastInspectionDate": "2024-08-25"
          },
          {
            "vehicleId": "DMP-002",
            "vehicleType": "덤프트럭",
            "model": "대우 노보",
            "registrationNumber": "경기 다 5678",
            "operator": {
              "name": "이운전",
              "licenseNumber": "대형면허-789012",
              "licenseExpiryDate": "2025-06-15",
              "experienceYears": 8
            },
            "maintenanceStatus": "정상",
            "fuelLevel": "75%",
            "lastInspectionDate": "2024-08-26"
          }
        ],
        "workAreas": [
          {
            "areaId": "ZONE-A1",
            "areaName": "기초 굴착 구역",
            "coordinates": {
              "latitude": 37.5326,
              "longitude": 127.0246
            },
            "assignedVehicles": ["EXC-001"],
            "safetyRequirements": [
              "안전모, 안전화 착용 필수",
              "작업반경 5m 내 출입 금지",
              "신호수 배치"
            ]
          },
          {
            "areaId": "ZONE-B2",
            "areaName": "자재 운반 경로",
            "assignedVehicles": ["DMP-002"],
            "safetyRequirements": [
              "운반 경로 표시",
              "속도 제한 10km/h",
              "보행자 우선"
            ]
          }
        ],
        "safetyMeasures": {
          "preWorkInspection": true,
          "operatorBriefing": true,
          "emergencyProcedures": [
            "비상연락망 확인",
            "응급처치함 위치 안내",
            "대피 경로 숙지"
          ],
          "weatherConsiderations": {
            "weather": "맑음",
            "temperature": "25°C",
            "windSpeed": "5m/s",
            "workingCondition": "양호"
          }
        }
      },
      "approvalStatus": {
        "status": "APPROVED",
        "approvedBy": {
          "userUUID": "manager-123e4567-e89b-12d3-a456-426614174002",
          "name": "박현장",
          "role": "MANAGER"
        },
        "approvedAt": "2024-08-28T05:30:00Z",
        "comments": "모든 안전 절차가 준수되었음을 확인"
      },
      "attachments": [
        {
          "fileUUID": "file-123e4567-e89b-12d3-a456-426614174003",
          "fileName": "굴삭기_점검표.pdf",
          "fileSize": 2048576,
          "uploadedAt": "2024-08-28T05:15:00Z"
        },
        {
          "fileUUID": "file-456e7890-e89b-12d3-a456-426614174004",
          "fileName": "작업구역_도면.jpg",
          "fileSize": 1536000,
          "uploadedAt": "2024-08-28T05:20:00Z"
        }
      ],
      "createdBy": {
        "userUUID": "user-789e0123-e89b-12d3-a456-426614174005",
        "name": "최작업",
        "role": "CO_OWNER"
      },
      "createdAt": "2024-08-28T05:00:00Z",
      "updatedAt": "2024-08-28T05:30:00Z"
    },
    {
      "_id": "66d4e8f5c1234567890abcdf",
      "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
      "partnerCompanyUUID": "789e0123-e89b-12d3-a456-426614174006",
      "workingDay": "2024-08-28",
      "vehicleOperationPlan": {
        "planTitle": "크레인 작업 계획서",
        "operationDate": "2024-08-28T07:00:00Z",
        "shiftDuration": "6시간",
        "vehicles": [
          {
            "vehicleId": "CRN-003",
            "vehicleType": "타워크레인",
            "model": "현대 HC285",
            "registrationNumber": "서울 아 9876",
            "operator": {
              "name": "정크레인",
              "licenseNumber": "크레인운전기능사-345678",
              "licenseExpiryDate": "2025-12-31",
              "experienceYears": 10
            },
            "maintenanceStatus": "정상",
            "lastInspectionDate": "2024-08-24",
            "workingRadius": "35m",
            "maxLiftCapacity": "12톤"
          }
        ],
        "workAreas": [
          {
            "areaId": "ZONE-C3",
            "areaName": "철골 설치 구역",
            "assignedVehicles": ["CRN-003"],
            "liftingPlan": {
              "materials": ["H형강 12m", "철골 부재"],
              "liftingSequence": ["1층 철골", "2층 철골", "지붕 트러스"],
              "estimatedTime": "4시간"
            }
          }
        ]
      },
      "approvalStatus": {
        "status": "PENDING",
        "submittedAt": "2024-08-28T04:45:00Z"
      },
      "createdAt": "2024-08-28T04:30:00Z",
      "updatedAt": "2024-08-28T04:45:00Z"
    }
  ],
  "totalCount": 25,
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "filters": {
    "appliedFilters": {
      "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
      "workingDay": "2024-08-28"
    },
    "availableContractors": [
      {
        "uuid": "456e7890-e89b-12d3-a456-426614174001",
        "name": "대한건설"
      }
    ],
    "availablePartnerCompanies": [
      {
        "uuid": "789e0123-e89b-12d3-a456-426614174006",
        "name": "서울크레인"
      }
    ]
  }
}
```

### Error Responses

#### 404 Not Found - Construction Site Not Found
```json
{
  "statusCode": 404,
  "message": "Construction site with UUID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to view vehicle operation documents",
  "error": "Forbidden",
  "details": {
    "requiredRole": "VIEWER",
    "userRole": "EXTERNAL",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000"
  }
}
```

## Business Logic & Features

### Vehicle Operation Management
- **Equipment Tracking:** Comprehensive vehicle and equipment inventory management
- **Operator Certification:** License validation and expiration tracking
- **Maintenance Monitoring:** Equipment maintenance status and inspection schedules
- **Safety Compliance:** Integration with Korean construction safety regulations

### Work Area Coordination
- **Spatial Planning:** GPS coordinates and zone-based work area management
- **Resource Allocation:** Optimal assignment of vehicles to work areas
- **Safety Zones:** Automated safety zone calculation and enforcement
- **Traffic Management:** Construction site traffic flow optimization

### Document Workflow
- **Approval Process:** Multi-level approval workflow for vehicle operation plans
- **Status Tracking:** Real-time document status and approval progression
- **Version Control:** Document revision history and change tracking
- **Notification System:** Automated notifications for approvals and updates

## Korean Construction Industry Context

### Regulatory Compliance
- **Construction Safety Act:** Compliance with Korean construction safety regulations
- **Equipment Inspection Requirements:** Adherence to Korean vehicle inspection standards
- **Operator Certification:** Integration with Korean professional certification system
- **Environmental Regulations:** Compliance with Korean environmental protection laws

### Industry Standards
- **KS Standards:** Alignment with Korean industrial standards for construction equipment
- **Safety Management:** Implementation of Korean construction safety management practices
- **Documentation Requirements:** Meets Korean construction project documentation standards
- **Insurance Compliance:** Integration with Korean construction insurance requirements

## Implementation Notes

### Database Operations
- **MongoDB Integration:** Document storage in MongoDB for flexible schema management
- **Indexing Strategy:** Optimized indexes for efficient querying by date, location, and organization
- **Query Performance:** Aggregation pipelines for complex filtering and sorting
- **Data Consistency:** Atomic operations for document updates and status changes

### Security Considerations
- **Role-Based Access:** Fine-grained permission control based on user roles and organizational hierarchy
- **Data Encryption:** Sensitive vehicle and operator information encrypted at rest
- **Audit Logging:** Comprehensive logging of all document access and modifications
- **Emergency Access:** Special provisions for emergency siren situations

## Usage Examples

### Basic Document Retrieval
```javascript
const getVehicleWorkPlans = async (tongPlaceUUID, filters = {}) => {
  const queryParams = new URLSearchParams(filters);
  const response = await fetch(
    `/v1/documents/work-plan-documents/vehicle-operation/${tongPlaceUUID}?${queryParams}`,
    {
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      }
    }
  );

  if (response.ok) {
    return await response.json();
  } else {
    throw new Error('Failed to retrieve vehicle work plans');
  }
};

// Usage
const workPlans = await getVehicleWorkPlans('123e4567-e89b-12d3-a456-426614174000', {
  workingDay: '2024-08-28',
  contractorUUID: '456e7890-e89b-12d3-a456-426614174001'
});
```

### Filtered and Paginated Retrieval
```javascript
const getFilteredWorkPlans = async (tongPlaceUUID, options) => {
  const {
    contractor,
    partnerCompany,
    workingDay,
    page = 1,
    count = 20,
    sortKey = 'createdAt'
  } = options;

  const params = {
    page: page.toString(),
    count: count.toString(),
    sortKey
  };

  if (contractor) params.contractorUUID = contractor;
  if (partnerCompany) params.partnerCompanyUUID = partnerCompany;
  if (workingDay) params.workingDay = workingDay;

  return await getVehicleWorkPlans(tongPlaceUUID, params);
};
```

### Processing Vehicle Information
```javascript
const analyzeVehicleOperations = (workPlans) => {
  const vehicleSummary = {
    totalVehicles: 0,
    vehicleTypes: {},
    operatorsWithExpiringLicenses: [],
    maintenanceRequired: []
  };

  workPlans.documents.forEach(document => {
    const { vehicles } = document.vehicleOperationPlan;
    
    vehicles.forEach(vehicle => {
      vehicleSummary.totalVehicles++;
      
      // Count vehicle types
      const type = vehicle.vehicleType;
      vehicleSummary.vehicleTypes[type] = (vehicleSummary.vehicleTypes[type] || 0) + 1;
      
      // Check license expiration
      const licenseExpiry = new Date(vehicle.operator.licenseExpiryDate);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      
      if (licenseExpiry < thirtyDaysFromNow) {
        vehicleSummary.operatorsWithExpiringLicenses.push({
          operator: vehicle.operator.name,
          vehicle: vehicle.vehicleId,
          expiryDate: vehicle.operator.licenseExpiryDate
        });
      }
      
      // Check maintenance status
      if (vehicle.maintenanceStatus !== '정상') {
        vehicleSummary.maintenanceRequired.push({
          vehicle: vehicle.vehicleId,
          status: vehicle.maintenanceStatus,
          lastInspection: vehicle.lastInspectionDate
        });
      }
    });
  });

  return vehicleSummary;
};
```

## Safety & Compliance Features

### Pre-Operation Safety Checks
- **Equipment Inspection:** Mandatory pre-operation safety inspections
- **Operator Briefing:** Required safety briefings before vehicle operation
- **Emergency Procedures:** Clear emergency response protocols
- **Weather Monitoring:** Weather condition assessment for safe operations

### Real-Time Monitoring
- **GPS Tracking:** Real-time vehicle location monitoring
- **Geofencing:** Automated alerts when vehicles leave designated areas
- **Speed Monitoring:** Speed limit enforcement in construction zones
- **Collision Prevention:** Proximity alerts and collision avoidance systems

## Related APIs
- `POST /v1/documents/contractors/:contractorUUID/work-plan-documents/vehicle-operation` - Create contractor vehicle work plan
- `GET /v1/documents/work-plan-documents/guide-data` - Get work plan templates
- `PATCH /v1/documents/work-plan-documents/vehicle-operation/:documentId` - Update vehicle work plan
- `GET /v1/documents/work-plan-documents/vehicle-operation/:documentId` - Get specific vehicle work plan

## Important Notes

📋 **Document Standards:** All vehicle operation plans must comply with Korean construction safety documentation standards.

🚧 **Safety Priority:** Vehicle operation plans prioritize worker safety and regulatory compliance over operational efficiency.

📱 **Mobile Access:** Optimized for mobile access by on-site supervisors and equipment operators.

🔄 **Real-Time Updates:** Document status and approvals update in real-time for immediate operational decisions.