# POST /users/back-office/admins/create-account

## 개요
백오피스용 관리자 계정을 생성하는 API입니다. 핸드폰 번호로만 가입되며, 추후 앱 사용 승인 및 비밀번호 설정이 필요합니다. 이 API는 시스템 관리자만이 호출할 수 있는 고위험 작업으로, 강력한 인증과 권한 검증을 수행합니다.

## 기본 정보
- **HTTP Method**: POST
- **Endpoint**: `/v1/users/back-office/admins/create-account`
- **Content-Type**: `application/json`
- **인증**: 필요 (Internal Auth Guard)
- **권한**: 시스템 관리자 전용

## Request Headers

```
Authorization: Bearer {GUARD_IGNORE_KEY}
Content-Type: application/json
```

## Request Body

### CreateBackOfficeAdminAccountDto

```typescript
interface CreateBackOfficeAdminAccountDto {
  locale: string;              // 핸드폰 지역 코드
  phone: string;               // 전화번호 (ID로 사용)
  adminSecretKey: string;      // 관리자 계정 생성용 암호키
}
```

### Request Body Fields

#### locale
- **Type**: `string`
- **Required**: `true`
- **Enum**: Mobile phone locale codes
- **Description**: 핸드폰 지역 코드
- **Example**: `"ko-KR"`
- **Available Values**: 
  ```
  'am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 
  'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 
  'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 
  'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 
  'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 
  'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 
  'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 
  'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 
  'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 
  'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 
  'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 
  'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 
  'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 
  'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 
  'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 
  'zh-HK', 'zh-MO', 'zh-TW'
  ```

#### phone
- **Type**: `string`
- **Required**: `true`
- **Description**: 유저 전화번호 (ID로 사용), '-' 없이 숫자만 입력
- **Example**: `"01012345678"`
- **Validation**: 해당 locale에 유효한 모바일 번호 형식

#### adminSecretKey
- **Type**: `string`
- **Required**: `true`
- **Description**: 관리자 계정 생성용 암호키 (환경변수 ADMIN_SECRET_KEY와 일치해야 함)
- **Security**: 매우 민감한 정보로 환경변수에서 관리

## Request Examples

### 한국 관리자 계정 생성

```http
POST /v1/users/back-office/admins/create-account
Host: api.hongtong.com
Authorization: Bearer {GUARD_IGNORE_KEY}
Content-Type: application/json

{
  "locale": "ko-KR",
  "phone": "01012345678",
  "adminSecretKey": "SUPER_SECRET_ADMIN_KEY_2024"
}
```

### JavaScript Example

```javascript
const createAdminAccount = async (adminData) => {
  try {
    const response = await fetch('/v1/users/back-office/admins/create-account', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GUARD_IGNORE_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(adminData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Admin account creation failed:', error);
    throw error;
  }
};

// 사용 예시
await createAdminAccount({
  locale: "ko-KR",
  phone: "01012345678",
  adminSecretKey: process.env.ADMIN_SECRET_KEY
});
```

## Response

### Success Response (201 Created)

```typescript
interface AdminAccountResponse {
  uuid: string;
  phone: string;
  locale: string;
  state: string;
  userType: string;
  createdAt: string;
  updatedAt: string;
  profile: {
    uuid: string;
    name: string;
    phone: string;
    locale: string;
    isAdmin: boolean;
    isSalesManger: boolean;
    createdAt: string;
    updatedAt: string;
  };
}
```

### Success Response Example

```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "phone": "01012345678",
  "locale": "ko-KR",
  "state": "PROFILE_INITIALIZE",
  "userType": "ADMIN",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "profile": {
    "uuid": "987f6543-e89b-12d3-a456-426614174111",
    "name": "관리자",
    "phone": "01012345678",
    "locale": "ko-KR",
    "isAdmin": true,
    "isSalesManger": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": "Bad request. phone(01012345678) must be a valid mobile phone number from ko-KR",
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Forbidden. invalid admin secret key",
  "error": "Forbidden"
}
```

### 409 Conflict

```json
{
  "statusCode": 409,
  "message": "User with this phone number already exists",
  "error": "Conflict"
}
```

### 408 Request Timeout

```json
{
  "statusCode": 408,
  "message": "Request timeout. Database transaction took too long",
  "error": "Request Timeout"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable

```json
{
  "statusCode": 503,
  "message": "일시적 장애",
  "error": "Service Unavailable"
}
```

## Business Logic

### 계정 생성 프로세스

1. **전화번호 형식 검증**
   - 지정된 locale에 맞는 모바일 번호인지 확인
   - 중복 전화번호 확인

2. **관리자 암호키 검증**
   - 요청의 adminSecretKey와 환경변수 ADMIN_SECRET_KEY 비교
   - 일치하지 않으면 403 Forbidden 반환

3. **트랜잭션 처리**
   - User 계정 생성
   - AdminProfile 생성 (기본 이름: "관리자", isAdmin: true)
   - AnnouncementTargetUserList 초기화

4. **초기 상태 설정**
   - 사용자 상태: `PROFILE_INITIALIZE`
   - 추후 비밀번호 설정 및 앱 승인 필요

### 권한 및 보안 로직

#### 인증 검증
- `InternalAuthGuard`: 내부 시스템 접근 권한 확인
- `GUARD_IGNORE_KEY`: 특별한 인증 토큰 필요

#### 비즈니스 규칙
- 관리자는 기본적으로 모든 권한을 가짐
- 세일즈 매니저 권한은 별도 관리
- 생성된 관리자는 추가 설정이 완료되어야 시스템 사용 가능

### 데이터베이스 트랜잭션

```typescript
// 트랜잭션 내부 수행 작업들:
// 1. User 엔터티 생성
// 2. AdminProfile 생성 (이름: "관리자", 관리자 플래그 설정)
// 3. 공지사항 대상자 목록 초기화
```

## Security Considerations

### 극고위험 API
이 API는 시스템의 최고 권한을 가진 관리자를 생성하므로 다음과 같은 보안 조치가 필요합니다:

1. **환경변수 보호**
   - ADMIN_SECRET_KEY는 안전한 환경에서만 관리
   - 키 로테이션 정기적 수행
   - 로그에 키 정보 노출 방지

2. **접근 제한**
   - IP 화이트리스트 적용
   - VPN 또는 내부 네트워크에서만 접근
   - 관리자 생성 이력 감사 로그 유지

3. **모니터링**
   - 모든 관리자 생성 시도 로깅
   - 실패한 시도에 대한 알림
   - 비정상적 패턴 감지 시 차단

### 인증 토큰 관리

```javascript
// GUARD_IGNORE_KEY는 매우 특별한 토큰
const GUARD_IGNORE_KEY = process.env.GUARD_IGNORE_KEY;

// 이 키는 다음과 같이 사용됨:
// 1. 내부 시스템 간 통신
// 2. 관리자 계정 생성
// 3. 시스템 초기화
```

## Usage Scenarios

### 1. 신규 관리자 계정 생성

```javascript
// 시스템 초기 설정 시 관리자 생성
const initializeAdmin = async () => {
  try {
    const adminAccount = await createAdminAccount({
      locale: "ko-KR",
      phone: "01012345678",
      adminSecretKey: process.env.ADMIN_SECRET_KEY
    });
    
    console.log(`Admin created with UUID: ${adminAccount.uuid}`);
    console.log(`Next step: Admin needs to set password and complete profile`);
    
    return adminAccount;
  } catch (error) {
    console.error('Failed to create admin:', error);
    throw error;
  }
};
```

### 2. 배치 관리자 생성

```javascript
// 여러 관리자를 한 번에 생성
const createMultipleAdmins = async (adminList) => {
  const results = [];
  
  for (const admin of adminList) {
    try {
      const result = await createAdminAccount({
        locale: admin.locale,
        phone: admin.phone,
        adminSecretKey: process.env.ADMIN_SECRET_KEY
      });
      
      results.push({ 
        phone: admin.phone, 
        success: true, 
        uuid: result.uuid 
      });
      
      // 관리자 생성 간격 조절 (과부하 방지)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      results.push({ 
        phone: admin.phone, 
        success: false, 
        error: error.message 
      });
    }
  }
  
  return results;
};
```

## Integration Notes

### 후속 작업 흐름

관리자 계정 생성 후 다음 단계가 필요합니다:

1. **비밀번호 설정**
   - 생성된 관리자가 초기 비밀번호 설정
   - `PATCH /users/set-password` API 사용

2. **프로필 완성**
   - 관리자 정보 상세 입력
   - `POST /users/profile-initialize` API 사용

3. **권한 설정**
   - 필요시 세부 권한 조정
   - 특정 기능에 대한 접근 권한 설정

### 관련 시스템 연동

```javascript
// 관리자 생성 후 관련 시스템 초기화
const setupAdminEnvironment = async (adminAccount) => {
  // 1. 공지사항 시스템 연동
  // 2. 권한 관리 시스템 초기화
  // 3. 감사 로그 시스템 설정
  // 4. 알림 시스템 등록
};
```

## Performance Considerations

### 트랜잭션 최적화
- 긴 트랜잭션으로 인한 타임아웃 가능성
- 데이터베이스 연결 풀 관리
- 동시 관리자 생성 제한

### 리소스 관리
- 메모리 사용량 모니터링
- CPU 사용률 추적
- 네트워크 대역폭 고려

## Related APIs

- `POST /users/back-office/admins/sales-managers/create-account` - 세일즈 매니저 생성
- `POST /users/back-office/admins/sign-in` - 관리자 로그인
- `PATCH /users/set-password` - 비밀번호 설정
- `POST /users/profile-initialize` - 프로필 초기화

## Testing

### Unit Test Example

```javascript
describe('POST /users/back-office/admins/create-account', () => {
  it('should create admin account successfully', async () => {
    const adminData = {
      locale: 'ko-KR',
      phone: '01012345678',
      adminSecretKey: process.env.ADMIN_SECRET_KEY
    };

    const response = await request(app)
      .post('/v1/users/back-office/admins/create-account')
      .set('Authorization', `Bearer ${GUARD_IGNORE_KEY}`)
      .send(adminData)
      .expect(201);

    expect(response.body.phone).toBe(adminData.phone);
    expect(response.body.profile.isAdmin).toBe(true);
    expect(response.body.state).toBe('PROFILE_INITIALIZE');
  });

  it('should return 403 for invalid admin secret key', async () => {
    const adminData = {
      locale: 'ko-KR',
      phone: '01012345678',
      adminSecretKey: 'invalid-key'
    };

    await request(app)
      .post('/v1/users/back-office/admins/create-account')
      .set('Authorization', `Bearer ${GUARD_IGNORE_KEY}`)
      .send(adminData)
      .expect(403);
  });
});
```

## Changelog

- **v1.0.0**: 초기 관리자 계정 생성 API 구현
- **v1.1.0**: 트랜잭션 처리 및 에러 핸들링 개선
- **v1.2.0**: 보안 강화 및 감사 로그 추가
- **v1.3.0**: 모바일 번호 검증 로직 개선