# 사용자 DTO 모듈 (Users DTOs)

## 개요
사용자 관리를 위한 데이터 전송 객체(DTO) 모듈로, 사용자 계정 생성, 인증, 프로필 관리 등의 API 요청/응답을 처리합니다.

**위치**: `./src/handler/users/dto/`  
**우선순위**: P1 (핵심 비즈니스 기능)  
**파일 수**: 16개  

## 아키텍처 개요

### 기술 스택
- **검증 프레임워크**: class-validator + class-transformer
- **API 문서화**: @nestjs/swagger
- **국제화**: ValidatorJS (전화번호 검증)
- **암호화**: crypto-js (데이터 암호화)
- **패스워드 검증**: 커스텀 IsHongTongPassword 데코레이터

### 의존성 관계
```
users/dto/
├── Internal Dependencies:
│   ├── ../enum/user-type.enum.ts (USER_TYPE)
│   ├── ../enum/user-state.enum.ts (USER_STATE) 
│   └── ../entities/user.entity.ts (User)
├── System Dependencies:
│   ├── ../../../base/pageNation.ts (PageNation)
│   ├── ../../../utils/validators/ (커스텀 검증)
│   ├── ../../../utils/transformWrapper.ts (변환 유틸)
│   └── ../../../settings/QuotaManager.ts (GENDER_ENUM)
└── External Dependencies:
    ├── @nestjs/swagger (API 문서화)
    ├── class-validator (DTO 검증)
    ├── class-transformer (객체 변환)
    └── validator (전화번호 검증)
```

## 핵심 구성요소

### 1. 계정 관리 DTO

#### `create-account.dto.ts`
사용자 계정 생성을 위한 기본 DTO
```typescript
export class CreateAccountDto {
  locale: ValidatorJS.MobilePhoneLocale;  // 국가 코드
  phone: string;                          // 전화번호 (고유 ID)
  name: string;                          // 사용자 이름
  birthDay: Date;                        // 생년월일
  gender: GENDER_ENUM;                   // 성별
  nationality: string;                   // 국적
}
```

#### `sign-up-user.dto.ts`
회원가입용 DTO (이용약관 동의 포함)
```typescript
export class SignUpUserDto {
  locale: ValidatorJS.MobilePhoneLocale;
  phone: string;
  password: string;      // @IsHongTongPassword() 검증
  name: string;
  birthDay: Date;
  gender: string;
  nationality: string;
  service: boolean;      // 서비스 이용약관 동의
  privacy: boolean;      // 개인정보 처리방침 동의
  location: boolean;     // 위치기반 서비스 동의
}
```

### 2. 인증 관련 DTO

#### `sign-in-user.dto.ts`
로그인 DTO
```typescript
export class SignInUserDto {
  phone: string;
  password: string;
  osType?: string;
}
```

#### `refresh-token.dto.ts`
토큰 갱신 DTO
```typescript
export class RefreshTokenDto {
  refreshToken: string;
}
```

#### `create-temporary-access-token.dto.ts`
임시 접근 토큰 생성 DTO
```typescript
export class CreateTemporaryAccessTokenDto {
  userUUID: string;
  temporaryAccessToken: string;
}
```

### 3. 패스워드 관리 DTO

#### `set-password.dto.ts`
패스워드 설정 DTO
```typescript
export class SetPasswordDto {
  phone: string;
  password: string;      // @IsHongTongPassword() 검증
  name: string;
  birthDay: Date;
  gender: GENDER_ENUM;
  nationality: string;
}
```

#### `reset-password.dto.ts`
패스워드 재설정 DTO
```typescript
export class ResetPasswordDto {
  phone: string;
  password: string;      // @IsHongTongPassword() 검증
}
```

### 4. 복합 사용자 생성 DTO

#### `create-user-with-short-url.dto.ts`
현장 관리자용 신규 사용자 등록 DTO (가장 복잡한 DTO)
```typescript
export class CreateUserWithShortURL {
  // 소속 정보
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  affiliatedCompany: string;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  
  // 조직 정보
  teamUUID: string;
  jobTitleUUID: string;
  tongPlaceUUID: string;
  providerUUID: string;
  
  // 개인 정보
  name: string;
  birthDay: Date;
  locale: ValidatorJS.MobilePhoneLocale;
  phone: string;
  password?: string;
  gender: GENDER_ENUM;
  nationality: string;
  
  // 권한 정보
  attendanceApproved: boolean;  // 당일 출근 승인 여부
  role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER;
  
  // 기술 정보
  osType?: string;
  temporaryAccessToken?: string;
}
```

### 5. 사용자 조회 DTO

#### `find-user.dto.ts`
사용자 검색 및 조회 DTO
```typescript
export class FindUserDto {
  userUUID?: string;
  phone?: string;
  select?: FindOptionsSelect<User>;
}

export class SearchUserListByKeyWordDto extends PageNation {
  keyword?: string;  // 검색 키워드 (최대 1000자)
}
```

### 6. 기기 및 설정 DTO

#### `update-device-token.dto.ts`
FCM 디바이스 토큰 갱신 DTO
```typescript
export class UpdateDeviceTokenDto {
  deviceToken?: string;      // Android FCM 토큰
  appleDeviceToken?: string; // iOS FCM 토큰
  webDeviceToken?: string;   // Web FCM 토큰
}
```

#### `get-cognito-token.dto.ts`
AWS Cognito 토큰 획득 DTO
```typescript
export class GetCognitoTokenDto {
  userUUID: string;
}
```

### 7. 기타 관리 DTO

#### `terms-of-service-agreement.dto.ts`
이용약관 동의 DTO
```typescript
export class TermsOfServiceAgreementDto {
  service: boolean;
  privacy: boolean;
  location: boolean;
  signature?: string;
}
```

#### `remove-user.dto.ts`
사용자 계정 삭제 DTO
```typescript
export class RemoveUserDto {
  userUUID: string;
}
```

## 중요한 비즈니스 로직

### 1. 패스워드 검증 규칙
`@IsHongTongPassword()` 데코레이터를 통한 이중 패스워드 정책:
- **6자리 숫자** 패스워드 (간편 접근)
- **강력한 패스워드** (최소 8자, 소문자+숫자+특수문자 각 1개 이상)

### 2. 사용자 상태 관리 플로우
```
NEED_PASSWORD_SET → ACCOUNT_INITIALIZED → 
PROFILE_SETTING_INITIALIZED → TERMS_OF_SERVICE_AGREEMENT → 
SIGNATURE_INITIALIZED_AND_COMPLETED
```

### 3. 권한 레벨 시스템
- **ADMIN**: 백오피스 루트 관리자 (1개만 존재)
- **SALES_MANAGER**: 영업 협력사 계정 (추천코드 관리)
- **OWNER**: 최고 권한자
- **CO_OWNER**: 공동 관리자
- **MANAGER**: 일반 관리자
- **COMMON_MEMBER**: 일반 사용자

### 4. 다국적 지원
140개 이상의 국가 전화번호 형식 지원:
```typescript
ValidatorJS.MobilePhoneLocale // 'ko-KR', 'en-US', 'ja-JP' 등
```

## 기술적 특징

### 1. API 문서화 패턴
```typescript
@ApiProperty({
  description: `설명 ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(ENUM)
  ])}`,
  required: true,
  nullable: false,
  enum: ENUM_VALUES
})
```

### 2. 검증 데코레이터 체인
```typescript
@Transform(transformWrapper(Boolean), { toClassOnly: true })
@IsBoolean()
@IsOptional()
```

### 3. 커스텀 검증기
- `@IsLocaleMobile()`: 국가별 전화번호 형식 검증
- `@IsHongTongPassword()`: 현장통 패스워드 정책 검증

### 4. 생성자 패턴
모든 DTO는 선택적 매개변수 생성자를 제공:
```typescript
constructor(params?: {...}) {
  if (params) {
    // 속성 할당
  }
}
```

## 통합 지점

### 1. 현장 관리 시스템 연동
- **TongPlace**: 현장 정보
- **Contractor**: 시공사 정보  
- **PartnerCompany**: 협력사 정보
- **Team**: 팀 정보
- **JobTitle**: 직책 정보

### 2. 권한 관리 시스템 연동
- 다층 권한 구조 (현장 → 회사 → 팀 → 개인)
- 실시간 권한 검증

### 3. 출석 관리 시스템 연동
- 당일 출근 승인 (`attendanceApproved`)
- 출석 상태별 사용자 플로우

## 보안 고려사항

### 1. 데이터 암호화
```typescript
// Short URL을 통한 암호화된 사용자 정보 전송
export class CreateUserWithShortURLQuery {
  data: string; // 암호화된 신규 유저 정보
}
```

### 2. 토큰 관리
- **JWT Access Token**: 일반 API 접근
- **Refresh Token**: 토큰 갱신
- **Temporary Access Token**: 임시 접근 권한
- **Device Token**: FCM 푸시 알림

### 3. 입력 검증
- 전화번호 국제 표준 준수
- 패스워드 강도 검증
- UUID v4 형식 검증
- 문자열 길이 제한

## 성능 최적화

### 1. 선택적 필드 로딩
```typescript
select?: FindOptionsSelect<User>; // 필요한 필드만 조회
```

### 2. 페이지네이션
```typescript
export class SearchUserListByKeyWordDto extends PageNation {
  keyword?: string;
}
```

### 3. 인덱싱 고려사항
- `phone`: 고유 인덱스 (사용자 식별자)
- `userUUID`: UUID 인덱스
- 검색 키워드 인덱싱

## 재구성 가이드라인

### 1. 새로운 DTO 추가 시
- 기존 검증 데코레이터 재사용
- API 문서화 패턴 준수
- 생성자 패턴 구현
- 타입 안전성 보장

### 2. 검증 규칙 수정 시
- 커스텀 데코레이터 업데이트
- 관련 DTO 일괄 적용
- 테스트 케이스 업데이트

### 3. 국제화 확장 시
- ValidatorJS locale 추가
- 언어별 에러 메시지
- 문화권별 데이터 형식

---

✅ **Created documentation**: `./docs/src/handler/users/dto/README.md`