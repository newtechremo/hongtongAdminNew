# POST /profiles/basic-safety-and-health-training-certificate

## Overview
**Critical Life-Safety API** for submitting basic safety and health training certificates. Essential for validating worker safety qualifications, ensuring compliance with construction site safety requirements, and maintaining comprehensive safety training records. Required for site access authorization.

## Technical Specification
- **Controller**: `ProfilesController`
- **Route**: `POST /v1/profiles/basic-safety-and-health-training-certificate`
- **Authentication**: Required (`JWTUserGuard`)
- **Authorization**: User-specific profile management

## Request Specification
### Request Body
```typescript
interface SafetyTrainingCertificateDto {
  userUUID: string;                 // User UUID (required)
  certificateType: string;          // Certificate type (required)
  issuingAuthority: string;         // Issuing organization (required)
  certificateNumber: string;        // Certificate number (required)
  issuedDate: Date;                // Issue date (required)
  expirationDate: Date;            // Expiration date (required)
  trainingHours: number;           // Training duration in hours
  competencyAreas: string[];       // Areas of safety competency
  certificateFile?: {
    filename: string;
    fileUrl: string;
    fileSize: number;
  };
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
}
```

## Response Specification
### Success Response (201 Created)
```typescript
interface SafetyTrainingCertificateResponse {
  _id: Types.ObjectId;
  userUUID: string;
  certificate: SafetyTrainingCertificateDto;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  siteAccessAuthorized: boolean;
  complianceLevel: 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';
  createdAt: Date;
  updatedAt: Date;
}
```

## Safety Compliance Notes
### Life-Safety Criticality
- **Site Access Qualification**: Required for construction site access authorization
- **Safety Competency Verification**: Validates worker safety knowledge and skills
- **Regulatory Compliance**: Ensures compliance with occupational safety regulations
- **Accident Prevention**: Reduces workplace accidents through verified safety training
- **Legal Protection**: Provides legal compliance documentation for safety requirements

### Training Requirements
- **Basic Safety Training**: Fundamental safety awareness and hazard recognition
- **Health & Safety Protocols**: Understanding of workplace health and safety procedures
- **Emergency Response**: Basic emergency response and first aid knowledge
- **Hazard Communication**: Understanding of safety signage and communication systems
- **Personal Protective Equipment**: Proper use and maintenance of safety equipment

### Compliance Integration
- Automatic integration with site access control systems
- Real-time verification of training currency
- Automated notifications for certificate renewal requirements
- Integration with risk assessment and TBM systems

### Usage Examples
```bash
curl -X POST \
  "https://api.hongtong.com/v1/profiles/basic-safety-and-health-training-certificate" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userUUID": "user-uuid-1234-5678-9abc-def012345678",
    "certificateType": "BASIC_SAFETY_AND_HEALTH",
    "issuingAuthority": "Korea Occupational Safety and Health Agency",
    "certificateNumber": "KOSHA-2024-BSH-001234",
    "issuedDate": "2024-08-01T00:00:00.000Z",
    "expirationDate": "2026-08-01T00:00:00.000Z",
    "trainingHours": 16,
    "competencyAreas": [
      "HAZARD_RECOGNITION",
      "FALL_PROTECTION",
      "ELECTRICAL_SAFETY",
      "EMERGENCY_RESPONSE",
      "PPE_USAGE"
    ],
    "certificateFile": {
      "filename": "safety-certificate-kim-worker.pdf",
      "fileUrl": "https://s3.amazonaws.com/safety-certs/cert-123.pdf",
      "fileSize": 2048576
    }
  }'
```

### Response Example
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userUUID": "user-uuid-1234-5678-9abc-def012345678",
  "certificate": {
    "certificateType": "BASIC_SAFETY_AND_HEALTH",
    "issuingAuthority": "Korea Occupational Safety and Health Agency",
    "certificateNumber": "KOSHA-2024-BSH-001234",
    "issuedDate": "2024-08-01T00:00:00.000Z",
    "expirationDate": "2026-08-01T00:00:00.000Z",
    "trainingHours": 16,
    "competencyAreas": [
      "HAZARD_RECOGNITION",
      "FALL_PROTECTION",
      "ELECTRICAL_SAFETY",
      "EMERGENCY_RESPONSE",
      "PPE_USAGE"
    ]
  },
  "verificationStatus": "PENDING",
  "siteAccessAuthorized": false,
  "complianceLevel": "BASIC",
  "createdAt": "2024-08-24T10:30:00.000Z",
  "updatedAt": "2024-08-24T10:30:00.000Z"
}
```

---
**Status**: ✅ Verified  
**Priority**: Critical - Safety Training Compliance  
**Last Updated**: 2024-08-24  
**API Version**: v1