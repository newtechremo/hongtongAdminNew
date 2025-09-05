# FCM Device Token Management API

**API Endpoint**: `PATCH /v1/users/update-device-token`  
**API Name**: FCM device token management  
**Category**: User Management Advanced  
**Priority**: High  
**Last Updated**: 2025-08-22

## Overview

Updates Firebase Cloud Messaging (FCM) device tokens for push notification delivery across multiple platforms. This API manages device registration for Android, iOS, and web platforms, enabling targeted and reliable push notification delivery for construction site communications and emergency alerts.

## Authentication & Authorization

- **Authentication Required**: Yes
- **Authentication Method**: JWT Bearer Token
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - User authentication validation

## Request Specification

### HTTP Method
```
PATCH
```

### Route Pattern
```
/v1/users/update-device-token
```

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | JWT Bearer token for authentication |
| `Content-Type` | string | Yes | Must be `application/json` |

### Request Body

```typescript
{
  userUUID?: string;                   // User UUID (alternative to phone)
  phone?: string;                      // User phone number (alternative to userUUID)
  deviceToken?: string;               // Android FCM device token
  appleDeviceToken?: string;          // iOS/Apple FCM device token
  webDeviceToken?: string;            // Web/PWA FCM device token
}
```

#### Field Descriptions

**User Identification (at least one required):**
- **userUUID**: UUID of the target user (preferred method)
- **phone**: Phone number of the target user (alternative identification)

**Device Tokens (at least one should be provided):**
- **deviceToken**: FCM token for Android devices
- **appleDeviceToken**: FCM token for iOS/Apple devices  
- **webDeviceToken**: FCM token for web browsers/PWA applications

### Validation Rules

1. **User Identification**: Either `userUUID` or `phone` must be provided
2. **Token Format**: Device tokens must be valid FCM token format
3. **UUID Validation**: userUUID must be valid UUID v4 format if provided
4. **Phone Validation**: Phone number must be valid format if provided
5. **Token Presence**: At least one device token should be provided for meaningful update

## Response Specification

### Success Response (200 OK)

```typescript
{
  userUUID: string;                    // User UUID
  phone: string;                       // User phone number
  deviceTokens: {
    android: string | null;            // Current Android device token
    apple: string | null;              // Current iOS device token
    web: string | null;                // Current web device token
  };
  updatedAt: string;                   // ISO timestamp of last update
  tokensActive: {
    android: boolean;                  // Android token validity status
    apple: boolean;                    // iOS token validity status
    web: boolean;                      // Web token validity status
  };
  notificationPreferences: {
    pushEnabled: boolean;              // Push notifications enabled
    emergencyAlerts: boolean;          // Emergency alert notifications
    workUpdates: boolean;              // Work-related update notifications
  };
}
```

#### Response Field Details

- **userUUID**: Confirmed user identifier
- **phone**: Associated phone number
- **deviceTokens**: Current device tokens for all platforms
- **updatedAt**: Timestamp of the token update operation
- **tokensActive**: Validation status for each platform token
- **notificationPreferences**: User's notification settings

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;
  error: "Bad Request";
}
```

**Common Causes:**
- Neither phone nor userUUID provided
- Invalid UUID format
- Invalid phone number format
- Malformed FCM device tokens

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

**Common Causes:**
- User not found with provided phone number or UUID
- User account inactive or deleted

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **User Identification**:
   - Validates user identification parameters (userUUID or phone)
   - Looks up user record in database
   - Verifies user account is active and accessible

2. **Token Validation**:
   - Validates FCM token format for each platform
   - Checks token uniqueness and validity
   - Identifies which tokens are being updated vs. cleared

3. **Token Update Process**:
   - Updates device tokens in user profile
   - Maintains token history for debugging
   - Handles token conflicts and duplicates

4. **FCM Integration**:
   - Validates tokens with Firebase Cloud Messaging
   - Updates subscription topics if applicable
   - Handles token refresh and invalidation

5. **Response Construction**:
   - Returns updated token information
   - Includes token validity status
   - Provides notification preferences

### FCM Token Management

- **Token Validation**: Real-time validation with Firebase services
- **Platform Detection**: Automatic platform identification from token format
- **Topic Subscription**: Automatic subscription to relevant notification topics
- **Token Cleanup**: Removal of invalid or expired tokens

### Database Operations

- **User Lookup**: Efficient user identification by UUID or phone
- **Token Update**: Atomic update of device token fields
- **History Tracking**: Token change history for debugging
- **Index Optimization**: Optimized indexes on user identification fields

## Usage Examples

### Update Android Device Token

```bash
curl -X PATCH "https://api.example.com/v1/users/update-device-token" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "deviceToken": "fGc4_BdkSxy1w:APA91bH5JZJ8J1J2J3J4J5J6J7J8J9J0J1J2J3J4J5"
  }'
```

### Update Multiple Platform Tokens

```bash
curl -X PATCH "https://api.example.com/v1/users/update-device-token" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "01012345678",
    "deviceToken": "fGc4_BdkSxy1w:APA91bH5JZJ8J1J2J3J4J5J6J7J8J9J0J1J2J3J4J5",
    "appleDeviceToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6",
    "webDeviceToken": "BKN8g-HQNP3w:APA91bEw_9Y8Z7X6W5V4U3T2S1R0Q9P8O7N6M5L4K3J2I1H0"
  }'
```

### Clear Device Token (Logout)

```bash
curl -X PATCH "https://api.example.com/v1/users/update-device-token" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "userUUID": "123e4567-e89b-12d3-a456-426614174000",
    "deviceToken": null,
    "webDeviceToken": null
  }'
```

### Response Example

```json
{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "phone": "01012345678",
  "deviceTokens": {
    "android": "fGc4_BdkSxy1w:APA91bH5JZJ8J1J2J3J4J5J6J7J8J9J0J1J2J3J4J5",
    "apple": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6",
    "web": "BKN8g-HQNP3w:APA91bEw_9Y8Z7X6W5V4U3T2S1R0Q9P8O7N6M5L4K3J2I1H0"
  },
  "updatedAt": "2025-08-22T10:30:00.000Z",
  "tokensActive": {
    "android": true,
    "apple": true,
    "web": true
  },
  "notificationPreferences": {
    "pushEnabled": true,
    "emergencyAlerts": true,
    "workUpdates": true
  }
}
```

## Business Rules & Constraints

### Token Management Rules

1. **Platform Specificity**: Tokens are platform-specific and not interchangeable
2. **Token Uniqueness**: Each token should be associated with only one user
3. **Token Lifecycle**: Tokens can be updated, cleared, or invalidated
4. **Multiple Devices**: Users can have multiple active tokens per platform

### Notification Delivery Rules

1. **Emergency Priority**: Emergency notifications sent to all active tokens
2. **Platform Preference**: User can set platform-specific preferences
3. **Token Validation**: Invalid tokens automatically cleaned up
4. **Delivery Optimization**: Most recent/active tokens prioritized

### Construction Industry Context

1. **Safety Alerts**: Critical safety notifications require reliable delivery
2. **Shift Notifications**: Work schedule updates and attendance reminders
3. **Emergency Response**: Immediate notification delivery for emergency situations
4. **Multi-Device Support**: Workers may use personal and company devices

## Error Handling & Edge Cases

### Token Validation Issues

1. **Invalid Token Format**: Malformed FCM tokens rejected with clear error messages
2. **Expired Tokens**: Automatic cleanup of expired or invalid tokens
3. **Token Conflicts**: Handling tokens that conflict with existing registrations
4. **Platform Mismatch**: Detection and correction of platform/token mismatches

### User Identification Issues

1. **User Not Found**: Clear error messages for non-existent users
2. **Multiple Matches**: Handling phone number conflicts across users
3. **Inactive Users**: Special handling for deactivated or suspended users
4. **Permission Conflicts**: Access control for token updates

### FCM Service Issues

1. **Firebase Connectivity**: Handling Firebase service unavailability
2. **Token Validation Failures**: Graceful handling of Firebase validation errors
3. **Quota Limitations**: Managing Firebase API quota and rate limits
4. **Service Degradation**: Fallback mechanisms during Firebase service issues

## Security Considerations

### Token Security

1. **Token Confidentiality**: FCM tokens treated as sensitive information
2. **Access Control**: Only authenticated users can update their own tokens
3. **Token Rotation**: Support for regular token refresh cycles
4. **Audit Trail**: Logging of token updates for security monitoring

### Privacy Protection

1. **Data Minimization**: Only necessary token data stored and transmitted
2. **Token Encryption**: Secure storage of device tokens
3. **Access Logging**: Monitoring of token access and usage patterns
4. **Retention Policy**: Appropriate token cleanup and retention policies

### Abuse Prevention

1. **Rate Limiting**: Limits on token update frequency
2. **Duplicate Detection**: Prevention of duplicate or spam token registrations
3. **Validation Checks**: Comprehensive validation of token authenticity
4. **Monitoring**: Detection of unusual token update patterns

## Integration Patterns

### Mobile App Integration

```javascript
// Android/iOS app token registration
const registerDeviceToken = async (fcmToken, platform) => {
  const response = await fetch('/v1/users/update-device-token', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userJwtToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userUUID: currentUser.uuid,
      [platform === 'ios' ? 'appleDeviceToken' : 'deviceToken']: fcmToken
    })
  });
  
  return response.json();
};
```

### Web App Integration

```javascript
// Web app service worker registration
import { getMessaging, getToken } from 'firebase/messaging';

const setupWebPushNotifications = async () => {
  const messaging = getMessaging();
  const token = await getToken(messaging, { vapidKey: 'your-vapid-key' });
  
  await fetch('/v1/users/update-device-token', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${userJwtToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userUUID: currentUser.uuid,
      webDeviceToken: token
    })
  });
};
```

### Notification Service Integration

```javascript
// Backend notification service
const sendNotificationToUser = async (userUUID, notification) => {
  const user = await getUserWithTokens(userUUID);
  const activeTokens = user.deviceTokens.filter(token => token.active);
  
  const promises = activeTokens.map(token => 
    sendFCMNotification(token.value, notification)
  );
  
  return Promise.allSettled(promises);
};
```

## Performance Characteristics

### Expected Performance

- **Response Time**: < 300ms for token updates
- **Throughput**: 1000+ token updates per second
- **Firebase Integration**: < 100ms for token validation
- **Database Impact**: Optimized queries with proper indexing

### Scalability Considerations

1. **Batch Processing**: Support for batch token updates
2. **Async Validation**: Asynchronous FCM token validation
3. **Cache Integration**: Token status caching for performance
4. **Database Optimization**: Indexes on user identification and token fields

## Monitoring & Observability

### Key Metrics

1. **Token Update Rate**: Frequency of token registrations and updates
2. **Token Validity**: Percentage of valid vs. invalid tokens
3. **Platform Distribution**: Distribution of tokens across platforms
4. **Notification Delivery Success**: Success rate of push notifications

### Firebase Integration Metrics

1. **FCM Validation Success Rate**: Percentage of successful token validations
2. **Token Refresh Rate**: Frequency of token refreshes
3. **Service Availability**: Firebase service uptime and response times
4. **Quota Usage**: Firebase API quota consumption and limits

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Construction Industry Context

Push notifications are critical for construction site safety and operations. Emergency alerts, safety updates, shift changes, and attendance reminders require reliable delivery across diverse device ecosystems used by construction workers.

### Multi-Platform Considerations

Construction workers may use various devices and platforms, requiring comprehensive token management across Android phones, iPhones, and web-based applications for supervisors and administrators.

### Future Enhancements

1. **Advanced Token Analytics**: Enhanced analytics and reporting for token usage
2. **Topic Management**: Automatic subscription to relevant notification topics
3. **Token Health Monitoring**: Proactive monitoring and cleanup of unhealthy tokens
4. **Rich Notification Support**: Enhanced support for rich push notifications with images and actions