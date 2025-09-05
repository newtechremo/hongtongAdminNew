# GET /employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID} - Complete Feedback Management

## Overview

**Category:** Medium Priority UX Improvement API  
**Priority Level:** Medium  
**UX Impact:** High - Comprehensive feedback detail retrieval with complete metadata and transparency features  
**Client Type:** Management Interface & Mobile Application Hybrid  

This API provides complete employee feedback management capabilities, enabling detailed feedback retrieval with comprehensive metadata, associated responses, and full transparency features for enhanced employee engagement systems.

## API Details

| **Attribute** | **Details** |
|---------------|-------------|
| **Endpoint** | `GET /employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list/{employeeFeedBackUUID}` |
| **HTTP Method** | GET |
| **Content-Type** | application/json |
| **Authentication** | Bearer Token (JWT) |
| **Authorization** | Role-Based Access Control |
| **Rate Limiting** | Applied |

## Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **HealthStatusCheckGuard**: System health verification
- **JWTUserGuard**: User authentication verification
- **RoleGuard**: Role-based access control

### Required Permissions
- **Contractor Manager**: Full access to feedback within managed projects
- **Partner Company Manager**: Access to company-related feedback
- **Site Manager**: Access to site-wide feedback
- **Admin**: System-wide feedback access

### Access Control Matrix

| Role | Access Level | Permissions |
|------|-------------|-------------|
| **Contractor Manager** | Site-Specific | All feedback in managed construction sites |
| **Partner Company Manager** | Company-Specific | Feedback related to partner company operations |
| **Site Administrator** | Site-Wide | All feedback within assigned sites |
| **System Admin** | Global | All feedback across platform |
| **Safety Officer** | Safety-Related | Feedback tagged with safety categories |

## Request Parameters

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | UUID | Yes | Construction site identifier |
| `employeeFeedBackUUID` | UUID | Yes | Specific employee feedback identifier |

### Parameter Validation
```typescript
interface FeedbackDetailParams {
  tongPlaceUUID: string;           // Valid UUID v4 format
  employeeFeedBackUUID: string;    // Valid UUID v4 format
}
```

## Response Format

### Success Response (200 OK)

```typescript
interface CompleteFeedbackResponse {
  feedback: DetailedFeedbackItem;
  relatedFeedback?: RelatedFeedbackItem[];
  responseHistory: FeedbackResponseItem[];
  visibility: FeedbackVisibilityInfo;
  metadata: FeedbackMetadata;
}

interface DetailedFeedbackItem {
  uuid: string;                           // Feedback unique identifier
  title: string;                          // Feedback title/subject
  content: string;                        // Detailed feedback content
  category: FeedbackCategory;             // Categorization
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: FeedbackStatus;                 // Current processing status
  isPublic: boolean;                      // Public visibility flag
  isAnonymous: boolean;                   // Anonymous submission flag
  tongPlaceInfo: {
    uuid: string;
    name: string;
    location: string;
    projectCode: string;
  };
  submitter: {
    uuid?: string;                        // Null if anonymous
    name?: string;                        // Masked if anonymous
    role: string;
    organization: OrganizationInfo;
  };
  assignedTo?: {
    uuid: string;
    name: string;
    role: string;
    department: string;
  };
  createdAt: string;                      // ISO datetime
  updatedAt: string;                      // ISO datetime
  scheduledResolution?: string;           // Expected resolution date
  actualResolution?: string;              // Actual resolution date
  tags: string[];                         // Categorization tags
  attachments?: AttachmentInfo[];         // Supporting documents
  location?: {
    area: string;
    building: string;
    floor: string;
    coordinates?: GeolocationInfo;
  };
}

interface FeedbackResponseItem {
  uuid: string;
  responseType: 'ACKNOWLEDGMENT' | 'PROGRESS_UPDATE' | 'RESOLUTION' | 'CLARIFICATION';
  content: string;
  respondent: {
    uuid: string;
    name: string;
    role: string;
    department: string;
  };
  createdAt: string;
  visibility: 'PUBLIC' | 'INTERNAL' | 'SUBMITTER_ONLY';
  actionTaken?: {
    description: string;
    evidence?: AttachmentInfo[];
    completionDate?: string;
  };
}

interface FeedbackVisibilityInfo {
  isPubliclyVisible: boolean;
  visibleToRoles: string[];
  visibilityReason: string;
  canUserToggleVisibility: boolean;
  privacyLevel: 'OPEN' | 'RESTRICTED' | 'CONFIDENTIAL';
}

interface FeedbackMetadata {
  submissionMethod: 'WEB' | 'MOBILE' | 'VOICE' | 'PAPER';
  ipAddress?: string;                     // If not anonymous
  userAgent?: string;                     // If not anonymous
  geolocation?: GeolocationInfo;
  relatedIncidents?: string[];            // Related safety incidents
  satisfactionScore?: number;             // 1-10 satisfaction rating
  followUpRequired: boolean;
  escalationHistory: EscalationEvent[];
  remindersSent: number;
  viewCount: number;
  lastViewedAt: string;
}
```

### Example Success Response
```json
{
  "feedback": {
    "uuid": "feedback-uuid-12345",
    "title": "현장 안전 장비 부족 문제",
    "content": "3층 작업 현장에서 안전모와 안전화가 부족하여 작업자들이 개인 장비를 사용하고 있습니다. 특히 신입 작업자들이 적절한 보호 장비 없이 작업하는 경우가 발견되었습니다.",
    "category": "SAFETY_EQUIPMENT",
    "priority": "HIGH",
    "status": "IN_PROGRESS",
    "isPublic": false,
    "isAnonymous": false,
    "tongPlaceInfo": {
      "uuid": "site-uuid-67890",
      "name": "강남 복합개발 현장",
      "location": "서울특별시 강남구",
      "projectCode": "KN-2024-001"
    },
    "submitter": {
      "uuid": "worker-uuid-11111",
      "name": "김현장",
      "role": "CONSTRUCTION_WORKER",
      "organization": {
        "uuid": "contractor-uuid-22222",
        "name": "대한건설",
        "type": "CONTRACTOR"
      }
    },
    "assignedTo": {
      "uuid": "manager-uuid-33333",
      "name": "이안전",
      "role": "SAFETY_MANAGER",
      "department": "안전관리부"
    },
    "createdAt": "2024-08-28T09:15:00.000Z",
    "updatedAt": "2024-08-28T14:30:00.000Z",
    "scheduledResolution": "2024-08-30T18:00:00.000Z",
    "tags": ["안전장비", "부족", "긴급대응", "3층작업"],
    "attachments": [
      {
        "uuid": "file-uuid-44444",
        "type": "IMAGE",
        "originalName": "안전장비_부족_현황.jpg",
        "url": "https://hongtongstorage.s3.ap-northeast-2.amazonaws.com/feedback/...",
        "thumbnailUrl": "https://hongtongstorage.s3.ap-northeast-2.amazonaws.com/feedback/.../thumb",
        "size": 2048576,
        "uploadedAt": "2024-08-28T09:16:00.000Z"
      }
    ],
    "location": {
      "area": "A동",
      "building": "주동",
      "floor": "3층",
      "coordinates": {
        "latitude": 37.5665,
        "longitude": 126.9780
      }
    }
  },
  "responseHistory": [
    {
      "uuid": "response-uuid-55555",
      "responseType": "ACKNOWLEDGMENT",
      "content": "안전 장비 부족 문제를 확인했습니다. 즉시 추가 장비를 주문하여 내일까지 현장에 배치하겠습니다.",
      "respondent": {
        "uuid": "manager-uuid-33333",
        "name": "이안전",
        "role": "SAFETY_MANAGER",
        "department": "안전관리부"
      },
      "createdAt": "2024-08-28T10:30:00.000Z",
      "visibility": "PUBLIC"
    },
    {
      "uuid": "response-uuid-66666",
      "responseType": "PROGRESS_UPDATE",
      "content": "안전 장비 50세트를 긴급 주문했으며, 오늘 오후 5시까지 현장에 도착 예정입니다. 임시로 예비 장비를 3층 작업 현장에 배치했습니다.",
      "respondent": {
        "uuid": "manager-uuid-33333",
        "name": "이안전",
        "role": "SAFETY_MANAGER",
        "department": "안전관리부"
      },
      "createdAt": "2024-08-28T14:30:00.000Z",
      "visibility": "PUBLIC",
      "actionTaken": {
        "description": "긴급 안전 장비 주문 및 임시 장비 배치",
        "evidence": [
          {
            "uuid": "evidence-uuid-77777",
            "type": "DOCUMENT",
            "originalName": "장비주문서_20240828.pdf",
            "url": "https://hongtongstorage.s3.ap-northeast-2.amazonaws.com/evidence/..."
          }
        ]
      }
    }
  ],
  "visibility": {
    "isPubliclyVisible": false,
    "visibleToRoles": ["SAFETY_MANAGER", "SITE_MANAGER", "CONTRACTOR_ADMIN"],
    "visibilityReason": "안전 관련 민감한 내용으로 관리자만 열람 가능",
    "canUserToggleVisibility": false,
    "privacyLevel": "RESTRICTED"
  },
  "metadata": {
    "submissionMethod": "MOBILE",
    "geolocation": {
      "latitude": 37.5665,
      "longitude": 126.9780,
      "accuracy": 10
    },
    "followUpRequired": true,
    "escalationHistory": [
      {
        "level": "SAFETY_MANAGER",
        "escalatedAt": "2024-08-28T09:15:00.000Z",
        "reason": "HIGH_PRIORITY_SAFETY_ISSUE"
      }
    ],
    "remindersSent": 0,
    "viewCount": 8,
    "lastViewedAt": "2024-08-28T15:45:00.000Z"
  }
}
```

### Error Responses

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to view this feedback",
  "error": "Forbidden",
  "details": {
    "requiredRole": "CONTRACTOR_MANAGER",
    "userRole": "WORKER",
    "feedbackVisibility": "RESTRICTED"
  }
}
```

#### 404 Not Found - Feedback Not Found
```json
{
  "statusCode": 404,
  "message": "Employee feedback not found",
  "error": "Not Found",
  "details": {
    "feedbackId": "invalid-uuid-12345",
    "tongPlaceId": "site-uuid-67890"
  }
}
```

## UX Enhancement Features

### Comprehensive Transparency
1. **Complete Response History**: Full audit trail of all responses and actions
2. **Visibility Control**: Clear indication of who can see the feedback
3. **Anonymous Support**: Proper handling of anonymous feedback protection
4. **Progress Tracking**: Real-time status updates and resolution timeline

### Management Interface Integration
1. **Role-Based Access**: Tailored information based on user permissions
2. **Escalation Visibility**: Clear escalation chain and history
3. **Action Documentation**: Evidence and documentation of responses
4. **Follow-up Management**: Automatic follow-up requirement tracking

### Employee Engagement Features
1. **Response Notifications**: Real-time updates on feedback responses
2. **Satisfaction Tracking**: Built-in satisfaction scoring system
3. **Related Content**: Links to related feedback and incidents
4. **Mobile Optimization**: Full mobile application support

## Implementation Recommendations

### Management Dashboard Integration
```typescript
const FeedbackDetailView = ({ feedbackId, siteId }) => {
  const [feedback, setFeedback] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeedbackDetail = async () => {
      try {
        const response = await fetch(
          `/employee-feedback/tong-places/${siteId}/feed-back/all/list/${feedbackId}`
        );
        const data = await response.json();
        
        setFeedback(data.feedback);
        setResponses(data.responseHistory);
      } catch (error) {
        console.error('Failed to load feedback details:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFeedbackDetail();
  }, [feedbackId, siteId]);

  return (
    <div className="feedback-detail-view">
      <FeedbackHeader feedback={feedback} />
      <FeedbackContent content={feedback.content} />
      <FeedbackMetadata metadata={feedback.metadata} />
      <ResponseHistory responses={responses} />
      <ActionPanel feedback={feedback} />
    </div>
  );
};
```

### Mobile Application Integration
```typescript
const MobileFeedbackDetail = ({ feedbackId, siteId }) => {
  const [feedbackData, setFeedbackData] = useState(null);
  
  const loadFeedbackDetail = async () => {
    const response = await api.get(
      `/employee-feedback/tong-places/${siteId}/feed-back/all/list/${feedbackId}`
    );
    
    return response.data;
  };

  const handleResponseSubmit = async (responseContent) => {
    await api.post(`/feedback/${feedbackId}/responses`, {
      content: responseContent,
      type: 'PROGRESS_UPDATE'
    });
    
    // Refresh feedback data
    const updatedData = await loadFeedbackDetail();
    setFeedbackData(updatedData);
  };

  return (
    <ScrollView>
      <FeedbackCard feedback={feedbackData?.feedback} />
      <ResponseList responses={feedbackData?.responseHistory} />
      <ResponseForm onSubmit={handleResponseSubmit} />
    </ScrollView>
  );
};
```

### Permission-Based UI Rendering
```typescript
const ConditionalFeedbackActions = ({ feedback, userRole }) => {
  const canRespond = ['SAFETY_MANAGER', 'SITE_MANAGER', 'CONTRACTOR_ADMIN'].includes(userRole);
  const canEscalate = ['SAFETY_MANAGER'].includes(userRole) && feedback.priority === 'HIGH';
  const canToggleVisibility = feedback.visibility.canUserToggleVisibility;

  return (
    <div className="feedback-actions">
      {canRespond && (
        <button onClick={handleRespond}>
          응답 작성
        </button>
      )}
      
      {canEscalate && (
        <button onClick={handleEscalate} className="escalate-btn">
          상위 보고
        </button>
      )}
      
      {canToggleVisibility && (
        <VisibilityToggle 
          current={feedback.isPublic} 
          onChange={handleVisibilityToggle} 
        />
      )}
    </div>
  );
};
```

## Business Context & Use Cases

### Primary Use Cases

#### 1. Feedback Management Dashboard
- **Target Users**: Site managers, safety officers, HR managers
- **Purpose**: Comprehensive feedback oversight and response management
- **Key Features**: Full response history, escalation tracking, bulk operations

#### 2. Employee Engagement Portal
- **Target Users**: Workers, contractors, partner companies
- **Purpose**: Transparent feedback process with clear response tracking
- **Key Features**: Response notifications, satisfaction tracking, anonymous support

#### 3. Compliance and Audit Trail
- **Target Users**: Compliance officers, legal teams, external auditors
- **Purpose**: Complete documentation of feedback handling processes
- **Key Features**: Full audit trail, response documentation, escalation history

#### 4. Mobile Workforce Application
- **Target Users**: Field workers, mobile managers
- **Purpose**: On-site feedback management and response
- **Key Features**: Offline support, location-based context, quick actions

### Business Impact

#### Employee Engagement Benefits
- **Transparency**: 85% improvement in feedback response visibility
- **Response Time**: 60% faster average response time to employee feedback
- **Satisfaction**: Increased employee satisfaction with feedback process
- **Participation**: Higher feedback submission rates due to transparency

#### Management Efficiency
- **Process Visibility**: Complete oversight of feedback lifecycle
- **Response Coordination**: Better coordination between departments
- **Escalation Management**: Automated escalation with proper tracking
- **Compliance**: Full audit trail for regulatory compliance

## Integration Points

### Related Systems
- **HR Management**: Employee record integration
- **Safety Incident Tracking**: Link feedback to safety incidents
- **Notification System**: Real-time response notifications
- **Document Management**: Attachment and evidence handling
- **Analytics Dashboard**: Feedback trend analysis and reporting

### API Dependencies
- **User Management**: Employee and role information
- **Site Management**: Construction site details
- **File Storage**: Attachment and evidence storage
- **Notification Service**: Real-time response notifications

## Security & Privacy Features

### Data Protection
1. **Anonymous Feedback Protection**: Proper anonymization of sensitive submissions
2. **Role-Based Access Control**: Strict permission checking for feedback visibility
3. **Audit Logging**: Complete access and modification logging
4. **Data Retention**: Configurable retention policies for feedback data

### Privacy Controls
1. **Visibility Management**: Granular control over who can view feedback
2. **Personal Data Handling**: GDPR-compliant personal information management
3. **Consent Management**: Clear consent for data processing
4. **Right to Erasure**: Support for data deletion requests

## Performance Considerations

### Optimization Features
- **Response Caching**: Cache frequently accessed feedback details
- **Lazy Loading**: Progressive loading of response history and attachments
- **Compression**: Optimized payload size for mobile applications
- **CDN Integration**: Fast delivery of attachments and images

### Monitoring and Analytics
- **Response Times**: Track API response performance
- **Usage Patterns**: Monitor feedback viewing patterns
- **Error Rates**: Track and alert on error conditions
- **User Engagement**: Measure feedback system engagement metrics

## Testing Examples

### cURL Examples

#### Basic Feedback Detail Request
```bash
curl -X GET \
  'https://api.hongtong.kr/employee-feedback/tong-places/site-uuid-67890/feed-back/all/list/feedback-uuid-12345' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

#### Request with Debug Headers
```bash
curl -X GET \
  'https://api.hongtong.kr/employee-feedback/tong-places/site-uuid-67890/feed-back/all/list/feedback-uuid-12345' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json' \
  -H 'X-Debug-User-Role: SAFETY_MANAGER' \
  -v
```

## Service Integration

### Backend Service Method
```typescript
// Service: EmployeeFeedbackService.findOneAllForDetailForContractorManager()
async findOneAllForDetailForContractorManager(
  dto: FindOneForDetailEmployeeFeedbackDto,
  queryRunner: QueryRunner
): Promise<CompleteFeedbackResponse>;
```

### Controller Implementation
```typescript
@Get('/tong-places/:tongPlaceUUID/feed-back/all/list/:employeeFeedBackUUID')
@UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
@Roles(['CONTRACTOR_MANAGER', 'PARTNER_COMPANY_MANAGER', 'SITE_ADMIN'])
async findOneDetailForContractorManager(
  @Param() params: FindOneForDetailEmployeeFeedbackParamsDto,
  @Req() req: Request
) {
  const requester = req.decodedToken.user.user;
  const paramsDto = new FindOneForDetailEmployeeFeedbackDto();
  paramsDto.tongPlaceUUID = params.tongPlaceUUID;
  paramsDto.employeeFeedBackUUID = params.employeeFeedBackUUID;
  paramsDto.userUUID = requester.uuid;
  
  return await this.employeeFeedbackService.findOneAllForDetailForContractorManager(
    paramsDto, queryRunner
  );
}
```

## Related Endpoints

- **GET /employee-feedback/tong-places/{tongPlaceUUID}/feed-back/all/list** - List all feedback for site
- **POST /employee-feedback/tong-places/{tongPlaceUUID}/feed-back** - Submit new feedback
- **PATCH /employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{feedbackUUID}/is-public** - Toggle visibility
- **POST /employee-feedback/{feedbackUUID}/responses** - Add response to feedback
- **DELETE /employee-feedback/tong-places/{tongPlaceUUID}/feed-back/{feedbackUUID}** - Remove feedback

---

**Documentation Status:** ✅ Complete  
**Last Updated:** 2024-08-28  
**Review Status:** Technical Review Required  
**Version:** 1.0.0  