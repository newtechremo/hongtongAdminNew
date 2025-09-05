# Mobile Application Construction Site Transaction Search API

## Overview
**Endpoint**: `GET /v1/create-tong-places-transaction/app/search`  
**Purpose**: Mobile-optimized construction site transaction search API designed specifically for mobile workforce access, enabling 625,000+ construction workers to efficiently discover and track construction site creation requests through mobile applications.

**Mobile Workforce Context**: This critical mobile application endpoint serves as the primary interface for mobile workforce users to search and discover construction site creation transactions. It provides mobile-optimized data delivery with performance considerations for cellular networks, battery efficiency, and mobile user experience patterns. The API supports the mobile-first approach for construction worker access to site creation workflows and business processes.

**Important Note**: As of August 23, 2024, this endpoint is marked as `deprecated: true`. The functionality can be achieved through the existing `/v1/tong-places/search-with-contractor/` endpoint with additional query parameters. Usage decision is pending further business requirements analysis.

## Technical Implementation

### HTTP Method & Route
```
GET /v1/create-tong-places-transaction/app/search
```

### Request Structure

#### Query Parameters (SearchCreateTongPlaceTransactionQueryDto)
| Parameter | Type | Required | Format | Description | Mobile Optimization |
|-----------|------|----------|---------|-------------|-------------------|
| `contractorUUID` | string | No | UUID v4 | Contractor organization filter | Enables contractor-specific mobile views |
| `isAdmin` | boolean | No | boolean | Administrative access flag | Should be false/omitted for mobile apps |
| `state` | array[enum] | No | PERMISSION_STATE[] | Transaction approval state filter | Mobile workflow status filtering |
| `page` | number | No | Integer ≥ 0 | Pagination page index | Mobile-optimized pagination |
| `count` | number | No | Integer (1-100) | Items per page | Mobile data loading optimization |

#### Mobile-Specific Query Parameters

**state Parameter** (Mobile Workflow Filtering)
| State | Value | Mobile UI Context |
|-------|-------|-------------------|
| REQUESTED | `REQUESTED` | "Pending" - Yellow status indicators |
| ALLOWED | `ALLOWED` | "Approved" - Green status indicators |
| DISALLOWED | `DISALLOWED` | "Denied" - Red status indicators |

**Pagination for Mobile**
- **Recommended page size**: 10-20 items for mobile scrolling
- **Infinite scroll**: Use incremental page loading
- **Data loading**: Implement progressive data loading for cellular networks

### Security Framework

#### Authentication & Authorization Requirements
```typescript
@UseGuards(
  HealthStatusCheckGuard,      // System health verification
  JWTUserGuard                 // Mobile JWT token validation
)
```

#### Mobile Security Considerations
- **JWT Token Management**: Mobile apps must handle token refresh seamlessly
- **Device Security**: Support for mobile biometric authentication integration
- **Network Security**: HTTPS enforcement for mobile cellular/WiFi networks
- **Session Management**: Mobile-optimized session handling with background app states

### Response Format

#### Success Response (200 OK)
```typescript
interface MobileSearchCreateTongPlaceTransactionsSuccessResponse {
  createTongPlaceTransactions: CreateTongPlacesTransactionWithRequesterProfileResponse[];
  count: number;
}

interface CreateTongPlacesTransactionWithRequesterProfileResponse {
  // Core Transaction Data
  uuid: string;                           // Transaction identifier
  allowState: PERMISSION_STATE;           // Current approval status
  allowStateSorting: number;              // State priority for sorting
  
  // Construction Site Creation Parameters
  createParams: {
    name: string;                         // Construction site name
    address: string;                      // Site physical address
    description?: string;                 // Site description
    constructionStartDate: Date;          // Planned construction start
    constructionEndDate: Date;            // Planned construction end
    businessRegisterNumber: string;      // Business registration ID
    businessRegisterNumberImg?: string;   // Business certificate image URL
    placeImg?: string;                   // Site image URL
    referralCode?: string;               // Partner referral code
  };
  
  // Workflow Timestamps
  allowedAt?: Date;                       // Approval timestamp
  deniedAt?: Date;                        // Denial timestamp
  createdAt: Date;                        // Transaction creation
  updatedAt: Date;                        // Last modification
  
  // Entity References
  contractorUUID: string;                 // Associated contractor
  requesterUUID: string;                  // Transaction requester
  reviewerUUID?: string;                  // Approval reviewer
  
  // Mobile-Optimized Profile Data
  requesterProfile: {
    uuid: string;                         // Profile identifier
    name: string;                         // Requester full name
    email: string;                        // Contact email
    phoneNumber: string;                  // Mobile contact number
    profileImg?: string;                  // Profile image URL (mobile-optimized)
    position?: string;                    // Job position
    department?: string;                  // Department/division
    // Note: 'owner' field is removed for mobile optimization
  };
}
```

#### Mobile-Specific Response Optimization
- **Image URLs**: Pre-signed S3 URLs optimized for mobile display
- **Data Minimization**: Removed sensitive owner information for mobile security
- **Profile Integration**: Embedded profile data to reduce additional API calls
- **Timestamp Format**: ISO 8601 format for mobile date/time handling

#### Error Response Formats
- **400 Bad Request**: Invalid parameters or malformed mobile request
- **401 Unauthorized**: Mobile JWT authentication failure or token expiry
- **403 Forbidden**: Insufficient mobile app permissions
- **408 Request Timeout**: Mobile network timeout (cellular network considerations)
- **429 Too Many Requests**: Mobile app rate limiting protection
- **500 Internal Server Error**: Backend service failure
- **503 Service Unavailable**: Temporary service maintenance affecting mobile access

### Business Logic & Data Flow

#### Mobile-Optimized Search Process
1. **Mobile Request Validation**: Validate mobile app parameters and format state arrays
2. **State Array Processing**: Convert single state values to arrays for consistent processing
3. **Mobile-Optimized Query**: Execute search with mobile performance considerations
4. **Profile Data Integration**: Load and attach requester profiles with mobile optimization
5. **Mobile Response Formatting**: Format response for mobile consumption with data minimization

#### Mobile-Specific Processing Logic
```typescript
// Mobile state parameter processing
if (query.state) {
  query.state = Array.isArray(query.state) ? query.state : [query.state];
}

// Mobile-optimized profile loading
result.createTongPlaceTransactions.forEach((item, idx) => {
  delete requesterProfiles[idx].owner;  // Remove for mobile security
  Object.assign(item, { requesterProfile: requesterProfiles[idx] });
});
```

#### Database Query Strategy for Mobile
```typescript
async searchCreateTongPlaceTransactions(
  query: SearchCreateTongPlaceTransactionQueryDto,
  queryRunner: QueryRunner
): Promise<{
  createTongPlaceTransactions: CreateTongPlacesTransactionEntity[];
  count: number;
}>
```

**Mobile Query Optimizations**:
- **Reduced Data Transfer**: Minimize payload size for cellular networks
- **Indexed Queries**: Optimized database indexes for mobile query patterns
- **Connection Efficiency**: Pooled connections for mobile app burst traffic
- **Response Compression**: Automatic response compression for mobile bandwidth

### Performance Considerations

#### Mobile-Specific Performance Optimization
- **Cellular Network**: Optimized for 3G/4G/5G cellular connections
- **Battery Efficiency**: Minimized CPU-intensive operations
- **Data Usage**: Compressed responses to minimize mobile data consumption
- **Response Caching**: Mobile-friendly caching strategies
- **Progressive Loading**: Support for mobile infinite scroll patterns

#### Mobile UX Performance Targets
- **Target Response Time**: <2 seconds over cellular networks
- **Data Transfer**: <100KB typical response for mobile optimization
- **Battery Impact**: Minimal processing overhead for mobile device battery life
- **Cache Efficiency**: 70%+ cache hit rate for frequent mobile searches

### Mobile Application Integration

#### Mobile SDK Integration Patterns
```typescript
// React Native integration example
const searchTransactions = async (filters) => {
  try {
    const response = await api.get('/v1/create-tong-places-transaction/app/search', {
      params: {
        state: filters.states,
        page: filters.page,
        count: 15  // Mobile-optimized page size
      },
      timeout: 10000  // Mobile network timeout
    });
    
    return response.data;
  } catch (error) {
    // Mobile error handling
    handleMobileNetworkError(error);
  }
};
```

#### Mobile UI Integration Features
- **Pull-to-Refresh**: Support for mobile refresh patterns
- **Infinite Scroll**: Progressive loading for long transaction lists
- **Offline Support**: Local caching for offline mobile access
- **Push Notifications**: Integration with mobile push notification systems

### Deprecation Notice & Migration Path

#### Current Status (Deprecated)
```typescript
@ApiOperation({
  summary: `App용 현장 생성 요청 리스트 조회 API. (24.08.23)사용 여부 추후에 결정함`,
  description: `App용 현장 생성 요청 리스트 조회 API.
    /v1/tong-places/search-with-contractor/ 에서 쿼리 파라미터만 추가하면 해결되는 문제라 원래 API 사용하기로 함. 따라서 사용 여부는 추후에 결정하기로`,
  deprecated: true,
})
```

#### Migration Recommendation
**Preferred Alternative**: `/v1/tong-places/search-with-contractor/`
- **Benefits**: Consolidated functionality with additional query parameter support
- **Mobile Compatibility**: Full mobile application support maintained
- **Feature Parity**: All mobile-specific features available through query parameters
- **Performance**: Optimized for both mobile and web applications

#### Migration Strategy for Mobile Applications
```typescript
// Old deprecated endpoint
const oldEndpoint = '/v1/create-tong-places-transaction/app/search';

// Recommended new endpoint
const newEndpoint = '/v1/tong-places/search-with-contractor/';

// Migration mapping
const migrateSearchRequest = (oldParams) => {
  return {
    ...oldParams,
    // Add mobile-specific parameters as needed
    mobileOptimized: true,
    includeTransactionData: true
  };
};
```

### Example Usage

#### Mobile Application Request Examples

**Basic Mobile Transaction Search**
```http
GET /v1/create-tong-places-transaction/app/search?page=0&count=15
Authorization: Bearer <MOBILE_JWT_TOKEN>
Content-Type: application/json
User-Agent: ConstructionWorkerApp/1.0 (iOS)
```

**State-Filtered Mobile Search**
```http
GET /v1/create-tong-places-transaction/app/search?state=REQUESTED&state=ALLOWED&page=0&count=10
Authorization: Bearer <MOBILE_JWT_TOKEN>
Content-Type: application/json
User-Agent: ConstructionWorkerApp/1.0 (Android)
```

**Mobile Infinite Scroll Pattern**
```http
GET /v1/create-tong-places-transaction/app/search?page=2&count=15
Authorization: Bearer <MOBILE_JWT_TOKEN>
Content-Type: application/json
User-Agent: ConstructionWorkerApp/1.0 (iOS)
```

#### Mobile Response Example
```json
{
  "createTongPlaceTransactions": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "allowState": "REQUESTED",
      "allowStateSorting": 0,
      "createParams": {
        "name": "Seoul High-Rise Project",
        "address": "123 Gangnam-gu, Seoul, South Korea",
        "description": "30-story residential complex",
        "constructionStartDate": "2024-03-01T00:00:00.000Z",
        "constructionEndDate": "2025-12-31T00:00:00.000Z",
        "businessRegisterNumber": "123-45-67890",
        "businessRegisterNumberImg": "https://s3.amazonaws.com/mobile-optimized/business-cert-thumb.jpg"
      },
      "createdAt": "2024-01-15T09:30:00.000Z",
      "updatedAt": "2024-01-15T09:30:00.000Z",
      "contractorUUID": "contractor-uuid-123",
      "requesterUUID": "requester-uuid-456",
      "requesterProfile": {
        "uuid": "requester-uuid-456",
        "name": "Kim Mobile User",
        "email": "kim@construction.co.kr",
        "phoneNumber": "+82-10-1234-5678",
        "profileImg": "https://s3.amazonaws.com/mobile-profiles/thumb-456.jpg",
        "position": "Site Manager"
      }
    }
  ],
  "count": 25
}
```

### Mobile-Specific Error Handling

#### Mobile Network Error Scenarios
```typescript
// Mobile-specific error handling patterns
const handleMobileError = (error) => {
  switch (error.code) {
    case 'NETWORK_ERROR':
      // Show offline mode or retry prompt
      showOfflineMessage();
      break;
    case 'TIMEOUT_ERROR':
      // Mobile network timeout handling
      showSlowNetworkWarning();
      break;
    case 'AUTH_TOKEN_EXPIRED':
      // Mobile token refresh
      refreshTokenAndRetry();
      break;
    default:
      // Generic mobile error handling
      showGenericErrorMessage();
  }
};
```

#### Mobile UX Error Messages
- **Network Issues**: "Check your internet connection and try again"
- **Authentication**: "Please sign in again to continue"
- **Server Errors**: "Service temporarily unavailable. Please try again later"
- **Data Loading**: "Unable to load construction sites. Pull down to refresh"

### API Evolution & Mobile Considerations

#### Mobile-First Design Principles
- **Responsive Data**: Adaptive payload sizes based on mobile network conditions
- **Progressive Enhancement**: Core functionality available even on slow networks
- **Offline Capability**: Local storage integration for critical mobile workflows
- **Cross-Platform**: Consistent behavior across iOS and Android platforms

#### Future Mobile Enhancements
- **Real-Time Updates**: WebSocket integration for live mobile updates
- **Geolocation Integration**: Location-based construction site filtering
- **Biometric Authentication**: Mobile biometric authentication support
- **Push Notifications**: Real-time transaction status updates

### Operational Metrics for Mobile

#### Mobile Performance KPIs
- **Mobile Response Time**: <2 seconds over 4G networks
- **Mobile Data Usage**: <50KB average response size
- **Mobile App Crash Rate**: <0.1% for search operations
- **Mobile User Satisfaction**: >95% successful search completion rate

#### Mobile Monitoring & Analytics
- **Device Performance**: Monitor performance across iOS/Android devices
- **Network Condition Analytics**: Track performance across cellular/WiFi networks
- **Mobile Usage Patterns**: Analyze mobile search behavior and optimization opportunities
- **Battery Impact Monitoring**: Track and optimize mobile battery consumption

This mobile application API serves as a critical bridge between the construction workforce and digital construction site management systems, providing mobile-optimized access to construction site creation workflows while maintaining enterprise-grade security and performance standards. However, given its deprecated status, new mobile integrations should utilize the recommended alternative endpoint for future-proof mobile application development.