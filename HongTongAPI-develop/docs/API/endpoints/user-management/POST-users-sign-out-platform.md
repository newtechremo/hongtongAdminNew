# POST /v1/users/sign-out/:connectPlatform

## Overview
사용자의 특정 플랫폼(Android, iOS, Web)에서 로그아웃을 처리하는 API입니다. 디바이스 토큰 제거, 소켓 연결 해제, 세션 정리 등을 통해 완전한 로그아웃을 구현하며, 다중 플랫폼 환경에서 플랫폼별 독립적인 로그아웃을 지원합니다.

## Technical Specification

### Method & Path
- **Method**: `POST`
- **Path**: `/v1/users/sign-out/:connectPlatform`
- **Authentication**: `JWT Bearer Token` (expired tokens accepted)

### Guards & Middleware
- `HealthStatusCheckGuard`: System health validation

### Content Type
- **Request**: `application/json`
- **Response**: `application/json`

## Request Specification

### Headers
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
Accept: application/json
```

### Path Parameters
```typescript
{
  "connectPlatform": "web" | "android" | "ios"  // Required: Platform to sign out from
}
```

### Body Parameters
None - All required information is extracted from the JWT token and path parameter.

### Request Examples

#### Web Platform Sign Out
```bash
curl -X POST /v1/users/sign-out/web \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### Android Platform Sign Out
```bash
curl -X POST /v1/users/sign-out/android \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

#### iOS Platform Sign Out
```bash
curl -X POST /v1/users/sign-out/ios \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

## Response Specification

### Success Response (200 OK)
```json
{
  "isDeviceTokenRemoveSuccess": true,
  "isConnectionRemoveSuccess": true
}
```

#### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `isDeviceTokenRemoveSuccess` | boolean | FCM device token removal success status |
| `isConnectionRemoveSuccess` | boolean | WebSocket connection cleanup success status |

### Error Responses

#### 400 Bad Request - Invalid Platform
```json
{
  "error": "Bad Request",
  "message": "connectPlatform must be one of: web, android, ios",
  "statusCode": 400
}
```

#### 401 Unauthorized - Invalid Token
```json
{
  "error": "Unauthorized",
  "message": "Invalid JWT token format",
  "statusCode": 401
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Sign out rate limit exceeded",
  "statusCode": 429,
  "retryAfter": 60
}
```

#### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "Failed to process sign out request",
  "statusCode": 500
}
```

## Business Logic

### Sign Out Process Flow
```
POST /v1/users/sign-out/:connectPlatform
↓
[JWT Token Validation - Even Expired Tokens Accepted]
├─ Extract user UUID from token payload
└─ Validate platform parameter
↓
[Platform-Specific Device Token Removal]
├─ Remove FCM device token for specified platform
│  ├─ Android: Clear deviceToken field
│  ├─ iOS: Clear appleDeviceToken field
│  └─ Web: Clear webDeviceToken field
├─ Keep other platform tokens intact
└─ Update user record in database
↓
[WebSocket Connection Cleanup]
├─ Disconnect user from platform-specific namespaces
├─ Remove from all active rooms for the platform
├─ Clean up session data in Redis
└─ Notify other connected sessions (if needed)
↓
[Session & Cache Cleanup]
├─ Remove platform-specific session data
├─ Clear cached permissions for platform
├─ Update last activity timestamp
└─ Log sign out event
↓
[Response Generation]
└─ Return cleanup operation results
```

### Platform-Specific Logic
1. **Android (`android`)**:
   - Removes `deviceToken` field from user record
   - Disconnects from Android namespace in WebSocket
   - Clears Android-specific push notification registrations

2. **iOS (`ios`)**:
   - Removes `appleDeviceToken` field from user record
   - Disconnects from iOS namespace in WebSocket
   - Clears iOS-specific push notification registrations

3. **Web (`web`)**:
   - Removes `webDeviceToken` field from user record
   - Disconnects from Web namespace in WebSocket
   - Clears browser-specific session data

### Multi-Platform Considerations
- Users can be signed in on multiple platforms simultaneously
- Sign out from one platform doesn't affect other platforms
- Each platform maintains independent session state
- Cross-platform notifications remain active for signed-in platforms

## Database Operations

### MySQL Tables
- **users**: Device token removal
  ```sql
  UPDATE users 
  SET deviceToken = NULL, lastSignOutAt = NOW() 
  WHERE uuid = ? AND platform = 'android'
  ```
  ```sql
  UPDATE users 
  SET appleDeviceToken = NULL, lastSignOutAt = NOW() 
  WHERE uuid = ? AND platform = 'ios'
  ```
  ```sql
  UPDATE users 
  SET webDeviceToken = NULL, lastSignOutAt = NOW() 
  WHERE uuid = ? AND platform = 'web'
  ```

### Redis Operations
- **Session Cleanup**:
  - `DEL user_session:{userUUID}:{platform}`: Remove platform-specific session
  - `SREM active_users:{platform}: {userUUID}`: Remove from active users set
  - `DEL websocket_connections:{userUUID}:{platform}`: Clean socket connections

### MongoDB Collections
- **user_activity_logs**: Sign out event logging
  ```json
  {
    "userUUID": "550e8400-e29b-41d4-a716-446655440000",
    "action": "SIGN_OUT", 
    "platform": "android",
    "timestamp": "2024-08-27T03:30:00.000Z",
    "ipAddress": "203.104.144.xxx",
    "success": true
  }
  ```

## Dependencies

### Internal Services
- `UsersService.removeDeviceTokenByPlatform()`: Platform-specific token removal
- `JWTUtil.verifyJWTIgnoreExpired()`: Token validation (accepts expired tokens)
- `WebSocketService`: Connection management and cleanup

### External Services
- **Redis**: Session and connection state management
- **FCM (Firebase Cloud Messaging)**: Device token unregistration
- **WebSocket Server**: Real-time connection management

### Background Jobs
- **Session Cleanup**: Periodic cleanup of stale sessions
- **Analytics Processing**: Sign out event aggregation for usage analytics

## Security Considerations

### Token Handling
- **Expired Tokens Accepted**: Allows sign out even with expired tokens
- **Token Blacklisting**: Not implemented (stateless design)
- **Cross-Platform Security**: Each platform maintains independent security context

### Session Security
- **Complete Cleanup**: All platform-specific session data removed
- **Connection Termination**: Active WebSocket connections properly closed
- **Cache Invalidation**: All cached user data for platform cleared

### Privacy & Compliance
- **Data Retention**: Sign out events logged for audit purposes
- **GDPR Compliance**: Users can sign out independently from each platform
- **Session Privacy**: No cross-platform session leakage

## Performance Considerations

### Optimization Strategies
- **Async Operations**: Device token removal and connection cleanup run in parallel
- **Minimal Database Impact**: Only one UPDATE query per sign out
- **Redis Efficiency**: Batch Redis operations for session cleanup

### Rate Limiting
- **User-based**: 10 sign outs per minute per user
- **IP-based**: 50 sign out requests per minute per IP
- **Platform-based**: Independent limits for each platform

### Caching Strategy
- **Session Cache**: Immediate removal from Redis cache
- **User Data Cache**: Platform-specific cache invalidation
- **Connection Pool**: Efficient WebSocket connection management

## Error Handling

### Common Error Scenarios
1. **Invalid Platform**: Unsupported platform parameter
2. **Token Issues**: Malformed or completely invalid tokens
3. **Database Failure**: Connection issues during token removal
4. **Redis Failure**: Session cleanup failures

### Retry Logic
- **Database Operations**: 3 retries with exponential backoff
- **Redis Operations**: 2 retries with immediate retry
- **WebSocket Cleanup**: Best effort, doesn't fail the request

### Graceful Degradation
- Device token removal failure doesn't block sign out
- WebSocket cleanup failure doesn't block sign out
- Partial failures still return success with appropriate flags

## Usage Examples

### JavaScript (Frontend)
```javascript
const signOut = async (platform) => {
  const token = localStorage.getItem('accessToken');
  
  try {
    const response = await fetch(`/v1/users/sign-out/${platform}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await response.json();
    
    if (result.isDeviceTokenRemoveSuccess && result.isConnectionRemoveSuccess) {
      // Complete sign out successful
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
  } catch (error) {
    console.error('Sign out failed:', error);
  }
};

// Sign out from web platform
signOut('web');
```

### React Native (Mobile)
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

const signOutFromPlatform = async () => {
  const token = await AsyncStorage.getItem('accessToken');
  const platform = Platform.OS; // 'ios' or 'android'
  
  try {
    const response = await fetch(`/v1/users/sign-out/${platform}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await response.json();
    
    if (result.isDeviceTokenRemoveSuccess) {
      await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
      // Navigate to login screen
    }
  } catch (error) {
    console.error('Sign out failed:', error);
  }
};
```

### Node.js (Server-side)
```javascript
const axios = require('axios');

const forceUserSignOut = async (userToken, platform) => {
  try {
    const response = await axios.post(`/v1/users/sign-out/${platform}`, {}, {
      headers: {
        'Authorization': `Bearer ${userToken}`
      }
    });
    
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      // Token expired but sign out still processed
      return { success: true, message: 'Signed out with expired token' };
    }
    throw error;
  }
};
```

## Integration Notes

### Multi-Platform App Architecture
- Maintain separate device tokens for each platform
- Handle sign out confirmations on each platform
- Coordinate cross-platform user experience

### WebSocket Integration
- Emit sign out events to other connected clients
- Handle graceful connection termination
- Maintain platform-specific namespaces

### Analytics Integration
- Track sign out patterns by platform
- Monitor sign out success rates
- Analyze user session durations

### Push Notification Impact
- Stop sending notifications to signed-out platform
- Continue notifications to other active platforms
- Handle notification cleanup for FCM tokens

---
**Related APIs**:
- `POST /v1/users/sign-in` - User authentication
- `POST /v1/users/refresh-token` - Token refresh
- `GET /v1/users/profiles` - User profile information
- `PATCH /v1/users/update-device-token` - Device token management

**Last Updated**: 2024-08-27