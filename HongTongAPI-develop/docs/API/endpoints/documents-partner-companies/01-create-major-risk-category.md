# Create Partner Company Major Risk Category

Creates a major risk category for partner company construction work types. This category will be created within the specified TongPlace (construction site).

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/risk-categories/major`
- **Method**: `POST`
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyMajorRiskCategory`

## Authentication & Authorization

- **Authentication**: Bearer token required (`JWTUserGuard`)
- **Authorization**: Role-based access (`RoleGuard`)
- **Allowed Roles**:
  - **Contractor Level** (hierarchy strength: 0): `OWNER`, `CO_OWNER`, `MANAGER`
  - **Partner Company Level** (hierarchy strength: 1): `OWNER`, `CO_OWNER`, `MANAGER`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company where the risk category will be created |

### Request Body

```typescript
{
  "tongPlaceUUID": string,  // UUID of the TongPlace (construction site)
  "text": string           // Description of the major risk category
}
```

#### Body Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `tongPlaceUUID` | string | Yes | Must be valid UUID v4 | The TongPlace where this risk category will be created |
| `text` | string | Yes | Must be non-empty string | The descriptive text for the major risk category |

### Request Example

```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "text": "고소작업 (High Altitude Work)"
}
```

## Response

### Success Response (200 OK)

Returns the created partner company (TongPlace) major risk category.

```typescript
{
  // CreateTongPlaceRiskMajorCategorySuccessResponse structure
  success: boolean,
  data: {
    uuid: string,
    text: string,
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
    "uuid": "789e4567-e89b-12d3-a456-426614174001",
    "text": "고소작업 (High Altitude Work)",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "createdAt": "2023-12-07T10:30:00.000Z",
    "updatedAt": "2023-12-07T10:30:00.000Z"
  }
}
```

### Error Responses

| Status Code | Response Type | Description |
|-------------|---------------|-------------|
| 400 | `BadRequestResponse` | Invalid request parameters or validation errors |
| 401 | `UnAuthorizationResponse` | Invalid or missing authentication token |
| 403 | `ForbiddenRequestResponse` | Insufficient permissions for the operation |
| 408 | - | Request timeout during processing |
| 409 | `ConflictResponse` | Resource conflict (duplicate category) |
| 429 | `TooManyRequestResponse` | Too many requests - rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **Permission Validation**: Validates user has appropriate role within partner company hierarchy
2. **TongPlace Association**: Ensures the risk category is created within the specified TongPlace
3. **Transaction Management**: Uses database transaction to ensure data consistency
4. **Category Creation**: Creates the major risk category record in the system

## Implementation Details

### Service Layer
- Uses `RiskCategoriesService.savePartnerCompanyRiskMajorCategory()`
- Executes within database transaction for consistency
- Error handling with serialized error handler

### Database Operations
- Creates new record in risk categories table
- Associates with specified TongPlace and partner company
- Maintains audit trail with creation timestamps

## Usage Examples

### cURL Example

```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-categories/major" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "text": "고소작업 (High Altitude Work)"
  }'
```

### JavaScript/TypeScript Example

```typescript
const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/risk-categories/major', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tongPlaceUUID: '123e4567-e89b-12d3-a456-426614174000',
    text: '고소작업 (High Altitude Work)'
  }),
});

const result = await response.json();
```

## Related Endpoints

- [Create Partner Company Sub Risk Category](./02-create-sub-risk-category.md)
- [Delete Partner Company Major Risk Category](./delete-major-risk-category.md)
- [Search Risk Categories](./search-risk-categories.md)

## Notes

- The created risk category is associated with the TongPlace, not directly with the partner company
- This enables risk categories to be shared across multiple partner companies working on the same construction site
- The hierarchical permission model ensures partner companies can only create categories in TongPlaces they have access to