# DELETE /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:riskAssessmentId - 협력사 위험성평가 문서 삭제 API

## 개요 (Overview)

**엔드포인트**: `DELETE /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:riskAssessmentId`
**버전**: v1
**분류**: CRITICAL - Priority 1 문서관리 DELETE API
**도메인**: documents-partner-companies
**담당 컨트롤러**: DocumentsPartnerCompaniesController
**서비스 메서드**: DocumentsService.softRemoveRiskAssessmentDocument

### 비즈니스 목적
협력사의 위험성평가, TBM, 작업계획서 문서를 안전하게 소프트 삭제하는 핵심 API입니다. 건설 현장에서 협력사 안전관리의 핵심이 되는 위험성평가 문서의 생명주기를 관리하며, 원도급사와 하도급사 간의 안전책임 공유체계를 지원합니다.

## 요청 명세 (Request Specification)

### HTTP 메서드 및 경로
```http
DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}
```

### 경로 매개변수 (Path Parameters)
| 매개변수 | 타입 | 필수여부 | 설명 |
|---------|------|---------|------|
| `partnerCompanyUUID` | `string (UUID v4)` | 필수 | 삭제될 문서를 소유한 협력사의 고유 식별자 |
| `riskAssessmentId` | `string (MongoId)` | 필수 | 삭제될 위험성평가 문서의 MongoDB ObjectId |

### 인증 요구사항 (Authentication Requirements)
- **인증 방식**: Bearer Token (JWT)
- **필수 헤더**: `Authorization: Bearer <access_token>`
- **인증 가드**: JWTUserGuard

### 권한 요구사항 (Authorization Requirements)
**계층적 권한 구조**:
- **시공사(Contractor) 권한** (hierarchyStrength: 0):
  - `OWNER`: 시공사 소유자
  - `CO_OWNER`: 시공사 공동소유자
  - `MANAGER`: 시공사 관리자

- **협력사(PartnerCompany) 권한** (hierarchyStrength: 1):
  - `OWNER`: 협력사 소유자
  - `CO_OWNER`: 협력사 공동소유자
  - `MANAGER`: 협력사 관리자

**권한 검증 로직**:
- 시공사는 소속 협력사의 모든 문서에 대한 삭제 권한 보유
- 협력사는 자신이 소유한 문서에 대해서만 삭제 권한 보유
- 계층적 권한으로 원도급사의 하도급사 관리 권한 반영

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
- `WorkPlanDocumentBaseResponse`: 작업계획서 문서

```json
{
  "_id": "65f8b2c3d4e5f6a7b8c9d0e1",
  "documentType": "FIRST_RISK_ASSESSMENT",
  "tongPlaceId": "12345678-1234-5678-9012-123456789012",
  "partnerCompanyId": "87654321-4321-8765-2109-987654321098",
  "contractorId": "11111111-1111-1111-1111-111111111111",
  "title": "배관공사 위험성평가",
  "status": "CONFIRMED",
  "createdAt": "2024-03-20T09:00:00.000Z",
  "updatedAt": "2024-03-20T15:30:00.000Z",
  "deletedAt": "2024-03-20T15:30:00.000Z",
  "version": 1,
  "approvalStatus": "APPROVED",
  "legalComplianceStatus": "COMPLIANT",
  "partnershipType": "SUBCONTRACTOR"
}
```

### 오류 응답 (Error Responses)

#### 400 Bad Request - 잘못된 요청
```json
{
  "statusCode": 400,
  "message": "잘못된 요청: not found document by document _id",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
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
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 403 Forbidden - 권한 부족
```json
{
  "statusCode": 403,
  "message": "해당 작업을 수행할 권한이 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 404 Not Found - 리소스 없음
```json
{
  "statusCode": 404,
  "message": "협력사 또는 문서를 찾을 수 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 409 Conflict - 상태 충돌
```json
{
  "statusCode": 409,
  "message": "문서 상태 충돌로 인해 삭제할 수 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 408 Request Timeout - 요청 시간 초과
```json
{
  "statusCode": 408,
  "message": "요청 처리 시간이 초과되었습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 429 Too Many Requests - 요청 한도 초과
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 500 Internal Server Error - 서버 오류
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 503 Service Unavailable - 서비스 일시 장애
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{riskAssessmentId}"
}
```

## 비즈니스 로직 (Business Logic)

### 협력사 문서 삭제 프로세스
1. **계층적 권한 확인**: 요청자가 시공사 또는 해당 협력사 소속인지 검증
2. **문서 존재 확인**: 지정된 riskAssessmentId로 문서 검색
3. **삭제 상태 검증**: 이미 삭제된 문서(deletedAt 존재) 체크
4. **소프트 삭제 실행**: deletedAt 필드에 현재 시간 설정
5. **트랜잭션 처리**: MongoDB 트랜잭션으로 데이터 무결성 보장

### 계층적 권한 관리
**시공사 권한 (hierarchyStrength: 0)**:
- 모든 협력사 문서에 대한 삭제 권한
- 안전관리 총괄 책임자로서의 권한
- 원도급사로서의 하도급사 관리 권한

**협력사 권한 (hierarchyStrength: 1)**:
- 자신이 생성한 문서에 대한 삭제 권한만
- 다른 협력사 문서 접근 불가
- 시공사 승인이 필요한 중요 문서 제한

### 소프트 삭제 정책
- **하드 삭제 금지**: 법적 보존 의무에 따라 물리적 삭제 불가
- **논리적 삭제**: `deletedAt` 필드 설정으로 삭제 상태 마킹
- **복구 가능성**: 삭제된 문서는 시공사 권한으로 복구 가능
- **검색 제외**: 일반 검색 쿼리에서 삭제된 문서 자동 제외

### 협력사 문서 유형별 처리
지원하는 협력사 문서 유형:
- **위험성평가 문서** (RISK_ASSESSMENT): 협력사별 특화 위험 분석
- **TBM 문서** (TBM): 협력사 안전교육 기록
- **작업계획서** (WORK_PLAN): 협력사 전문공종별 작업 계획

## 한국 건설업계 법적 요구사항 (Korean Construction Legal Requirements)

### 건설산업기본법 (Framework Act on the Construction Industry)
- **하도급법 준수**: 협력사와의 계약 관계 투명성 유지
- **안전책임 분담**: 원도급사와 하도급사 간 안전책임 명확화
- **문서 공유**: 협력사 안전관리 문서의 원도급사 공유 의무

### 산업안전보건법 (KOSHA - Korea Occupational Safety and Health Agency)
- **협력사 안전관리**: 원도급사의 협력사 안전관리 의무
- **위험성평가 연대책임**: 협력사 위험성평가에 대한 원도급사 검토 의무
- **교육 기록 관리**: 협력사 안전교육 이수 현황 관리 의무
- **사고 책임**: 협력사 작업 중 사고 발생 시 연대책임

### 하도급거래 공정화에 관한 법률 (Subcontract Act)
- **서면계약 의무**: 모든 하도급 계약의 서면 체결 및 보관
- **대금지급 보장**: 협력사 작업 완료 후 대금지급 의무
- **부당행위 금지**: 협력사에 대한 부당한 업무처리 금지

### 개인정보보호법 (Personal Information Protection Act)
- **협력사 근로자 정보**: 협력사 소속 근로자 개인정보 보호
- **정보 공유 동의**: 원도급사와 협력사 간 개인정보 공유 동의
- **제3자 제공 제한**: 협력사 정보의 무단 제3자 제공 금지

## 기술적 구현 세부사항 (Technical Implementation Details)

### 계층적 권한 검증 시스템
- **RoleGuardDTOFactory**: 동적 권한 검증 규칙 생성
- **다중 엔티티 권한**: Contractor와 PartnerCompany 동시 검증
- **우선순위 기반**: hierarchyStrength를 통한 권한 우선순위 적용
- **컨텍스트 인식**: 요청 경로에 따른 동적 권한 검증

### 데이터베이스 연산 최적화
- **복합 인덱스**: partnerCompanyId, deletedAt 복합 인덱스
- **조인 최적화**: 협력사-시공사 관계 조회 최적화
- **캐시 전략**: 자주 접근하는 협력사 정보 캐싱
- **샤딩 준비**: 협력사별 문서 분산 저장 아키텍처

### 성능 고려사항
- **권한 캐싱**: 계층적 권한 정보 Redis 캐싱
- **배치 처리**: 대량 협력사 문서 일괄 처리 지원
- **비동기 처리**: 삭제 후 관련 시스템 알림 비동기 처리
- **로드 밸런싱**: 협력사별 요청 분산 처리

### 보안 강화 조치
- **교차 참조 검증**: 협력사-문서 소유권 이중 검증
- **감사 추적**: 모든 협력사 문서 삭제 상세 로깅
- **비정상 패턴 탐지**: 비정상적인 협력사 문서 삭제 패턴 탐지
- **격리 처리**: 의심스러운 협력사 계정 격리 기능

## 사용 예시 (Usage Examples)

### 시공사에서 협력사 문서 삭제
```bash
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/87654321-4321-8765-2109-987654321098/risk-assessments/65f8b2c3d4e5f6a7b8c9d0e1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### 협력사에서 자체 문서 삭제
```bash
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/partner-companies/87654321-4321-8765-2109-987654321098/risk-assessments/65f8b2c3d4e5f6a7b8c9d0e1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### JavaScript (React) 예시
```javascript
const deletePartnerCompanyDocument = async (
  partnerCompanyUUID, 
  riskAssessmentId, 
  accessToken,
  userRole = 'CONTRACTOR'
) => {
  try {
    const response = await fetch(
      `https://api.hongtong.co.kr/v1/documents/partner-companies/${partnerCompanyUUID}/risk-assessments/${riskAssessmentId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-User-Role': userRole
        }
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorData.message}`);
    }

    const deletedDocument = await response.json();
    
    // 사용자 역할에 따른 알림 처리
    if (userRole === 'CONTRACTOR') {
      console.log('원도급사 권한으로 협력사 문서 삭제 완료:', deletedDocument);
    } else {
      console.log('협력사 자체 문서 삭제 완료:', deletedDocument);
    }
    
    return deletedDocument;
  } catch (error) {
    console.error('협력사 문서 삭제 중 오류 발생:', error);
    throw error;
  }
};

// 원도급사에서 협력사 문서 삭제
deletePartnerCompanyDocument(
  '87654321-4321-8765-2109-987654321098',
  '65f8b2c3d4e5f6a7b8c9d0e1',
  'contractor-access-token',
  'CONTRACTOR'
);

// 협력사에서 자체 문서 삭제
deletePartnerCompanyDocument(
  '87654321-4321-8765-2109-987654321098',
  '65f8b2c3d4e5f6a7b8c9d0e1',
  'partner-company-access-token',
  'PARTNER_COMPANY'
);
```

### Python (협력사 관리 시스템) 예시
```python
import requests
import json
from typing import Dict, Any, Literal
from enum import Enum

class UserRole(Enum):
    CONTRACTOR = "CONTRACTOR"
    PARTNER_COMPANY = "PARTNER_COMPANY"

class PartnerCompanyDocumentManager:
    """협력사 문서 관리 클래스"""
    
    def __init__(self, base_url: str = "https://api.hongtong.co.kr/v1"):
        self.base_url = base_url
    
    def delete_risk_assessment(
        self,
        partner_company_uuid: str,
        risk_assessment_id: str,
        access_token: str,
        user_role: UserRole = UserRole.PARTNER_COMPANY
    ) -> Dict[Any, Any]:
        """
        협력사 위험성평가 문서 삭제
        
        Args:
            partner_company_uuid: 협력사 UUID
            risk_assessment_id: 위험성평가 문서 ID
            access_token: JWT 토큰
            user_role: 사용자 역할 (CONTRACTOR/PARTNER_COMPANY)
            
        Returns:
            삭제된 문서 정보
            
        Raises:
            requests.HTTPError: HTTP 오류 발생 시
            PermissionError: 권한 부족 시
        """
        
        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json',
            'X-User-Role': user_role.value
        }
        
        url = f"{self.base_url}/documents/partner-companies/{partner_company_uuid}/risk-assessments/{risk_assessment_id}"
        
        try:
            response = requests.delete(url, headers=headers, timeout=30)
            response.raise_for_status()
            
            deleted_document = response.json()
            
            # 삭제 후 로깅
            self._log_deletion(
                partner_company_uuid=partner_company_uuid,
                document_id=risk_assessment_id,
                user_role=user_role,
                deleted_document=deleted_document
            )
            
            return deleted_document
        
        except requests.exceptions.Timeout:
            raise Exception("요청 시간이 초과되었습니다")
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 400:
                raise Exception("잘못된 요청: 문서를 찾을 수 없거나 이미 삭제되었습니다")
            elif e.response.status_code == 401:
                raise Exception("인증이 필요합니다")
            elif e.response.status_code == 403:
                raise PermissionError(f"권한 부족: {user_role.value} 역할로는 이 작업을 수행할 수 없습니다")
            elif e.response.status_code == 404:
                raise Exception("협력사 또는 문서를 찾을 수 없습니다")
            else:
                raise Exception(f"서버 오류: {e.response.status_code}")
    
    def _log_deletion(self, partner_company_uuid: str, document_id: str, user_role: UserRole, deleted_document: Dict):
        """삭제 작업 로깅"""
        log_data = {
            'action': 'PARTNER_COMPANY_DOCUMENT_DELETION',
            'partner_company_uuid': partner_company_uuid,
            'document_id': document_id,
            'user_role': user_role.value,
            'document_type': deleted_document.get('documentType'),
            'deleted_at': deleted_document.get('deletedAt'),
            'timestamp': deleted_document.get('deletedAt')
        }
        print(f"협력사 문서 삭제 로그: {json.dumps(log_data, ensure_ascii=False, indent=2)}")

# 사용 예시
manager = PartnerCompanyDocumentManager()

# 원도급사에서 협력사 문서 삭제
try:
    deleted_doc = manager.delete_risk_assessment(
        partner_company_uuid="87654321-4321-8765-2109-987654321098",
        risk_assessment_id="65f8b2c3d4e5f6a7b8c9d0e1",
        access_token="contractor-access-token",
        user_role=UserRole.CONTRACTOR
    )
    print("원도급사 권한으로 협력사 문서 삭제 완료:", deleted_doc['title'])
except PermissionError as e:
    print(f"권한 오류: {e}")
except Exception as e:
    print(f"삭제 실패: {e}")

# 협력사에서 자체 문서 삭제
try:
    deleted_doc = manager.delete_risk_assessment(
        partner_company_uuid="87654321-4321-8765-2109-987654321098",
        risk_assessment_id="65f8b2c3d4e5f6a7b8c9d0e1",
        access_token="partner-company-access-token",
        user_role=UserRole.PARTNER_COMPANY
    )
    print("협력사 자체 문서 삭제 완료:", deleted_doc['title'])
except PermissionError as e:
    print(f"권한 오류: {e}")
except Exception as e:
    print(f"삭제 실패: {e}")
```

## 관련 API 엔드포인트 (Related API Endpoints)

### 협력사 문서 생명주기 관련
- `POST /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments` - 협력사 위험성평가 문서 생성
- `GET /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:riskAssessmentId` - 협력사 위험성평가 문서 조회
- `PUT /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:riskAssessmentId` - 협력사 위험성평가 문서 수정

### 시공사-협력사 관계 관리
- `GET /v1/contractors/:contractorUUID/partner-companies` - 시공사 협력사 목록 조회
- `POST /v1/contractors/:contractorUUID/partner-companies/:partnerCompanyUUID/contracts` - 협력사 계약 체결
- `GET /v1/partner-companies/:partnerCompanyUUID/contractors` - 협력사 계약 시공사 목록

### 계층적 권한 관리
- `GET /v1/partner-companies/:partnerCompanyUUID/users` - 협력사 사용자 목록 조회
- `POST /v1/partner-companies/:partnerCompanyUUID/users/:userUUID/roles` - 협력사 사용자 권한 부여
- `GET /v1/contractors/:contractorUUID/partner-companies/:partnerCompanyUUID/permissions` - 시공사-협력사 권한 관계 조회

### 안전관리 통합 현황
- `GET /v1/safety-management/contractors/:contractorUUID/partner-companies/documents` - 시공사 소속 모든 협력사 문서 현황
- `GET /v1/safety-management/partner-companies/:partnerCompanyUUID/compliance-status` - 협력사 안전관리 준수 현황

## 모니터링 및 알림 (Monitoring and Alerts)

### 협력사 관련 핵심 메트릭 (Key Metrics)
- **협력사별 삭제율**: 협력사별 문서 삭제 빈도 분석
- **계층적 권한 사용률**: 시공사 vs 협력사 삭제 요청 비율
- **문서 유형별 삭제 패턴**: 위험성평가, TBM, 작업계획서별 삭제 추이
- **승인 소요 시간**: 시공사 승인이 필요한 삭제 요청 처리 시간

### 특별 알림 조건 (Special Alert Conditions)
- **대량 협력사 문서 삭제**: 1시간 내 특정 협력사 문서 50건 이상 삭제
- **시공사 권한 남용**: 시공사가 협력사 문서를 과도하게 삭제하는 경우
- **법적 보존기간 위반**: 보존기간 내 중요 문서 삭제 시도
- **협력사 계약 종료 전 문서 정리**: 계약 만료 임박 협력사의 문서 삭제 급증

### 대시보드 구성
- **협력사 관리 현황**: 활성 협력사 수, 문서 보유 현황
- **안전관리 준수율**: 협력사별 법정 문서 구비율
- **계층적 권한 활동**: 시공사-협력사 간 권한 사용 패턴
- **문서 생명주기**: 협력사 문서의 생성-수정-삭제 주기 분석

## 문제 해결 가이드 (Troubleshooting Guide)

### 협력사 특화 문제

#### 1. 계층적 권한 오류
**현상**: "해당 작업을 수행할 권한이 없습니다" 오류
**원인**:
- 협력사가 다른 협력사 문서에 접근 시도
- 시공사 소속이 아닌 사용자의 협력사 문서 삭제 시도
- 권한 계층 설정 오류

**해결책**:
- 사용자 소속 확인 (GET /v1/users/me/organizations)
- 협력사-시공사 관계 검증 (GET /v1/partner-companies/{uuid}/contractors)
- 권한 매트릭스 재확인

#### 2. 협력사 계약 상태 문제
**현상**: 문서 삭제는 성공하지만 관련 비즈니스 로직 오류
**원인**:
- 계약 만료된 협력사의 문서 삭제
- 분쟁 중인 협력사 문서 처리
- 정산 미완료 상태의 협력사

**해결책**:
- 협력사 계약 상태 확인
- 법무팀 승인 후 삭제 진행
- 정산 완료 후 문서 정리

#### 3. 원도급사 책임 범위 문제
**현상**: 시공사가 협력사 문서 삭제 후 법적 문제 발생
**원인**:
- 하도급법상 서류 보존 의무 위반
- 안전사고 발생 후 증거 문서 삭제
- 감사 대상 문서의 성급한 삭제

**해결책**:
- 법무팀 사전 검토 의무화
- 중요 문서 삭제 승인 프로세스 강화
- 삭제 전 백업 및 아카이브 처리

## 협력사 안전관리 통합 프로세스 (Integrated Safety Management Process)

### 1단계: 문서 검토 및 승인
- **협력사 자체 검토**: 내부 안전관리자 1차 검토
- **시공사 승인**: 원도급사 안전관리자 2차 승인
- **법적 검토**: 필요시 법무팀 3차 검토
- **최종 삭제**: 모든 승인 완료 후 삭제 실행

### 2단계: 삭제 후 후속 조치
- **관련 시스템 연동**: ERP, 안전관리시스템 데이터 동기화
- **보험 처리**: 안전관리 이행 증빙 자료 업데이트
- **감사 준비**: 삭제 사유서 작성 및 보관
- **이해관계자 알림**: 관련 부서 및 협력사 담당자 알림

### 3단계: 품질 보증
- **삭제 결과 검증**: 관련 데이터 무결성 확인
- **백업 확인**: 법정 보존 의무 문서 아카이브 확인
- **접근 권한 갱신**: 삭제된 문서 관련 권한 정리
- **모니터링 설정**: 유사 문서 관리 강화 모니터링

## 변경 이력 (Change History)

### v1.0.0 (2024-03-20)
- 초기 협력사 문서 삭제 API 구현
- 기본 계층적 권한 시스템 적용
- 소프트 삭제 정책 구현

### v1.1.0 (2024-04-15)
- 계층적 권한 검증 로직 강화
- 협력사-시공사 관계 검증 추가
- 성능 최적화 및 캐싱 전략 적용

### v1.2.0 (2024-05-20)
- 하도급법 준수 강화 조치 적용
- 협력사 안전관리 통합 프로세스 구현
- 감사 추적 기능 확대

### v1.3.0 (2024-07-10)
- 대량 삭제 방지 로직 추가
- 비정상 패턴 탐지 시스템 구축
- 협력사 관리 대시보드 연동

---

**문서 버전**: 1.0
**최종 업데이트**: 2024-08-31
**작성자**: API 문서화팀
**리뷰어**: 개발팀, 법무팀, 안전관리팀