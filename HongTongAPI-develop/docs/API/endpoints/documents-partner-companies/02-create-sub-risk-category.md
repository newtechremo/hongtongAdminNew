# Create Partner Company Sub Risk Category

Creates a sub risk category under an existing major risk category for partner company construction work types. This subcategory will be created within the specified TongPlace (construction site).

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major/{majorCategoryUUID}/sub`
- **Method**: `POST`
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanySubRiskCategory`

## Authentication & Authorization

- **Authentication**: Bearer token required (`JWTUserGuard`)
- **Authorization**: Role-based access (`RoleGuard`)
- **Allowed Roles**:
  - **Contractor Level** (hierarchy strength: 0): `OWNER`, `CO_OWNER`, `MANAGER`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company where the sub risk category will be created |
| `majorCategoryUUID` | string (UUID v4) | Yes | The UUID of the major risk category under which this subcategory will be created |

### Request Body

```typescript
{
  "majorCategoryUUID": string,  // UUID of the major category (must match path parameter)
  "tongPlaceUUID": string,      // UUID of the TongPlace (construction site)
  "text": string               // Description of the sub risk category
}
```

#### Body Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `majorCategoryUUID` | string | Yes | Must be valid UUID v4 | The major category UUID (should match path parameter) |
| `tongPlaceUUID` | string | Yes | Must be valid UUID v4 | The TongPlace where this sub risk category will be created |
| `text` | string | Yes | Must be non-empty string | The descriptive text for the sub risk category |

### Request Example

```json
{
  "majorCategoryUUID": "789e4567-e89b-12d3-a456-426614174001",
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "text": "스카폴드 작업 (Scaffold Work)"
}
```

## Response

### Success Response (200 OK)

Returns the created partner company (TongPlace) sub risk category.

```typescript
{
  // CreateRiskSubCategorySuccessResponse structure
  success: boolean,
  data: {
    uuid: string,
    text: string,
    majorCategoryUUID: string,
    tongPlaceUUID: string,
    createdAt: Date,
    updatedAt: Date
  }
}
```

### Success Response Example

```json
{
  "success": true,
  "data": {
    "uuid": "456e4567-e89b-12d3-a456-426614174002",
    "text": "스카폴드 작업 (Scaffold Work)",
    "majorCategoryUUID": "789e4567-e89b-12d3-a456-426614174001",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "createdAt": "2023-12-07T10:35:00.000Z",
    "updatedAt": "2023-12-07T10:35:00.000Z"
  }
}
```

### Error Responses

| Status Code | Response Type | Description |
|-------------|---------------|-------------|
| 400 | `BadRequestResponse` | Invalid request parameters, validation errors, or major category not found |
| 401 | `UnAuthorizationResponse` | Invalid or missing authentication token |
| 403 | `ForbiddenRequestResponse` | Insufficient permissions for the operation |
| 408 | - | Request timeout during processing |
| 409 | `ConflictResponse` | Resource conflict (duplicate subcategory under same major category) |
| 429 | `TooManyRequestResponse` | Too many requests - rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **Permission Validation**: Validates user has appropriate contractor-level role
2. **Major Category Validation**: Ensures the specified major category exists
3. **TongPlace Association**: Creates the sub category within the specified TongPlace
4. **Hierarchy Enforcement**: Maintains proper parent-child relationship with major category
5. **Transaction Management**: Uses database transaction to ensure data consistency

## Implementation Details

### Service Layer
- Uses `RiskCategoriesService.savePartnerCompanyRiskSubCategory()`
- Executes within database transaction for consistency
- Error handling with serialized error handler

### Database Operations
- Creates new sub risk category record
- Links to parent major category
- Associates with specified TongPlace
- Maintains referential integrity and audit trail

## Usage Examples

### cURL Example

```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/789e4567-e89b-12d3-a456-426614174001/sub" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "majorCategoryUUID": "789e4567-e89b-12d3-a456-426614174001",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "text": "스카폴드 작업 (Scaffold Work)"
  }'
```

### JavaScript/TypeScript Example

```typescript
const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/789e4567-e89b-12d3-a456-426614174001/sub', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    majorCategoryUUID: '789e4567-e89b-12d3-a456-426614174001',
    tongPlaceUUID: '123e4567-e89b-12d3-a456-426614174000',
    text: '스카폴드 작업 (Scaffold Work)'
  }),
});

const result = await response.json();
```

## Related Endpoints

- [Create Partner Company Major Risk Category](./01-create-major-risk-category.md)
- [Delete Partner Company Sub Risk Category](./delete-sub-risk-category.md)
- [Search Risk Categories](./search-risk-categories.md)

## Notes

- The `majorCategoryUUID` must be provided in both the URL path and request body
- Sub categories inherit the TongPlace association from their parent major category
- Only contractor-level roles can create sub categories (note the reduced permission scope compared to major categories)
- The hierarchical structure supports multiple levels of risk categorization for detailed risk assessment