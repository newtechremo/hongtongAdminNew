# POST /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents

## Overview | 개요

**현장 TBM 아차사고 보고 API** - Critical life-safety endpoint for reporting "A-CHA" (Near-Miss) accidents within TongPlace TBM documents. This endpoint enables immediate incident reporting at the construction site level, ensuring comprehensive safety management and rapid emergency response across all site organizations.

**현장 TBM 아차사고 추가 API입니다.** 현장 차원의 포괄적인 사고 보고, 비상 조정, 종합적인 안전 관리를 위한 핵심 생명안전 API입니다. 건설 현장 단위에서 즉각적인 사고 보고를 가능하게 합니다.

## Technical Specification

- **Controller**: `DocumentsTongPlacesController`
- **Route**: `POST /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents`
- **Method**: `POST`
- **Authentication**: ✅ Required (`JWTUserGuard`)
- **Authorization**: ✅ Role-based access control - OWNER, CO_OWNER, MANAGER only
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Hierarchy Strength**: 2 (Management level access required)
- **Content-Type**: `application/json`

## Business Logic | 비즈니스 로직

### Core Functionality
This endpoint adds "A-CHA" (아차) accident records to TongPlace TBM documents for:

- **Near-Miss Incident Reporting**: Document incidents that could have resulted in accidents
- **Site-Wide Safety Awareness**: Share safety learnings across all site organizations
- **Proactive Risk Management**: Identify and address potential hazards before accidents occur
- **Regulatory Compliance**: Maintain comprehensive safety documentation for authorities

### Korean Construction Safety Context
한국 건설업계의 아차사고 보고 시스템:
- **아차사고 (A-CHA Accident)**: Korean term for "near-miss" incidents - dangerous situations that could have caused accidents
- **현장 안전 관리**: Site-wide safety management across contractors and partner companies
- **사전 예방 중심**: Proactive safety culture focused on preventing accidents before they occur
- **안전보건공단 규정 준수**: Compliance with Korea Occupational Safety and Health Agency requirements

### Database & Integration Flow

#### TBM Document Integration
```typescript
// MongoDB TBM Document Structure
interface TBMDocument {
  _id: ObjectId;                    // TBM document MongoDB ID
  tongPlace: TongPlaceReference;    // Site reference
  aChaAccidents: AChaAccident[];    // Array of A-CHA accident reports
  // ... other TBM fields
}
```

#### Transaction Processing
```typescript
await executeQueryAndOperationWithTransaction(
  this.dataSource,
  async (queryRunner, session) => {
    return await this.documentsService.addTBMaChaAccidentItem(
      paramsDto,
      queryRunner,
      session,
    );
  }
);
```

#### Emergency Integration
- **Emergency Siren Guard**: Prevents reporting during active emergency situations
- **Site-Wide Notifications**: Automatic alerts to all site personnel about safety concerns
- **Cross-Organizational Sharing**: Incident reports shared with contractors and partner companies

## Request Specification

### HTTP Request
```http
POST /v1/documents-tong-places/{tongPlaceUUID}/tbm-documents/{documentId}/a-cha-accidents HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer JWT_TOKEN
Content-Type: application/json

{
  "text": "아차사고 상세 내용 및 안전 대책"
}
```

### Path Parameters
```typescript
interface CreateTongPlaceTBMAChaAccidentItemParamsDto {
  tongPlaceUUID: string;    // UUID v4 - TongPlace identifier
  documentId: string;       // MongoDB ObjectId - TBM document ID
}
```

#### Parameter Details
| Parameter | Type | Required | Format | Description |
|-----------|------|----------|--------|-------------|
| `tongPlaceUUID` | string | ✅ Yes | UUID v4 | 현장 UUID - Construction site identifier |
| `documentId` | string | ✅ Yes | MongoDB ObjectId | TBM 문서 ID - TBM document identifier |

### Request Body
```typescript
interface CreateTbmAChaAccidentBodyDto {
  text: string;  // A-CHA accident description (up to 1000 characters)
}
```

#### Body Schema
```json
{
  "type": "object",
  "properties": {
    "text": {
      "type": "string",
      "description": "아차사고 상세 내용 및 예방 대책",
      "maxLength": 1000,
      "minLength": 1,
      "example": "크레인 작업 중 안전모 미착용 작업자 발견. 즉시 작업 중단하고 안전모 착용 후 재개. 앞으로 작업 전 안전장비 점검 강화 필요."
    }
  },
  "required": ["text"]
}
```

### Request Headers
```http
Authorization: Bearer JWT_ACCESS_TOKEN
Content-Type: application/json
Accept: application/json
```

### Authentication Requirements
- **Valid JWT Token**: Must include valid user authentication
- **Role Permission**: Must have OWNER, CO_OWNER, or MANAGER role for the TongPlace
- **Site Access**: User must have management-level access to the specified TongPlace
- **Emergency Status**: Cannot report during active emergency siren situations

## Response Specification

### Success Response (200 OK)
```typescript
interface AChaAccidentDocumentBaseResponse {
  _id: string;                    // MongoDB ObjectId of the A-CHA accident
  authorUUID: string;             // UUID of the user who reported the incident
  text: string;                   // A-CHA accident description
  createdAt: Date;                // Timestamp when incident was reported
  updatedAt: Date;                // Last modification timestamp
}
```

### Response Example
```json
{
  "_id": "64a7f9e5c4b5d3e2f1a8b9c0",
  "authorUUID": "550e8400-e29b-41d4-a716-446655440000",
  "text": "크레인 작업 중 안전모 미착용 작업자 발견. 즉시 작업 중단하고 안전모 착용 후 재개. 앞으로 작업 전 안전장비 점검 강화 필요.",
  "createdAt": "2024-08-29T09:30:00.000Z",
  "updatedAt": "2024-08-29T09:30:00.000Z"
}
```

## Error Responses

### Bad Request (400)
```json
{
  "statusCode": 400,
  "message": [
    "text must be a string",
    "text should not be empty",
    "tongPlaceUUID must be a UUID",
    "documentId must be a mongodb id"
  ],
  "error": "Bad Request"
}
```

### Unauthorized (401)
```json
{
  "statusCode": 401,
  "message": "Unauthorized access - invalid JWT token",
  "error": "Unauthorized"
}
```

### Forbidden (403)
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions - OWNER, CO_OWNER, or MANAGER role required",
  "error": "Forbidden"
}
```

### Conflict (409)
```json
{
  "statusCode": 409,
  "message": "Resource conflict - TongPlace or TBM document not found",
  "error": "Conflict"
}
```

### Request Timeout (408)
```json
{
  "statusCode": 408,
  "message": "Request timeout - database transaction failed",
  "error": "Request Timeout"
}
```

## Usage Examples

### Basic Incident Report
```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents-tong-places/550e8400-e29b-41d4-a716-446655440000/tbm-documents/64a7f9e5c4b5d3e2f1a8b9c0/a-cha-accidents" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "text": "고소작업 중 안전벨트 미착용 상태 발견. 즉시 작업 중단 후 안전벨트 착용 확인. 안전교육 재실시 예정."
  }'
```

### JavaScript/TypeScript Implementation
```typescript
interface AChaAccidentReport {
  text: string;
}

interface AChaAccidentResponse {
  _id: string;
  authorUUID: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

async function reportAChaAccident(
  tongPlaceUUID: string,
  documentId: string,
  incidentReport: AChaAccidentReport,
  jwtToken: string
): Promise<AChaAccidentResponse> {
  const response = await fetch(
    `https://api.hongtong.com/v1/documents-tong-places/${tongPlaceUUID}/tbm-documents/${documentId}/a-cha-accidents`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(incidentReport)
    }
  );
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// Usage Example
async function handleNearMissIncident() {
  try {
    const incidentReport = {
      text: "전기 작업 중 전원 차단 없이 작업 시도. 즉시 중단하고 전원 차단 후 재개. 전기 안전 수칙 재교육 필요."
    };
    
    const result = await reportAChaAccident(
      "tongplace-uuid-123",
      "64a7f9e5c4b5d3e2f1a8b9c0",
      incidentReport,
      "jwt-token-here"
    );
    
    console.log('A-CHA accident reported successfully:', result);
    
    // Notify safety team
    await notifySafetyTeam(result);
    
  } catch (error) {
    console.error('Failed to report A-CHA accident:', error);
    throw error;
  }
}
```

### Mobile App Integration
```typescript
// React Native safety reporting component
import React, { useState } from 'react';
import { Alert } from 'react-native';

const AChaAccidentReporter: React.FC = () => {
  const [incidentText, setIncidentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitAChaReport = async () => {
    if (!incidentText.trim()) {
      Alert.alert('오류', '아차사고 내용을 입력해주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await reportAChaAccident(
        currentTongPlace.uuid,
        currentTBMDocument.id,
        { text: incidentText },
        userToken
      );
      
      Alert.alert(
        '보고 완료', 
        '아차사고가 성공적으로 보고되었습니다. 안전팀에 자동 통보됩니다.',
        [
          {
            text: '확인',
            onPress: () => {
              setIncidentText('');
              navigation.goBack();
            }
          }
        ]
      );
      
    } catch (error) {
      Alert.alert('오류', '아차사고 보고에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // UI components for incident reporting
    <View>
      <TextInput
        value={incidentText}
        onChangeText={setIncidentText}
        placeholder="아차사고 상세 내용과 예방 대책을 입력하세요"
        multiline
        maxLength={1000}
      />
      <Button 
        title="아차사고 보고" 
        onPress={submitAChaReport}
        disabled={isSubmitting}
      />
    </View>
  );
};
```

## Safety Compliance Integration

### Emergency Response Protocol
1. **Immediate Assessment**: Evaluate if incident requires emergency response
2. **Site Notification**: Automatic alerts to site safety personnel
3. **Documentation**: Complete incident record with corrective actions
4. **Follow-up**: Schedule safety training or equipment checks as needed
5. **Trend Analysis**: Include in site-wide safety trend monitoring

### Regulatory Compliance
- **KOSHA Requirements**: Meets Korean Occupational Safety and Health Agency documentation standards
- **Construction Safety Act**: Complies with Korean construction safety reporting regulations
- **Audit Trail**: Complete documentation for safety inspections and audits
- **Insurance Claims**: Proper documentation for potential insurance requirements

### Cross-Organizational Safety
- **Contractor Awareness**: Incidents shared with all site contractors
- **Partner Company Alerts**: Safety alerts distributed to partner companies
- **Best Practice Sharing**: Successful prevention measures shared across organization
- **Safety Culture**: Promotes proactive safety awareness throughout site

## Related APIs

### TBM Document Management
- **GET /v1/documents-tong-places/:tongPlaceUUID/tbm-documents** - List TongPlace TBM documents
- **POST /v1/documents-tong-places/:tongPlaceUUID/tbm-documents** - Create TongPlace TBM document
- **GET /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId** - Get specific TBM document

### A-CHA Accident Management
- **GET /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents** - List A-CHA accidents
- **PATCH /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId** - Update A-CHA accident
- **DELETE /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId** - Remove A-CHA accident

### Emergency Management
- **POST /v1/emergency-sirens** - Trigger emergency siren
- **GET /v1/emergency-sirens/tong-places/:tongPlaceUUID** - Get emergency status
- **PATCH /v1/emergency-sirens/:emergencySirenId/solved** - Mark emergency resolved

### Safety Analytics
- **GET /v1/analytics/safety/a-cha-accidents/trends** - A-CHA accident trend analysis
- **GET /v1/analytics/safety/tong-places/:tongPlaceUUID/incidents** - Site safety incident reports

## Business Rules

### Reporting Requirements
- **Management Level Access**: Only OWNER, CO_OWNER, and MANAGER roles can report A-CHA accidents
- **Real-time Reporting**: Incidents should be reported immediately when discovered
- **Detailed Documentation**: Reports must include specific details and prevention measures
- **Follow-up Actions**: Each report should include proposed corrective actions

### Content Guidelines
- **Specific Details**: Include exact location, time, and circumstances of near-miss
- **Root Cause Analysis**: Identify underlying causes, not just symptoms
- **Prevention Measures**: Specify concrete steps to prevent similar incidents
- **Positive Tone**: Focus on learning and improvement, not blame assignment

### Site Safety Integration
- **Emergency Coordination**: Cannot report during active emergency situations
- **Cross-Team Communication**: Incidents automatically shared with relevant teams
- **Safety Training**: Reports may trigger additional safety training requirements
- **Equipment Checks**: May initiate equipment inspection or maintenance requests

## Implementation Notes

### Database Architecture
- **MongoDB Integration**: A-CHA accidents stored as arrays within TBM documents
- **Transaction Safety**: All operations wrapped in database transactions
- **Soft Deletion**: Records maintained for historical analysis and compliance
- **Indexing**: Optimized for safety analytics and trend analysis queries

### Performance Considerations
- **Real-time Processing**: Incidents processed immediately for rapid response
- **Notification Efficiency**: Optimized alert distribution to relevant personnel
- **Search Optimization**: Indexed for quick retrieval during safety audits
- **Archive Management**: Historical data maintained for long-term analysis

### Security & Privacy
- **Access Control**: Strict role-based access with hierarchy enforcement
- **Audit Logging**: Complete activity logs for compliance and security
- **Data Protection**: Personal information handled per Korean privacy laws
- **Secure Transport**: All communications encrypted with HTTPS

---

**Status**: ✅ Verified  
**Priority**: Critical - Site-Wide Safety Reporting  
**Last Updated**: 2024-08-29  
**API Version**: v1

*이 문서는 HongTong API v1.0 기준으로 작성되었습니다.*