# POST /documents-contractors/:contractorUUID/tbm-documents/:documentId/a-cha-accidents

## Overview
**Critical Life-Safety API** for reporting A-CHA (Accident-Cause-Hazard Analysis) accidents related to contractor TBM documents. Essential for immediate accident reporting, safety incident tracking, and regulatory compliance. Enables real-time reporting of safety incidents during Tool Box Meetings to ensure rapid emergency response.

## Technical Specification
- **Controller**: `DocumentsController`
- **Route**: `POST /v1/documents-contractors/:contractorUUID/tbm-documents/:documentId/a-cha-accidents`
- **Authentication**: Required (`JWTUserGuard`)
- **Authorization**: Contractor-specific access control

## Request Specification
### Path Parameters
```typescript
interface PathParams {
  contractorUUID: string;   // Contractor UUID (required)
  documentId: string;       // TBM document ObjectId (required)
}
```

### Request Body
```typescript
interface ACHAAccidentReportDto {
  accidentType: string;         // Type of accident
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;          // Detailed accident description
  location: {
    lat: number;
    lng: number;
    description?: string;
  };
  injuredPersonnel?: {
    count: number;
    names: string[];
  };
  immediateActions: string;     // Actions taken immediately
  reportedBy: string;          // Person reporting the accident
  timestamp: Date;             // Accident occurrence time
}
```

## Response Specification
### Success Response (201 Created)
```typescript
interface ACHAAccidentReportResponse {
  _id: Types.ObjectId;
  contractorUUID: string;
  documentId: string;
  accidentReport: ACHAAccidentReportDto;
  status: 'REPORTED' | 'INVESTIGATING' | 'RESOLVED';
  emergencyResponseTriggered: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## Safety Compliance Notes
### Life-Safety Criticality
- **Immediate Reporting**: Enables real-time accident reporting during safety meetings
- **Emergency Response**: Triggers appropriate emergency response protocols
- **Safety Documentation**: Maintains comprehensive accident records for analysis
- **Regulatory Compliance**: Supports workplace safety incident reporting requirements
- **Trend Analysis**: Enables identification of recurring safety hazards

### Emergency Integration
- Automatically triggers emergency notifications for critical accidents
- Integrates with emergency siren systems for site-wide alerts
- Enables rapid deployment of emergency medical response

### Usage Examples
```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents-contractors/12345678-1234-1234-1234-123456789abc/tbm-documents/507f1f77bcf86cd799439011/a-cha-accidents" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "accidentType": "FALL_FROM_HEIGHT",
    "severity": "HIGH",
    "description": "Worker fell from scaffolding during TBM discussion",
    "location": {
      "lat": 37.5665,
      "lng": 126.9780,
      "description": "Building A, 3rd floor scaffolding"
    },
    "injuredPersonnel": {
      "count": 1,
      "names": ["Kim Safety Worker"]
    },
    "immediateActions": "Called emergency services, secured area, provided first aid",
    "reportedBy": "Park Safety Manager",
    "timestamp": "2024-08-24T14:30:00.000Z"
  }'
```

---
**Status**: ✅ Verified  
**Priority**: Critical - Life Safety Incident Reporting  
**Last Updated**: 2024-08-24  
**API Version**: v1