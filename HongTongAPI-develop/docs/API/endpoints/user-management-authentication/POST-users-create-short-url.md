# POST /v1/users/create-short-url - Generate Short URLs

## Overview
**Endpoint:** `POST /v1/users/create-short-url`  
**Description:** Generates shortened URLs for mobile app sharing, user onboarding, and internal communication workflows  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT User Token
- **Guard:** `JWTUserGuard`
- **Minimum Role:** Any authenticated user

## Request Parameters

### Request Body
```json
{
  "url": "https://app.hyeonjangtong.com/onboarding?token=abc123&tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000"
}
```

### Body Parameters
| Parameter | Type   | Required | Description                                    |
|-----------|--------|----------|------------------------------------------------|
| url       | string | Yes      | Target URL to be shortened (must be valid URL) |

### Example Request
```http
POST /v1/users/create-short-url
Authorization: Bearer <user_jwt_token>
Content-Type: application/json

{
  "url": "https://app.hyeonjangtong.com/join?invite=abc123&site=construction-site-a"
}
```

## Response Format

### Success Response (201)
```json
{
  "shortUrl": "https://hjtong.link/s/aB3dE7",
  "originalUrl": "https://app.hyeonjangtong.com/join?invite=abc123&site=construction-site-a",
  "shortCode": "aB3dE7",
  "createdBy": {
    "userUUID": "user-123e4567-e89b-12d3-a456-426614174000",
    "name": "김현장",
    "role": "MANAGER"
  },
  "metadata": {
    "createdAt": "2024-08-28T16:45:00Z",
    "expiresAt": "2025-08-28T16:45:00Z",
    "clickCount": 0,
    "maxClicks": 1000,
    "isActive": true
  },
  "shareInfo": {
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEA...",
    "socialMediaOptimized": true,
    "mobileAppDeepLink": "hyeonjangtong://open?url=aB3dE7"
  },
  "analytics": {
    "trackingEnabled": true,
    "analyticsId": "ana-123e4567-e89b-12d3",
    "reportingDashboard": "https://admin.hyeonjangtong.com/analytics/aB3dE7"
  }
}
```

### Error Responses

#### 400 Bad Request - Invalid URL
```json
{
  "statusCode": 400,
  "message": "Invalid URL format provided",
  "error": "Bad Request",
  "details": {
    "field": "url",
    "providedValue": "not-a-valid-url",
    "expectedFormat": "https://example.com/path",
    "validationErrors": [
      "URL must start with http:// or https://",
      "URL must contain a valid domain"
    ]
  }
}
```

#### 400 Bad Request - Prohibited Domain
```json
{
  "statusCode": 400,
  "message": "URL domain is not allowed for short URL creation",
  "error": "Bad Request",
  "details": {
    "domain": "malicious-site.com",
    "reason": "Domain blocked for security reasons",
    "allowedDomains": [
      "app.hyeonjangtong.com",
      "admin.hyeonjangtong.com",
      "docs.hyeonjangtong.com"
    ]
  }
}
```

#### 429 Too Many Requests - Rate Limited
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded for short URL creation",
  "error": "Too Many Requests",
  "details": {
    "limit": 10,
    "window": "1 hour",
    "remainingTime": 1800,
    "resetAt": "2024-08-28T18:00:00Z"
  }
}
```

#### 409 Conflict - URL Already Shortened
```json
{
  "statusCode": 409,
  "message": "This URL has already been shortened",
  "error": "Conflict",
  "details": {
    "existingShortUrl": "https://hjtong.link/s/xY9zW2",
    "existingShortCode": "xY9zW2",
    "createdAt": "2024-08-27T10:30:00Z",
    "canReuse": true
  }
}
```

## Business Logic & Features

### URL Shortening Algorithm
- **Short Code Generation:** Base62 encoding for compact, readable codes
- **Collision Prevention:** Unique constraint checking with automatic retry
- **Custom Domain:** Uses branded short domain (hjtong.link)
- **Case Sensitivity:** Case-sensitive short codes for maximum uniqueness

### Security & Validation
- **Domain Whitelist:** Only allows approved domains for security
- **URL Validation:** Comprehensive URL format and accessibility validation
- **Malware Scanning:** Integration with URL reputation services
- **Rate Limiting:** Prevents abuse with user-based rate limiting

### Analytics & Tracking
- **Click Tracking:** Real-time click counting and analytics
- **User Agent Analysis:** Device and browser information collection
- **Geographic Tracking:** Location-based analytics for click sources
- **Referrer Tracking:** Source tracking for marketing attribution

### Mobile Integration Features
- **QR Code Generation:** Automatic QR code creation for mobile sharing
- **Deep Linking:** Mobile app deep link generation
- **Social Media Optimization:** Metadata optimization for social platforms
- **Push Notification Support:** Integration with push notification systems

## Korean Construction Industry Use Cases

### Worker Onboarding
- **Registration Links:** Shortened URLs for worker registration processes
- **Safety Training:** Quick access to safety training materials and videos
- **Document Access:** Easy sharing of important construction documents
- **Site Information:** Quick access to construction site information and maps

### Communication Workflows
- **Team Coordination:** Sharing project updates and meeting information
- **Emergency Procedures:** Quick access to emergency contact information
- **Equipment Manuals:** Easy sharing of equipment operation manuals
- **Compliance Documents:** Simplified access to safety and compliance materials

### Marketing & Business Development
- **Client Presentations:** Professional short URLs for proposal materials
- **Partnership Invitations:** Streamlined contractor and partner onboarding
- **Event Registration:** Construction industry event and training registration
- **Service Demonstrations:** Product demo and service showcase links

## Implementation Notes

### URL Processing Pipeline
- **Input Validation:** Multi-stage URL validation and sanitization
- **Domain Verification:** Real-time domain accessibility checking
- **Code Generation:** Cryptographically secure short code generation
- **Database Storage:** Efficient storage with indexing for fast retrieval

### Performance Optimization
- **Caching Strategy:** Short URL data cached in Redis for fast redirects
- **CDN Integration:** Short URLs served through CDN for global performance
- **Database Indexing:** Optimized indexing for short code lookups
- **Async Processing:** Non-blocking QR code and analytics processing

### Security Measures
- **Domain Restriction:** Strict whitelist of allowed target domains
- **Abuse Prevention:** Rate limiting and suspicious activity detection
- **Link Expiration:** Automatic expiration of old or unused links
- **Access Logging:** Comprehensive logging of all short URL activities

## Usage Examples

### Basic Short URL Creation
```javascript
const createShortUrl = async (targetUrl) => {
  const response = await fetch('/v1/users/create-short-url', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      url: targetUrl
    })
  });

  if (response.ok) {
    const data = await response.json();
    console.log('Short URL created:', data.shortUrl);
    return data;
  } else {
    const error = await response.json();
    throw new Error(error.message);
  }
};

// Usage
const shortUrlData = await createShortUrl('https://app.hyeonjangtong.com/join?invite=abc123');
console.log('Share this link:', shortUrlData.shortUrl);
```

### QR Code Integration
```javascript
const createQRCodeUrl = async (targetUrl) => {
  const shortUrlData = await createShortUrl(targetUrl);
  
  // Display QR code for mobile scanning
  const qrImage = document.getElementById('qr-code');
  qrImage.src = shortUrlData.shareInfo.qrCode;
  
  console.log('QR Code ready for mobile sharing');
  return shortUrlData;
};
```

### Error Handling
```javascript
const safeCreateShortUrl = async (url) => {
  try {
    const response = await fetch('/v1/users/create-short-url', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url })
    });

    if (response.status === 409) {
      // URL already shortened, get existing short URL
      const conflict = await response.json();
      console.log('Using existing short URL:', conflict.details.existingShortUrl);
      return { shortUrl: conflict.details.existingShortUrl };
    }

    if (response.status === 429) {
      // Rate limited
      const error = await response.json();
      console.log(`Rate limited. Try again at: ${error.details.resetAt}`);
      throw new Error('Rate limit exceeded');
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to create short URL:', error);
    throw error;
  }
};
```

### Mobile App Integration
```javascript
const shareToMobile = async (targetUrl) => {
  const shortUrlData = await createShortUrl(targetUrl);
  
  // Use mobile deep link if available
  if (shortUrlData.shareInfo.mobileAppDeepLink) {
    window.location.href = shortUrlData.shareInfo.mobileAppDeepLink;
  } else {
    // Fall back to regular short URL
    navigator.clipboard.writeText(shortUrlData.shortUrl);
    alert('Short URL copied to clipboard!');
  }
};
```

## Analytics & Reporting

### Click Analytics
- **Real-time Tracking:** Live click count updates
- **Geographic Distribution:** Click sources by country and region
- **Device Analytics:** Mobile vs desktop click patterns
- **Time-based Analysis:** Click patterns by hour, day, and week

### Usage Metrics
- **Popular URLs:** Most frequently shortened URL patterns
- **User Engagement:** Short URL usage by user roles and organizations
- **Conversion Tracking:** Success rates for different URL types
- **Performance Metrics:** Click-through rates and engagement statistics

## Related APIs
- `GET /v1/users/short-urls` - List user's created short URLs
- `DELETE /v1/users/short-urls/:shortCode` - Delete/deactivate short URL
- `GET /v1/users/short-urls/:shortCode/analytics` - Get short URL analytics
- `PATCH /v1/users/short-urls/:shortCode` - Update short URL settings

## Important Considerations

⚠️ **Rate Limits:** Users are limited to creating 10 short URLs per hour to prevent abuse.

⚠️ **Domain Restrictions:** Only approved HyeonJangTong domains can be shortened for security reasons.

🔗 **Link Expiration:** Short URLs expire after 1 year unless renewed or marked as permanent.

📱 **Mobile Optimization:** All short URLs are optimized for mobile sharing and include QR codes.

💡 **Analytics Privacy:** Click analytics respect user privacy and comply with Korean data protection laws.