# GET /v1/subscribe-plans/available/list

## Overview
Retrieves all available subscription plans that can be ordered by organizations. This endpoint provides detailed information about subscription options including pricing, duration, and features, supporting the platform's business model and subscription management.

## Authentication
- **Required**: No
- **Type**: Public endpoint (authentication guards are commented out)

## Request

### HTTP Method
```
GET /v1/subscribe-plans/available/list
```

### Request Headers
```
Content-Type: application/json
```

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `keyword` | string | No | - | Search keyword to filter subscription plans (max 1000 characters) |
| `page` | number | No | 1 | Page number for pagination |
| `count` | number | No | 20 | Number of items per page |

### Query Parameter Examples
```
GET /v1/subscribe-plans/available/list?keyword=pro&page=1&count=10
GET /v1/subscribe-plans/available/list?page=2&count=5
GET /v1/subscribe-plans/available/list
```

## Response

### Success Response (200 OK)
```json
[
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "name": "기본 플랜",
    "description": "소규모 현장을 위한 기본 구독 플랜으로 최대 50명까지 관리 가능합니다.",
    "price": 50000,
    "duration": "Monthly",
    "version": 1,
    "createdAt": "2023-12-01T10:00:00.000Z",
    "updatedAt": "2023-12-01T10:00:00.000Z",
    "deletedAt": null
  },
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440001",
    "name": "프로 플랜",
    "description": "중대형 현장을 위한 전문 구독 플랜으로 최대 200명까지 관리하고 고급 기능을 제공합니다.",
    "price": 150000,
    "duration": "Monthly",
    "version": 1,
    "createdAt": "2023-12-01T10:00:00.000Z",
    "updatedAt": "2023-12-01T10:00:00.000Z",
    "deletedAt": null
  },
  {
    "uuid": "550e8400-e29b-41d4-a716-446655440002",
    "name": "연간 기본 플랜",
    "description": "연간 결제 시 할인 혜택이 적용된 기본 플랜입니다.",
    "price": 540000,
    "duration": "Annual",
    "version": 1,
    "createdAt": "2023-12-01T10:00:00.000Z",
    "updatedAt": "2023-12-01T10:00:00.000Z",
    "deletedAt": null
  }
]
```

#### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Unique identifier for the subscription plan |
| `name` | string | Subscription plan name (max 500 characters) |
| `description` | string | Detailed description of the plan features (max 2000 characters) |
| `price` | number | Plan price in Korean Won (KRW) |
| `duration` | string | Subscription duration:<br/>• `Monthly` - Monthly subscription<br/>• `Annual` - Annual subscription |
| `version` | number | Plan version for tracking changes |
| `createdAt` | string | Creation timestamp (ISO 8601) |
| `updatedAt` | string | Last update timestamp (ISO 8601) |
| `deletedAt` | string | Deletion timestamp (null for active plans) |

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request: Invalid query parameters",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access - invalid or missing token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - insufficient permissions",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "No subscription plans found",
  "error": "Not Found"
}
```

#### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request timeout - operation took too long",
  "error": "Request Timeout"
}
```

#### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Resource no longer available",
  "error": "Gone"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests - rate limit exceeded",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error occurred",
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic

### Subscription Types
The platform supports multiple subscription types:
- **PROMOTION**: Special promotional plans with discounted pricing
- **FREE**: Free tier with limited features for trial purposes
- **BASIC**: Standard plan for small to medium organizations
- **PRO**: Advanced plan with premium features for large organizations
- **PAY-AS-YOU-GO**: Usage-based pricing model

### Duration Options
- **Monthly**: Month-to-month billing with flexibility to change or cancel
- **Annual**: Yearly billing with potential discounts for longer commitment

### Search Functionality
- Keyword search filters plans by name and description
- Case-insensitive search across plan details
- Supports partial matches for flexible discovery

### Pagination Support
- Default page size: 20 items
- Configurable page size up to system limits
- Standard pagination with page numbers

## Usage Examples

### Basic Request
```bash
curl -X GET "https://api.example.com/v1/subscribe-plans/available/list" \
  -H "Content-Type: application/json"
```

### Search by Keyword
```bash
curl -X GET "https://api.example.com/v1/subscribe-plans/available/list?keyword=pro" \
  -H "Content-Type: application/json"
```

### Paginated Request
```bash
curl -X GET "https://api.example.com/v1/subscribe-plans/available/list?page=2&count=10" \
  -H "Content-Type: application/json"
```

### JavaScript/TypeScript Example
```typescript
interface SubscribePlan {
  uuid: string;
  name: string;
  description: string;
  price: number;
  duration: 'Monthly' | 'Annual';
  version: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

const getSubscriptionPlans = async (
  keyword?: string, 
  page = 1, 
  count = 20
): Promise<SubscribePlan[]> => {
  const params = new URLSearchParams();
  if (keyword) params.append('keyword', keyword);
  params.append('page', page.toString());
  params.append('count', count.toString());
  
  const response = await fetch(`/v1/subscribe-plans/available/list?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  
  return response.json();
};

// Usage
const plans = await getSubscriptionPlans('basic', 1, 10);
console.log('Available plans:', plans);
```

### Python Example
```python
import requests
from typing import List, Optional

def get_subscription_plans(
    keyword: Optional[str] = None,
    page: int = 1,
    count: int = 20
) -> List[dict]:
    """Fetch available subscription plans"""
    
    params = {
        'page': page,
        'count': count
    }
    
    if keyword:
        params['keyword'] = keyword
    
    response = requests.get(
        'https://api.example.com/v1/subscribe-plans/available/list',
        params=params
    )
    
    response.raise_for_status()
    return response.json()

# Usage examples
all_plans = get_subscription_plans()
pro_plans = get_subscription_plans(keyword='pro')
paginated_plans = get_subscription_plans(page=2, count=5)
```

## Integration Notes

### Business Model Integration
- Plans define organizational capabilities and quotas
- Pricing information supports payment processing workflows
- Duration options enable flexible billing cycles

### Quota Management
- Each plan is associated with `OrganizationQuota` entities
- Quotas define resource limits (users, projects, storage, etc.)
- Plans control feature access and usage restrictions

### Payment Integration
- Plans connect to payment processing through `Payment` entities
- Price information used in checkout and billing workflows
- Supports both one-time and recurring payment models

### Performance Considerations
- Public endpoint requires no authentication for fast access
- Lightweight response structure for quick loading
- Keyword search optimized for common queries

## Related Endpoints
- **POST /v1/payments/confirm** - Process subscription plan purchases
- **GET /v1/payments/request-billing-auth/:responseStatus** - Handle payment authorization
- **POST /v1/contractors** - Create contractor with subscription plan
- **POST /v1/partner-companies** - Create partner company with subscription plan

## Data Relationships
- **OrganizationQuota**: Defines resource limits per plan
- **Payment**: Tracks subscription purchases and billing
- **Contractor/PartnerCompany**: Organizations that subscribe to plans