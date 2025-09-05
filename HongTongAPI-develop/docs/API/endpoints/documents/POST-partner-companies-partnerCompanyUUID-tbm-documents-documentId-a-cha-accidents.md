# POST /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents

## Overview | 개요

**협력사 TBM 아차사고 보고 API** - Critical life-safety endpoint for reporting "A-CHA" (Near-Miss) accidents within Partner Company TBM documents. This endpoint enables immediate incident reporting by partner companies, ensuring cross-organizational safety coordination and comprehensive emergency response across all site participants.

**협력사 TBM 아차사고 추가 API입니다.** 협력사별 사고 보고, 안전 사건 추적, 조직 간 안전 조정을 위한 핵심 생명안전 API입니다. 협력사 직원 사고에 대한 신속한 비상 대응을 가능하게 합니다.

## Technical Specification

- **Controller**: `DocumentsPartnerCompaniesController`
- **Route**: `POST /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents`
- **Method**: `POST`
- **Authentication**: ✅ Required (`JWTUserGuard`)
- **Authorization**: ✅ Role-based access control - OWNER, CO_OWNER, MANAGER only
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`
- **Hierarchy Strength**: 2 (Management level access required)
- **Content-Type**: `application/json`

## Business Logic | 비즈니스 로직

### Core Functionality
This endpoint adds "A-CHA" (아차) accident records to Partner Company TBM documents for:

- **Partner Company Safety Reporting**: Enable independent safety incident documentation by partner companies
- **Cross-Organizational Awareness**: Share safety learnings between contractors and partner companies
- **Unified Emergency Response**: Integrate partner company incidents into site-wide emergency protocols
- **Compliance Coordination**: Maintain comprehensive safety records across all site organizations

### Korean Construction Industry Context
한국 건설업계 협력사의 아차사고 보고 시스템:
- **협력사 안전 관리**: Independent safety management by partner companies working on construction sites
- **원청-협력사 협조**: Collaborative safety approach between main contractors and partner companies
- **통합 안전 시스템**: Unified safety system covering all organizations on the construction site
- **산업재해 예방**: Industrial accident prevention through proactive partner company reporting

### Database & Integration Flow

#### Partner Company TBM Document Structure
```typescript
// MongoDB Partner Company TBM Document Structure
interface PartnerCompanyTBMDocument {
  _id: ObjectId;                         // TBM document MongoDB ID
  partnerCompany: PartnerCompanyReference; // Partner company reference
  tongPlace: TongPlaceReference;         // Site reference (shared context)
  aChaAccidents: AChaAccident[];         // Array of A-CHA accident reports
  // ... other TBM fields
}
```

#### Cross-Organizational Integration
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

#### Safety Coordination Features
- **Emergency Siren Integration**: Partner company incidents trigger site-wide emergency protocols
- **Main Contractor Notification**: Automatic alerts to main contractor safety personnel
- **Site-Wide Safety Database**: Incidents contribute to comprehensive site safety analytics

## Request Specification

### HTTP Request
```http
POST /v1/documents-partner-companies/{partnerCompanyUUID}/tbm-documents/{documentId}/a-cha-accidents HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer JWT_TOKEN
Content-Type: application/json

{
  "text": "협력사 아차사고 상세 내용 및 안전 대책"
}
```

### Path Parameters
```typescript
interface CreatePartnerCompanyTBMAChaAccidentItemParamsDto {
  partnerCompanyUUID: string;    // UUID v4 - Partner Company identifier
  documentId: string;            // MongoDB ObjectId - TBM document ID
}
```

#### Parameter Details
| Parameter | Type | Required | Format | Description |
|-----------|------|----------|--------|-------------|
| `partnerCompanyUUID` | string | ✅ Yes | UUID v4 | 협력사 UUID - Partner company identifier |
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
      "description": "협력사 아차사고 상세 내용 및 예방 대책",
      "maxLength": 1000,
      "minLength": 1,
      "example": "협력사 전기 작업 중 접지 확인 미실시 상태 발견. 즉시 작업 중단하고 접지 확인 후 재개. 전기 안전 매뉴얼 재교육 실시 예정."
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
- **Role Permission**: Must have OWNER, CO_OWNER, or MANAGER role for the Partner Company
- **Partner Company Access**: User must have management-level access to the specified Partner Company
- **Site Coordination**: Partner company must be authorized to work on the construction site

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
  "_id": "64a7f9e5c4b5d3e2f1a8b9c1",
  "authorUUID": "550e8400-e29b-41d4-a716-446655440001",
  "text": "협력사 전기 작업 중 접지 확인 미실시 상태 발견. 즉시 작업 중단하고 접지 확인 후 재개. 전기 안전 매뉴얼 재교육 실시 예정.",
  "createdAt": "2024-08-29T10:15:00.000Z",
  "updatedAt": "2024-08-29T10:15:00.000Z"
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
    "partnerCompanyUUID must be a UUID",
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
  "message": "Insufficient permissions - Partner Company OWNER, CO_OWNER, or MANAGER role required",
  "error": "Forbidden"
}
```

### Conflict (409)
```json
{
  "statusCode": 409,
  "message": "Resource conflict - Partner Company or TBM document not found",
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

### Basic Partner Company Incident Report
```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents-partner-companies/550e8400-e29b-41d4-a716-446655440001/tbm-documents/64a7f9e5c4b5d3e2f1a8b9c1/a-cha-accidents" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "text": "협력사 용접 작업 중 보안경 미착용 상태 발견. 즉시 작업 중단 후 보안경 착용 확인. 용접 안전수칙 재교육 실시."
  }'
```

### JavaScript/TypeScript Implementation
```typescript
interface PartnerCompanyAChaAccidentReport {
  text: string;
}

interface AChaAccidentResponse {
  _id: string;
  authorUUID: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

async function reportPartnerCompanyAChaAccident(
  partnerCompanyUUID: string,
  documentId: string,
  incidentReport: PartnerCompanyAChaAccidentReport,
  jwtToken: string
): Promise<AChaAccidentResponse> {
  const response = await fetch(
    `https://api.hongtong.com/v1/documents-partner-companies/${partnerCompanyUUID}/tbm-documents/${documentId}/a-cha-accidents`,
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
async function handlePartnerCompanyIncident() {
  try {
    const incidentReport = {
      text: "협력사 배관 작업 중 가스 누출 감지기 미확인 상태 발견. 즉시 작업 중단하고 가스 누출 점검 후 재개. 가스 안전 점검 절차 재확인 필요."
    };
    
    const result = await reportPartnerCompanyAChaAccident(
      "partnercompany-uuid-456",
      "64a7f9e5c4b5d3e2f1a8b9c1",
      incidentReport,
      "jwt-token-here"
    );
    
    console.log('Partner Company A-CHA accident reported successfully:', result);
    
    // Notify both partner company and main contractor safety teams
    await notifyPartnerCompanySafetyTeam(result);
    await notifyMainContractorSafetyTeam(result);
    
  } catch (error) {
    console.error('Failed to report Partner Company A-CHA accident:', error);
    throw error;
  }
}
```

### Mobile App Integration for Partner Companies
```typescript
// React Native partner company safety reporting component
import React, { useState } from 'react';
import { Alert } from 'react-native';

const PartnerCompanyAChaReporter: React.FC = () => {
  const [incidentText, setIncidentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitPartnerCompanyAChaReport = async () => {
    if (!incidentText.trim()) {
      Alert.alert('오류', '아차사고 내용을 입력해주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await reportPartnerCompanyAChaAccident(
        currentPartnerCompany.uuid,
        currentTBMDocument.id,
        { text: incidentText },
        userToken
      );
      
      Alert.alert(
        '보고 완료', 
        '협력사 아차사고가 성공적으로 보고되었습니다. 원청사와 안전팀에 자동 통보됩니다.',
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
      
      // Send push notifications to relevant safety personnel
      await sendSafetyAlertNotifications(result);
      
    } catch (error) {
      Alert.alert('오류', '협력사 아차사고 보고에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View>
      <Text style={styles.header}>협력사 아차사고 보고</Text>
      <TextInput
        value={incidentText}
        onChangeText={setIncidentText}
        placeholder="아차사고 상세 내용과 예방 대책을 입력하세요"
        multiline
        maxLength={1000}
        style={styles.textInput}
      />
      <Text style={styles.charCount}>{incidentText.length}/1000</Text>
      <Button 
        title="협력사 아차사고 보고" 
        onPress={submitPartnerCompanyAChaReport}
        disabled={isSubmitting}
        style={styles.submitButton}
      />
    </View>
  );
};
```

## Cross-Organizational Safety Integration

### Partner Company Emergency Coordination
1. **Immediate Site Alert**: Automatic notification to all site personnel about partner company incidents
2. **Main Contractor Integration**: Direct communication with main contractor safety management
3. **Site-Wide Response**: Partner company incidents trigger unified emergency protocols
4. **Cross-Training**: Incidents used for safety education across all site organizations
5. **Best Practice Sharing**: Successful prevention measures shared between organizations

### Regulatory Compliance Coordination
- **KOSHA Reporting**: Partner company incidents included in comprehensive KOSHA safety reports
- **Joint Safety Audits**: Incidents contribute to unified safety audit documentation
- **Insurance Coordination**: Proper documentation for multi-organizational insurance claims
- **Government Inspections**: Complete incident records for regulatory safety inspections

### Site Safety Culture
- **Unified Safety Standards**: Partner company incidents held to same safety standards as main contractor
- **Cross-Organizational Learning**: Safety lessons learned shared across all site participants
- **Collaborative Response**: Joint response protocols ensure coordinated emergency actions
- **Safety Leadership**: Partner companies actively participate in site-wide safety initiatives

## Related APIs

### Partner Company TBM Document Management
- **GET /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents** - List Partner Company TBM documents
- **POST /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents** - Create Partner Company TBM document
- **GET /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents/:documentId** - Get specific TBM document

### Partner Company A-CHA Accident Management
- **GET /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents** - List A-CHA accidents
- **PATCH /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId** - Update A-CHA accident
- **DELETE /v1/documents-partner-companies/:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId** - Remove A-CHA accident

### Cross-Organizational Safety APIs
- **POST /v1/documents-tong-places/:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents** - Site-level A-CHA accident reporting
- **POST /v1/documents-contractors/:contractorUUID/tbm-documents/:documentId/a-cha-accidents** - Contractor A-CHA accident reporting
- **GET /v1/analytics/safety/cross-organizational/incidents** - Multi-organizational safety analytics

### Emergency Management Integration
- **POST /v1/emergency-sirens** - Trigger site-wide emergency siren
- **GET /v1/emergency-sirens/partner-companies/:partnerCompanyUUID** - Get partner company emergency status
- **PATCH /v1/emergency-sirens/:emergencySirenId/solved** - Mark cross-organizational emergency resolved

## Business Rules

### Partner Company Access Control
- **Independent Reporting**: Partner companies can report their own incidents independently
- **Cross-Organizational Visibility**: Incidents visible to both partner company and main contractor
- **Site Coordination**: Partner companies must coordinate with site-wide safety protocols
- **Equal Standards**: Partner company incidents held to same safety standards as main contractor

### Safety Coordination Requirements
- **Immediate Notification**: Partner company incidents must be reported immediately when discovered
- **Joint Response**: Both partner company and main contractor must coordinate emergency response
- **Shared Learning**: Prevention measures must be shared across all site organizations
- **Unified Documentation**: All incidents contribute to site-wide safety documentation

### Regulatory Integration
- **KOSHA Compliance**: Partner company incidents included in unified KOSHA safety reporting
- **Joint Liability**: Both partner company and main contractor share safety compliance responsibility
- **Audit Documentation**: Complete incident records maintained for regulatory safety audits
- **Insurance Coordination**: Proper documentation for multi-party insurance claims

## Implementation Notes

### Cross-Organizational Database Architecture
- **Shared Safety Database**: Partner company incidents contribute to site-wide safety analytics
- **Multi-Tenant Access**: Secure access control ensuring partner company data privacy
- **Cross-Reference Integration**: Incidents linked to both partner company and site-wide safety records
- **Unified Reporting**: Combined safety reporting across all site organizations

### Performance & Integration
- **Real-time Cross-Notification**: Immediate alerts to both partner company and main contractor
- **Unified Emergency Response**: Partner company incidents trigger site-wide emergency protocols
- **Integrated Analytics**: Partner company safety data included in comprehensive site analytics
- **Multi-Organizational Workflow**: Streamlined workflows for cross-organizational safety management

### Security & Privacy Considerations
- **Multi-Tenant Security**: Secure isolation of partner company data while enabling necessary sharing
- **Cross-Organizational Access**: Controlled sharing of safety information between organizations
- **Audit Trail Compliance**: Complete logging for multi-organizational safety audits
- **Privacy Protection**: Partner company sensitive information protected while enabling safety coordination

---

**Status**: ✅ Verified  
**Priority**: Critical - Partner Company Safety Reporting  
**Last Updated**: 2024-08-29  
**API Version**: v1

*이 문서는 HongTong API v1.0 기준으로 작성되었습니다.*