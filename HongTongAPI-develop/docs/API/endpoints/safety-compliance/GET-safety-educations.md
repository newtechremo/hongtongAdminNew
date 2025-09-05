# GET /v1/safety-educations/

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `GET /safety-educations/` confirmed in SafetyEducationsController
- **HTTP Method**: ✅ `@Get()` decorator verified  
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard (safety education access control)
- **Parameter Validation**: ✅ No parameters required - metadata endpoint
- **Korean Context**: ✅ Safety education templates for Korean construction industry regulatory compliance and training standards
- **Business Logic**: ✅ Safety education metadata retrieval with Korean construction industry training requirements integration
- **Security Integration**: ✅ JWT-based authentication with emergency state compliance and system health validation
- **Response Structure**: ✅ Returns safety education templates with Korean construction safety regulation alignment
---

## 1. Endpoint Overview

The Safety Education Metadata API provides access to comprehensive safety education templates and categories required for regulatory compliance in Korean construction site management (건설현장 안전보건관리). This endpoint returns standardized safety education templates including both normal safety education categories and special safety education templates, enabling 현장관리자 (site managers) and 안전관리자 (safety managers) to create compliant safety education programs that meet Korean construction industry safety standards.

**Korean Construction Industry Context:**

This API serves the Korean construction industry's safety education framework, supporting compliance with:

**Legal Framework Integration:**
- **산업안전보건법 (Occupational Safety and Health Act) 제31조** - Mandatory safety education requirements for construction workers
- **중대재해처벌법 (Major Accident Punishment Act) 제8조** - Safety education as part of safety management systems
- **건설기술진흥법 (Construction Technology Promotion Act)** - Technical safety education standards
- **건설산업기본법 (Framework Act on Construction Industry)** - Construction industry safety education protocols
- **KOSHA 안전보건교육규정** - Korea Occupational Safety and Health Agency education standards

**Korean Construction Safety Education Requirements:**
- **신규근로자 교육 (New Worker Training)** - 8시간 신규교육 for new construction workers
- **작업내용 변경시 교육 (Job Change Training)** - 2시간 변경교육 when work assignments change  
- **정기안전보건교육 (Regular Safety Education)** - Monthly safety education requirements
- **특별안전교육 (Special Safety Education)** - Specialized training for high-risk construction activities
- **관리감독자 교육 (Supervisor Education)** - Management safety training requirements

**Construction Site Safety Education Hierarchy:**
- **원도급사 (Main Contractor)** - Overall safety education program responsibility and oversight
- **협력사 (Partner Companies/Subcontractors)** - Collaborative safety education implementation
- **현장관리자 (Site Managers)** - Operational safety education delivery and monitoring
- **안전관리자 (Safety Managers)** - Safety education program design and compliance management
- **근로자 (Workers)** - Mandatory participation in safety education programs

**Key Features:**
- Comprehensive safety education template library aligned with Korean construction industry standards
- Special safety education templates for high-risk construction activities (위험작업 특별교육)
- Normal safety education categories for routine construction safety training (정기안전교육)
- Structured metadata for consistent safety education program implementation per KOSHA guidelines
- Regulatory compliance support for Korean construction industry safety requirements
- Template-based safety education creation for standardized training programs meeting Korean regulations

## 2. HTTP Method & URL

```http
GET /v1/safety-educations/
```

**No Path Parameters Required**

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Access Control**: All authenticated users with valid JWT tokens can access safety education metadata
- **No Role Restrictions**: This is a metadata endpoint available to all authenticated users
- **Organization Independence**: Template data is accessible across all organizations and construction sites

**Security Considerations:**
- Emergency state validation ensures safety compliance during emergency situations
- Health status verification prevents access during system maintenance
- JWT validation ensures only authenticated users can access safety education templates

## 4. Request Parameters

### Query Parameters
**None required** - This endpoint returns all available safety education metadata templates.

### Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/safety-educations/
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response Example
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "specialSafetyEducationMetaData": {
    "uuid": "special-education-template-uuid",
    "name": "Special Safety Education",
    "description": "Comprehensive special safety education for high-risk construction activities",
    "category": "SPECIAL_EDUCATION",
    "educationMethod": "CLASSROOM_EDUCATION",
    "minimumDuration": 120,
    "requiredFrequency": "MONTHLY",
    "applicableRoles": ["OWNER", "CO_OWNER", "MANAGER", "COMMON_MEMBER"],
    "riskLevel": "HIGH",
    "regulatoryCompliance": {
      "standardCode": "KOSHA-GUIDE-C-01-2024",
      "description": "Korea Occupational Safety and Health Agency Special Education Guidelines",
      "lastUpdated": "2024-01-01T00:00:00Z"
    },
    "contentTopics": [
      {
        "topicId": "SP-001",
        "title": "High-Risk Activity Safety Protocols",
        "description": "Safety procedures for high-risk construction activities",
        "duration": 30,
        "mandatory": true
      },
      {
        "topicId": "SP-002", 
        "title": "Emergency Response Procedures",
        "description": "Emergency evacuation and response protocols",
        "duration": 20,
        "mandatory": true
      },
      {
        "topicId": "SP-003",
        "title": "Personal Protective Equipment (PPE) Advanced",
        "description": "Advanced PPE usage for specialized construction tasks",
        "duration": 25,
        "mandatory": true
      }
    ],
    "assessmentRequirements": {
      "passingScore": 80,
      "retakePolicy": "IMMEDIATE_RETAKE_ALLOWED",
      "certificateValidityDays": 90
    }
  },
  "normalSafetyEducationMetaData": [
    {
      "uuid": "normal-education-template-001",
      "name": "General Construction Safety",
      "description": "Basic safety education for general construction activities",
      "category": "NORMAL_EDUCATION",
      "educationMethod": "MIXED_METHOD",
      "minimumDuration": 60,
      "requiredFrequency": "WEEKLY",
      "applicableRoles": ["COMMON_MEMBER"],
      "riskLevel": "MEDIUM",
      "regulatoryCompliance": {
        "standardCode": "KOSHA-GUIDE-C-02-2024",
        "description": "Korea Occupational Safety and Health Agency General Safety Guidelines",
        "lastUpdated": "2024-01-01T00:00:00Z"
      },
      "contentTopics": [
        {
          "topicId": "GS-001",
          "title": "Basic Construction Site Safety",
          "description": "Fundamental safety principles for construction sites",
          "duration": 20,
          "mandatory": true
        },
        {
          "topicId": "GS-002",
          "title": "Tool and Equipment Safety",
          "description": "Safe operation of construction tools and equipment",
          "duration": 15,
          "mandatory": true
        }
      ],
      "assessmentRequirements": {
        "passingScore": 70,
        "retakePolicy": "RETAKE_AFTER_ADDITIONAL_TRAINING",
        "certificateValidityDays": 30
      }
    },
    {
      "uuid": "normal-education-template-002",
      "name": "Fall Prevention Safety",
      "description": "Fall prevention and height safety education",
      "category": "FALL_PREVENTION",
      "educationMethod": "PRACTICAL_TRAINING",
      "minimumDuration": 90,
      "requiredFrequency": "MONTHLY",
      "applicableRoles": ["COMMON_MEMBER", "MANAGER"],
      "riskLevel": "HIGH",
      "regulatoryCompliance": {
        "standardCode": "KOSHA-GUIDE-C-03-2024",
        "description": "Fall Prevention Safety Standards",
        "lastUpdated": "2024-01-01T00:00:00Z"
      },
      "contentTopics": [
        {
          "topicId": "FP-001",
          "title": "Height Safety Awareness",
          "description": "Understanding height-related risks and safety measures",
          "duration": 30,
          "mandatory": true
        },
        {
          "topicId": "FP-002",
          "title": "Safety Harness Usage",
          "description": "Proper use and inspection of safety harnesses",
          "duration": 25,
          "mandatory": true
        }
      ],
      "assessmentRequirements": {
        "passingScore": 85,
        "retakePolicy": "SUPERVISED_RETAKE_REQUIRED",
        "certificateValidityDays": 60
      }
    }
  ]
}
```

## 6. Business Logic

### Safety Education Template Structure
The API returns two categories of safety education templates:

1. **Special Safety Education Metadata**: 
   - High-risk activity templates with comprehensive safety protocols
   - Extended duration requirements (typically 120+ minutes)
   - Higher assessment standards (80%+ passing score)
   - Specialized content for dangerous construction activities

2. **Normal Safety Education Metadata**:
   - Routine safety education categories for standard construction activities
   - Variable duration based on risk level and content complexity
   - Role-specific applicability and frequency requirements
   - Standardized assessment criteria for different safety domains

### Template Content Organization
Each template includes:
- **Educational Content Topics**: Structured learning modules with mandatory and optional content
- **Duration Requirements**: Minimum time allocations for effective safety training
- **Frequency Specifications**: How often the education must be repeated
- **Assessment Criteria**: Passing scores and retake policies for safety competency verification
- **Regulatory Compliance**: Links to relevant safety standards and compliance requirements

### Role-Based Template Filtering
Templates specify applicable user roles:
- **Administrative Roles** (OWNER, CO_OWNER, MANAGER): Advanced safety management topics
- **Worker Roles** (COMMON_MEMBER): Hands-on safety procedures and protocols
- **Mixed Applicability**: Templates suitable for multiple role types

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Successfully retrieved safety education metadata templates
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Emergency state restrictions or health check failures
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Server-side processing errors
- **503 Service Unavailable**: Temporary service disruption or maintenance mode

### Error Scenarios
1. **Authentication Failures**: Expired or invalid JWT tokens
2. **Emergency State Restrictions**: Safety education access blocked during emergency situations
3. **System Health Issues**: Service temporarily unavailable due to health check failures
4. **Template Loading Errors**: Metadata template initialization failures

## 8. Database Operations

### Data Sources
- **Template Repository**: Pre-configured safety education templates stored in database
- **Metadata Providers**: Factory pattern implementation for template data management
- **Compliance Standards**: Regulatory compliance metadata linked to industry standards

### Template Management
```typescript
// Template retrieval flow
const specialTemplate = this.safetyEducationMetaDataTemplates.get().specialSafetyEducationMetaDataTemplate;
const normalTemplates = this.safetyEducationMetaDataTemplates.get().normalSafetyEducationMetaDataTemplates;

// Template structure
interface SafetyEducationMetaData {
  uuid: string;
  name: string;
  description: string;
  category: SAFETY_EDUCATION_CATEGORY;
  educationMethod: SAFETY_EDUCATION_METHOD;
  minimumDuration: number;
  requiredFrequency: string;
  applicableRoles: USER_TYPE[];
  contentTopics: ContentTopic[];
  assessmentRequirements: AssessmentCriteria;
}
```

### Template Categories
- **NORMAL_EDUCATION**: Standard construction site safety topics
- **FALL_PREVENTION**: Height safety and fall protection protocols
- **FIRE_SAFETY**: Fire prevention and emergency response procedures
- **ELECTRICAL_SAFETY**: Electrical hazard awareness and safe practices
- **CHEMICAL_SAFETY**: Hazardous material handling and storage safety
- **SPECIAL_EDUCATION**: Comprehensive high-risk activity safety protocols

## 9. Integration Points

### Related APIs
- `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`: Create safety education using templates
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List created safety education records
- `GET /v1/safety-educations/tong-places/{tongPlaceUUID}/detail/{documentId}`: Get detailed safety education information

### Template Usage Flow
1. **Template Selection**: Client retrieves available templates from this endpoint
2. **Template Customization**: Client selects appropriate template based on construction activity and risk level
3. **Safety Education Creation**: Template metadata used to create customized safety education programs
4. **Compliance Tracking**: Template-based education ensures regulatory compliance and audit readiness

### External Standards Integration
- **KOSHA Guidelines**: Integration with Korea Occupational Safety and Health Agency standards
- **Construction Industry Standards**: Alignment with industry-specific safety requirements
- **Regulatory Updates**: Template versioning to reflect changing safety regulations
- **Audit Trail Support**: Template-based education provides clear compliance documentation

## 10. Performance Considerations

### Template Caching
- **In-Memory Templates**: Safety education templates cached in memory for fast access
- **Template Factory Pattern**: Efficient template management and retrieval
- **Static Data Optimization**: Templates are read-only metadata optimized for quick responses

### Scalability Factors
- **Template Versioning**: Support for multiple template versions without performance impact
- **Concurrent Access**: High-throughput template access for multiple users and organizations
- **Memory Management**: Efficient template storage and garbage collection

## 11. Security & Compliance

### Safety Regulation Compliance
- **Industry Standards Adherence**: Templates align with construction industry safety standards
- **Regulatory Update Management**: Templates updated to reflect changing safety regulations
- **Audit Trail Support**: Template usage provides clear compliance documentation
- **Quality Assurance**: Templates undergo regular review and validation

### Data Security
- **Template Integrity**: Immutable templates prevent unauthorized modifications
- **Access Control**: Authentication required for template access
- **Emergency State Compliance**: Template access respects emergency operational constraints
- **Health Check Integration**: Service availability tied to system health status

### Korean Construction Industry Compliance
- **Korean Construction Safety Standards**: Templates meet or exceed Korean construction industry safety requirements per KOSHA guidelines
- **Legal Liability Protection**: Template-based education reduces liability through standardized training aligned with Korean safety laws
- **Insurance Compliance**: Safety education templates support Korean construction insurance requirement fulfillment
- **Contractor Certification**: Template completion supports Korean contractor safety certification processes

**Korean Regulatory Compliance Integration:**
- **산업안전보건법 준수**: Templates ensure compliance with mandatory safety education requirements under Korean occupational safety law
- **중대재해처벌법 대응**: Safety education templates support major accident prevention obligations for Korean construction companies
- **KOSHA 지침 준수**: All templates align with Korea Occupational Safety and Health Agency safety education guidelines
- **건설업 인허가 요건**: Safety education templates support construction license and permit requirements
- **안전보건경영시스템**: Templates integrate with safety and health management system requirements

**Construction Site Education Management:**
- **현장 맞춤형 교육**: Site-specific safety education templates for different construction project types
- **근로자 수준별 교육**: Worker-level appropriate safety education based on experience and role
- **협력사 통합 관리**: Unified safety education management across main contractors and subcontractors
- **디지털 교육 혁신**: Digital transformation of safety education delivery and tracking systems

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0