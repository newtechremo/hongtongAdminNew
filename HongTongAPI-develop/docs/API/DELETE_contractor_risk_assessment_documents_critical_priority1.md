# DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId - 시공사 위험성평가 문서 삭제 API

## 개요 (Overview)

**엔드포인트**: `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId`
**버전**: v1
**분류**: CRITICAL - Priority 1 문서관리 DELETE API
**도메인**: documents-contractors
**담당 컨트롤러**: DocumentsContractorsController
**서비스 메서드**: DocumentsService.softRemoveRiskAssessmentDocument

### 비즈니스 목적
시공사의 위험성평가, TBM, 작업계획서 문서를 안전하게 소프트 삭제하는 핵심 API입니다. 건설 현장에서 법적 의무사항인 위험성평가 문서의 생명주기를 관리하며, KOSHA 산업안전보건법에 따른 문서 보존 의무를 준수합니다.

## 요청 명세 (Request Specification)

### HTTP 메서드 및 경로
```http
DELETE /v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}
```

### 경로 매개변수 (Path Parameters)
| 매개변수 | 타입 | 필수여부 | 설명 |
|---------|------|---------|------|
| `contractorUUID` | `string (UUID v4)` | 필수 | 삭제될 문서를 소유한 시공사의 고유 식별자 |
| `riskAssessmentId` | `string (MongoId)` | 필수 | 삭제될 위험성평가 문서의 MongoDB ObjectId |

### 인증 요구사항 (Authentication Requirements)
- **인증 방식**: Bearer Token (JWT)
- **필수 헤더**: `Authorization: Bearer <access_token>`
- **인증 가드**: JWTUserGuard

### 권한 요구사항 (Authorization Requirements)
**접근 가능한 역할**:
- `OWNER`: 시공사 소유자
- `CO_OWNER`: 시공사 공동소유자  
- `MANAGER`: 시공사 관리자

**권한 검증 로직**:
- RoleGuard를 통한 역할 기반 접근 제어
- 요청자는 해당 시공사(contractorUUID)에 대한 적절한 권한을 보유해야 함
- 계층적 권한 강도: 0 (모든 지정된 역할이 동등한 권한)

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
  "contractorId": "87654321-4321-8765-2109-987654321098",
  "title": "건축공사 위험성평가",
  "status": "CONFIRMED",
  "createdAt": "2024-03-20T09:00:00.000Z",
  "updatedAt": "2024-03-20T15:30:00.000Z",
  "deletedAt": "2024-03-20T15:30:00.000Z",
  "version": 1,
  "approvalStatus": "APPROVED",
  "legalComplianceStatus": "COMPLIANT"
}
```

### 오류 응답 (Error Responses)

#### 400 Bad Request - 잘못된 요청
```json
{
  "statusCode": 400,
  "message": "잘못된 요청: not found document by document _id",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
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
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 403 Forbidden - 권한 부족
```json
{
  "statusCode": 403,
  "message": "해당 작업을 수행할 권한이 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 404 Not Found - 리소스 없음
```json
{
  "statusCode": 404,
  "message": "시공사 또는 문서를 찾을 수 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 409 Conflict - 상태 충돌
```json
{
  "statusCode": 409,
  "message": "문서 상태 충돌로 인해 삭제할 수 없습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 408 Request Timeout - 요청 시간 초과
```json
{
  "statusCode": 408,
  "message": "요청 처리 시간이 초과되었습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 429 Too Many Requests - 요청 한도 초과
```json
{
  "statusCode": 429,
  "message": "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 500 Internal Server Error - 서버 오류
```json
{
  "statusCode": 500,
  "message": "내부 서버 오류가 발생했습니다",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

#### 503 Service Unavailable - 서비스 일시 장애
```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "timestamp": "2024-03-20T15:30:00.000Z",
  "path": "/v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}"
}
```

## 비즈니스 로직 (Business Logic)

### 문서 삭제 프로세스
1. **문서 존재 확인**: 지정된 riskAssessmentId로 문서 검색
2. **삭제 상태 검증**: 이미 삭제된 문서(deletedAt 존재) 체크
3. **소프트 삭제 실행**: deletedAt 필드에 현재 시간 설정
4. **트랜잭션 처리**: MongoDB 트랜잭션으로 데이터 무결성 보장

### 소프트 삭제 정책
- **하드 삭제 금지**: 법적 보존 의무에 따라 물리적 삭제 불가
- **논리적 삭제**: `deletedAt` 필드 설정으로 삭제 상태 마킹
- **복구 가능성**: 삭제된 문서는 관리자 권한으로 복구 가능
- **검색 제외**: 일반 검색 쿼리에서 삭제된 문서 자동 제외

### 문서 유형별 처리
지원하는 문서 유형:
- **위험성평가 문서** (RISK_ASSESSMENT): 산업안전보건법 필수 문서
- **TBM 문서** (TBM): Tool Box Meeting 안전교육 문서
- **작업계획서** (WORK_PLAN): 건설기술진흥법 필수 문서

## 한국 건설업계 법적 요구사항 (Korean Construction Legal Requirements)

### 산업안전보건법 (KOSHA - Korea Occupational Safety and Health Agency)
- **문서 보존 의무**: 위험성평가 문서 3년 이상 보관 의무
- **정기 갱신**: 연 1회 이상 위험성평가 재실시 및 문서 갱신
- **감사 대응**: 노동부 감독관 감사 시 문서 제출 의무
- **법적 책임**: 문서 미비 시 과태료 및 영업정지 처분 가능

### 건설기술진흥법 (Construction Technology Promotion Act)
- **작업계획서 제출**: 건설공사 착공 전 의무 제출
- **변경 관리**: 공법 변경 시 계획서 수정 및 재제출
- **완공 검증**: 계획서 대비 실제 시공 결과 검증 의무

### 전자문서법 (Electronic Document Act)
- **무결성 보장**: 전자문서의 위변조 방지 조치
- **접근 제어**: 권한자만 문서 수정/삭제 가능
- **감사 추적**: 모든 문서 변경 이력 기록 의무

### 개인정보보호법 (Personal Information Protection Act)
- **개인정보 처리**: 작업자 정보 포함 문서의 안전한 관리
- **동의 관리**: 개인정보 수집/이용 동의 현황 추적
- **정보 제공**: 개인정보 처리 현황 투명한 공개

## 기술적 구현 세부사항 (Technical Implementation Details)

### 데이터베이스 연산
- **컬렉션**: `riskAssessmentDocuments` (MongoDB)
- **인덱스 활용**: `_id`, `deletedAt` 복합 인덱스로 성능 최적화
- **트랜잭션**: `executeOperationWithTransaction` 래퍼 활용
- **세션 관리**: MongoDB ClientSession으로 ACID 속성 보장

### 성능 고려사항
- **쿼리 최적화**: `findOneAndUpdate` 단일 연산으로 원자성 보장
- **인덱스 전략**: 삭제되지 않은 문서 조회 최적화
- **메모리 관리**: 대용량 문서 처리 시 스트리밍 방식 활용
- **캐시 무효화**: 삭제 후 관련 캐시 자동 갱신

### 오류 처리 및 복구
- **재시도 로직**: 네트워크 오류 시 자동 재시도 (최대 3회)
- **롤백 처리**: 트랜잭션 실패 시 자동 롤백
- **로깅**: 모든 삭제 작업 상세 로깅 (시간, 사용자, 사유)
- **알림**: 중요 문서 삭제 시 관리자 자동 알림

### 보안 강화 조치
- **권한 검증**: 다단계 권한 체크 (인증 → 인가 → 리소스 소유권)
- **감사 로깅**: 모든 삭제 시도 기록 (성공/실패 무관)
- **IP 추적**: 요청자 IP 주소 및 위치 정보 기록
- **비정상 패턴 탐지**: 단시간 대량 삭제 시도 차단

## 사용 예시 (Usage Examples)

### 성공적인 삭제 요청
```bash
curl -X DELETE \
  'https://api.hongtong.co.kr/v1/documents/contractors/12345678-1234-5678-9012-123456789012/risk-assessments/65f8b2c3d4e5f6a7b8c9d0e1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

### JavaScript (Fetch API) 예시
```javascript
const deleteDocument = async (contractorUUID, riskAssessmentId, accessToken) => {
  try {
    const response = await fetch(
      `https://api.hongtong.co.kr/v1/documents/contractors/${contractorUUID}/risk-assessments/${riskAssessmentId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const deletedDocument = await response.json();
    console.log('Document deleted successfully:', deletedDocument);
    return deletedDocument;
  } catch (error) {
    console.error('Error deleting document:', error);
    throw error;
  }
};

// 사용 예시
deleteDocument(
  '12345678-1234-5678-9012-123456789012', 
  '65f8b2c3d4e5f6a7b8c9d0e1',
  'your-access-token'
);
```

### Python 예시
```python
import requests
import json
from typing import Dict, Any

def delete_contractor_risk_assessment(
    contractor_uuid: str,
    risk_assessment_id: str,
    access_token: str,
    base_url: str = "https://api.hongtong.co.kr/v1"
) -> Dict[Any, Any]:
    """
    시공사 위험성평가 문서 삭제
    
    Args:
        contractor_uuid: 시공사 UUID
        risk_assessment_id: 위험성평가 문서 ID
        access_token: JWT 토큰
        base_url: API 베이스 URL
        
    Returns:
        삭제된 문서 정보
        
    Raises:
        requests.HTTPError: HTTP 오류 발생 시
    """
    
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json'
    }
    
    url = f"{base_url}/documents/contractors/{contractor_uuid}/risk-assessments/{risk_assessment_id}"
    
    try:
        response = requests.delete(url, headers=headers, timeout=30)
        response.raise_for_status()
        
        return response.json()
    
    except requests.exceptions.Timeout:
        raise Exception("요청 시간이 초과되었습니다")
    except requests.exceptions.HTTPError as e:
        if e.response.status_code == 400:
            raise Exception("잘못된 요청: 문서를 찾을 수 없거나 이미 삭제되었습니다")
        elif e.response.status_code == 401:
            raise Exception("인증이 필요합니다")
        elif e.response.status_code == 403:
            raise Exception("해당 작업을 수행할 권한이 없습니다")
        elif e.response.status_code == 404:
            raise Exception("시공사 또는 문서를 찾을 수 없습니다")
        else:
            raise Exception(f"서버 오류: {e.response.status_code}")

# 사용 예시
try:
    deleted_doc = delete_contractor_risk_assessment(
        contractor_uuid="12345678-1234-5678-9012-123456789012",
        risk_assessment_id="65f8b2c3d4e5f6a7b8c9d0e1",
        access_token="your-access-token"
    )
    print("문서가 성공적으로 삭제되었습니다:", deleted_doc)
except Exception as e:
    print(f"오류 발생: {e}")
```

## 관련 API 엔드포인트 (Related API Endpoints)

### 문서 생명주기 관련
- `POST /v1/documents/contractors/:contractorUUID/risk-assessments` - 위험성평가 문서 생성
- `GET /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId` - 위험성평가 문서 조회
- `PUT /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId` - 위험성평가 문서 수정

### 권한 관리 관련
- `GET /v1/contractors/:contractorUUID/users` - 시공사 사용자 목록 조회
- `POST /v1/contractors/:contractorUUID/users/:userUUID/roles` - 사용자 권한 부여
- `DELETE /v1/contractors/:contractorUUID/users/:userUUID/roles` - 사용자 권한 제거

### 감사 추적 관련
- `GET /v1/audit-logs/documents/:documentId` - 문서 변경 이력 조회
- `GET /v1/audit-logs/users/:userUUID/actions` - 사용자 활동 이력 조회

## 모니터링 및 알림 (Monitoring and Alerts)

### 핵심 메트릭 (Key Metrics)
- **삭제 성공률**: 전체 요청 대비 성공 비율 (목표: 99.5%)
- **평균 응답 시간**: API 응답 속도 (목표: < 500ms)
- **오류율**: HTTP 4xx, 5xx 오류 비율 (목표: < 1%)
- **동시 요청 처리량**: 초당 처리 가능한 요청 수

### 알림 조건 (Alert Conditions)
- **높은 오류율**: 5분간 오류율 5% 초과 시
- **응답 지연**: 평균 응답 시간 2초 초과 시
- **대량 삭제**: 1시간 내 100건 이상 삭제 시
- **권한 위반**: 무권한 삭제 시도 10회 이상 시

### 대시보드 구성
- **실시간 요청량**: 시간별/일별 삭제 요청 추이
- **성공/실패 현황**: 응답 코드별 요청 분포
- **사용자별 통계**: 시공사별 문서 삭제 패턴 분석
- **법적 준수 현황**: 문서 보존 정책 준수율

## 문제 해결 가이드 (Troubleshooting Guide)

### 자주 발생하는 문제

#### 1. "not found document by document _id" 오류
**원인**:
- 잘못된 ObjectId 형식
- 이미 삭제된 문서
- 존재하지 않는 문서 ID

**해결책**:
- ObjectId 형식 검증 (24자리 16진수)
- 삭제 상태 확인 후 재요청
- 문서 존재 여부 선행 확인

#### 2. 권한 부족 오류 (403 Forbidden)
**원인**:
- 적절한 역할 미보유 (OWNER, CO_OWNER, MANAGER 아님)
- 다른 시공사 문서에 대한 접근 시도
- 토큰 만료 또는 무효

**해결책**:
- 사용자 역할 확인 및 적절한 권한 부여
- contractorUUID와 사용자 소속 일치 확인
- 토큰 갱신 후 재요청

#### 3. 트랜잭션 타임아웃 오류
**원인**:
- 대용량 문서 처리 지연
- 동시 접근으로 인한 락 대기
- 네트워크 지연

**해결책**:
- 요청 재시도 (지수 백오프 적용)
- 피크 시간대 회피하여 재요청
- 기술 지원팀 문의

#### 4. 법적 보존 의무 위반 경고
**원인**:
- 보존 기간 내 중요 문서 삭제 시도
- 감사 진행 중 문서 삭제
- 법정 분쟁 관련 문서 삭제

**해결책**:
- 법무팀 승인 후 삭제 진행
- 대체 문서 준비 후 삭제
- 감사 종료 후 재시도

### 응급 상황 대응

#### 시스템 장애 시
1. **서비스 상태 확인**: https://status.hongtong.co.kr
2. **기술 지원팀 연락**: support@hongtong.co.kr
3. **대체 방안 준비**: 수동 프로세스 전환
4. **이해관계자 알림**: 장애 상황 공지

#### 보안 사고 시
1. **즉시 보고**: security@hongtong.co.kr
2. **계정 잠금**: 의심스러운 활동 계정 차단
3. **로그 보존**: 관련 로그 백업 및 보존
4. **복구 계획**: 데이터 복구 및 보안 강화 방안 수립

## 변경 이력 (Change History)

### v1.0.0 (2024-03-20)
- 초기 API 구현
- 기본 소프트 삭제 기능 구현
- JWT 인증 및 역할 기반 권한 제어 적용

### v1.1.0 (2024-04-15)
- 트랜잭션 처리 강화
- 오류 처리 개선
- 성능 최적화 적용

### v1.2.0 (2024-05-20)
- 법적 준수 강화 조치 적용
- 감사 로깅 기능 추가
- 보안 강화 조치 구현

---

**문서 버전**: 1.0
**최종 업데이트**: 2024-08-31
**작성자**: API 문서화팀
**리뷰어**: 개발팀, 법무팀, 보안팀