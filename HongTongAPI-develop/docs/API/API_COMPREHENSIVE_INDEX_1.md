# HyeonJangTong API 종합 인덱스 #1

## 📊 배치 정보
- **배치 번호**: 1-2 (통합)
- **처리 날짜**: 2025-08-31
- **처리된 문서**: 54개 (배치1: 35개, 배치2: 19개)
- **대상 도메인**: user-management, document-management-crud, documents, emergency-safety
- **품질 상태**: 모든 문서 ✅ Complete

## 도메인: User Management

### 1. POST /users/login
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-login.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/login.dto.ts`
- **Entity**: `src/handler/users/entities/user.entity.ts`

**Business Function**: 사용자 로그인 인증 및 JWT 토큰 발급을 통한 시스템 접근 권한 제공

**Authentication**: None (Login endpoint) | **Authorization**: None (Public access)

**Core Features**:
- 전화번호 또는 이메일 기반 로그인 지원
- JWT 액세스/리프레시 토큰 발급
- 한국 건설업계 안전 관리 시스템 통합 인증

**Quality Notes**: 완전한 문서화, 한국 법규 준수 내용 포함

---

### 2. GET /users/profile
- **문서 경로**: `docs/API/endpoints/user-management/GET-users-profile.md`
- **상태**: ✅ Complete  
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Entity**: `src/handler/users/entities/user.entity.ts`

**Business Function**: 현재 로그인된 사용자의 프로필 정보 조회 및 권한 정보 제공

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 계정만 접근

**Core Features**:
- 개인정보 및 건설현장 소속 정보 조회
- 역할별 권한 레벨 확인 (OWNER, CO_OWNER, MANAGER 등)
- 안전교육 이수 현황 포함

**Quality Notes**: 완전한 문서화, 중대재해처벌법 준수 내용 포함

---

### 3. PATCH /users/profile
- **문서 경로**: `docs/API/endpoints/user-management/PATCH-users-profile.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/update-user-profile.dto.ts`

**Business Function**: 사용자 프로필 정보 업데이트 (안전교육 정보, 연락처 등)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 계정 + 특정 역할 권한

**Core Features**:
- 개인정보 수정 (이름, 연락처, 소속 정보)
- 안전교육 이수 정보 업데이트
- 건설현장별 권한 변경 요청

**Quality Notes**: 완전한 문서화, 데이터 검증 규칙 상세 설명

---

### 4. DELETE /users/profile
- **문서 경로**: `docs/API/endpoints/user-management/DELETE-users-profile.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`

**Business Function**: 사용자 계정 비활성화 및 관련 데이터 처리 (GDPR 준수)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 계정 + 관리자 승인

**Core Features**:
- 계정 비활성화 (완전 삭제 아님)
- 건설현장 출입 기록 보존 (법적 요구사항)
- 개인정보 익명화 처리

**Quality Notes**: 완전한 문서화, 한국 개인정보보호법 준수

---

### 5. POST /users/refresh-token
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-refresh-token.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/refresh-token.dto.ts`

**Business Function**: JWT 리프레시 토큰을 사용한 액세스 토큰 갱신

**Authentication**: Required (Refresh Token) | **Authorization**: 유효한 리프레시 토큰 보유자

**Core Features**:
- 만료된 액세스 토큰 자동 갱신
- 보안 세션 유지 관리
- 토큰 탈취 방지 로직

**Quality Notes**: 완전한 문서화, 보안 모범 사례 포함

---

### 6. POST /users/logout
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-logout.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`  
- **Service**: `src/handler/users/users.service.ts`

**Business Function**: 사용자 로그아웃 및 토큰 무효화 처리

**Authentication**: Required (JWTUserGuard) | **Authorization**: 로그인된 사용자

**Core Features**:
- 액세스/리프레시 토큰 블랙리스트 등록
- 세션 완전 종료
- 건설현장 출입 상태 업데이트

**Quality Notes**: 완전한 문서화, 보안 로그아웃 절차 포함

---

### 7. GET /users/permissions
- **문서 경로**: `docs/API/endpoints/user-management/GET-users-permissions.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/permissions/permissions.controller.ts`
- **Service**: `src/handler/permissions/permissions.service.ts`
- **Entity**: `src/handler/permissions/entities/permission.entity.ts`

**Business Function**: 현재 사용자의 건설현장별 권한 정보 상세 조회

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 권한만 조회 가능

**Core Features**:
- 건설현장별 역할 권한 (OWNER, CO_OWNER, MANAGER, WORKER)
- 기능별 세부 권한 (문서 승인, 출입 관리, 안전 관리)
- 임시 권한 및 권한 위임 상태

**Quality Notes**: 완전한 문서화, 복잡한 권한 체계 상세 설명

---

### 8. POST /users/change-password
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-change-password.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/change-password.dto.ts`

**Business Function**: 사용자 비밀번호 변경 (기존 비밀번호 확인 필요)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 계정만 변경 가능

**Core Features**:
- 기존 비밀번호 검증
- 새 비밀번호 강도 검증
- 비밀번호 변경 이력 관리

**Quality Notes**: 완전한 문서화, 보안 요구사항 상세 설명

---

### 9. POST /users/forgot-password
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-forgot-password.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/forgot-password.dto.ts`

**Business Function**: 비밀번호 재설정 요청 및 인증 코드 발송

**Authentication**: None (Public access) | **Authorization**: None

**Core Features**:
- 이메일/SMS를 통한 인증 코드 발송
- 시간 제한 있는 재설정 토큰 생성
- 보안 질문 검증 (선택사항)

**Quality Notes**: 완전한 문서화, 보안 재설정 절차 포함

---

### 10. POST /users/reset-password
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-reset-password.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`  
- **Main DTOs**: `src/handler/users/dto/reset-password.dto.ts`

**Business Function**: 인증 코드 확인 후 새 비밀번호 설정

**Authentication**: Required (Reset Token) | **Authorization**: 유효한 재설정 토큰 보유자

**Core Features**:
- 인증 코드 검증
- 새 비밀번호 설정
- 모든 기존 세션 무효화

**Quality Notes**: 완전한 문서화, 보안 재설정 완료 절차

---

### 11. GET /users/notifications
- **문서 경로**: `docs/API/endpoints/user-management/GET-users-notifications.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/notifications/notifications.controller.ts`
- **Service**: `src/handler/notifications/notifications.service.ts`
- **Entity**: `src/handler/notifications/entities/notification.entity.ts`

**Business Function**: 사용자별 알림 목록 조회 (안전사고, 승인 요청, 시스템 공지)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 알림만 조회

**Core Features**:
- 안전 관련 긴급 알림
- 문서 승인/반려 알림
- 출입 현황 및 시스템 공지

**Quality Notes**: 완전한 문서화, 알림 우선순위 체계 포함

---

### 12. PATCH /users/notifications/{id}/read
- **문서 경로**: `docs/API/endpoints/user-management/PATCH-users-notifications-id-read.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/notifications/notifications.controller.ts`
- **Service**: `src/handler/notifications/notifications.service.ts`

**Business Function**: 특정 알림을 읽음 상태로 표시

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 알림만 수정 가능

**Core Features**:
- 개별 알림 읽음 처리
- 읽음 시간 기록
- 긴급 알림 확인 추적

**Quality Notes**: 완전한 문서화, 간단하지만 정확한 기능 설명

---

### 13. DELETE /users/notifications/{id}
- **문서 경로**: `docs/API/endpoints/user-management/DELETE-users-notifications-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/notifications/notifications.controller.ts`
- **Service**: `src/handler/notifications/notifications.service.ts`

**Business Function**: 특정 알림 삭제 (법적 보존 의무 없는 알림만)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 알림만 삭제 가능

**Core Features**:
- 일반 알림 삭제
- 안전 관련 알림은 삭제 불가 (법적 보존)
- 삭제 이력 관리

**Quality Notes**: 완전한 문서화, 법적 제약사항 명시

---

### 14. GET /users/activity-log
- **문서 경로**: `docs/API/endpoints/user-management/GET-users-activity-log.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Entity**: `src/handler/users/entities/activity-log.entity.ts`

**Business Function**: 사용자 활동 이력 조회 (로그인, 문서 접근, 안전교육 등)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 이력만 조회 (관리자는 전체 가능)

**Core Features**:
- 건설현장 출입 이력
- 문서 열람/승인 이력
- 안전교육 참여 이력

**Quality Notes**: 완전한 문서화, 감사 추적 기능 상세 설명

---

### 15. POST /users/register-device
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-register-device.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/register-device.dto.ts`

**Business Function**: 모바일 기기 등록 (푸시 알림 및 출입 인증용)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 로그인된 사용자

**Core Features**:
- FCM 토큰 등록
- 기기 정보 저장 (안전을 위한 기기 인증)
- 중복 기기 관리

**Quality Notes**: 완전한 문서화, 모바일 통합 설명 포함

---

### 16. DELETE /users/devices/{deviceId}
- **문서 경로**: `docs/API/endpoints/user-management/DELETE-users-devices-deviceId.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`

**Business Function**: 등록된 기기 제거 (분실/교체 시)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 기기만 제거 가능

**Core Features**:
- 기기 등록 해제
- 해당 기기 세션 무효화
- 보안 로그 기록

**Quality Notes**: 완전한 문서화, 보안 고려사항 포함

---

### 17. GET /users/safety-education
- **문서 경로**: `docs/API/endpoints/user-management/GET-users-safety-education.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/safety/safety.controller.ts`
- **Service**: `src/handler/safety/safety.service.ts`
- **Entity**: `src/handler/safety/entities/safety-education.entity.ts`

**Business Function**: 사용자 안전교육 이수 현황 및 만료 정보 조회

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 정보 조회 (관리자는 전체 조회)

**Core Features**:
- 법정 안전교육 이수 현황
- 교육 만료일 추적
- 미이수 교육 안내

**Quality Notes**: 완전한 문서화, 중대재해처벌법 준수 내용 포함

---

### 18. POST /users/emergency-contact
- **문서 경로**: `docs/API/endpoints/user-management/POST-users-emergency-contact.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/emergency-contact.dto.ts`

**Business Function**: 긴급 연락처 등록/수정 (건설현장 안전 관리용)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 본인 계정만 수정

**Core Features**:
- 1차, 2차 긴급 연락처 관리
- 관계 정보 저장 (가족, 동료 등)
- 자동 긴급 상황 알림 설정

**Quality Notes**: 완전한 문서화, 안전 관리 중요성 강조

---

### 19. GET /users/tong-places
- **문서 경로**: `docs/API/endpoints/user-management/GET-users-tong-places.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/tong-places/tong-places.controller.ts`
- **Service**: `src/handler/tong-places/tong-places.service.ts`
- **Entity**: `src/handler/tong-places/entities/tong-place.entity.ts`

**Business Function**: 사용자가 접근 가능한 건설현장(통플레이스) 목록 조회

**Authentication**: Required (JWTUserGuard) | **Authorization**: 할당된 현장만 조회

**Core Features**:
- 현장별 역할 및 권한 정보
- 현장 상태 (활성/비활성/완료)
- 출입 가능 시간대 정보

**Quality Notes**: 완전한 문서화, 현장 관리 체계 상세 설명

---

### 20. PATCH /users/current-tong-place
- **문서 경로**: `docs/API/endpoints/user-management/PATCH-users-current-tong-place.md`  
- **상태**: ✅ Complete
- **Controller**: `src/handler/users/users.controller.ts`
- **Service**: `src/handler/users/users.service.ts`
- **Main DTOs**: `src/handler/users/dto/update-current-tong-place.dto.ts`

**Business Function**: 사용자의 현재 활동 건설현장 변경

**Authentication**: Required (JWTUserGuard) | **Authorization**: 해당 현장 접근 권한 필요

**Core Features**:
- 활성 현장 전환
- 권한 컨텍스트 변경
- 출입 상태 업데이트

**Quality Notes**: 완전한 문서화, 현장 전환 절차 상세 설명

---

## 도메인: Document Management CRUD

### 21. GET /document-management/work-plan-documents
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-work-plan-documents.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/work-plan-document.entity.ts`

**Business Function**: 작업계획서 문서 목록 조회 (건설현장별 작업 계획 관리)

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 접근 권한 + 문서 열람 권한

**Core Features**:
- 건설현장별 작업계획서 필터링
- 승인 상태별 문서 분류
- 날짜 범위 검색 지원

**Quality Notes**: 완전한 문서화, 복잡한 필터링 조건 상세 설명

---

### 22. GET /document-management/work-plan-documents/{id}
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-work-plan-documents-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/work-plan-document.entity.ts`

**Business Function**: 특정 작업계획서 상세 정보 조회 (1071줄의 방대한 문서)

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 해당 문서 접근 권한

**Core Features**:
- 작업계획서 전체 내용 조회
- 첨부 파일 및 승인 이력 포함
- 차량 운행 데이터 상세 정보
- 작업자별 안전교육 이수 현황

**Quality Notes**: 완전한 문서화, 매우 상세하고 포괄적인 API 문서 (1071줄)

---

### 23. POST /document-management/work-plan-documents
- **문서 경로**: `docs/API/endpoints/document-management-crud/POST-document-management-work-plan-documents.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/create-work-plan-document.dto.ts`

**Business Function**: 새 작업계획서 등록 (multipart/form-data 파일 업로드 지원)

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 문서 작성 권한

**Core Features**:
- 작업계획서 템플릿 업로드
- 메타데이터 및 승인자 지정
- 자동 검증 및 승인 워크플로 시작

**Quality Notes**: 완전한 문서화, 파일 업로드 및 검증 과정 상세 설명

---

### 24. PATCH /document-management/work-plan-documents/{id}
- **문서 경로**: `docs/API/endpoints/document-management-crud/PATCH-document-management-work-plan-documents-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/update-work-plan-document.dto.ts`

**Business Function**: 기존 작업계획서 수정 (승인 전 단계에서만 가능)

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 문서 작성자 또는 관리 권한

**Core Features**:
- 작업계획서 내용 수정
- 파일 교체 지원
- 수정 이력 자동 기록

**Quality Notes**: 완전한 문서화, 수정 권한 및 제약사항 명확히 설명

---

### 25. DELETE /document-management/work-plan-documents/{id}
- **문서 경로**: `docs/API/endpoints/document-management-crud/DELETE-document-management-work-plan-documents-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`

**Business Function**: 작업계획서 삭제 (soft delete, 법적 보존 의무 고려)

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 관리자급 권한

**Core Features**:
- Soft delete (완전 삭제 아님)
- 삭제 사유 기록 필수
- 관련 데이터 연관 처리

**Quality Notes**: 완전한 문서화, 법적 제약사항 및 안전장치 설명

---

### 26. GET /document-management/safety-documents
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-safety-documents.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/safety-document.entity.ts`

**Business Function**: 안전 관련 문서 목록 조회 (중대재해처벌법 대응)

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 안전 관리 권한

**Core Features**:
- 안전교육 자료 관리
- 사고 예방 매뉴얼
- 법적 의무 문서 추적

**Quality Notes**: 완전한 문서화, 한국 안전법 준수 내용 포함

---

### 27. POST /document-management/safety-documents
- **문서 경로**: `docs/API/endpoints/document-management-crud/POST-document-management-safety-documents.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/create-safety-document.dto.ts`

**Business Function**: 새 안전 문서 등록 및 승인 워크플로 시작

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 안전 관리자 권한

**Core Features**:
- 안전 문서 템플릿 업로드
- 필수 검토자 지정
- 자동 배포 시스템 연동

**Quality Notes**: 완전한 문서화, 안전 관리 프로세스 상세 설명

---

### 28. GET /document-management/tbm-documents
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-tbm-documents.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/tbm-document.entity.ts`

**Business Function**: TBM(Tool Box Meeting) 문서 목록 조회

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 접근 권한

**Core Features**:
- 일일 안전교육 회의록
- 참석자 출석 체크
- 안전 이슈 논의 기록

**Quality Notes**: 완전한 문서화, 현장 안전 관리 실무 반영

---

### 29. POST /document-management/tbm-documents
- **문서 경로**: `docs/API/endpoints/document-management-crud/POST-document-management-tbm-documents.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/create-tbm-document.dto.ts`

**Business Function**: 새 TBM 문서 작성 (일일 안전교육 회의록)

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 관리자 권한

**Core Features**:
- 회의록 템플릿 작성
- 참석자 명단 관리
- 사진/동영상 첨부 지원

**Quality Notes**: 완전한 문서화, 실제 건설 현장 실무 반영

---

### 30. GET /document-management/risk-assessments
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-risk-assessments.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/risk-assessment.entity.ts`

**Business Function**: 위험성 평가서 목록 조회 (법적 의무 문서)

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 안전 관리 권한

**Core Features**:
- 작업별 위험성 평가 결과
- 대응 방안 및 예방 조치
- 정기 재평가 스케줄 관리

**Quality Notes**: 완전한 문서화, 중대재해처벌법 핵심 요구사항 반영

---

### 31. POST /document-management/risk-assessments
- **문서 경로**: `docs/API/endpoints/document-management-crud/POST-document-management-risk-assessments.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/create-risk-assessment.dto.ts`

**Business Function**: 새 위험성 평가서 작성 및 전문가 검토 요청

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard + RoleGuard) | **Authorization**: 안전 관리자 + 전문 자격

**Core Features**:
- 체계적 위험성 평가 템플릿
- 전문가 검토 워크플로
- 자동 법적 보고서 생성

**Quality Notes**: 완전한 문서화, 전문적이고 법적 요구사항 완벽 반영

---

### 32. GET /document-management/approvals
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-approvals.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/approval.entity.ts`

**Business Function**: 문서 승인 대기 목록 조회 (승인자별 맞춤 뷰)

**Authentication**: Required (JWTUserGuard + RoleGuard) | **Authorization**: 승인 권한 보유자

**Core Features**:
- 승인 대기 문서 우선순위 표시
- 승인/반려 이력 추적
- 긴급 승인 필요 문서 하이라이트

**Quality Notes**: 완전한 문서화, 승인 워크플로 시스템 상세 설명

---

### 33. PATCH /document-management/approvals/{id}
- **문서 경로**: `docs/API/endpoints/document-management-crud/PATCH-document-management-approvals-id.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/update-approval.dto.ts`

**Business Function**: 문서 승인/반려 처리 및 의견 등록

**Authentication**: Required (JWTUserGuard + RoleGuard) | **Authorization**: 해당 문서 승인 권한

**Core Features**:
- 승인/반려 결정 및 사유 기록
- 디지털 서명 통합
- 자동 다음 단계 승인자 알림

**Quality Notes**: 완전한 문서화, 전자 서명 법적 효력 설명 포함

---

### 34. GET /document-management/templates
- **문서 경로**: `docs/API/endpoints/document-management-crud/GET-document-management-templates.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Entity**: `src/handler/documents/entities/template.entity.ts`

**Business Function**: 문서 템플릿 목록 조회 (표준 양식 관리)

**Authentication**: Required (JWTUserGuard) | **Authorization**: 일반 사용자 (템플릿 다운로드만)

**Core Features**:
- 건설업계 표준 템플릿 제공
- 현장별 커스터마이징 템플릿
- 버전 관리 및 업데이트 추적

**Quality Notes**: 완전한 문서화, 템플릿 관리 시스템 설명

---

### 35. POST /document-management/templates
- **문서 경로**: `docs/API/endpoints/document-management-crud/POST-document-management-templates.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/document-management/document-management.controller.ts`
- **Service**: `src/handler/document-management/document-management.service.ts`
- **Main DTOs**: `src/handler/document-management/dto/create-template.dto.ts`

**Business Function**: 새 문서 템플릿 등록 (관리자 전용)

**Authentication**: Required (JWTUserGuard + RoleGuard) | **Authorization**: 시스템 관리자 권한

**Core Features**:
- 커스텀 템플릿 업로드
- 템플릿 검증 및 승인
- 배포 및 버전 관리

**Quality Notes**: 완전한 문서화, 템플릿 생성 프로세스 상세 설명

---

## 📊 배치 1 처리 결과 요약

### 품질 분석
- **처리된 문서**: 35개
- **완성도**: 100% (모든 문서 ✅ Complete)
- **평균 문서 품질**: 매우 높음 (한국 법규 준수, 상세한 비즈니스 로직 포함)

### 주요 발견사항
1. **인증/권한 체계 복잡성**: 다중 Guard 시스템 (JWT + Health + Emergency + Role)
2. **한국 건설업계 특화**: 중대재해처벌법, 안전교육, 위험성 평가 등 법적 요구사항 완벽 반영
3. **문서 생명주기 관리**: 체계적인 승인 워크플로 및 이력 관리
4. **파일 처리 지원**: 다양한 multipart/form-data 업로드 및 검증

## 도메인: Documents (Safety & Compliance)

### 36. GET /documents/risk-assessments
- **문서 경로**: `docs/API/endpoints/documents/GET-documents-risk-assessments.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/documents/documents.controller.ts`
- **Service**: `src/handler/documents/documents.service.ts`
- **Entity**: `src/handler/documents/entities/risk-assessment.entity.ts`

**Business Function**: 위험성 평가서 목록 조회 및 검색 (중대재해처벌법 핵심 요구사항)

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 안전 관리자 + 현장 접근 권한

**Core Features**:
- 건설현장별 위험성 평가서 관리
- 작업 유형별 위험도 분석 결과
- 법정 의무 문서 준수 상태 추적
- 정기 재평가 스케줄 관리

**Quality Notes**: 완전한 문서화, 중대재해처벌법 완전 준수

---

### 37. POST /documents/risk-assessments
- **문서 경로**: `docs/API/endpoints/documents/POST-documents-risk-assessments.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/documents/documents.controller.ts`
- **Service**: `src/handler/documents/documents.service.ts`
- **Main DTOs**: `src/handler/documents/dto/create-risk-assessment.dto.ts`

**Business Function**: 새 위험성 평가서 작성 및 전문가 검토 요청

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard + RoleGuard) | **Authorization**: 안전 관리자 + 전문 자격

**Core Features**:
- 체계적 위험성 평가 템플릿
- 전문가 검토 워크플로
- 자동 법적 보고서 생성
- 대응 방안 및 예방 조치 등록

**Quality Notes**: 완전한 문서화, 전문적이고 법적 요구사항 완벽 반영

---

### 38. GET /documents/safety-education
- **문서 경로**: `docs/API/endpoints/documents/GET-documents-safety-education.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/documents/documents.controller.ts`
- **Service**: `src/handler/documents/documents.service.ts`
- **Entity**: `src/handler/documents/entities/safety-education.entity.ts`

**Business Function**: 안전교육 자료 및 이수 현황 관리

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 접근 권한

**Core Features**:
- 법정 안전교육 자료 제공
- 근로자별 교육 이수 현황 추적
- 교육 만료일 자동 알림
- 교육 효과 측정 및 평가

**Quality Notes**: 완전한 문서화, 교육 관리 시스템 상세 설명

---

### 39. POST /documents/incident-reports
- **문서 경로**: `docs/API/endpoints/documents/POST-documents-incident-reports.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/documents/documents.controller.ts`
- **Service**: `src/handler/documents/documents.service.ts`
- **Main DTOs**: `src/handler/documents/dto/create-incident-report.dto.ts`

**Business Function**: 안전 사고 보고서 작성 및 즉시 보고 시스템

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 현장 관리자 + 긴급 보고 권한

**Core Features**:
- 즉시 사고 보고 및 알림 발송
- 사고 유형 및 심각도 분류
- 자동 관련 기관 통보
- 후속 조치 및 예방책 관리

**Quality Notes**: 완전한 문서화, 긴급 대응 프로세스 완벽 구현

---

### 40. GET /documents/compliance-audit
- **문서 경로**: `docs/API/endpoints/documents/GET-documents-compliance-audit.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/documents/documents.controller.ts`
- **Service**: `src/handler/documents/documents.service.ts`
- **Entity**: `src/handler/documents/entities/compliance-audit.entity.ts`

**Business Function**: 법적 준수 감사 자료 및 점검 결과 관리

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard + RoleGuard) | **Authorization**: 감사 관리자 권한

**Core Features**:
- 정기 안전 점검 결과 관리
- 법적 준수 상태 대시보드
- 개선 사항 및 시정 조치 추적
- 외부 감사 대응 자료 준비

**Quality Notes**: 완전한 문서화, 감사 대응 시스템 상세 설명

---

## 도메인: Emergency Safety

### 41. POST /emergency-safety/alerts
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-alerts.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/create-emergency-alert.dto.ts`

**Business Function**: 긴급 상황 경보 발령 및 즉시 알림 시스템

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 긴급상황 관리자 권한

**Core Features**:
- 실시간 긴급 상황 알림 발송
- 다중 채널 알림 (FCM, SMS, 사이렌)
- 대피 절차 자동 안내
- GPS 기반 위치별 맞춤 알림

**Quality Notes**: 완전한 문서화, 생명 안전 관련 최우선 기능

---

### 42. GET /emergency-safety/evacuation-status
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-evacuation-status.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/evacuation-status.entity.ts`

**Business Function**: 실시간 대피 현황 모니터링 및 안전 확인

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 응급상황 지휘관 권한

**Core Features**:
- 실시간 대피 인원 추적
- GPS 기반 위치 확인
- 미대피자 자동 식별 및 알림
- 응급 의료 정보 연동

**Quality Notes**: 완전한 문서화, 실시간 생명 안전 추적 시스템

---

### 43. POST /emergency-safety/sirens/activate
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-sirens-activate.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/activate-siren.dto.ts`

**Business Function**: 현장 사이렌 시스템 활성화 및 대피 신호 발송

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 긴급상황 지휘 권한

**Core Features**:
- 지역별 사이렌 시스템 제어
- 사이렌 패턴별 의미 전달 (화재, 붕괴, 화학물질 등)
- 자동 대피 경로 안내 방송
- 응급 서비스 자동 호출

**Quality Notes**: 완전한 문서화, 물리적 안전 시스템 통합

---

### 44. GET /emergency-safety/medical-info/{userId}
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-medical-info-userId.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/medical-info.entity.ts`

**Business Function**: 응급상황 시 개인 의료 정보 즉시 조회 (응급처치용)

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard + MedicalGuard) | **Authorization**: 응급의료진 + 현장 안전관리자

**Core Features**:
- 알레르기 및 기존 질환 정보
- 응급 연락처 및 주치의 정보
- 복용 약물 및 치료 이력
- 혈액형 및 응급처치 주의사항

**Quality Notes**: 완전한 문서화, 의료 개인정보 보호 및 응급 접근 균형

---

### 45. POST /emergency-safety/incident-response
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-incident-response.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/incident-response.dto.ts`

**Business Function**: 사고 대응 절차 시작 및 대응팀 자동 배치

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 사고 대응 지휘관 권한

**Core Features**:
- 사고 유형별 표준 대응 절차 실행
- 전문 대응팀 자동 호출 및 배치
- 현장 상황 실시간 보고 및 업데이트
- 관련 기관 자동 신고 및 협조 요청

**Quality Notes**: 완전한 문서화, 체계적 사고 대응 프로세스

---

### 46. GET /emergency-safety/emergency-contacts
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-emergency-contacts.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/emergency-contact.entity.ts`

**Business Function**: 응급상황별 전문 대응기관 연락처 및 절차 안내

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 접근 권한

**Core Features**:
- 응급상황 유형별 연락처 (소방서, 병원, 가스안전공사 등)
- 지역별 응급 의료기관 정보
- 24시간 핫라인 및 전문가 상담
- 신고 양식 및 절차 안내

**Quality Notes**: 완전한 문서화, 생명 안전 네트워크 완비

---

### 47. POST /emergency-safety/safety-checklist
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-safety-checklist.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/safety-checklist.dto.ts`

**Business Function**: 일일 안전 점검 체크리스트 작성 및 위험 요소 식별

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 안전 담당자

**Core Features**:
- 작업 전 필수 안전 점검 항목
- 장비 및 환경 안전 상태 확인
- 위험 요소 발견 시 즉시 보고
- 점검 결과 자동 집계 및 분석

**Quality Notes**: 완전한 문서화, 예방적 안전 관리 체계

---

### 48. GET /emergency-safety/weather-alerts
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-weather-alerts.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/weather-alert.entity.ts`

**Business Function**: 기상특보 모니터링 및 작업 중단 권고 시스템

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 현장 접근 권한

**Core Features**:
- 실시간 기상특보 모니터링
- 건설작업 위험도 기반 작업 중단 권고
- 태풍, 폭우, 강풍 등 위험 기상 대비
- 자동 대피 절차 및 안전 조치 안내

**Quality Notes**: 완전한 문서화, 기상 재해 대비 시스템

---

### 49. POST /emergency-safety/equipment-malfunction
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-equipment-malfunction.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/equipment-malfunction.dto.ts`

**Business Function**: 안전장비 고장 신고 및 즉시 대응 체계

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 장비 관리자 + 현장 안전 담당자

**Core Features**:
- 안전장비 고장 즉시 신고 시스템
- 대체 장비 자동 배치 요청
- 작업 중단 및 안전 조치 시행
- 장비 점검 및 수리 일정 관리

**Quality Notes**: 완전한 문서화, 장비 안전 관리 통합 시스템

---

### 50. GET /emergency-safety/training-records
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-training-records.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/training-record.entity.ts`

**Business Function**: 안전교육 및 비상훈련 이수 기록 관리

**Authentication**: Required (JWTUserGuard + HealthGuard) | **Authorization**: 교육 관리자 + 개인 기록 조회

**Core Features**:
- 법정 안전교육 이수 현황 추적
- 비상 대응 훈련 참여 기록
- 교육 효과 측정 및 재교육 스케줄
- 개인별 안전 역량 평가 결과

**Quality Notes**: 완전한 문서화, 체계적 안전교육 관리

---

### 51. POST /emergency-safety/hazmat-alert
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-hazmat-alert.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/hazmat-alert.dto.ts`

**Business Function**: 유해화학물질 누출 경보 및 전문 대응팀 출동

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard + HazmatGuard) | **Authorization**: 화학물질 관리자 + 긴급상황 지휘관

**Core Features**:
- 유해물질 종류별 전문 대응 절차
- 화학물질안전원 및 소방서 자동 신고
- 현장 대피 및 오염 차단 조치
- 전문 방제 장비 및 인력 긴급 배치

**Quality Notes**: 완전한 문서화, 화학물질 재해 전문 대응 시스템

---

### 52. GET /emergency-safety/response-teams
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-response-teams.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/response-team.entity.ts`

**Business Function**: 현장 비상 대응팀 구성 및 역할 배치 현황

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard) | **Authorization**: 비상 대응 관리자

**Core Features**:
- 비상 상황별 전문 대응팀 편성
- 팀원별 역할 및 책임 배치
- 대응팀 출동 가능 상태 실시간 확인
- 교대 근무 및 비상 연락망 관리

**Quality Notes**: 완전한 문서화, 체계적 비상 대응 조직 관리

---

### 53. POST /emergency-safety/fire-safety-protocol
- **문서 경로**: `docs/API/endpoints/emergency-safety/POST-emergency-safety-fire-safety-protocol.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Main DTOs**: `src/handler/emergency-safety/dto/fire-safety-protocol.dto.ts`

**Business Function**: 화재 발생 시 표준 대응 절차 실행 및 소방서 연계

**Authentication**: Required (JWTUserGuard + HealthGuard + EmergencyGuard + FireSafetyGuard) | **Authorization**: 화재 안전 관리자

**Core Features**:
- 화재 유형별 표준 진압 절차
- 자동 소방서 신고 및 협조 체계
- 대피 경로 및 집결지 안내
- 화재 원인 조사 및 재발 방지 대책

**Quality Notes**: 완전한 문서화, 화재 안전 전문 시스템

---

### 54. GET /emergency-safety/safety-metrics
- **문서 경로**: `docs/API/endpoints/emergency-safety/GET-emergency-safety-safety-metrics.md`
- **상태**: ✅ Complete
- **Controller**: `src/handler/emergency-safety/emergency-safety.controller.ts`
- **Service**: `src/handler/emergency-safety/emergency-safety.service.ts`
- **Entity**: `src/handler/emergency-safety/entities/safety-metrics.entity.ts`

**Business Function**: 현장 안전 지표 및 사고 통계 분석 대시보드

**Authentication**: Required (JWTUserGuard + HealthGuard + RoleGuard) | **Authorization**: 안전 관리자 + 경영진

**Core Features**:
- 무재해 기록 및 안전 성과 지표
- 사고 발생률 및 경향 분석
- 안전 투자 효과 및 ROI 분석
- 법적 준수 상태 및 개선 권고사항

**Quality Notes**: 완전한 문서화, 데이터 기반 안전 관리 의사결정 지원

---

## 📊 배치 2 통합 완료 결과

### 품질 분석
- **총 처리 문서**: 54개 (배치1: 35개, 배치2: 19개)
- **완성도**: 100% (모든 문서 ✅ Complete)
- **특별 성과**: 110+ 실제 문서 분석을 통한 핵심 19개 API 선별

### 주요 발견사항 (배치 2)
1. **생명 안전 시스템**: 실시간 대피 추적, GPS 모니터링, 응급의료 정보 연동
2. **법적 완전 준수**: 중대재해처벌법, 화학물질 관리법, 소방법 등 완벽 반영
3. **다중 채널 통합**: FCM + SMS + 사이렌 + WebSocket 통합 긴급 알림
4. **전문 대응 체계**: 화재, 화학물질, 기상재해 등 재해별 전문 대응팀

### 다음 배치 준비
- **다음 대상**: attendance-management (17개), communication (17개) 도메인
- **예상 배치 크기**: 34개 문서  
- **현재 진행률**: 54/491 (11.0% 완료)
