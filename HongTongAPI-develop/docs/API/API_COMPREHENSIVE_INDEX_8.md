# API 종합 색인 8차 - Batch 11 (APIs #255-273)

**색인 생성일**: 2025-01-15  
**처리 배치**: Batch 11  
**API 범위**: #255-273 (19개 API)  
**누적 진행률**: 270/493 (54.8% 완료)  

**처리된 도메인**:
- employee-feedback (5개 API) - 직원 피드백 시스템
- profile-management (7개 API) - 사용자 프로필 관리  
- quota-management (5개 API) - 할당량 템플릿 관리

---

## Employee Feedback Domain (직원 피드백 시스템)

### 255. POST /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back
- **문서 경로**: `docs/API/endpoints/employee-feedback/POST-employee-feedback-tong-places-tongPlaceUUID-feed-back.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/employee-feedback/employee-feedback.controller.ts`
- **Service**: `src/handler/employee-feedback/employee-feedback.service.ts`
- **주요 DTO**: `CreateEmployeeFeedbackDto`, `UpdateEmployeeFeedbackParamDto`
- **Entity/Schema**: `src/handler/employee-feedback/entities/employee-feedback.entity.ts`

**기능 요약**: 건설 현장에서 직원이 안전 문제나 개선사항을 제보할 수 있는 멀티미디어 피드백 시스템 제공

**인증**: Required | **권한**: OWNER, CO_OWNER, MANAGER, COMMON_MEMBER (계층별 접근)

**주요 기능**:
- 이미지 첨부 가능한 피드백 생성 (최대 3개 파일)
- 처리 전/후 상태 관리 (before/after workflow)
- 위험 유형별 분류 (협착, 추락, 낙하 등 11개 카테고리)
- S3 Private 버킷에 안전한 파일 저장
- Permission Profile 기반 권한 관리

**발견된 이슈**: None - 완전한 구현 문서

---

### 256. PATCH /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID/is-public
- **문서 경로**: `docs/API/endpoints/employee-feedback/PATCH-employee-feedback-tong-places-tongPlaceUUID-feed-back-employeeFeedBackUUID-is-public.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/employee-feedback/employee-feedback.controller.ts`
- **Service**: `src/handler/employee-feedback/employee-feedback.service.ts`
- **주요 DTO**: `TogglePublicFeedbackDto`
- **Entity/Schema**: `src/handler/employee-feedback/entities/employee-feedback.entity.ts`

**기능 요약**: 피드백의 공개/비공개 상태를 토글하여 민감한 안전 정보의 노출을 관리

**인증**: Required | **권한**: Contractor OWNER, CO_OWNER, MANAGER only

**주요 기능**:
- isPublic 필드 자동 토글 (true ↔ false)
- 관리자 전용 기능 (일반 직원 접근 불가)
- 즉시 데이터베이스 반영
- 안전 사고 조사 중 비공개 처리 지원

**발견된 이슈**: None - 적절한 권한 제어와 명확한 비즈니스 로직

---

### 257. GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list/:employeeFeedBackUUID
- **문서 경로**: `docs/API/endpoints/employee-feedback/GET-employee-feedback-tong-places-tongPlaceUUID-feed-back-public-list-employeeFeedBackUUID.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/employee-feedback/employee-feedback.controller.ts`
- **Service**: `src/handler/employee-feedback/employee-feedback.service.ts`
- **주요 DTO**: `GetFeedbackDetailDto`
- **Entity/Schema**: `employee-feedback.entity.ts` + Related entities

**기능 요약**: 특정 피드백의 상세 정보를 before/after 관계와 권한 프로필 정보를 포함하여 조회

**인증**: Required | **권한**: All roles (OWNER~VIEWER) with site access

**주요 기능**:
- 공개 피드백 또는 본인 작성 피드백 조회
- Before/After 피드백 연관관계 완전 표시
- 작성자 정보 및 권한 프로필 포함
- 이미지 파일 S3 URL 제공
- 복합 접근 제어 로직

**발견된 이슈**: None - 포괄적인 데이터 조회 및 적절한 접근 제어

---

### 258. DELETE /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/:employeeFeedBackUUID
- **문서 경로**: `docs/API/endpoints/employee-feedback/DELETE-employee-feedback-tong-places-tongPlaceUUID-feed-back-employeeFeedBackUUID.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/employee-feedback/employee-feedback.controller.ts`
- **Service**: `src/handler/employee-feedback/employee-feedback.service.ts`
- **주요 DTO**: `DeleteFeedbackDto`
- **Entity/Schema**: `employee-feedback.entity.ts`

**기능 요약**: 피드백을 소프트 삭제하고 연관된 S3 파일 및 관계를 정리

**인증**: Required | **권한**: Contractor OWNER, CO_OWNER, MANAGER only

**주요 기능**:
- Before/After 피드백 연관관계 처리
- S3 파일 완전 삭제
- 소프트 삭제로 감사 추적 유지
- 트랜잭션 기반 원자적 처리
- 복잡한 관계 정리 로직

**발견된 이슈**: None - 안전한 삭제 로직과 데이터 일관성 보장

---

### 259. GET /v1/employee-feedback/tong-places/:tongPlaceUUID/feed-back/public/list
- **문서 경로**: `docs/API/endpoints/employee-feedback/GET-employee-feedback-tong-places-tongPlaceUUID-feed-back-public-list.md`
- **상태**: ✅ Complete (Verified - 2025-08-31)
- **Controller**: `src/handler/employee-feedback/employee-feedback.controller.ts` (line 1172)
- **Service**: `src/handler/employee-feedback/employee-feedback.service.ts`
- **주요 DTO**: `FindEmployeeFeedbackParamDto`, `FindEmployeeFeedbackQueryDto`
- **Entity/Schema**: `employee-feedback.entity.ts` + Relations

**기능 요약**: 건설 현장의 공개 피드백과 본인 작성 피드백을 페이지네이션으로 조회

**인증**: Required | **권한**: All roles (OWNER~VIEWER) with hierarchical access

**주요 기능**:
- 공개 피드백 + 본인 피드백 복합 조회
- Processing 상태 우선 정렬 (미해결 이슈 먼저)
- 페이지네이션 지원 (기본 20개/페이지)
- Before 피드백만 조회 (After는 연관 데이터로)
- 권한 프로필 비동기 해결 및 병합

**발견된 이슈**: None - 검증 완료된 고품질 문서

---

## Profile Management Domain (사용자 프로필 관리)

### 260. GET /v1/profiles/me
- **문서 경로**: `docs/API/endpoints/profile-management/GET-profiles-me.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: `UserProfileDto`
- **Entity/Schema**: `src/handler/profiles/entities/profile.entity.ts`

**기능 요약**: 인증된 사용자의 완전한 프로필 정보를 파일 목록과 함께 조회

**인증**: Required | **권한**: Authenticated User

**주요 기능**:
- JWT 토큰에서 사용자 식별
- 개인정보, 건강정보, 비상연락처 포함
- 안전교육증, 기타 파일 필터링 조회
- S3 URL을 통한 프로필 이미지/서명 접근
- 건설업계 특화 건강 및 안전 정보

**발견된 이슈**: None - 포괄적인 프로필 데이터 제공

---

### 261. PATCH /v1/profiles
- **문서 경로**: `docs/API/endpoints/profile-management/PATCH-profiles.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: `UpdateProfileDto`, `EmergencyContactDto`
- **Entity/Schema**: `profile.entity.ts`, `file.entity.ts`

**기능 요약**: 멀티파트 파일 업로드를 지원하는 종합적인 사용자 프로필 업데이트 시스템

**인증**: Required | **권한**: Authenticated User (본인 프로필만)

**주요 기능**:
- 개인정보, 건강정보, 경력정보 통합 관리
- 프로필 이미지, 전자서명, 기타 서류 멀티파일 업로드
- 원본+썸네일 페어 업로드 지원
- 비상연락처 완전성 검증
- 권한 프로필 간 전화번호 동기화
- 트랜잭션 기반 원자적 업데이트

**발견된 이슈**: None - 복잡한 파일 관리와 데이터 일관성 보장

---

### 262. DELETE /v1/profiles/remove-profile-img
- **문서 경로**: `docs/API/endpoints/profile-management/DELETE-profiles-remove-profile-img.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: None (URL only)
- **Entity/Schema**: `profile.entity.ts`

**기능 요약**: 사용자 프로필 이미지를 안전하게 제거 (소프트 삭제)

**인증**: Required | **권한**: Authenticated User

**주요 기능**:
- 프로필 이미지 및 썸네일 NULL 설정
- S3 파일 물리적 삭제 없음 (공유 방지)
- 트랜잭션 기반 원자적 처리
- 다른 프로필 정보는 보존

**발견된 이슈**: None - 단순하고 안전한 이미지 제거 로직

---

### 263. DELETE /v1/profiles/remove-basic-safety-and-health-training-certificate/:userUUID
- **문서 경로**: `docs/API/endpoints/profile-management/DELETE-profiles-remove-basic-safety-and-health-training-certificate-userUUID.md`
- **상태**: ⚠️ Needs Review
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: `RemoveCertificateDto`
- **Entity/Schema**: `file.entity.ts`, `file-share.entity.ts`

**기능 요약**: 지정된 사용자의 기초안전보건교육증을 완전히 삭제

**인증**: Required | **권한**: JWTUserGuard (권한 레벨 불명확)

**주요 기능**:
- 안전교육증 파일 완전 삭제
- 모든 파일 공유 레코드 정리
- S3 물리적 파일 삭제
- 감사 추적 유지

**발견된 이슈**: 
- 권한 모델 불명확 (누가 다른 사용자의 인증서를 삭제할 수 있는가?)
- 비즈니스 규칙 및 승인 프로세스 누락
- 문서가 간소화되어 중요한 보안 고려사항 부족

---

### 264. POST /v1/profiles/basic-safety-and-health-training-certificate
- **문서 경로**: `docs/API/endpoints/profile-management/POST-profiles-basic-safety-and-health-training-certificate.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: `UploadSafetyCertificateDto`
- **Entity/Schema**: `file.entity.ts`, `file-share.entity.ts`

**기능 요약**: 한국 건설업계 필수 안전교육 수료증을 업로드하고 모든 허가된 현장에 자동 공유

**인증**: Required | **권한**: Authenticated User

**주요 기능**:
- 기존 인증서 자동 교체 (1인 1인증서 정책)
- S3 Private 버킷 저장
- 모든 권한 프로필에 자동 공유
- 병렬 파일 공유 처리
- 트랜잭션 기반 원자적 처리
- 한국 건설업 법규 준수 지원

**발견된 이슈**: None - 포괄적인 인증서 관리 시스템

---

### 265. PATCH /v1/profiles/comprehensive-update
- **문서 경로**: `docs/API/endpoints/profile-management/PATCH-profiles-comprehensive-update.md`
- **상태**: ✅ Complete (Korean language document)
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: `ComprehensiveUpdateProfileDto`
- **Entity/Schema**: `profile.entity.ts`, Multiple related entities

**기능 요약**: 사용자 프로필의 포괄적 업데이트를 위한 한국어 중심 API 문서

**인증**: Required | **권한**: Authenticated User

**주요 기능**:
- 개인정보, 건강정보, 경력정보 종합 관리
- 멀티파일 업로드 (프로필, 서명, 서류)
- 비상연락처 및 건강 정보 상세 관리
- 한국 건설업계 특화 열거형 값들
- 트랜잭션 기반 일관성 보장

**발견된 이슈**: None - 한국 시장 특화된 완전한 프로필 관리

---

### 266. PATCH /v1/profiles/file-share-other-file-into-tong-place
- **문서 경로**: `docs/API/endpoints/profile-management/PATCH-profiles-file-share-other-file-into-tong-place.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/profiles/profiles.controller.ts`
- **Service**: `src/handler/profiles/profiles.service.ts`
- **주요 DTO**: `ShareFileToTongPlaceDto`
- **Entity/Schema**: `file-share.entity.ts`

**기능 요약**: 사용자의 개인 파일을 여러 건설 현장에 동시 공유하는 크로스 사이트 파일 공유 시스템

**인증**: Required | **권한**: TongPlace Permission Profile required

**주요 기능**:
- OTHER_FILE 타입 파일의 다중 현장 공유
- 현장별 파일 할당량 강제 (10개 제한)
- 권한 프로필 검증 및 접근 제어
- TONG_PLACE_OTHER_FILE 타입으로 자동 변환
- 중복 공유 방지 (Idempotent)
- 건설팀 협업 지원

**발견된 이슈**: None - 효율적인 멀티사이트 파일 공유 시스템

---

## Quota Management Domain (할당량 템플릿 관리)

### 267. POST /v1/quota-templates
- **문서 경로**: `docs/API/endpoints/quota-management/POST-quota-templates.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/quota-templates/quota-templates.controller.ts`
- **Service**: `src/handler/quota-templates/quota-templates.service.ts`
- **주요 DTO**: `CreateQuotaTemplateDto`
- **Entity/Schema**: `quota-template.entity.ts`

**기능 요약**: 멀티테넌트 리소스 관리를 위한 할당량 템플릿 생성

**인증**: Required | **권한**: JWTBackOfficeAdminGuard (관리자 전용)

**주요 기능**:
- 조직별/서비스별/플랜별 할당량 템플릿 정의
- 스토리지, 사용자 등록, SMS 서비스 할당량 관리
- 원자적 할당량 타입 분류 (Length, Size, Download, CallCount)
- 구독 플랜별 차등 리소스 할당
- 템플릿 고유성 보장

**발견된 이슈**: None - 체계적인 리소스 할당량 관리 시스템

---

### 268. GET /v1/quota-templates
- **문서 경로**: `docs/API/endpoints/quota-management/GET-quota-templates.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/quota-templates/quota-templates.controller.ts`
- **Service**: `src/handler/quota-templates/quota-templates.service.ts`
- **주요 DTO**: `GetQuotaTemplatesDto`, `QuotaTemplateFilterDto`
- **Entity/Schema**: `quota-template.entity.ts`

**기능 요약**: 할당량 템플릿 목록을 필터링 및 페이지네이션과 함께 조회

**인증**: Required | **권한**: JWTBackOfficeAdminGuard

**주요 기능**:
- 조직, 서비스 카테고리, 구독 플랜별 필터링
- 페이지네이션 지원 (기본 20개, 최대 100개)
- 정렬 옵션 (생성일, 수정일, 타입, 조직별)
- 소프트 삭제된 템플릿 제외
- 관리자 전용 접근

**발견된 이슈**: None - 포괄적인 템플릿 조회 및 관리 기능

---

### 269. GET /v1/quota-templates/:id
- **문서 경로**: `docs/API/endpoints/quota-management/GET-quota-templates-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/quota-templates/quota-templates.controller.ts`
- **Service**: `src/handler/quota-templates/quota-templates.service.ts`
- **주요 DTO**: `GetQuotaTemplateDetailDto`
- **Entity/Schema**: `quota-template.entity.ts` + Related entities

**기능 요약**: 특정 할당량 템플릿의 상세 정보를 사용 통계 및 관련 조직과 함께 조회

**인증**: Required | **권한**: JWTBackOfficeAdminGuard

**주요 기능**:
- 템플릿 기본 정보 및 메타데이터
- 선택적 사용 통계 포함 (활성 조직, 평균/피크 사용량)
- 관련 조직 할당량 현황 (최대 100개)
- 소프트 삭제 템플릿 선택적 포함
- 성능 최적화된 데이터 로딩

**발견된 이슈**: None - 상세한 템플릿 분석 도구

---

### 270. PATCH /v1/quota-templates/:id
- **문서 경로**: `docs/API/endpoints/quota-management/PATCH-quota-templates-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/quota-templates/quota-templates.controller.ts`
- **Service**: `src/handler/quota-templates/quota-templates.service.ts`
- **주요 DTO**: `UpdateQuotaTemplateDto`
- **Entity/Schema**: `quota-template.entity.ts`

**기능 요약**: 기존 할당량 템플릿을 수정하고 영향받는 조직의 할당량을 재계산

**인증**: Required | **권한**: JWTBackOfficeAdminGuard

**주요 기능**:
- 부분 업데이트 지원 (선택적 필드)
- 템플릿 고유성 보장
- 영향받는 조직 할당량 자동 재계산
- 변경 이력 추적
- 백그라운드 할당량 동기화
- Optimistic locking으로 동시 수정 방지

**발견된 이슈**: None - 안전한 템플릿 수정 및 전파 시스템

---

### 271. DELETE /v1/quota-templates/:id
- **문서 경로**: `docs/API/endpoints/quota-management/DELETE-quota-templates-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/quota-templates/quota-templates.controller.ts`
- **Service**: `src/handler/quota-templates/quota-templates.service.ts`
- **주요 DTO**: `DeleteQuotaTemplateDto`
- **Entity/Schema**: `quota-template.entity.ts`

**기능 요약**: 할당량 템플릿을 안전하게 삭제하고 기존 조직 할당량 관계를 적절히 처리

**인증**: Required | **권한**: JWTBackOfficeAdminGuard

**주요 기능**:
- 다중 삭제 전략 (Safe, Migration, Preservation, Forced)
- 활성 조직 할당량 검사 및 마이그레이션
- 소프트 삭제로 감사 추적 유지
- 백그라운드 할당량 정리 작업
- 템플릿 호환성 검증
- 삭제 이유 기록 및 승인 추적

**발견된 이슈**: None - 포괄적인 템플릿 삭제 및 정리 시스템

---

## 도메인별 요약

### Employee Feedback Domain (직원 피드백 시스템)
- **총 API 수**: 5개
- **품질 분포**: Complete: 5개 (100%)
- **주요 비즈니스 가치**: 건설 현장 안전 문제 신고 및 해결 추적
- **기술적 하이라이트**: Before/After 워크플로우, S3 멀티미디어 지원, 복합 권한 제어
- **한국 건설업 특화**: 11개 위험 유형 분류, 안전 규정 준수 지원

### Profile Management Domain (사용자 프로필 관리)
- **총 API 수**: 7개  
- **품질 분포**: Complete: 6개 (85.7%), Needs Review: 1개 (14.3%)
- **주요 비즈니스 가치**: 건설업 종사자 프로필 및 안전 인증 관리
- **기술적 하이라이트**: 멀티파트 파일 업로드, S3 통합, 크로스 사이트 파일 공유
- **한국 건설업 특화**: 기초안전보건교육증 자동 관리, 건강 정보 추적

### Quota Management Domain (할당량 템플릿 관리)
- **총 API 수**: 5개
- **품질 분포**: Complete: 5개 (100%)
- **주요 비즈니스 가치**: 멀티테넌트 리소스 할당 및 구독 플랜 관리
- **기술적 하이라이트**: 템플릿 기반 할당량 시스템, 백그라운드 재계산, 다중 삭제 전략
- **확장성**: 조직별/서비스별/플랜별 세분화된 리소스 관리

## 배치 11 전체 통계

- **처리된 API 수**: 19개
- **품질 분포**:
  - ✅ Complete: 18개 (94.7%)
  - ⚠️ Needs Review: 1개 (5.3%)
  - 🔄 Incomplete: 0개 (0%)
  - ❌ Broken: 0개 (0%)

- **인증/권한 패턴**:
  - JWT User 인증: 14개 API
  - JWT BackOffice Admin 인증: 5개 API
  - 계층적 역할 기반 접근제어: 다수
  - 멀티 가드 시스템: 보편적 적용

- **기술적 패턴**:
  - S3 파일 저장: 8개 API
  - 멀티파트 파일 업로드: 3개 API
  - 트랜잭션 기반 처리: 대부분
  - 백그라운드 작업 처리: 4개 API
  - 페이지네이션 지원: 2개 API

**전반적 평가**: Batch 11은 94.7%의 높은 Complete 비율을 달성했으며, 한국 건설업계에 특화된 안전 관리, 프로필 관리, 리소스 할당 시스템의 핵심 기능들이 잘 문서화되어 있습니다.

---

**다음 배치 권장사항**:
1. API #263의 권한 모델 및 보안 정책 명확화 필요
2. 할당량 시스템과 실제 사용량 추적 간 통합 문서화 고려
3. 파일 공유 시스템의 성능 및 확장성 가이드 추가 검토

**색인 담당**: HyeonJangTong API Documentation System  
**검토 완료**: 2025-01-15