# Partner Company Permission Profiles - Responses 분석

## 📋 컴포넌트 개요
- **경로**: `./src/handler/partner-company-permission-profiles/responses`
- **타입**: FOLDER (P1 - 핵심 비즈니스 기능)
- **목적**: 협력업체 권한 프로필 API 응답 타입 정의
- **관련 도메인**: 권한 관리 시스템의 협력업체 권한 프로필

## 🏗️ 기술 아키텍처

### 파일 구조
```
responses/
└── partner-company-permission-profile.success.response.ts
```

### 핵심 구성 요소

#### 1. PartnerCompanyPermissionProfileDefaultSuccessResponse
- **Base Class**: `BasePermissionProfileResponse`
- **용도**: 협력업체 권한 프로필 조회 성공 응답
- **위치**: `partner-company-permission-profile.success.response.ts:8`

## 📊 의존성 분석

### 내부 의존성
```typescript
// 기본 응답 클래스
BasePermissionProfileResponse ← '../../../base/responseBaseClass'

// 관련 도메인 응답 타입
TeamDefaultSuccessResponse ← '../../teams/responses/team.success.response'
UserWithProfileSuccessResponse ← '../../users/responses/user.success.response'
PartnerCompanyDefaultSuccessResponse ← '../../partner-companies/responses/partner-company.success.response'
JobTitleDefaultSuccessResponse ← '../../job-titles/responses/job-title.success.response'
```

### 외부 의존성
- `@nestjs/swagger`: API 문서화 데코레이터

## 🔧 핵심 구현 로직

### 응답 필드 구조
```typescript
export class PartnerCompanyPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
  jobTitle: JobTitleDefaultSuccessResponse;        // 직책/직종 (optional)
  team: TeamDefaultSuccessResponse;                // 소속팀 (optional)
  user: UserWithProfileSuccessResponse;            // 권한 보유 사용자 (required)
  partnerCompany: PartnerCompanyDefaultSuccessResponse; // 소속 협력사 (required)
}
```

### 필드 의미 분석
1. **jobTitle** (`partner-company-permission-profile.success.response.ts:16`)
   - 타입: `JobTitleDefaultSuccessResponse`
   - 필수여부: 선택적 (nullable: true)
   - 설명: 권한 프로필과 연관된 직책/직종 정보

2. **team** (`partner-company-permission-profile.success.response.ts:23`)
   - 타입: `TeamDefaultSuccessResponse`
   - 필수여부: 선택적 (nullable: true)
   - 설명: 권한 프로필과 연관된 팀 정보

3. **user** (`partner-company-permission-profile.success.response.ts:30`)
   - 타입: `UserWithProfileSuccessResponse`
   - 필수여부: 필수 (nullable: false)
   - 설명: 권한을 보유한 사용자 정보

4. **partnerCompany** (`partner-company-permission-profile.success.response.ts:37`)
   - 타입: `PartnerCompanyDefaultSuccessResponse`
   - 필수여부: 필수 (nullable: false)
   - 설명: 권한 프로필이 속한 협력업체 정보

## 📝 비즈니스 로직

### 권한 프로필 관계 모델
이 응답 타입은 협력업체 권한 프로필의 완전한 관계 구조를 나타냅니다:

```
PartnerCompanyPermissionProfile
├── BasePermissionProfileResponse (상속)
│   ├── id, uuid, createdAt, updatedAt (기본 필드)
│   └── state, role (권한 상태 및 역할)
├── user (필수) - 권한 보유자
├── partnerCompany (필수) - 소속 협력업체
├── jobTitle (선택) - 담당 직책
└── team (선택) - 소속 팀
```

### 비즈니스 규칙
1. **필수 관계**: 모든 권한 프로필은 반드시 사용자와 협력업체에 연결
2. **선택적 관계**: 직책과 팀은 상황에 따라 할당될 수 있음
3. **계층 구조**: 협력업체 → 팀 → 사용자 → 직책의 조직 구조 반영

## 🔗 다른 컴포넌트와의 통합

### API 응답 체인
1. **Controller** → **Service** → **Repository**
2. **Entity** → **Response DTO** (현재 컴포넌트)
3. **Swagger Documentation** 자동 생성

### 관련 도메인 연결
- **Users**: 권한 보유자 정보
- **Partner Companies**: 협력업체 정보
- **Teams**: 팀 구조 정보
- **Job Titles**: 직책 정보
- **Base Permission System**: 공통 권한 구조

## 📋 기술 사양

### API 문서화
- **Swagger 지원**: `@ApiProperty` 데코레이터로 완전한 API 문서 자동 생성
- **타입 안전성**: TypeScript 기반 강타입 응답 보장
- **관계 타입**: 순환 참조 방지를 위한 `type: () => Type` 패턴 사용

### 응답 구조 표준화
- **Base Class 상속**: 공통 권한 프로필 필드 재사용
- **일관된 명명**: `*DefaultSuccessResponse` 패턴 준수
- **관계 명시**: 모든 관련 엔티티를 명확히 표현

## 🔄 재구성 가이드라인

### 새로운 응답 타입 추가 시
1. **Base Class 확장**: `BasePermissionProfileResponse` 상속
2. **관계 정의**: 필요한 도메인 응답 타입 import
3. **API 문서화**: `@ApiProperty` 데코레이터 추가
4. **타입 안전성**: 순환 참조 방지 패턴 적용

### 필드 수정 시 고려사항
1. **하위 호환성**: 기존 API 사용자 영향도 검토
2. **관계 무결성**: 관련 도메인과의 일관성 유지
3. **문서 업데이트**: Swagger 문서 자동 반영 확인

### 성능 최적화
1. **지연 로딩**: 복잡한 관계 데이터의 선택적 로딩
2. **응답 크기**: 불필요한 중첩 데이터 최소화
3. **캐싱 전략**: 자주 조회되는 권한 정보 캐싱 고려

## 📚 관련 문서
- [Partner Company Permission Profiles Entity](../entities/)
- [Base Permission System](../../../base/)
- [Users Responses](../../users/responses/)
- [Partner Companies Responses](../../partner-companies/responses/)
- [Teams Responses](../../teams/responses/)
- [Job Titles Responses](../../job-titles/responses/)

---

*이 문서는 협력업체 권한 프로필 응답 타입의 완전한 기술 사양을 제공합니다. 권한 관리 시스템의 핵심 구성 요소로서 협력업체와 사용자 간의 권한 관계를 정확히 표현합니다.*