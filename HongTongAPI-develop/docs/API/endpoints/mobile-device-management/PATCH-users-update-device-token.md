# Update FCM Device Token

**Endpoint:** `PATCH /users/update-device-token`

**Description:** Updates Firebase Cloud Messaging (FCM) device tokens for mobile push notifications. Supports Android, iOS, and web device tokens to enable cross-platform notification delivery in the HyeonJangTong mobile applications.

## Business Context

This endpoint is critical for mobile app functionality, managing device registration for push notifications across all supported platforms. It enables real-time communication between the construction management system and mobile workers, contractors, and administrators.

**Korean Market Context:**
- Supports KakaoTalk-style instant notifications preferred by Korean users
- Handles device token rotation required by Korean mobile carriers
- Manages multi-device scenarios common in Korean construction environments

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`)
- **Scope:** Any authenticated user can update their own device tokens
- **Rate Limiting:** Standard throttling applies

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Request Specification

### HTTP Method
```http
PATCH /users/update-device-token
```

### Request Body Schema

```typescript
interface UpdateDeviceTokenRequest {
  userUUID?: string;           // User identifier (optional if using JWT)
  phone?: string;              // User phone number (alternative identifier)
  deviceToken?: string;        // Android FCM device token
  appleDeviceToken?: string;   // iOS APNs device token
  webDeviceToken?: string;     // Web push notification token
}
```

### Request Body Example

```json
{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "deviceToken": "fGjK8_4rR9G:APA91bF...",
  "appleDeviceToken": null,
  "webDeviceToken": null
}
```

### Validation Rules

- **userUUID**: Optional UUID v4 format
- **phone**: Optional string, Korean phone number format
- **deviceToken**: Optional string, Android FCM token
- **appleDeviceToken**: Optional string, iOS APNs token
- **webDeviceToken**: Optional string, Web push token
- **Constraint**: Either `userUUID` or `phone` must be provided

## Response Specification

### Success Response (200 OK)

```json
{
  "uuid": "123e4567-e89b-12d3-a456-426614174000",
  "phone": "010-1234-5678",
  "name": "김철수",
  "email": "chulsoo.kim@example.com",
  "deviceToken": "fGjK8_4rR9G:APA91bF...",
  "appleDeviceToken": null,
  "webDeviceToken": null,
  "profile": {
    "uuid": "profile-uuid",
    "profileImg": "https://hongtong.s3.amazonaws.com/...",
    "birth": "1990-01-01T00:00:00.000Z",
    "gender": "MALE",
    "job": "현장관리자",
    "phoneSecond": null,
    "fileList": []
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

### Error Responses

#### 400 Bad Request - Missing Required Parameters
```json
{
  "statusCode": 400,
  "message": "Bad Request phone or userUUID is required.",
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid JWT
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 404 Not Found - User Not Found
```json
{
  "statusCode": 404,
  "message": "User not found",
  "error": "Not Found"
}
```

#### 503 Service Unavailable - System Maintenance
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

1. **Request Validation**
   - Validates JWT token authenticity
   - Ensures either `userUUID` or `phone` is provided
   - Validates device token format if provided

2. **User Identification**
   - Locates user by UUID or phone number
   - Retrieves complete user profile with file associations

3. **Device Token Update**
   - Updates Android device token if provided
   - Updates iOS device token if provided
   - Updates web device token if provided
   - Preserves existing tokens if not included in request

4. **Database Persistence**
   - Saves updated user record with new device tokens
   - Maintains data integrity through transaction handling

5. **Response Preparation**
   - Removes sensitive password information
   - Returns updated user profile with new device tokens

## Mobile App Integration

### Device Token Management Strategy

**Android Integration:**
```kotlin
// Firebase Cloud Messaging token retrieval
FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
    if (!task.isSuccessful) {
        Log.w(TAG, "Fetching FCM registration token failed", task.exception)
        return@addOnCompleteListener
    }
    
    val token = task.result
    updateDeviceToken(token)
}
```

**iOS Integration:**
```swift
// APNs token management
Messaging.messaging().token { token, error in
    if let error = error {
        print("Error fetching FCM registration token: \(error)")
    } else if let token = token {
        updateDeviceToken(token)
    }
}
```

### Token Refresh Patterns

- **On App Launch**: Check and update tokens
- **Token Rotation**: Handle automatic token updates
- **Multi-Device**: Support multiple device registrations per user

## Performance Considerations

- **Database Impact**: Single user record update with indexed lookup
- **Network Overhead**: Minimal payload with selective token updates
- **Caching Strategy**: Updated tokens immediately available for notification delivery
- **Error Recovery**: Graceful handling of token validation failures

## Security Implementation

- **Token Validation**: FCM/APNs token format verification
- **User Authorization**: JWT-based user identification
- **Data Sanitization**: Password removal from response payload
- **Audit Logging**: Device token update activity tracking

## Monitoring & Analytics

- **Success Metrics**: Token update success rates by platform
- **Error Tracking**: Failed token validation patterns
- **Usage Analytics**: Device distribution (Android/iOS/Web)
- **Performance Monitoring**: Update latency and system impact

## Development Notes

- Device tokens automatically expire and require periodic refresh
- Multi-platform support enables comprehensive notification coverage
- Token updates are idempotent and can be safely retried
- Integration with Korean mobile carrier notification requirements

---

**Related Endpoints:**
- `POST /users/create-short-url` - User onboarding with device registration
- FCM notification delivery endpoints for construction site alerts
- WebSocket connections for real-time mobile app updates

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Mobile SDK Compatibility:** Android 6.0+, iOS 12.0+