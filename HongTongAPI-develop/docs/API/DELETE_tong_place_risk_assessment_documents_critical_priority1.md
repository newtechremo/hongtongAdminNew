# DELETE /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:riskAssessmentId - 현장 위험성평가 문서 삭제 API

## 개요 (Overview)

**엔드포인트**: `DELETE /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:riskAssessmentId`
**버전**: v1
**분류**: CRITICAL - Priority 1 문서관리 DELETE API
**도메인**: documents-tong-places
**담당 컨트롤러**: DocumentsTongPlacesController
**서비스 메서드**: DocumentsService.softRemoveRiskAssessmentDocument

### 비즈니스 목적
건설 현장(TongPlace)의 위험성평가 및 TBM 문서를 안전하게 소프트 삭제하는 핵심 API입니다. 현장 단위의 통합 안전관리 체계에서 가장 중요한 문서들의 생명주기를 관리하며, 현장 책임자, 시공사, 협력사 간의 3단계 계층적 권한 구조를 지원합니다.

## 요청 명세 (Request Specification)

### HTTP 메서드 및 경로
```http
DELETE /v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}
```

### 경로 매개변수 (Path Parameters)
| 매개변수 | 타입 | 필수여부 | 설명 |
|---------|------|---------|------|
| `tongPlaceUUID` | `string (UUID v4)` | 필수 | 삭제될 문서를 소유한 현장의 고유 식별자 |
| `riskAssessmentId` | `string (MongoId)` | 필수 | 삭제될 위험성평가 문서의 MongoDB ObjectId |

### 인증 요구사항 (Authentication Requirements)
- **인증 방식**: Bearer Token (JWT)
- **필수 헤더**: `Authorization: Bearer <access_token>`
- **인증 가드**: JWTUserGuard

### 3단계 계층적 권한 요구사항 (3-Tier Hierarchical Authorization)
**최상위: 시공사(Contractor) 권한** (hierarchyStrength: 0):
- `OWNER`: 시공사 소유자 - 모든 현장 문서 삭제 권한
- `CO_OWNER`: 시공사 공동소유자 - 모든 현장 문서 삭제 권한
- `MANAGER`: 시공사 관리자 - 소속 현장 문서 삭제 권한

**중간: 협력사(PartnerCompany) 권한** (hierarchyStrength: 1):
- `OWNER`: 협력사 소유자 - 참여 현장 관련 문서 제한 삭제
- `CO_OWNER`: 협력사 공동소유자 - 참여 현장 관련 문서 제한 삭제
- `MANAGER`: 협력사 관리자 - 담당 업무 관련 문서만 삭제

**현장: 현장(TongPlace) 권한** (hierarchyStrength: 2):
- `OWNER`: 현장소장 - 해당 현장 모든 문서 삭제 권한
- `CO_OWNER`: 현장 부소장 - 해당 현장 문서 삭제 권한
- `MANAGER`: 현장 관리자 - 담당 분야 문서 삭제 권한

**권한 검증 로직**:
- 계층적 우선순위에 따라 상위 권한이 하위 권한을 포함
- 현장별 접근 제어로 무관한 현장 문서 접근 방지
- 업무 범위에 따른 세분화된 권한 제어

### 추가 가드 (Additional Guards)
- **HealthStatusCheckGuard**: 시스템 상태 확인
- **EmergencySirenGuard**: 긴급상황 처리 가드

## 응답 명세 (Response Specification)

### 성공 응답 (Success Response) - 200 OK
삭제 성공 시 삭제된 문서 정보를 반환합니다.

**응답 스키마**: 문서 유형에 따라 다음 중 하나
- `CreateFirstAssessmentDocumentSuccessResponse`: 최초 위험성평가 문서
- `CreateOccasionalLevelAssessmentDocumentSuccessResponse`: 임시 위험성평가 문서
- `CreateOccasionalFrequencyAssessmentDocumentSuccessResponse`: 빈도별 위험성평가 문서
- `CreateTBMDefaultDocumentSuccessResponse`: TBM 문서

```json
{
  "_id": "65f8b2c3d4e5f6a7b8c9d0e1",
  "documentType": "FIRST_RISK_ASSESSMENT",
  "tongPlaceId": "12345678-1234-5678-9012-123456789012",
  "contractorId": "11111111-1111-1111-1111-111111111111",
  "partnerCompanyIds": [
    "22222222-2222-2222-2222-222222222222",
    "33333333-3333-3333-3333-333333333333"
  ],
  "title": "고층빌딩 건축현장 통합 위험성평가",
  "status": "CONFIRMED",
  "createdAt": "2024-03-20T09:00:00.000Z",
  "updatedAt": "2024-03-20T15:30:00.000Z",
  "deletedAt": "2024-03-20T15:30:00.000Z",
  "version": 1,
  "approvalStatus": "APPROVED",
  "legalComplianceStatus": "COMPLIANT",
  "siteInfo": {
    "siteName": "서울 강남 오피스텔 건축공사",
    "siteAddress": "서울특별시 강남구 테헤란로 123",
    "constructionType": "BUILDING",
    "totalFloors": 25,
    "constructionPeriod": {
      "startDate": "2024-01-15",
      "endDate": "2025-12-31"
    }
  },
  "safetyOfficer": {
    "name": "김현장",
    "position": "현장소장",
    "licenseNumber": "KOSHA-2024-001"
  }
}
```

### 오류 응답 (Error Responses)

#### 400 Bad Request - 잘못된 요청
```json
{
  "statusCode": 400,
  "message": "잘못된 요청: not found document by document _id",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```
**발생 조건**:
- 존재하지 않는 riskAssessmentId
- 이미 삭제된 문서 (deletedAt 필드가 존재)
- 잘못된 MongoDB ObjectId 형식

#### 401 Unauthorized - 인증 실패
```json
{
  "statusCode": 401,
  "message": "인증되지 않은 사용자입니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 403 Forbidden - 권한 부족
```json
{
  "statusCode": 403,
  "message": "해당 작업을 수행할 권한이 없습니다. 현장 관리 권한이 필요합니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 404 Not Found - 리소스 없음
```json
{
  "statusCode": 404,
  "message": "현장 또는 문서를 찾을 수 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 409 Conflict - 상태 충돌
```json
{
  "statusCode": 409,
  "message": "현장 진행 중인 작업으로 인해 문서를 삭제할 수 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 408 Request Timeout - 요청 시간 초과
```json
{
  "statusCode": 408,
  "message": "요청 처리 시간이 초과되었습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 429 Too Many Requests - 요청 한도 초과
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 500 Internal Server Error - 서버 오류
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 503 Service Unavailable - 서비스 일시 장애
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{riskAssessmentId}"
}
```

## 비즈니스 로직 (Business Logic)

### 현장 문서 삭제 프로세스
1. **3단계 계층적 권한 확인**: 시공사 → 협력사 → 현장 순서로 권한 검증
2. **현장 상태 확인**: 진행 중인 작업, 안전사고 발생 여부 확인
3. **문서 존재 확인**: 지정된 riskAssessmentId로 문서 검색
4. **의존성 검사**: 다른 문서나 프로세스에서 참조하는지 확인
5. **소프트 삭제 실행**: deletedAt 필드에 현재 시간 설정
6. **연관 시스템 알림**: 안전관리시스템, ERP 등 연동 시스템 알림

### 현장 중심 권한 관리
**시공사 권한 (hierarchyStrength: 0)**:
- 전체 현장에 대한 최고 권한
- 모든 현장 문서 생성, 수정, 삭제 가능
- 협력사 및 현장 관리자 권한 위임 가능

**협력사 권한 (hierarchyStrength: 1)**:
- 참여 현장에 대한 제한적 권한
- 자신이 참여하는 공종 관련 문서만 처리 가능
- 시공사 승인이 필요한 중요 문서 제한

**현장 권한 (hierarchyStrength: 2)**:
- 해당 현장에 대한 운영 권한
- 일상적인 안전관리 문서 처리 권한
- 중요 의사결정은 시공사 승인 필요

### 현장별 문서 유형 관리
지원하는 현장 문서 유형:
- **통합 위험성평가** (INTEGRATED_RISK_ASSESSMENT): 현장 전체 위험 통합 분석
- **공종별 위험성평가** (WORK_TYPE_RISK_ASSESSMENT): 전문공종별 세부 위험 분석
- **TBM 문서** (TBM): 현장 일일 안전교육 기록
- **현장 점검 기록** (SITE_INSPECTION): 정기/수시 안전점검 결과

### 소프트 삭제 정책
- **하드 삭제 금지**: 건설업 특성상 장기간 법적 보존 의무
- **논리적 삭제**: `deletedAt` 필드 설정으로 삭제 상태 마킹
- **복구 가능성**: 삭제된 문서는 시공사 권한으로 복구 가능
- **아카이브 처리**: 중요 현장 문서는 별도 아카이브 시스템 이관

## 한국 건설업계 법적 요구사항 (Korean Construction Legal Requirements)

### 건설기술진흥법 (Construction Technology Promotion Act)
- **현장관리 의무**: 건설현장의 체계적 안전관리 의무
- **기술자 배치**: 현장별 적정 기술자 배치 및 관리 의무
- **품질관리**: 시공 품질 확보를 위한 문서 관리 의무
- **검사 및 검수**: 단계별 검사 결과 문서화 의무

### 산업안전보건법 (KOSHA - Korea Occupational Safety and Health Agency)
- **현장 안전관리**: 건설현장 안전보건관리책임자 지정 의무
- **위험성평가**: 현장별 종합적 위험성평가 실시 의무
- **안전교육**: 현장 근로자 대상 정기 안전교육 실시 의무
- **사고예방**: 위험요인 사전 파악 및 개선조치 의무

### 건설산업기본법 (Framework Act on the Construction Industry)
- **현장 신고**: 건설공사 착공신고 및 관련 서류 제출 의무
- **시공 계획**: 상세 시공계획 수립 및 관리 의무
- **하도급 관리**: 현장 내 하도급 업체 관리 및 감독 의무
- **준공 검사**: 완공 후 관련 서류 정리 및 보관 의무

### 환경영향평가법 (Environmental Impact Assessment Act)
- **환경 모니터링**: 공사 중 환경영향 모니터링 및 기록 의무
- **오염 방지**: 대기, 수질, 소음 오염 방지조치 이행 의무
- **폐기물 관리**: 건설폐기물 적정 처리 및 기록 관리 의무

## 기술적 구현 세부사항 (Technical Implementation Details)

### 3단계 계층적 권한 시스템
- **동적 권한 평가**: 요청 시점의 사용자 소속 및 역할 동적 평가
- **계층 우선순위**: hierarchyStrength 기반 권한 우선순위 적용
- **현장 맵핑**: 사용자-현장 관계 실시간 검증
- **권한 캐싱**: 자주 사용하는 권한 정보 Redis 캐싱

### 현장 상태 통합 관리
- **실시간 현장 상태**: IoT 센서 연동 현장 상태 실시간 모니터링
- **작업 진행 상황**: 공정 관리 시스템과 연동하여 작업 단계 추적
- **안전사고 이력**: 현장별 안전사고 발생 이력 및 대응 현황
- **날씨 및 환경**: 기상 조건에 따른 작업 가능 여부 판단

### 성능 최적화 전략
- **현장별 샤딩**: 대규모 현장의 문서 데이터 분산 저장
- **지리적 분산**: 현장 위치 기반 데이터 센터 분산 배치
- **캐시 계층화**: L1(로컬), L2(Redis), L3(CDN) 다단계 캐싱
- **비동기 처리**: 문서 삭제 후 관련 시스템 알림 비동기 처리

### 현장 통합 모니터링
- **실시간 대시보드**: 현장별 문서 현황 실시간 모니터링
- **이상 탐지**: 비정상적인 문서 삭제 패턴 자동 탐지
- **성능 모니터링**: 현장별 API 응답 시간 및 처리량 추적
- **용량 관리**: 현장별 문서 저장 용량 및 증가율 모니터링

## 사용 예시 (Usage Examples)

### 현장소장이 위험성평가 문서 삭제
```bash
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/tong-places/12345678-1234-5678-9012-123456789012/risk-assessments/65f8b2c3d4e5f6a7b8c9d0e1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -H 'X-User-Role: SITE_MANAGER'
```

### 시공사에서 현장 문서 삭제
```bash
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/tong-places/12345678-1234-5678-9012-123456789012/risk-assessments/65f8b2c3d4e5f6a7b8c9d0e1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -H 'X-User-Role: CONTRACTOR'
```

### TypeScript (React) 현장관리 시스템 예시
```typescript
interface SiteDocument {
  _id: string;
  documentType: string;
  tongPlaceId: string;
  title: string;
  status: string;
  siteInfo: {
    siteName: string;
    siteAddress: string;
    constructionType: string;
  };
  safetyOfficer: {
    name: string;
    position: string;
    licenseNumber: string;
  };
}

interface UserContext {
  role: 'CONTRACTOR' | 'PARTNER_COMPANY' | 'SITE_MANAGER';
  permissions: string[];
  siteAccess: string[];
}

class SiteDocumentManager {
  private baseUrl: string = 'https://api.hongtong.co.kr/v1';
  private userContext: UserContext;

  constructor(userContext: UserContext) {
    this.userContext = userContext;
  }

  async deleteRiskAssessment(
    tongPlaceUUID: string,
    riskAssessmentId: string,
    accessToken: string,
    options?: {
      confirmWithSafetyOfficer?: boolean;
      reasonForDeletion?: string;
    }
  ): Promise<SiteDocument> {
    // 권한 사전 검증
    if (!this.validateSiteAccess(tongPlaceUUID)) {
      throw new Error('해당 현장에 대한 접근 권한이 없습니다');
    }

    // 삭제 전 확인 프로세스
    if (options?.confirmWithSafetyOfficer && this.userContext.role !== 'CONTRACTOR') {
      const confirmation = await this.requestSafetyOfficerConfirmation(
        tongPlaceUUID,
        riskAssessmentId,
        options.reasonForDeletion
      );
      if (!confirmation.approved) {
        throw new Error('안전관리자 승인이 필요합니다');
      }
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/documents/tong-places/${tongPlaceUUID}/risk-assessments/${riskAssessmentId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-User-Role': this.userContext.role,
            'X-Deletion-Reason': options?.reasonForDeletion || 'ROUTINE_CLEANUP'
          }
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorData.message}`);
      }

      const deletedDocument = await response.json();
      
      // 삭제 후 후속 처리
      await this.handlePostDeletion(tongPlaceUUID, deletedDocument);
      
      return deletedDocument;

    } catch (error) {
      console.error('현장 문서 삭제 중 오류 발생:', error);
      // 오류 로깅 및 알림
      await this.logDeletionAttempt(tongPlaceUUID, riskAssessmentId, false, error.message);
      throw error;
    }
  }

  private validateSiteAccess(tongPlaceUUID: string): boolean {
    return this.userContext.siteAccess.includes(tongPlaceUUID) ||
           this.userContext.role === 'CONTRACTOR';
  }

  private async requestSafetyOfficerConfirmation(
    tongPlaceUUID: string,
    documentId: string,
    reason?: string
  ): Promise<{ approved: boolean; comments?: string }> {
    // 안전관리자 승인 요청 로직
    const response = await fetch(
      `${this.baseUrl}/safety-approval/sites/${tongPlaceUUID}/documents/${documentId}/deletion-request`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, requestedBy: this.userContext })
      }
    );
    return response.json();
  }

  private async handlePostDeletion(tongPlaceUUID: string, deletedDocument: SiteDocument): Promise<void> {
    // 관련 시스템 알림
    const notifications = [
      this.notifyERPSystem(tongPlaceUUID, deletedDocument),
      this.updateSafetyManagementSystem(tongPlaceUUID, deletedDocument),
      this.syncWithIoTSystems(tongPlaceUUID, deletedDocument)
    ];

    await Promise.allSettled(notifications);
  }

  private async logDeletionAttempt(
    tongPlaceUUID: string,
    documentId: string,
    success: boolean,
    details: string
  ): Promise<void> {
    const logData = {
      action: 'SITE_DOCUMENT_DELETION',
      tongPlaceUUID,
      documentId,
      userRole: this.userContext.role,
      success,
      details,
      timestamp: new Date().toISOString()
    };

    // 감사 로그 저장
    await fetch(`${this.baseUrl}/audit-logs/site-operations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logData)
    });
  }

  private async notifyERPSystem(tongPlaceUUID: string, document: SiteDocument): Promise<void> {
    // ERP 시스템 연동 알림
  }

  private async updateSafetyManagementSystem(tongPlaceUUID: string, document: SiteDocument): Promise<void> {
    // 안전관리시스템 상태 업데이트
  }

  private async syncWithIoTSystems(tongPlaceUUID: string, document: SiteDocument): Promise<void> {
    // IoT 시스템과 동기화
  }
}

// 사용 예시
const userContext: UserContext = {
  role: 'SITE_MANAGER',
  permissions: ['SITE_DOCUMENT_DELETE', 'SAFETY_MANAGEMENT'],
  siteAccess: ['12345678-1234-5678-9012-123456789012']
};

const siteManager = new SiteDocumentManager(userContext);

// 현장 위험성평가 문서 삭제
siteManager.deleteRiskAssessment(
  '12345678-1234-5678-9012-123456789012',
  '65f8b2c3d4e5f6a7b8c9d0e1',
  'access-token',
  {
    confirmWithSafetyOfficer: true,
    reasonForDeletion: '새로운 안전기준 적용으로 인한 기존 문서 교체'
  }
).then(deletedDoc => {
  console.log('현장 문서 삭제 완료:', deletedDoc.title);
}).catch(error => {
  console.error('삭제 실패:', error.message);
});
```

### Python (현장 관리 시스템) 예시
```python
import requests
import json
from typing import Dict, Any, List, Optional
from enum import Enum
from dataclasses import dataclass
from datetime import datetime

class UserRole(Enum):
    CONTRACTOR = "CONTRACTOR"
    PARTNER_COMPANY = "PARTNER_COMPANY"
    SITE_MANAGER = "SITE_MANAGER"

@dataclass
class SiteInfo:
    site_name: str
    site_address: str
    construction_type: str
    total_floors: int
    construction_period: Dict[str, str]

@dataclass
class SafetyOfficer:
    name: str
    position: str
    license_number: str

@dataclass
class SiteDocument:
    id: str
    document_type: str
    tong_place_id: str
    title: str
    status: str
    site_info: SiteInfo
    safety_officer: SafetyOfficer
    deleted_at: Optional[str] = None

class SiteDocumentManager:
    """현장 문서 관리 클래스"""
    
    def __init__(self, base_url: str = "https://api.hongtong.co.kr/v1"):
        self.base_url = base_url
    
    def delete_risk_assessment(
        self,
        tong_place_uuid: str,
        risk_assessment_id: str,
        access_token: str,
        user_role: UserRole,
        deletion_reason: Optional[str] = None,
        require_safety_approval: bool = True
    ) -> SiteDocument:
        """
        현장 위험성평가 문서 삭제
        
        Args:
            tong_place_uuid: 현장 UUID
            risk_assessment_id: 위험성평가 문서 ID
            access_token: JWT 토큰
            user_role: 사용자 역할
            deletion_reason: 삭제 사유
            require_safety_approval: 안전관리자 승인 필요 여부
            
        Returns:
            삭제된 문서 정보
            
        Raises:
            PermissionError: 권한 부족
            ValueError: 잘못된 요청
            Exception: 기타 오류
        """
        
        # 권한 사전 검증
        if not self._validate_site_permission(tong_place_uuid, user_role):
            raise PermissionError(f"{user_role.value} 역할로는 해당 현장 문서에 접근할 수 없습니다")
        
        # 안전관리자 승인 프로세스
        if require_safety_approval and user_role != UserRole.CONTRACTOR:
            approval = self._request_safety_approval(
                tong_place_uuid, 
                risk_assessment_id, 
                deletion_reason
            )
            if not approval.get('approved', False):
                raise PermissionError("안전관리자 승인이 필요합니다")
        
        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json',
            'X-User-Role': user_role.value,
            'X-Deletion-Reason': deletion_reason or 'ROUTINE_CLEANUP'
        }
        
        url = f"{self.base_url}/documents/tong-places/{tong_place_uuid}/risk-assessments/{risk_assessment_id}"
        
        try:
            response = requests.delete(url, headers=headers, timeout=30)
            response.raise_for_status()
            
            deleted_document_data = response.json()
            deleted_document = self._parse_site_document(deleted_document_data)
            
            # 삭제 후 후속 처리
            self._handle_post_deletion(tong_place_uuid, deleted_document, user_role)
            
            return deleted_document
        
        except requests.exceptions.Timeout:
            raise Exception("요청 시간이 초과되었습니다")
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 400:
                raise ValueError("잘못된 요청: 문서를 찾을 수 없거나 이미 삭제되었습니다")
            elif e.response.status_code == 401:
                raise Exception("인증이 필요합니다")
            elif e.response.status_code == 403:
                raise PermissionError("해당 작업을 수행할 권한이 없습니다")
            elif e.response.status_code == 404:
                raise Exception("현장 또는 문서를 찾을 수 없습니다")
            elif e.response.status_code == 409:
                raise Exception("현장 진행 중인 작업으로 인해 문서를 삭제할 수 없습니다")
            else:
                raise Exception(f"서버 오류: {e.response.status_code}")
    
    def _validate_site_permission(self, tong_place_uuid: str, user_role: UserRole) -> bool:
        """현장 접근 권한 검증"""
        if user_role == UserRole.CONTRACTOR:
            return True  # 시공사는 모든 현장 접근 가능
        
        # 협력사 및 현장 관리자는 할당된 현장만 접근 가능
        try:
            # 사용자의 현장 접근 권한 확인 API 호출
            response = requests.get(
                f"{self.base_url}/users/me/site-access/{tong_place_uuid}",
                timeout=10
            )
            return response.status_code == 200
        except:
            return False
    
    def _request_safety_approval(
        self, 
        tong_place_uuid: str, 
        document_id: str, 
        reason: Optional[str]
    ) -> Dict[str, Any]:
        """안전관리자 승인 요청"""
        try:
            response = requests.post(
                f"{self.base_url}/safety-approval/sites/{tong_place_uuid}/documents/{document_id}/deletion-request",
                json={
                    'reason': reason,
                    'requestedAt': datetime.now().isoformat()
                },
                timeout=15
            )
            return response.json() if response.ok else {'approved': False}
        except:
            return {'approved': False}
    
    def _parse_site_document(self, data: Dict[str, Any]) -> SiteDocument:
        """응답 데이터를 SiteDocument 객체로 변환"""
        site_info = SiteInfo(
            site_name=data.get('siteInfo', {}).get('siteName', ''),
            site_address=data.get('siteInfo', {}).get('siteAddress', ''),
            construction_type=data.get('siteInfo', {}).get('constructionType', ''),
            total_floors=data.get('siteInfo', {}).get('totalFloors', 0),
            construction_period=data.get('siteInfo', {}).get('constructionPeriod', {})
        )
        
        safety_officer = SafetyOfficer(
            name=data.get('safetyOfficer', {}).get('name', ''),
            position=data.get('safetyOfficer', {}).get('position', ''),
            license_number=data.get('safetyOfficer', {}).get('licenseNumber', '')
        )
        
        return SiteDocument(
            id=data.get('_id', ''),
            document_type=data.get('documentType', ''),
            tong_place_id=data.get('tongPlaceId', ''),
            title=data.get('title', ''),
            status=data.get('status', ''),
            site_info=site_info,
            safety_officer=safety_officer,
            deleted_at=data.get('deletedAt')
        )
    
    def _handle_post_deletion(
        self, 
        tong_place_uuid: str, 
        document: SiteDocument, 
        user_role: UserRole
    ):
        """삭제 후 후속 처리"""
        
        # 감사 로깅
        log_data = {
            'action': 'SITE_DOCUMENT_DELETION',
            'tong_place_uuid': tong_place_uuid,
            'document_id': document.id,
            'document_title': document.title,
            'user_role': user_role.value,
            'deleted_at': document.deleted_at,
            'site_name': document.site_info.site_name
        }
        
        try:
            requests.post(
                f"{self.base_url}/audit-logs/site-operations",
                json=log_data,
                timeout=10
            )
        except:
            print(f"감사 로그 저장 실패: {log_data}")
        
        # 관련 시스템 알림
        self._notify_related_systems(tong_place_uuid, document)
        
        print(f"현장 문서 삭제 완료: {document.title}")
        print(f"현장명: {document.site_info.site_name}")
        print(f"안전관리자: {document.safety_officer.name} ({document.safety_officer.position})")
    
    def _notify_related_systems(self, tong_place_uuid: str, document: SiteDocument):
        """관련 시스템 알림"""
        
        # ERP 시스템 알림
        try:
            requests.post(
                f"{self.base_url}/integrations/erp/document-deletion",
                json={
                    'tong_place_uuid': tong_place_uuid,
                    'document_id': document.id,
                    'document_type': document.document_type
                },
                timeout=5
            )
        except:
            pass
        
        # IoT 시스템 동기화
        try:
            requests.post(
                f"{self.base_url}/integrations/iot/sync",
                json={'tong_place_uuid': tong_place_uuid},
                timeout=5
            )
        except:
            pass

# 사용 예시
manager = SiteDocumentManager()

# 현장소장이 위험성평가 문서 삭제
try:
    deleted_doc = manager.delete_risk_assessment(
        tong_place_uuid="12345678-1234-5678-9012-123456789012",
        risk_assessment_id="65f8b2c3d4e5f6a7b8c9d0e1",
        access_token="site-manager-access-token",
        user_role=UserRole.SITE_MANAGER,
        deletion_reason="안전기준 변경에 따른 문서 갱신",
        require_safety_approval=True
    )
    print(f"삭제 완료: {deleted_doc.title}")
except PermissionError as e:
    print(f"권한 오류: {e}")
except Exception as e:
    print(f"삭제 실패: {e}")

# 시공사에서 현장 문서 삭제 (승인 생략 가능)
try:
    deleted_doc = manager.delete_risk_assessment(
        tong_place_uuid="12345678-1234-5678-9012-123456789012",
        risk_assessment_id="65f8b2c3d4e5f6a7b8c9d0e1",
        access_token="contractor-access-token",
        user_role=UserRole.CONTRACTOR,
        deletion_reason="프로젝트 완료에 따른 문서 정리",
        require_safety_approval=False
    )
    print(f"시공사 권한으로 삭제 완료: {deleted_doc.title}")
except Exception as e:
    print(f"삭제 실패: {e}")
```

## 관련 API 엔드포인트 (Related API Endpoints)

### 현장 문서 생명주기 관리
- `POST /v1/documents/tong-places/:tongPlaceUUID/risk-assessments` - 현장 위험성평가 문서 생성
- `GET /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:riskAssessmentId` - 현장 위험성평가 문서 조회
- `PUT /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:riskAssessmentId` - 현장 위험성평가 문서 수정

### 현장 통합 관리
- `GET /v1/tong-places/:tongPlaceUUID` - 현장 기본 정보 조회
- `GET /v1/tong-places/:tongPlaceUUID/status` - 현장 현재 상태 조회
- `GET /v1/tong-places/:tongPlaceUUID/participants` - 현장 참여자 목록 조회
- `POST /v1/tong-places/:tongPlaceUUID/safety-inspections` - 현장 안전점검 실시

### 3단계 권한 관리
- `GET /v1/tong-places/:tongPlaceUUID/users` - 현장 사용자 목록 조회
- `POST /v1/tong-places/:tongPlaceUUID/users/:userUUID/roles` - 현장 사용자 권한 부여
- `GET /v1/contractors/:contractorUUID/tong-places` - 시공사 관리 현장 목록
- `GET /v1/partner-companies/:partnerCompanyUUID/tong-places` - 협력사 참여 현장 목록

### 안전관리 승인 시스템
- `POST /v1/safety-approval/sites/:tongPlaceUUID/documents/:documentId/deletion-request` - 문서 삭제 승인 요청
- `GET /v1/safety-approval/sites/:tongPlaceUUID/pending-requests` - 대기 중인 승인 요청 목록
- `PUT /v1/safety-approval/requests/:requestId/approve` - 승인 요청 승인
- `PUT /v1/safety-approval/requests/:requestId/reject` - 승인 요청 거부

### 현장 통합 모니터링
- `GET /v1/monitoring/sites/:tongPlaceUUID/real-time-status` - 현장 실시간 상태 모니터링
- `GET /v1/monitoring/sites/:tongPlaceUUID/safety-metrics` - 현장 안전 지표 조회
- `GET /v1/monitoring/sites/:tongPlaceUUID/document-statistics` - 현장 문서 현황 통계
- `GET /v1/monitoring/sites/:tongPlaceUUID/iot-data` - IoT 센서 데이터 조회

## 모니터링 및 알림 (Monitoring and Alerts)

### 현장별 핵심 메트릭 (Key Metrics)
- **현장별 문서 삭제율**: 현장별 월간 문서 삭제 빈도 및 패턴
- **권한별 삭제 분포**: 시공사, 협력사, 현장 관리자별 삭제 요청 비율
- **승인 소요 시간**: 안전관리자 승인이 필요한 삭제 요청 처리 시간
- **현장 상태별 삭제 패턴**: 진행 단계별(착공, 골조, 마감, 준공) 문서 삭제 패턴

### 현장 특화 알림 조건 (Site-Specific Alert Conditions)
- **현장 안전사고 후 문서 삭제**: 안전사고 발생 후 24시간 이내 관련 문서 삭제 시도
- **준공 전 대량 문서 삭제**: 준공 1개월 전 일일 50건 이상 문서 삭제
- **미승인 중요 문서 삭제**: 안전관리자 승인 없이 법정 필수 문서 삭제 시도
- **현장 작업 중 문서 삭제**: 활성 작업 진행 중 관련 안전문서 삭제 시도

### 현장 통합 대시보드 구성
- **현장 현황 맵**: 지도 기반 현장별 문서 관리 현황 시각화
- **안전관리 현황**: 현장별 법정 필수 문서 구비율 및 갱신 현황
- **권한 사용 패턴**: 3단계 계층 권한 사용 빈도 및 패턴 분석
- **실시간 작업 현황**: 현장별 진행 중인 작업과 관련 문서 연관성 분석

### IoT 연동 모니터링
- **환경 조건 연동**: 기상 악화 시 관련 안전문서 삭제 제한
- **출입 통제 연동**: 현장 출입자 수와 문서 접근 패턴 상관관계 분석
- **장비 상태 연동**: 건설장비 가동 상태와 작업계획서 삭제 패턴 분석

## 문제 해결 가이드 (Troubleshooting Guide)

### 현장 특화 문제

#### 1. 3단계 계층 권한 충돌
**현상**: 동일한 현장에서 서로 다른 계층의 사용자가 권한 충돌 발생
**원인**:
- 시공사-협력사-현장 간 권한 중복 할당
- 현장 관리자의 과도한 권한 부여
- 임시 권한 만료 처리 지연

**해결책**:
- 권한 매트릭스 재검토 및 정리
- 최소 권한 원칙 적용
- 정기적인 권한 감사 실시

#### 2. 현장 진행 상태와 문서 삭제 충돌
**현상**: 진행 중인 작업과 관련된 문서 삭제로 인한 안전 문제
**원인**:
- 실시간 작업 상태 동기화 지연
- 작업-문서 연관관계 미흡한 관리
- 현장 상황 변화에 대한 늦은 반영

**해결책**:
- IoT 시스템과 실시간 연동 강화
- 작업 진행 상태 자동 체크 로직 추가
- 현장 관리자 승인 단계 강화

#### 3. 법적 보존 의무 위반
**현상**: 법정 보존기간 내 중요 문서 삭제로 인한 컴플라이언스 위험
**원인**:
- 문서별 보존기간 정보 부정확
- 법적 요구사항 변경 사항 미반영
- 자동화된 보존기간 체크 부재

**해결책**:
- 문서 메타데이터에 보존기간 정보 강화
- 법적 요구사항 변경사항 정기 업데이트
- 삭제 전 자동 보존기간 검증 로직 추가

#### 4. 현장 간 문서 이관 문제
**현상**: 현장 통합/분할 시 문서 소유권 및 접근권한 문제
**원인**:
- 현장 구조 변경 시 문서 재분류 지연
- 권한 상속 규칙 미정립
- 이해관계자 간 권한 조정 미흡

**해결책**:
- 현장 구조 변경 시 문서 마이그레이션 프로세스 수립
- 권한 상속 및 이관 규칙 명문화
- 변경 사항 모든 이해관계자 사전 공지

## 현장 안전관리 통합 워크플로우 (Integrated Safety Management Workflow)

### 1단계: 삭제 전 현장 상황 평가
- **작업 진행 상황**: 현재 진행 중인 작업과 삭제 대상 문서의 연관성 평가
- **안전 위험도**: 문서 삭제로 인한 안전 위험도 수준 평가
- **법적 요구사항**: 해당 문서의 법적 보존 의무 및 기간 확인
- **이해관계자 영향**: 시공사, 협력사, 현장 관리자에게 미치는 영향 평가

### 2단계: 계층적 승인 프로세스
- **현장 관리자 1차 승인**: 현장 상황 및 작업 안전성 검토
- **협력사 담당자 확인**: 해당 협력사 관련 문서의 경우 사전 확인
- **시공사 안전관리자 최종 승인**: 전체적인 안전관리 관점에서 최종 승인
- **법무팀 검토**: 중요 법적 문서의 경우 법무팀 사전 검토

### 3단계: 삭제 실행 및 모니터링
- **백업 및 아카이브**: 삭제 전 필요한 백업 및 아카이브 처리
- **관련 시스템 알림**: ERP, 안전관리시스템, IoT 시스템 등 연동 시스템 알림
- **실시간 모니터링**: 삭제 과정 및 결과에 대한 실시간 모니터링
- **롤백 준비**: 문제 발생 시 즉시 롤백 가능한 체계 유지

### 4단계: 삭제 후 품질 보증
- **삭제 결과 검증**: 삭제 완료 여부 및 데이터 무결성 확인
- **관련 프로세스 업데이트**: 삭제된 문서와 연관된 프로세스 업데이트
- **성능 영향 분석**: 문서 삭제로 인한 시스템 성능 영향 분석
- **사후 모니터링**: 삭제 후 일정 기간 관련 지표 모니터링

## 변경 이력 (Change History)

### v1.0.0 (2024-03-20)
- 초기 현장 문서 삭제 API 구현
- 3단계 계층적 권한 시스템 적용
- 기본 소프트 삭제 정책 구현

### v1.1.0 (2024-04-15)
- 현장 상태 기반 문서 삭제 제한 기능 추가
- IoT 시스템 연동 강화
- 실시간 작업 상태 확인 로직 구현

### v1.2.0 (2024-05-20)
- 안전관리자 승인 프로세스 구현
- 법적 보존기간 자동 체크 기능 추가
- 현장별 권한 관리 강화

### v1.3.0 (2024-07-10)
- 현장 통합 모니터링 시스템 연동
- 비정상 삭제 패턴 탐지 및 차단 기능 구현
- 현장 간 문서 이관 기능 추가

### v1.4.0 (2024-08-15)
- 다중 현장 관리 기능 강화
- 환경 조건 기반 문서 접근 제어 구현
- 현장별 성능 최적화 적용

---

**문서 버전**: 1.0
**최종 업데이트**: 2024-08-31
**작성자**: API 문서화팀
**리뷰어**: 개발팀, 현장관리팀, 법무팀, 안전관리팀