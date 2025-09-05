# PATCH /users/signature-initialize

Initialize user signature with file uploads.

## Summary
Uploads and initializes a user's digital signature by accepting both original signature image and thumbnail version. This endpoint also optionally handles device token registration for push notifications. This is typically the final step in user account setup before activation.

## HTTP Method and URL
```
PATCH /users/signature-initialize
```

## Authentication
**Required**: None (Public endpoint for account setup)

## Content Type
```
Content-Type: multipart/form-data
```

## Request Parameters

### Form Data Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `phone` | string | Yes | User phone number (ID) |
| `signature` | file | Yes | Original signature image file |
| `signature_thumbnail` | file | Yes | Thumbnail version of signature (low quality) |
| `deviceToken` | string | No | Android device token for push notifications |
| `appleDeviceToken` | string | No | iOS device token for push notifications |
| `webDeviceToken` | string | No | Web device token for push notifications |

#### File Requirements
- **Signature Original**: High-quality signature image
  - Supported formats: PNG, JPG, JPEG, GIF
  - Maximum file size: 5MB
  - Recommended resolution: 300x150 pixels or higher

- **Signature Thumbnail**: Low-quality signature for quick loading
  - Supported formats: PNG, JPG, JPEG
  - Maximum file size: 1MB
  - Recommended resolution: 150x75 pixels

## Request Example
```bash
curl -X PATCH \
  'https://api.tongpeople.com/users/signature-initialize' \
  -H 'Content-Type: multipart/form-data' \
  -F 'phone=01012345678' \
  -F 'signature=@signature_original.png' \
  -F 'signature_thumbnail=@signature_thumb.png' \
  -F 'deviceToken=android_device_token_12345'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Signature initialized successfully",
  "signature": {
    "uuid": "sig-123e4567-e89b-12d3-a456-426614174000",
    "originalUrl": "https://s3.amazonaws.com/bucket/signatures/original/signature_123.png",
    "thumbnailUrl": "https://s3.amazonaws.com/bucket/signatures/thumbnails/signature_123_thumb.png",
    "uploadedAt": "2024-08-24T15:30:00.000Z"
  },
  "deviceTokens": {
    "android": "android_device_token_12345",
    "apple": null,
    "web": null,
    "registeredAt": "2024-08-24T15:30:00.000Z"
  },
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "active",
    "activatedAt": "2024-08-24T15:30:00.000Z",
    "updatedAt": "2024-08-24T15:30:00.000Z"
  },
  "accountComplete": true,
  "canSignIn": true
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `signature` | object | Uploaded signature information |
| `signature.uuid` | string | Signature unique identifier |
| `signature.originalUrl` | string | URL to original signature file |
| `signature.thumbnailUrl` | string | URL to thumbnail signature file |
| `signature.uploadedAt` | string | Upload timestamp |
| `deviceTokens` | object | Registered device tokens |
| `deviceTokens.android` | string/null | Android FCM token |
| `deviceTokens.apple` | string/null | iOS APNs token |
| `deviceTokens.web` | string/null | Web push token |
| `deviceTokens.registeredAt` | string | Token registration timestamp |
| `user` | object | Updated user information |
| `user.state` | string | Final account state (active) |
| `user.activatedAt` | string | Account activation timestamp |
| `accountComplete` | boolean | Whether account setup is complete |
| `canSignIn` | boolean | Whether user can now sign in |

## Error Responses

### 400 Bad Request
Missing files or invalid phone format:
```json
{
  "statusCode": 400,
  "message": [
    "signature file is required",
    "signature_thumbnail file is required",
    "phone must be a string"
  ],
  "error": "Bad Request"
}
```

### 404 Not Found
User not found or not in correct state:
```json
{
  "statusCode": 404,
  "message": "User with phone number 01012345678 not found or not ready for signature initialization",
  "error": "Not Found"
}
```

### 409 Conflict
Signature already initialized for this user:
```json
{
  "statusCode": 409,
  "message": "Signature already initialized for this user",
  "error": "Conflict"
}
```

### 413 Request Entity Too Large
File size exceeds limits:
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum allowed size",
  "error": "Request Entity Too Large",
  "details": {
    "maxSize": "5MB",
    "uploadedSize": "7MB"
  }
}
```

### 415 Unsupported Media Type
Invalid file format:
```json
{
  "statusCode": 415,
  "message": "Unsupported file format. Allowed formats: PNG, JPG, JPEG, GIF",
  "error": "Unsupported Media Type"
}
```

### 500 Internal Server Error
File upload or server error:
```json
{
  "statusCode": 500,
  "message": "Failed to initialize signature",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **User Lookup**: Finds user by phone number
2. **State Validation**: Ensures user is in `terms_agreed` state
3. **File Validation**: Validates file formats and sizes
4. **File Upload**: Uploads files to AWS S3 storage
5. **Signature Creation**: Creates signature record with file URLs
6. **Device Token Processing**: Registers device tokens if provided
7. **Account Activation**: Updates user state to `active`
8. **Transaction**: Ensures atomic signature and activation operation
9. **Audit Logging**: Records signature initialization and activation

## File Processing
- **Storage**: Files are stored in AWS S3 with secure access
- **Naming**: Files are renamed with unique identifiers
- **Optimization**: Images may be optimized for web delivery
- **Security**: Files are scanned for malicious content
- **Backup**: Files are replicated for redundancy

## Device Token Management
- **Multi-platform**: Supports Android, iOS, and Web tokens
- **Optional**: Device tokens are not required for account activation
- **Push Notifications**: Tokens enable push notification delivery
- **Updates**: Tokens can be updated later through other endpoints
- **Security**: Tokens are securely stored and managed

## Account State Progression
- **Before**: `terms_agreed` (terms accepted, no signature)
- **After**: `active` (fully functional account)
- **Complete**: User can now sign in and use all features

## Security Considerations
- **File Validation**: All uploaded files are validated and scanned
- **Access Control**: Signature files have restricted access permissions
- **Token Security**: Device tokens are securely stored and encrypted
- **Audit Trail**: All signature operations are logged
- **Data Protection**: Signature data is treated as sensitive personal information

## File Format Support
| Format | Original | Thumbnail | Max Size |
|--------|----------|-----------|----------|
| PNG | ✓ | ✓ | 5MB / 1MB |
| JPG/JPEG | ✓ | ✓ | 5MB / 1MB |
| GIF | ✓ | ✗ | 5MB |

## Usage Notes
- This is typically the final step in user registration
- Both signature files are required and cannot be optional
- Device tokens are optional but recommended for notifications
- Account becomes immediately active after successful signature initialization
- Signature files are permanently associated with the user account

## Integration Points
- **File Storage**: Integrates with AWS S3 for secure file storage
- **Push Notifications**: Device tokens enable FCM/APNs integration
- **Authentication**: Account activation enables sign-in functionality
- **Profile System**: Signature becomes part of user profile data

## Related Endpoints
- `PATCH /users/terms-of-service-agreement` - Accept terms (previous step)
- `POST /users/sign-in` - Sign in after account activation
- `PATCH /users/update-device-token` - Update device tokens later
- `GET /profiles/me` - Get profile including signature information