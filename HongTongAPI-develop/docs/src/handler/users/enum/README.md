# 사용자 열거형 모듈 (Users Enums)

## 개요
사용자 관리를 위한 열거형 타입 정의 모듈로, 사용자 상태, 권한 타입, 연결 플랫폼 등의 상수값을 체계적으로 관리합니다.

**위치**: `./src/handler/users/enum/`  
**우선순위**: P1 (핵심 비즈니스 기능)  
**파일 수**: 3개  

## 아키텍처 개요

### 기술 스택
- **TypeScript Enum**: 전통적인 enum 방식
- **Const Assertion**: `as const` 패턴으로 타입 안전성 보장
- **Type Union**: keyof 연산자를 통한 타입 추론
- **상태 매핑**: 숫자형 상태 코드와 문자열 매핑

### 의존성 관계
```
users/enum/
├── Internal Dependencies: (없음 - 독립적인 상수 모듈)
├── Used By:
│   ├── ../entities/user.entity.ts (User Entity에서 사용)
│   ├── ../dto/*.dto.ts (DTO 검증에서 사용)
│   ├── ../users.service.ts (비즈니스 로직에서 사용)
│   └── ../users.controller.ts (API 응답에서 사용)
└── External Dependencies: (없음)
```

## 핵심 구성요소

### 1. 사용자 타입 열거형 (`user-type.enum.ts`)

```typescript
export enum USER_TYPE {
  ADMIN = 'ADMIN',                    // 백오피스 루트 관리자
  SALES_MANAGER = 'SALES_MANAGER',    // 영업 협력사 계정
  OWNER = 'OWNER',                    // 최고 권한자
  CO_OWNER = 'CO_OWNER',             // 공동 관리자
  MANAGER = 'MANAGER',               // 일반 관리자
  VIEWER = 'VIEWER',                 // 조회 권한자
  COMMON_MEMBER = 'COMMON_MEMBER',   // 일반 사용자
}
```

**권한 계층 구조**:
```
ADMIN (최고 관리자)
├── SALES_MANAGER (영업 관리)
└── 현장 권한
    ├── OWNER (소유자)
    ├── CO_OWNER (공동 소유자)
    ├── MANAGER (관리자)
    ├── VIEWER (조회자)
    └── COMMON_MEMBER (일반 회원)
```

**주요 특징**:
- **ADMIN**: 리모 백오피스 루트 관리자 (시스템에 1개만 존재)
- **SALES_MANAGER**: 영업 협력사 계정 (추천코드 관리, 여러 개 존재 가능)
- **현장 권한**: OWNER ~ COMMON_MEMBER (현장/회사/팀 단위 권한)

### 2. 사용자 상태 열거형 (`user-state.enum.ts`)

#### 기본 상태 정의
```typescript
export enum USER_STATE {
  NEED_PASSWORD_SET = 'NEED_PASSWORD_SET',
  ACCOUNT_INITIALIZED = 'ACCOUNT_INITIALIZED', 
  PROFILE_SETTING_INITIALIZED = 'PROFILE_SETTING_INITIALIZED',
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = 'PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE',
  TERMS_OF_SERVICE_AGREEMENT = 'TERMS_OF_SERVICE_AGREEMENT',
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = 'TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE',
  SIGNATURE_INITIALIZED_AND_COMPLETED = 'SIGNATURE_INITIALIZED_AND_COMPLETED',
  REMOVED = 'REMOVED',
}
```

#### 상태별 설명 (Swagger 문서용)
```typescript
export enum USER_STATE_SWAGGER {
  NEED_PASSWORD_SET = 'users/create-account api를 통과한 상태(핸드폰 번호로만 가입이 되어 비밀번호가 없다.)로 비밀번호 세팅이 필요한 상태',
  ACCOUNT_INITIALIZED = '비밀번호 세팅까지 완료된 상태로 users/profile-initialize api로 넘어가면 된다.',
  PROFILE_SETTING_INITIALIZED = '유저 프로필까지 생성된 상태로 이용약관 동의여부 users/terms-of-service-agreement api로 넘어가면 된다.',
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = '[당일 출근 신규 등록자] 유저 프로필까지 생성된 상태로 이용약관 동의여부 users/terms-of-service-agreement api로 넘어가면 된다.',
  TERMS_OF_SERVICE_AGREEMENT = '이용약관 동의여부가 완료된 상태로 users/signature-initialize api로 넘어가면 된다.',
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = '[당일 출근 신규 등록자] 이용약관 동의여부가 완료된 상태로 users/signature-initialize api로 넘어가면 된다.',
  SIGNATURE_INITIALIZED_AND_COMPLETED = '서명 등록 완료 & 계정 생성 완료',
  REMOVED = '탈퇴한 유저',
}
```

#### 숫자형 상태 매핑
```typescript
export enum USER_STATE_NUMBER {
  NEED_PASSWORD_SET = 0,
  ACCOUNT_INITIALIZED = 1,
  PROFILE_SETTING_INITIALIZED = 2,
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = 2,      // 동일 레벨
  TERMS_OF_SERVICE_AGREEMENT = 3,
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = 3,       // 동일 레벨  
  SIGNATURE_INITIALIZED_AND_COMPLETED = 4,
  REMOVED = 5,
}
```

#### 상태 변환 유틸리티
```typescript
export type UserStateType = keyof typeof USER_STATE;

export const userStateToNumber = (userState: UserStateType) => {
  return USER_STATE_NUMBER[userState];
};
```

### 3. 연결 플랫폼 열거형 (`connect-type.enum.ts`)

```typescript
export const ConnectPlatformEnum = {
  web: 'web',
  android: 'android', 
  ios: 'ios',
} as const;

export type ConnectPlatform = keyof typeof ConnectPlatformEnum;
```

**설계 특징**:
- **Const Assertion**: `as const`로 불변 객체 생성
- **Type Safety**: keyof 연산자로 타입 안전성 보장
- **확장성**: 새로운 플랫폼 추가 용이

## 비즈니스 로직

### 1. 사용자 등록 플로우

#### 일반 사용자 등록
```
1. NEED_PASSWORD_SET        ← 초기 계정 생성 (전화번호만)
    ↓ users/set-password
2. ACCOUNT_INITIALIZED      ← 비밀번호 설정 완료
    ↓ users/profile-initialize  
3. PROFILE_SETTING_INITIALIZED ← 프로필 생성 완료
    ↓ users/terms-of-service-agreement
4. TERMS_OF_SERVICE_AGREEMENT ← 약관 동의 완료
    ↓ users/signature-initialize
5. SIGNATURE_INITIALIZED_AND_COMPLETED ← 가입 완료
```

#### 당일 출근 승인 사용자 등록
```
1. NEED_PASSWORD_SET
    ↓ 
2. ACCOUNT_INITIALIZED
    ↓
3. PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE ← 당일 출근 승인
    ↓
4. TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE ← 약관 동의 (당일 출근)
    ↓
5. SIGNATURE_INITIALIZED_AND_COMPLETED ← 가입 완료
```

### 2. 권한 관리 시스템

#### 관리자 권한 분리
```typescript
// Entity에서 관리자 구분
isAdmin: boolean                              // 백오피스 관리자 여부
adminRole?: 'ADMIN' | 'SALES_MANAGER'        // 관리자 권한 레벨

// Permission에서 현장 권한 관리  
role: USER_TYPE                               // 현장/회사/팀 권한
```

#### 권한 검증 로직
```typescript
// 백오피스 관리자 체크
if (user.isAdmin && user.adminRole === 'ADMIN') {
  // 시스템 전체 권한
}

// 영업 관리자 체크
if (user.isAdmin && user.adminRole === 'SALES_MANAGER') {
  // 추천코드 관리 권한
}

// 현장 권한 체크
if ([USER_TYPE.OWNER, USER_TYPE.CO_OWNER].includes(permission.role)) {
  // 현장 관리 권한
}
```

### 3. 플랫폼별 처리

#### FCM 토큰 관리
```typescript
switch (platform) {
  case 'android':
    user.deviceToken = fcmToken;
    break;
  case 'ios':
    user.appleDeviceToken = fcmToken;
    break;
  case 'web':
    user.webDeviceToken = fcmToken;
    break;
}
```

#### API 응답 분기
```typescript
// 플랫폼별 응답 형식
if (connectPlatform === 'web') {
  return webSpecificResponse;
} else {
  return mobileResponse;
}
```

## 기술적 특징

### 1. 타입 안전성 보장
```typescript
// Enum 방식 - 자동 완성 지원
state: USER_STATE.ACCOUNT_INITIALIZED

// Const assertion 방식 - 타입 추론
platform: ConnectPlatform  // 'web' | 'android' | 'ios'
```

### 2. 문서화 친화적 설계
```typescript
// API 문서에서 자동으로 enum 값 표시
@ApiProperty({
  enum: USER_TYPE,
  description: '사용자 권한 타입'
})
role: USER_TYPE;
```

### 3. 상태 진행도 수치화
```typescript
// 가입 진행률 계산
const progress = (userStateToNumber(user.state) / 4) * 100;
// SIGNATURE_INITIALIZED_AND_COMPLETED = 4 (완료)
```

### 4. 확장 가능한 구조
```typescript
// 새로운 플랫폼 추가
export const ConnectPlatformEnum = {
  web: 'web',
  android: 'android',
  ios: 'ios',
  desktop: 'desktop',     // 새 플랫폼
} as const;
```

## 데이터베이스 연동

### 1. Enum 값 저장
```sql
-- MySQL에서 ENUM 타입 사용
state ENUM(
  'NEED_PASSWORD_SET',
  'ACCOUNT_INITIALIZED', 
  'PROFILE_SETTING_INITIALIZED',
  'PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE',
  'TERMS_OF_SERVICE_AGREEMENT',
  'TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE', 
  'SIGNATURE_INITIALIZED_AND_COMPLETED',
  'REMOVED'
)

-- 또는 VARCHAR로 저장
admin_role VARCHAR(255) CHECK (
  admin_role IN ('ADMIN', 'SALES_MANAGER') OR admin_role IS NULL
)
```

### 2. 인덱스 최적화
```sql
-- 상태별 검색 최적화
CREATE INDEX idx_user_state ON users(state);
CREATE INDEX idx_user_admin_role ON users(admin_role);

-- 복합 인덱스
CREATE INDEX idx_user_admin_state ON users(is_admin, admin_role, state);
```

## 통합 지점

### 1. 인증 시스템 연동
- **JWT 클레임**: 사용자 권한 타입 포함
- **권한 검증**: Guard에서 enum 값 기반 검증
- **세션 관리**: 상태별 접근 가능 API 제한

### 2. API 응답 표준화
- **상태 코드**: HTTP 상태와 사용자 상태 매핑
- **에러 메시지**: 상태별 맞춤 에러 메시지
- **진행률 표시**: 수치화된 가입 진행률

### 3. 알림 시스템 연동
- **플랫폼별 푸시**: ConnectPlatform 기반 FCM 전송
- **권한별 알림**: USER_TYPE에 따른 알림 내용 차별화
- **상태별 알림**: 가입 단계별 안내 메시지

### 4. 출석 관리 시스템 연동
- **당일 출근 플래그**: ATTENDANCE 접미사 상태 활용
- **권한별 출석**: USER_TYPE에 따른 출석 권한 차별화
- **상태별 출석**: 가입 완료 여부에 따른 출석 허용

## 확장 가이드라인

### 1. 새로운 사용자 상태 추가
```typescript
// 1. USER_STATE에 추가
export enum USER_STATE {
  // 기존 상태들...
  NEW_VERIFICATION_REQUIRED = 'NEW_VERIFICATION_REQUIRED',
}

// 2. 설명 추가
export enum USER_STATE_SWAGGER {
  // 기존 설명들...
  NEW_VERIFICATION_REQUIRED = '추가 인증이 필요한 상태',
}

// 3. 숫자 매핑 추가
export enum USER_STATE_NUMBER {
  // 기존 매핑들...
  NEW_VERIFICATION_REQUIRED = 6,
}
```

### 2. 새로운 권한 타입 추가
```typescript
export enum USER_TYPE {
  // 기존 권한들...
  SUPER_ADMIN = 'SUPER_ADMIN',    // 새로운 권한
}
```

### 3. 새로운 플랫폼 추가
```typescript
export const ConnectPlatformEnum = {
  // 기존 플랫폼들...
  smartwatch: 'smartwatch',      // 새 플랫폼
} as const;
```

## 개발 가이드

### 1. Enum 사용 패턴
```typescript
// ✅ 올바른 사용
if (user.state === USER_STATE.ACCOUNT_INITIALIZED) {
  // 처리 로직
}

// ❌ 잘못된 사용  
if (user.state === 'ACCOUNT_INITIALIZED') {
  // 문자열 하드코딩 금지
}
```

### 2. 타입 가드 활용
```typescript
const isCompletedUser = (state: USER_STATE): boolean => {
  return state === USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
};

const isAttendanceEnabledState = (state: USER_STATE): boolean => {
  return state.includes('WITH_ATTENDANCE');
};
```

### 3. 상태 전이 검증
```typescript
const canTransitionTo = (
  currentState: USER_STATE, 
  targetState: USER_STATE
): boolean => {
  const currentLevel = userStateToNumber(currentState);
  const targetLevel = userStateToNumber(targetState);
  
  return targetLevel === currentLevel + 1;
};
```

---

✅ **Created documentation**: `./docs/src/handler/users/enum/README.md`