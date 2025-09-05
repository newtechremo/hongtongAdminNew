# GET /v1/tong-place-permission-profiles/agreement-form

## 1. Endpoint Overview
Retrieves standardized agreement forms and legal documents required for construction site worker registration and compliance. This endpoint provides access to various consent forms, safety pledges, health questionnaires, and training completion certificates that workers must complete before gaining site access. Forms are localized and legally compliant with Korean construction industry regulations.

**Primary Purpose**: Provide standardized legal and safety agreement forms for construction site worker onboarding and compliance documentation.

## 2. HTTP Method & URL
```
GET /v1/tong-place-permission-profiles/agreement-form
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/tong-place-permission-profiles/agreement-form`

## 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guard**: `JWTUserGuard`  
**Bearer Token**: Required in Authorization header  

**Required Access**: 
- Valid user authentication
- Active user status

**Additional Guards**:
- `HealthStatusCheckGuard` - System health verification
- `EmergencySirenGuard` - Emergency status check

## 4. Request Parameters

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `FILE_ENUM` | string | Yes | Form type identifier |

### Supported File Types
| FILE_ENUM Value | Description |
|-----------------|-------------|
| `CONSENT_TO_PERSONAL_INFORMATION` | Personal information consent form |
| `TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION` | Safety training and equipment receipt |
| `SAFETY_MANAGEMENT_PLEDGE` | Safety management commitment pledge |
| `HEALTH_QUESTIONNAIRE` | Health condition and medical history questionnaire |

## 5. Request/Response Examples

### Request Example - Personal Information Consent
```http
GET /v1/tong-place-permission-profiles/agreement-form?FILE_ENUM=CONSENT_TO_PERSONAL_INFORMATION
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK) - Personal Information Consent
```json
{
  "statusCode": 200,
  "message": "Agreement form retrieved successfully",
  "data": {
    "formType": "CONSENT_TO_PERSONAL_INFORMATION",
    "formVersion": "2024.1",
    "language": "ko-KR",
    "effectiveDate": "2024-01-01",
    "expiryDate": "2024-12-31",
    "formContent": {
      "title": "개인정보 처리 동의서",
      "subtitle": "건설현장 출입을 위한 개인정보 수집·이용 동의",
      "sections": [
        {
          "sectionId": "purpose",
          "title": "개인정보 처리 목적",
          "content": "수집하는 개인정보는 다음의 목적을 위해 처리됩니다:\\n1. 건설현장 출입 관리 및 안전 확보\\n2. 근로자 신원 확인 및 자격 검증\\n3. 안전교육 이수 현황 관리\\n4. 응급상황 시 연락처 확보\\n5. 노동관계법령에 따른 의무 이행",
          "required": true
        },
        {
          "sectionId": "data_items",
          "title": "수집하는 개인정보 항목",
          "content": "필수항목: 성명, 생년월일, 성별, 연락처, 주소, 국적, 응급연락처\\n선택항목: 이메일, 기존병력, 복용약물, 알레르기 정보",
          "required": true
        },
        {
          "sectionId": "retention",
          "title": "개인정보 보유 및 이용기간",
          "content": "개인정보는 수집·이용 목적이 달성된 후 지체없이 파기합니다.\\n단, 관련 법령에 따라 보존할 필요가 있는 경우 해당 기간 동안 보관합니다.\\n- 근로기준법: 3년\\n- 산업안전보건법: 3년",
          "required": true
        },
        {
          "sectionId": "rights",
          "title": "개인정보 처리에 관한 권리",
          "content": "귀하는 개인정보 처리에 관하여 다음과 같은 권리를 가집니다:\\n1. 개인정보 처리현황 통지 요구권\\n2. 개인정보 열람 요구권\\n3. 개인정보 정정·삭제 요구권\\n4. 개인정보 처리정지 요구권",
          "required": true
        },
        {
          "sectionId": "consent",
          "title": "동의 여부",
          "content": "위와 같은 개인정보 수집·이용에 동의하십니까?",
          "required": true,
          "consentType": "EXPLICIT_CONSENT",
          "consentOptions": [
            {
              "value": "AGREE",
              "label": "동의합니다",
              "description": "개인정보 수집·이용에 동의하며 건설현장 출입이 가능합니다."
            },
            {
              "value": "DISAGREE",
              "label": "동의하지 않습니다",
              "description": "개인정보 수집·이용에 동의하지 않으시면 건설현장 출입이 제한됩니다."
            }
          ]
        }
      ],
      "signatures": [
        {
          "signatureType": "APPLICANT",
          "label": "신청자 서명",
          "required": true,
          "signatureFields": [
            {
              "field": "name",
              "label": "성명",
              "required": true
            },
            {
              "field": "date",
              "label": "날짜",
              "required": true
            },
            {
              "field": "signature",
              "label": "서명 또는 인",
              "required": true,
              "signatureType": "DIGITAL_SIGNATURE"
            }
          ]
        }
      ],
      "legalBasis": {
        "primaryLaws": [
          "개인정보보호법 제15조",
          "근로기준법 제42조",
          "산업안전보건법 제31조"
        ],
        "complianceStandards": [
          "개인정보보호위원회 고시",
          "고용노동부 지침"
        ]
      },
      "contactInfo": {
        "dataController": "홍통 건설안전관리시스템",
        "contactPerson": "개인정보보호책임자",
        "email": "privacy@hongtong.com",
        "phone": "1588-0000",
        "address": "서울특별시 강남구 테헤란로 123"
      }
    },
    "formMetadata": {
      "formId": "CONSENT_PERSONAL_INFO_2024_V1",
      "documentSize": "2048KB",
      "pageCount": 3,
      "estimatedReadingTime": "5-7 minutes",
      "digitalSignatureSupported": true,
      "mobileOptimized": true,
      "accessibilityCompliant": true
    }
  }
}
```

### Request Example - Safety Training Confirmation
```http
GET /v1/tong-place-permission-profiles/agreement-form?FILE_ENUM=TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK) - Safety Training Confirmation
```json
{
  "statusCode": 200,
  "message": "Agreement form retrieved successfully",
  "data": {
    "formType": "TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION",
    "formVersion": "2024.1",
    "language": "ko-KR",
    "effectiveDate": "2024-01-01",
    "expiryDate": "2024-12-31",
    "formContent": {
      "title": "안전교육 이수 및 보호구 지급 확인서",
      "subtitle": "건설현장 안전교육 완료 및 개인보호구 수령 확인",
      "sections": [
        {
          "sectionId": "training_completion",
          "title": "안전교육 이수 확인",
          "content": "다음 안전교육을 이수하였음을 확인합니다:",
          "required": true,
          "trainingModules": [
            {
              "moduleId": "BASIC_SAFETY",
              "title": "기초안전보건교육",
              "duration": "4시간",
              "required": true,
              "completionCriteria": "100% 이수 및 평가 80점 이상"
            },
            {
              "moduleId": "SITE_SPECIFIC",
              "title": "현장별 안전교육",
              "duration": "2시간",
              "required": true,
              "completionCriteria": "현장 특성 및 위험요소 이해"
            },
            {
              "moduleId": "EMERGENCY_RESPONSE",
              "title": "응급처치 및 비상대응",
              "duration": "1시간",
              "required": true,
              "completionCriteria": "비상상황 대응절차 숙지"
            }
          ]
        },
        {
          "sectionId": "ppe_receipt",
          "title": "개인보호구 지급 확인",
          "content": "다음 개인보호구를 지급받았음을 확인합니다:",
          "required": true,
          "ppeItems": [
            {
              "itemId": "HELMET",
              "name": "안전모",
              "specification": "KCS 표준 인증제품",
              "quantity": 1,
              "serialNumber": "placeholder",
              "expiryDate": "2025-08-21",
              "required": true
            },
            {
              "itemId": "SAFETY_SHOES",
              "name": "안전화",
              "specification": "KS 규격 적합제품",
              "quantity": 1,
              "size": "placeholder",
              "required": true
            },
            {
              "itemId": "SAFETY_VEST",
              "name": "안전조끼",
              "specification": "고가시성 반사테이프 부착",
              "quantity": 1,
              "color": "형광주황색",
              "required": true
            },
            {
              "itemId": "GLOVES",
              "name": "안전장갑",
              "specification": "내절상성 level 5",
              "quantity": 1,
              "size": "placeholder",
              "required": true
            }
          ]
        },
        {
          "sectionId": "usage_agreement",
          "title": "사용 및 관리 동의사항",
          "content": "개인보호구 사용 및 관리에 관한 다음 사항에 동의합니다:\\n1. 작업 시 반드시 지급받은 보호구를 착용하겠습니다\\n2. 보호구의 점검 및 청결 유지에 노력하겠습니다\\n3. 보호구 분실 또는 파손 시 즉시 신고하겠습니다\\n4. 작업 종료 후 보호구를 안전한 장소에 보관하겠습니다",
          "required": true
        }
      ],
      "signatures": [
        {
          "signatureType": "TRAINEE",
          "label": "교육생 확인",
          "required": true,
          "signatureFields": [
            {
              "field": "name",
              "label": "성명",
              "required": true
            },
            {
              "field": "employee_id",
              "label": "근로자번호",
              "required": true
            },
            {
              "field": "training_completion_date",
              "label": "교육완료일",
              "required": true
            },
            {
              "field": "signature",
              "label": "서명",
              "required": true,
              "signatureType": "DIGITAL_SIGNATURE"
            }
          ]
        },
        {
          "signatureType": "INSTRUCTOR",
          "label": "교육담당자 확인",
          "required": true,
          "signatureFields": [
            {
              "field": "instructor_name",
              "label": "교육담당자명",
              "required": true
            },
            {
              "field": "instructor_certification",
              "label": "자격증번호",
              "required": true
            },
            {
              "field": "signature",
              "label": "서명",
              "required": true,
              "signatureType": "DIGITAL_SIGNATURE"
            }
          ]
        }
      ]
    }
  }
}
```

### Error Response (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": "Invalid FILE_ENUM value. Supported values: CONSENT_TO_PERSONAL_INFORMATION, TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION, SAFETY_MANAGEMENT_PLEDGE, HEALTH_QUESTIONNAIRE",
  "error": "Bad Request"
}
```

### Error Response (401 Unauthorized)
```json
{
  "statusCode": 401,
  "message": "Invalid or expired authentication token",
  "error": "Unauthorized"
}
```

## 6. Business Logic

### Agreement Form Management
- **Standardized Templates**: Legally compliant form templates for construction industry
- **Version Control**: Form versioning with effective dates and expiry periods
- **Localization Support**: Korean language forms with legal terminology
- **Digital Signature Integration**: Support for electronic signature capture

### Form Types and Purposes
- **Personal Information Consent**: GDPR/CCPA compliant data collection consent
- **Safety Training Confirmation**: Documentation of completed safety education
- **Safety Management Pledge**: Worker commitment to safety protocols
- **Health Questionnaire**: Medical condition and health status documentation

### Legal Compliance Framework
- **Korean Construction Laws**: Compliance with construction safety regulations
- **Data Privacy Laws**: Personal information protection law compliance
- **Labor Standards**: Worker rights and safety requirement documentation
- **Insurance Requirements**: Documentation required for worker insurance coverage

### Form Processing Workflow
1. Form type selection based on registration requirements
2. Template retrieval with current version and legal updates
3. Digital form completion with validation
4. Electronic signature capture and verification
5. Form submission and compliance record creation

## 7. Error Handling

### Common Error Scenarios
| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid FILE_ENUM parameter | Bad Request with supported values |
| 400 | Missing required FILE_ENUM | Bad Request with parameter requirements |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | User account suspended | Forbidden access to forms |
| 404 | Form template not found | Not Found with form identifier |
| 500 | Template service failure | Internal server error |

### Validation Rules
- `FILE_ENUM` must be one of the supported form types
- User must have active authentication status
- Forms must be within effective date range

## 8. Database Operations

### Primary Collections
- **MongoDB**: `agreement_templates` collection for form templates
- **MySQL**: `users` table for user authentication verification
- **MongoDB**: `form_versions` collection for version management

### Query Operations
1. User authentication and status verification
2. Form template retrieval by FILE_ENUM identifier
3. Version validation and effective date checking
4. Template content assembly and localization
5. Metadata enrichment for client display

### Performance Optimizations
- Template caching for frequently requested forms
- Version lookup optimization with indexed queries
- Content compression for large form templates
- CDN distribution for form assets and images

## 9. Integration Points

### External Dependencies
- **Legal Template Service**: Form template management and updates
- **Digital Signature Service**: Electronic signature validation
- **Document Management**: Form completion tracking and storage
- **Compliance Monitoring**: Regulatory requirement validation

### Related API Endpoints
- `POST /v1/tong-place-permission-profiles/submit-agreement` - Form submission
- `GET /v1/tong-place-permission-profiles/agreement-status` - Completion status
- `GET /v1/documents/compliance-certificates` - Certificate generation
- `POST /v1/digital-signatures/capture` - Signature collection

### Compliance Integration
- **Legal Updates**: Automatic form updates with regulation changes
- **Audit Trail**: Complete form access and completion tracking
- **Regulatory Reporting**: Compliance status reporting for authorities
- **Insurance Integration**: Form completion verification for coverage

## 10. Performance Considerations

### Template Delivery
- **Content Caching**: Redis caching for form templates and metadata
- **CDN Distribution**: Global content delivery for form assets
- **Compression**: Gzip compression for large form content
- **Mobile Optimization**: Responsive design for mobile form completion

### Scalability Features
- **Template Versioning**: Efficient version management and delivery
- **Load Balancing**: Distributed form serving across multiple servers
- **Cache Strategy**: Multi-layer caching for optimal performance
- **Content Optimization**: Optimized form rendering for various devices

### Monitoring and Analytics
- Form access patterns and completion rates
- Template download performance metrics
- User device and platform analytics
- Form abandonment and completion tracking

## 11. Security & Compliance

### Data Protection
- **Template Security**: Secure form template storage and delivery
- **User Privacy**: No personal information stored in templates
- **Access Control**: Authenticated access to form templates
- **Content Integrity**: Template versioning and change tracking

### Legal Compliance
- **Construction Industry Regulations**: Full compliance with Korean construction laws
- **Data Privacy Laws**: GDPR/CCPA compliant consent forms
- **Labor Standards**: Worker rights and safety documentation
- **Insurance Requirements**: Coverage documentation and verification

### Security Measures
- **Input Validation**: All parameters validated for security
- **Content Security**: Template integrity verification
- **Access Logging**: Complete form access audit trail
- **Version Control**: Secure template versioning and updates
- **Digital Signatures**: Secure electronic signature integration

### Privacy and Consent Management
- **Consent Tracking**: Complete consent capture and verification
- **Right to Withdraw**: Consent withdrawal mechanisms
- **Data Minimization**: Only necessary information collection
- **Transparency**: Clear explanation of data usage and rights

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-21  
**API Version**: v1  
**Document Version**: 1.0