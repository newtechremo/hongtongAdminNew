# POST /users/back-office/sales-managers/sign-in

## 개요
백오피스 시스템에서 세일즈 매니저가 로그인할 때 사용하는 API입니다. 전화번호와 비밀번호를 통해 인증하며, 성공 시 액세스 토큰과 리프레시 토큰을 반환합니다. 디바이스 토큰을 포함하여 푸시 알림을 위한 정보도 함께 등록합니다.

## 기본 정보
- **HTTP Method**: POST
- **Endpoint**: `/v1/users/back-office/sales-managers/sign-in`
- **Content-Type**: `application/json`
- **인증**: 불필요 (로그인 API)

## Request Body

### SignInBackOfficeAdminDto

```typescript
interface SignInBackOfficeAdminDto {
  phone: string;                    // 전화번호 (ID로 사용)
  password: string;                 // 비밀번호
  deviceToken?: string;            // Android 디바이스 토큰
  appleDeviceToken?: string;       // Apple 디바이스 토큰  
  webDeviceToken?: string;         // Web 디바이스 토큰
}
```

### Request Body Fields

#### phone
- **Type**: `string`
- **Required**: `true`
- **Description**: 세일즈 매니저의 전화번호 (로그인 ID로 사용)
- **Example**: `"01012345678"`
- **Format**: 숫자만, '-' 없이 입력

#### password
- **Type**: `string`
- **Required**: `true`
- **Description**: 리모 프로젝트 관리자로부터 받은 비밀번호
- **Validation**: 문자열 형식 (별도 패스워드 정책 없음)
- **Security**: 평문으로 전송되므로 HTTPS 필수

#### deviceToken (optional)
- **Type**: `string`
- **Required**: `false`
- **Description**: Android 디바이스의 FCM 토큰
- **Usage**: Android 앱 푸시 알림용

#### appleDeviceToken (optional)
- **Type**: `string`
- **Required**: `false`
- **Description**: iOS 디바이스의 APNS 토큰
- **Usage**: iOS 앱 푸시 알림용

#### webDeviceToken (optional)
- **Type**: `string`
- **Required**: `false`
- **Description**: 웹 브라우저의 푸시 알림 토큰
- **Usage**: 웹 브라우저 푸시 알림용

## Request Examples

### 기본 로그인

```http
POST /v1/users/back-office/sales-managers/sign-in
Host: api.hongtong.com
Content-Type: application/json

{
  "phone": "01012345678",
  "password": "salesManagerPassword123"
}
```

### 디바이스 토큰 포함 로그인

```http
POST /v1/users/back-office/sales-managers/sign-in
Host: api.hongtong.com
Content-Type: application/json

{
  "phone": "01012345678",
  "password": "salesManagerPassword123",
  "deviceToken": "android_device_token_here",
  "appleDeviceToken": "ios_device_token_here",
  "webDeviceToken": "web_push_token_here"
}
```

### JavaScript Example

```javascript
const signInSalesManager = async (credentials) => {
  try {
    const response = await fetch('/v1/users/back-office/sales-managers/sign-in', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    // 토큰 저장
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    
    return result;
  } catch (error) {
    console.error('Sales manager sign-in failed:', error);
    throw error;
  }
};

// 사용 예시
await signInSalesManager({
  phone: "01012345678",
  password: "salesManagerPassword123",
  deviceToken: "android_device_token_here"
});
```

### cURL Example

```bash
curl -X POST \
  https://api.hongtong.com/v1/users/back-office/sales-managers/sign-in \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "password": "salesManagerPassword123",
    "deviceToken": "android_device_token_here"
  }'
```

## Response

### Success Response (200 OK)

```typescript
interface SignInResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    uuid: string;
    phone: string;
    state: string;
    userType: string;
    createdAt: string;
    updatedAt: string;
    profile: {
      uuid: string;
      name: string;
      phone: string;
      email?: string;
      address?: string;
      addressDetail?: string;
      nationality?: string;
      salesPartnerCompanyName?: string;
      representativeIndustry?: string;
      isAdmin: boolean;
      isSalesManger: boolean;
      createdAt: string;
      updatedAt: string;
    };
  };
  tokenExpiresIn: number;
}
```

### Success Response Example

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "ACTIVE",
    "userType": "SALES_MANAGER",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z",
    "profile": {
      "uuid": "987f6543-e89b-12d3-a456-426614174111",
      "name": "김세일즈",
      "phone": "01012345678",
      "email": "sales@example.com",
      "address": "서울특별시 강남구",
      "addressDetail": "테헤란로 123",
      "nationality": "한국",
      "salesPartnerCompanyName": "(주)파트너세일즈",
      "representativeIndustry": "건설업",
      "isAdmin": false,
      "isSalesManger": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T11:45:00.000Z"
    }
  },
  "tokenExpiresIn": 3600
}
```

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": [
    "phone should not be empty",
    "password should not be empty"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Invalid phone number or password",
  "error": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Account is deactivated or not approved",
  "error": "Forbidden"
}
```

### 408 Request Timeout

```json
{
  "statusCode": 408,
  "message": "Request timeout. Authentication took too long",
  "error": "Request Timeout"
}
```

### 409 Conflict

```json
{
  "statusCode": 409,
  "message": "Account is already signed in from another device",
  "error": "Conflict"
}
```

### 429 Too Many Requests

```json
{
  "statusCode": 429,
  "message": "Too many login attempts. Please try again later",
  "error": "Too Many Requests"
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

### 인증 프로세스

1. **사용자 검증**
   - 전화번호로 세일즈 매니저 계정 조회
   - 계정 상태 확인 (활성화, 승인 상태 등)

2. **비밀번호 검증**
   - 입력된 비밀번호와 저장된 해시값 비교
   - 로그인 실패 횟수 체크 및 계정 잠금 여부 확인

3. **토큰 생성**
   - JWT 액세스 토큰 생성 (짧은 만료 시간)
   - 리프레시 토큰 생성 (긴 만료 시간)
   - 토큰에 사용자 권한 정보 포함

4. **디바이스 토큰 등록**
   - 제공된 디바이스 토큰들을 FCM 시스템에 등록
   - 기존 토큰과 중복 제거 및 업데이트

5. **세션 관리**
   - 활성 세션 정보 Redis에 저장
   - 로그인 이력 데이터베이스에 기록

### 권한 및 역할

#### 세일즈 매니저 권한
- `isSalesManger: true`
- `isAdmin: false`
- 제한된 백오피스 기능 접근
- 리드 관리 및 매출 관련 기능 중심

#### 접근 가능 기능
- 리드 조회 및 관리
- 세일즈 리포트 확인
- 고객 문의 대응
- 파트너 회사 관리 (제한적)

## Security Considerations

### 인증 보안

1. **비밀번호 보안**
   - HTTPS 필수 (평문 전송)
   - 서버에서 해시 비교
   - 로그인 실패 제한

2. **토큰 보안**
   - JWT 서명 검증
   - 토큰 만료 시간 설정
   - 리프레시 토큰 로테이션

3. **세션 보안**
   - 동시 로그인 제한 옵션
   - 비활성 세션 자동 종료
   - 의심스러운 로그인 감지

### Rate Limiting

```javascript
// 로그인 시도 제한 로직
const loginAttempts = await redis.get(`login_attempts:${phone}`);
if (loginAttempts && parseInt(loginAttempts) >= 5) {
  throw new TooManyRequestException('Too many login attempts');
}
```

### Device Token Security

- 디바이스 토큰은 FCM에만 사용
- 개인정보와 연결되지 않도록 관리
- 정기적인 토큰 정리 작업

## Usage Scenarios

### 1. 웹 백오피스 로그인

```javascript
const backOfficeLogin = async (phone, password) => {
  try {
    const result = await signInSalesManager({
      phone: phone,
      password: password,
      webDeviceToken: await getWebPushToken()
    });
    
    // 토큰을 안전한 곳에 저장
    sessionStorage.setItem('accessToken', result.accessToken);
    
    // 사용자 정보를 앱 상태에 저장
    setCurrentUser(result.user);
    
    return result;
  } catch (error) {
    handleLoginError(error);
  }
};
```

### 2. 모바일 앱 로그인

```javascript
const mobileAppLogin = async (phone, password) => {
  const deviceToken = await messaging.getToken();
  
  const result = await signInSalesManager({
    phone: phone,
    password: password,
    deviceToken: Platform.OS === 'android' ? deviceToken : null,
    appleDeviceToken: Platform.OS === 'ios' ? deviceToken : null
  });
  
  // 토큰을 보안 스토리지에 저장
  await SecureStore.setItemAsync('accessToken', result.accessToken);
  await SecureStore.setItemAsync('refreshToken', result.refreshToken);
  
  return result;
};
```

### 3. 자동 로그인 (토큰 갱신)

```javascript
const autoLogin = async () => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return null;
    
    // 리프레시 토큰으로 새 액세스 토큰 획득
    const response = await fetch('/v1/users/refresh-access-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    
    if (response.ok) {
      const result = await response.json();
      localStorage.setItem('accessToken', result.accessToken);
      return result;
    }
    
    return null;
  } catch (error) {
    console.error('Auto login failed:', error);
    return null;
  }
};
```

## Integration Notes

### FCM (Firebase Cloud Messaging) 연동

로그인 시 디바이스 토큰이 제공되면 FCM 시스템에 자동 등록됩니다:

```javascript
// FCM 토큰 등록 흐름
const setupPushNotifications = async (user, tokens) => {
  if (tokens.deviceToken) {
    await fcm.subscribeToTopic(tokens.deviceToken, `sales-manager-${user.uuid}`);
  }
  
  if (tokens.appleDeviceToken) {
    await apns.register(tokens.appleDeviceToken, user.uuid);
  }
  
  if (tokens.webDeviceToken) {
    await webPush.subscribe(tokens.webDeviceToken, user.uuid);
  }
};
```

### 세션 관리

로그인 성공 시 Redis에 세션 정보가 저장됩니다:

```javascript
// 세션 정보 저장
const sessionData = {
  userId: user.uuid,
  userType: 'SALES_MANAGER',
  loginTime: new Date().toISOString(),
  lastActivity: new Date().toISOString(),
  deviceInfo: {
    userAgent: req.headers['user-agent'],
    ip: req.ip
  }
};

await redis.setex(
  `session:${accessToken}`, 
  3600, 
  JSON.stringify(sessionData)
);
```

## Performance Considerations

### 로그인 최적화

- 비밀번호 해시 비교 시간 최적화
- 데이터베이스 쿼리 최적화 (인덱스 활용)
- Redis 캐시 활용한 빈번한 조회 최적화

### 토큰 관리

- JWT 토큰 크기 최소화
- 토큰 페이로드 최적화
- 토큰 검증 캐시 활용

## Related APIs

- `POST /users/back-office/admins/sign-in` - 관리자 로그인
- `POST /users/refresh-access-token` - 토큰 갱신
- `POST /users/sign-out/:connectPlatform` - 로그아웃
- `GET /users/back-office/sales-managers/profiles/detail` - 프로필 조회

## Testing

### Unit Test Example

```javascript
describe('POST /users/back-office/sales-managers/sign-in', () => {
  it('should sign in sales manager successfully', async () => {
    const credentials = {
      phone: '01012345678',
      password: 'validPassword123',
      deviceToken: 'android_token'
    };

    const response = await request(app)
      .post('/v1/users/back-office/sales-managers/sign-in')
      .send(credentials)
      .expect(200);

    expect(response.body.accessToken).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();
    expect(response.body.user.profile.isSalesManger).toBe(true);
  });

  it('should return 401 for invalid credentials', async () => {
    const credentials = {
      phone: '01012345678',
      password: 'wrongPassword'
    };

    await request(app)
      .post('/v1/users/back-office/sales-managers/sign-in')
      .send(credentials)
      .expect(401);
  });
});
```

### Integration Test

```javascript
describe('Sales Manager Authentication Flow', () => {
  it('should complete full authentication flow', async () => {
    // 1. 로그인
    const signInResponse = await signInSalesManager(credentials);
    
    // 2. 인증된 API 호출
    const profileResponse = await request(app)
      .get('/v1/users/back-office/sales-managers/profiles/detail')
      .set('Authorization', `Bearer ${signInResponse.accessToken}`)
      .expect(200);
    
    // 3. 토큰 갱신
    const refreshResponse = await request(app)
      .post('/v1/users/refresh-access-token')
      .send({ refreshToken: signInResponse.refreshToken })
      .expect(200);
    
    expect(refreshResponse.body.accessToken).toBeDefined();
  });
});
```

## Changelog

- **v1.0.0**: 초기 세일즈 매니저 로그인 API 구현
- **v1.1.0**: 디바이스 토큰 지원 추가
- **v1.2.0**: Rate limiting 및 보안 강화
- **v1.3.0**: FCM 연동 및 푸시 알림 지원
- **v1.4.0**: 세션 관리 및 자동 로그아웃 기능 추가