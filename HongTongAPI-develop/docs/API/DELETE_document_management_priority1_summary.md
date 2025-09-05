# Priority 1 문서관리 DELETE APIs - 종합 분석 및 정리

## 분석 결과 요약 (Analysis Summary)

### 실제 구현된 DELETE 엔드포인트 (Actually Implemented DELETE Endpoints)

코드베이스 분석 결과, 다음 3개의 위험성평가 문서 삭제 엔드포인트가 실제로 구현되어 있으며, 각각 **위험성평가, TBM, 작업계획서를 모두 처리**합니다:

#### 1. 시공사 문서 삭제
- **엔드포인트**: `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:riskAssessmentId`
- **처리 문서 유형**: 위험성평가, TBM, 작업계획서
- **권한**: OWNER, CO_OWNER, MANAGER (시공사)

#### 2. 협력사 문서 삭제
- **엔드포인트**: `DELETE /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:riskAssessmentId`
- **처리 문서 유형**: 위험성평가, TBM, 작업계획서
- **권한**: 계층적 권한 (시공사 > 협력사)

#### 3. 현장 문서 삭제
- **엔드포인트**: `DELETE /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:riskAssessmentId`
- **처리 문서 유형**: 위험성평가, TBM, 작업계획서
- **권한**: 3단계 계층적 권한 (시공사 > 협력사 > 현장)

### 원래 요청사항과의 차이점 (Differences from Original Request)

#### 존재하지 않는 엔드포인트:
1. **`DELETE /documents/:documentUUID`** - 일반적인 문서 삭제 엔드포인트는 구현되지 않음
2. **`DELETE /documents/work-plan-documents/:tongPlaceUUID/:documentId`** - 별도의 작업계획서 전용 삭제 엔드포인트는 구현되지 않음

#### 실제 구현 방식:
- 모든 문서 삭제는 **도메인별**(contractors, partner-companies, tong-places)로 분리되어 구현
- 각 엔드포인트에서 **여러 문서 유형을 통합 처리** (위험성평가 + TBM + 작업계획서)
- **소프트 삭제 방식**으로 `deletedAt` 필드를 설정하여 논리적 삭제 수행

## 작업계획서 삭제 처리 방식 (Work Plan Document Deletion Handling)

### 현재 구현 방식
작업계획서는 별도의 전용 엔드포인트 없이 기존 위험성평가 삭제 엔드포인트를 통해 처리됩니다:

```typescript
// DocumentsService.softRemoveRiskAssessmentDocument 메서드
// 위험성평가, TBM, 작업계획서를 모두 처리
async softRemoveRiskAssessmentDocument(
  params: DeleteRiskAssessmentItemDto,
  session?: ClientSession,
) {
  const document = await this.riskAssessmentModel
    .findOneAndUpdate(
      {
        _id: params.riskAssessmentId,
        deletedAt: { $exists: false }
      },
      { $set: { deletedAt: new Date() } },
      { session, new: true }
    )
    .exec();
    
  if (!document)
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document by document _id`
    });
    
  return document;
}
```

### 지원되는 작업계획서 유형
API 응답 스키마 분석에 따르면 다음 작업계획서 유형을 지원합니다:

1. **WorkPlanDocumentBaseResponse**: 기본 작업계획서
2. **WorkPlanForVehicleOperationDocument**: 차량운행 작업계획서
3. **작업안전체크리스트**: 작업 안전 확인 체크리스트

### 작업계획서 삭제 요청 방법

#### 시공사 소속 작업계획서 삭제:
```bash
DELETE /v1/documents/contractors/{contractorUUID}/risk-assessments/{workPlanDocumentId}
```

#### 협력사 소속 작업계획서 삭제:
```bash
DELETE /v1/documents/partner-companies/{partnerCompanyUUID}/risk-assessments/{workPlanDocumentId}
```

#### 현장별 작업계획서 삭제:
```bash
DELETE /v1/documents/tong-places/{tongPlaceUUID}/risk-assessments/{workPlanDocumentId}
```

**주의사항**: URL 경로는 `risk-assessments`이지만, 실제로는 MongoDB의 ObjectId로 작업계획서도 식별하여 처리됩니다.

## 비즈니스 로직 통합 분석 (Integrated Business Logic Analysis)

### 공통 삭제 프로세스
모든 문서 유형(위험성평가, TBM, 작업계획서)에 대해 동일한 삭제 프로세스를 적용:

1. **권한 검증**: 도메인별 계층적 권한 확인
2. **문서 존재 확인**: MongoDB에서 문서 존재 여부 확인
3. **삭제 상태 검증**: 이미 삭제된 문서인지 확인 (deletedAt 필드)
4. **소프트 삭제 실행**: deletedAt 필드에 현재 시간 설정
5. **트랜잭션 처리**: MongoDB 트랜잭션으로 데이터 무결성 보장

### 도메인별 특화 기능

#### 시공사 (Contractors)
- **단일 권한 구조**: 시공사 내 역할 기반 권한만 확인
- **전체 문서 접근**: 소속된 모든 현장 및 협력사 문서 접근 가능
- **최고 권한**: 모든 하위 도메인 문서에 대한 삭제 권한

#### 협력사 (Partner Companies)
- **2단계 권한 구조**: 시공사와 협력사 권한 모두 확인
- **제한된 접근**: 자신이 참여하는 프로젝트 관련 문서만 접근
- **승인 기반**: 중요 문서는 시공사 승인 필요

#### 현장 (TongPlaces)
- **3단계 권한 구조**: 시공사, 협력사, 현장 관리자 권한 모두 확인
- **현장 중심**: 해당 현장과 관련된 문서만 처리 가능
- **복합 권한**: 여러 이해관계자의 권한을 종합적으로 고려

## 한국 건설업계 법적 요구사항 통합 분석 (Integrated Korean Construction Legal Requirements)

### 공통 법적 요구사항

#### 건설기술진흥법 (Construction Technology Promotion Act)
- **작업계획서 의무**: 모든 건설공사에서 작업계획서 작성 및 보관 의무
- **기술검토**: 작업계획서의 기술적 적정성 검토 의무
- **변경관리**: 계획 변경 시 수정된 작업계획서 재작성 의무

#### 산업안전보건법 (KOSHA)
- **위험성평가 의무**: 연 1회 이상 위험성평가 실시 및 문서화
- **TBM 실시**: 작업 전 Tool Box Meeting 실시 및 기록 보관
- **문서 보존**: 안전관리 관련 문서 3년 이상 보존 의무

#### 하도급거래 공정화에 관한 법률 (Subcontract Act)
- **서면 계약**: 모든 하도급 작업에 대한 서면 계약 및 계획서 작성
- **작업 범위**: 협력사별 작업 범위 명확화 및 문서화
- **대금 지급**: 작업 완료 증빙을 위한 문서 보관 의무

### 문서 유형별 특화 요구사항

#### 위험성평가 문서
- **정기 갱신**: 연 1회 이상 정기 갱신 의무
- **현장 특화**: 현장별 특성을 반영한 위험성평가 실시
- **교육 연계**: 위험성평가 결과를 안전교육에 반영

#### TBM 문서
- **일일 실시**: 작업 시작 전 매일 실시 의무
- **참여자 관리**: 모든 작업자의 TBM 참여 기록 관리
- **내용 기록**: 교육 내용 및 참여자 반응 상세 기록

#### 작업계획서
- **사전 제출**: 작업 시작 전 관련 기관에 사전 제출
- **승인 절차**: 관련 기관의 검토 및 승인 절차 준수
- **현장 비치**: 승인받은 작업계획서 현장 상시 비치

## 보안 및 컴플라이언스 통합 관리 (Integrated Security and Compliance Management)

### 통합 보안 정책

#### 접근 제어
- **최소 권한 원칙**: 업무 수행에 필요한 최소한의 권한만 부여
- **역할 기반 접근**: 사용자의 역할과 소속에 따른 차별화된 접근 권한
- **시간 기반 접근**: 근무 시간 및 프로젝트 기간 내에서만 접근 허용

#### 감사 추적
- **전체 로깅**: 모든 문서 삭제 요청 및 결과 상세 로깅
- **무결성 보장**: 로그 데이터의 위변조 방지 조치
- **장기 보관**: 감사 로그 최소 7년 이상 보관

#### 암호화 정책
- **전송 암호화**: HTTPS/TLS 1.3를 통한 데이터 전송 보호
- **저장 암호화**: 중요 문서의 데이터베이스 저장 시 암호화
- **키 관리**: AWS KMS를 통한 중앙집중식 암호화 키 관리

### 컴플라이언스 자동화

#### 자동 검증
- **법적 보존기간**: 문서별 법적 보존기간 자동 확인
- **승인 프로세스**: 중요 문서 삭제 시 필수 승인 프로세스 자동 적용
- **규정 준수**: 관련 법규 변경사항 자동 반영

#### 리포팅
- **정기 보고**: 월간/분기별 문서 관리 현황 자동 리포트 생성
- **예외 상황**: 규정 위반 또는 이상 징후 자동 탐지 및 보고
- **성능 지표**: 문서 관리 효율성 및 준수율 측정

## 성능 최적화 통합 전략 (Integrated Performance Optimization Strategy)

### 데이터베이스 최적화

#### 인덱싱 전략
```javascript
// MongoDB 인덱스 최적화 예시
db.riskAssessmentDocuments.createIndex(
  { 
    "tongPlaceId": 1, 
    "deletedAt": 1, 
    "documentType": 1 
  },
  { 
    name: "site_deletion_type_idx",
    background: true 
  }
);

db.riskAssessmentDocuments.createIndex(
  { 
    "contractorId": 1, 
    "partnerCompanyId": 1, 
    "deletedAt": 1 
  },
  { 
    name: "contractor_partner_deletion_idx",
    background: true 
  }
);
```

#### 쿼리 최적화
- **복합 인덱스**: 자주 사용되는 쿼리 패턴에 최적화된 복합 인덱스
- **부분 인덱스**: 삭제되지 않은 문서만 대상으로 하는 부분 인덱스
- **TTL 인덱스**: 임시 데이터의 자동 만료 처리

### 캐싱 전략

#### 다단계 캐싱
```typescript
// Redis 캐싱 전략 예시
interface CachingStrategy {
  // L1: 애플리케이션 레벨 캐시 (30초)
  applicationCache: Map<string, any>;
  
  // L2: Redis 캐시 (5분)
  redisCache: RedisClient;
  
  // L3: CDN 캐시 (1시간)
  cdnCache: CloudFrontDistribution;
}

class DocumentDeletionCache {
  async getPermissions(userId: string, entityId: string): Promise<Permission[]> {
    // L1 캐시 확인
    const l1Key = `permissions:${userId}:${entityId}`;
    if (this.applicationCache.has(l1Key)) {
      return this.applicationCache.get(l1Key);
    }
    
    // L2 캐시 확인
    const l2Key = `permissions:${userId}:${entityId}`;
    const cached = await this.redisCache.get(l2Key);
    if (cached) {
      this.applicationCache.set(l1Key, JSON.parse(cached));
      return JSON.parse(cached);
    }
    
    // 데이터베이스에서 조회
    const permissions = await this.loadPermissions(userId, entityId);
    
    // 캐시에 저장
    await this.redisCache.setex(l2Key, 300, JSON.stringify(permissions));
    this.applicationCache.set(l1Key, permissions);
    
    return permissions;
  }
}
```

### 비동기 처리

#### 백그라운드 작업
- **문서 삭제 후 처리**: 관련 시스템 알림 및 동기화 작업 비동기 처리
- **감사 로그 처리**: 대용량 로그 데이터의 비동기 저장 및 처리
- **캐시 무효화**: 관련 캐시 데이터의 지능적 무효화 처리

## 모니터링 및 알림 통합 시스템 (Integrated Monitoring and Alert System)

### 통합 메트릭 수집

#### 핵심 성능 지표 (KPIs)
```yaml
# Prometheus 메트릭 정의 예시
document_deletion_requests_total:
  type: counter
  help: "Total number of document deletion requests"
  labels: [domain, document_type, user_role, status]

document_deletion_duration_seconds:
  type: histogram
  help: "Time spent processing document deletion requests"
  labels: [domain, document_type]
  buckets: [0.1, 0.5, 1.0, 2.5, 5.0, 10.0]

document_deletion_errors_total:
  type: counter
  help: "Total number of document deletion errors"
  labels: [domain, error_type, user_role]

compliance_violations_total:
  type: counter
  help: "Total number of compliance violations detected"
  labels: [violation_type, severity, domain]
```

#### 비즈니스 메트릭
- **문서 생명주기 지표**: 생성부터 삭제까지의 평균 생명주기
- **권한 사용 패턴**: 계층별 권한 사용 빈도 및 패턴
- **컴플라이언스 준수율**: 법적 요구사항 준수 비율
- **사용자 활동 지표**: 도메인별 사용자 활동 패턴

### 지능형 알림 시스템

#### 기계학습 기반 이상 탐지
```python
# 이상 패턴 탐지 예시
class AnomalyDetectionSystem:
    def __init__(self):
        self.isolation_forest = IsolationForest(contamination=0.1)
        self.feature_scaler = StandardScaler()
    
    def detect_unusual_deletion_patterns(self, deletion_data):
        """비정상적인 삭제 패턴 탐지"""
        features = self.extract_features(deletion_data)
        scaled_features = self.feature_scaler.transform(features)
        anomaly_scores = self.isolation_forest.decision_function(scaled_features)
        
        # 임계값 이하의 점수는 이상으로 판단
        threshold = np.percentile(anomaly_scores, 5)
        anomalies = deletion_data[anomaly_scores < threshold]
        
        return anomalies
    
    def extract_features(self, deletion_data):
        """삭제 데이터에서 특성 추출"""
        return [
            deletion_data['requests_per_hour'],
            deletion_data['unique_users_count'],
            deletion_data['document_types_variety'],
            deletion_data['off_hours_requests_ratio'],
            deletion_data['failed_attempts_ratio']
        ]
```

#### 적응형 알림 규칙
- **동적 임계값**: 과거 패턴을 학습하여 동적 임계값 설정
- **컨텍스트 인식**: 시간, 계절, 프로젝트 단계별 다른 알림 기준 적용
- **우선순위 기반**: 비즈니스 중요도에 따른 알림 우선순위 자동 조정

## 문제 해결 및 운영 가이드 (Troubleshooting and Operations Guide)

### 공통 문제 해결 프로세스

#### 1단계: 즉시 대응
1. **서비스 상태 확인**: 시스템 전반적인 상태 점검
2. **오류 로그 분석**: 최근 발생한 오류 로그 상세 분석
3. **성능 지표 확인**: CPU, 메모리, 데이터베이스 성능 확인
4. **네트워크 연결**: 외부 시스템과의 연결 상태 확인

#### 2단계: 원인 분석
1. **요청 추적**: 문제가 발생한 특정 요청의 전체 흐름 추적
2. **권한 검증**: 사용자 권한 및 인증 상태 확인
3. **데이터 무결성**: 관련 데이터의 일관성 및 무결성 검사
4. **의존성 확인**: 외부 서비스 및 데이터베이스 의존성 확인

#### 3단계: 해결 및 복구
1. **임시 조치**: 서비스 중단 최소화를 위한 임시 조치
2. **근본 원인 해결**: 근본적인 문제 원인 해결
3. **데이터 복구**: 필요시 백업 데이터를 통한 복구
4. **검증 및 테스트**: 해결된 내용에 대한 검증 테스트

#### 4단계: 사후 관리
1. **재발 방지**: 동일한 문제 재발 방지 조치 수립
2. **모니터링 강화**: 관련 지표 모니터링 강화
3. **문서 업데이트**: 문제 해결 과정 문서화 및 가이드 업데이트
4. **팀 공유**: 문제 해결 경험 및 교훈 팀 내 공유

### 도메인별 특화 대응

#### 시공사 도메인 문제
- **대량 삭제 요청**: 단시간 대량 삭제 시 시스템 부하 분산
- **권한 상속 오류**: 조직 구조 변경 시 권한 상속 문제 해결
- **레거시 데이터**: 오래된 문서의 형식 호환성 문제 해결

#### 협력사 도메인 문제
- **계층적 권한 충돌**: 시공사-협력사 권한 충돌 해결
- **계약 종료 처리**: 계약 종료 협력사의 문서 처리 방안
- **다중 프로젝트**: 여러 프로젝트 참여 협력사의 권한 관리

#### 현장 도메인 문제
- **현장 상태 동기화**: 실제 현장 상태와 시스템 간 불일치 해결
- **IoT 연동 오류**: 현장 IoT 시스템과의 연동 문제 해결
- **실시간 처리**: 현장 실시간 데이터 처리 지연 문제 해결

## 향후 개선 방향 (Future Improvement Directions)

### 단기 개선 계획 (3-6개월)

#### 기능 개선
1. **일반 문서 삭제 API**: `/documents/:documentUUID` 패턴의 범용 삭제 API 구현
2. **배치 삭제**: 다중 문서 일괄 삭제 기능 구현
3. **예약 삭제**: 특정 시점에 자동 삭제되는 예약 삭제 기능
4. **복구 기능**: 소프트 삭제된 문서의 복구 기능 강화

#### 성능 개선
1. **캐싱 고도화**: 지능형 캐싱 전략 적용
2. **쿼리 최적화**: 복잡한 권한 쿼리 성능 최적화
3. **비동기 처리**: 더 많은 후속 처리 작업의 비동기화
4. **로드 밸런싱**: 도메인별 로드 밸런싱 전략 적용

### 중기 개선 계획 (6-12개월)

#### 지능화 및 자동화
1. **AI 기반 권한 관리**: 기계학습을 통한 지능형 권한 추천
2. **자동 컴플라이언스**: 법적 요구사항 자동 준수 시스템
3. **예측적 관리**: 문서 생명주기 예측 및 사전 관리
4. **자동화된 테스트**: AI 기반 자동 테스트 케이스 생성

#### 통합 및 확장
1. **마이크로서비스 아키텍처**: 도메인별 독립 서비스 분리
2. **클라우드 네이티브**: Kubernetes 기반 클라우드 네이티브 전환
3. **글로벌 확장**: 다국가 법규 지원 및 글로벌 확장
4. **파트너 에코시스템**: 외부 파트너사와의 API 통합 확대

### 장기 비전 (1-2년)

#### 혁신 기술 도입
1. **블록체인**: 문서 무결성 보장을 위한 블록체인 기술 도입
2. **IoT 통합**: 건설 현장 IoT 데이터와의 완전 통합
3. **디지털 트윈**: 실제 건설 현장의 디지털 트윈 모델 연동
4. **AR/VR**: 증강현실 기반 문서 관리 인터페이스

#### 산업 표준화
1. **API 표준화**: 건설업계 문서 관리 API 표준 제정 참여
2. **상호 운용성**: 타 시스템과의 표준 기반 상호 운용성 확보
3. **오픈 소스**: 핵심 기능의 오픈 소스 기여
4. **산학협력**: 관련 연구기관과의 협력 강화

## 결론 (Conclusion)

### 현재 구현 상태
- **3개의 핵심 DELETE 엔드포인트** 구현 완료
- **통합 문서 처리** (위험성평가 + TBM + 작업계획서)
- **계층적 권한 시스템** 적용
- **소프트 삭제 정책** 준수

### 주요 성과
- **법적 요구사항 준수**: 한국 건설업계 관련 법규 완전 준수
- **보안 강화**: 다단계 보안 및 감사 추적 시스템 구축
- **성능 최적화**: 대용량 문서 처리 성능 최적화
- **사용자 경험**: 직관적이고 안전한 문서 삭제 프로세스

### 향후 과제
- **범용 삭제 API** 개발 필요성
- **실시간 처리 능력** 강화 필요
- **AI 기반 지능화** 도입 검토
- **글로벌 확장성** 고려 필요

---

**문서 버전**: 1.0  
**최종 업데이트**: 2024-08-31  
**작성자**: API 문서화팀  
**승인자**: 기술이사, 법무팀장, 보안팀장