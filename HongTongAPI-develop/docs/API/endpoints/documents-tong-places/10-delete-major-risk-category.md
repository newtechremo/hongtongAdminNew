# Delete TongPlace Major Risk Category

Deletes a major risk category from a TongPlace (construction site). This operation removes the category and all its associated sub-categories and risk factors.

## Endpoint

```
DELETE /documents/tong-places/:tongPlaceUUID/risk-categories/major/:majorCategoryUUID
```

## Description

This endpoint deletes a major risk category from a specific TongPlace. Deleting a major risk category is a significant operation as it removes the entire category hierarchy, including all sub-categories and their associated risk factors and counter-measures. This operation should be used carefully as it may affect existing risk assessment documents that reference the deleted categories.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the risk category |
| `majorCategoryUUID` | string (UUID) | Yes | UUID of the major risk category to delete |

## Request Body

This endpoint does not require a request body.

## Response

### Success Response (200)

```typescript
{
  result: {
    success: boolean;                     // Deletion success status
    deletedCategory: {
      _id: string;                        // MongoDB document ID of deleted category
      uuid: string;                       // UUID of deleted major risk category
      text: string;                       // Name/description of deleted category
      tongPlaceUUID: string;              // Associated TongPlace UUID
      subCategoriesCount: number;         // Number of sub-categories that were deleted
      riskFactorsCount: number;           // Number of risk factors that were deleted
      affectedDocuments: number;          // Number of documents that referenced this category
    };
    cascadeDeleted: {                     // Information about cascaded deletions
      subCategories: Array<{
        _id: string;
        uuid: string;
        text: string;
        riskFactorCategories: Array<{
          _id: string;
          uuid: string;
          text: string;
        }>;
      }>;
      totalRiskFactors: number;           // Total risk factors deleted
      totalCounterMeasures: number;       // Total counter measures deleted
    };
    warnings?: Array<{                    // Warnings about affected documents
      type: string;                       // Warning type
      message: string;                    // Warning description
      affectedItems: Array<string>;       // List of affected document IDs
    }>;
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid major risk category deletion request",
  "error": "Bad Request",
  "details": [
    "Invalid majorCategoryUUID format",
    "Invalid tongPlaceUUID format"
  ]
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Authentication required",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions to delete risk categories",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Major risk category not found",
  "error": "Not Found",
  "details": [
    "Major risk category with specified UUID not found in TongPlace"
  ]
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Cannot delete risk category",
  "error": "Conflict",
  "details": [
    "Risk category is currently in use by active risk assessments",
    "Category deletion would violate data integrity constraints"
  ]
}
```

## Business Rules

### Deletion Prerequisites
1. **Category Existence**: Major risk category must exist in the specified TongPlace
2. **Permission Validation**: User must have appropriate permissions for the TongPlace
3. **Active TongPlace**: TongPlace must be in active state
4. **No Active References**: Category should not be actively referenced by pending documents

### Cascade Deletion Rules
1. **Sub-Categories**: All sub-categories under the major category are deleted
2. **Risk Factors**: All risk factors within sub-categories are deleted
3. **Counter Measures**: All counter measures associated with risk factors are deleted
4. **Document References**: References in existing documents may be affected

### Impact Assessment
1. **Document Review**: System checks for documents referencing the category
2. **Active Assessments**: Identifies active risk assessments that may be affected
3. **Historical Data**: Considers impact on historical risk assessment data
4. **Compliance Impact**: Assesses potential compliance and audit implications

## Integration Points

### Document Management System
- **Reference Validation**: Checks all documents for references to the category
- **Update Required**: May require updates to affected documents
- **Version Control**: Document versions tracked when categories are deleted

### Risk Assessment System
- **Active Assessments**: Ongoing risk assessments may be affected
- **Template Updates**: Risk assessment templates updated to remove deleted categories
- **Validation Rules**: Assessment validation rules updated

### Audit and Compliance
- **Deletion Logging**: Complete audit trail of deletion operation
- **Impact Documentation**: Documents the scope and impact of deletion
- **Regulatory Compliance**: Ensures deletion complies with regulatory requirements

## Usage Examples

### Delete Unused Category

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/987fcdeb-51a2-43d7-8912-123456789abc" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Delete Obsolete Equipment Category

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/456e789f-01a2-34b5-6789-cdef01234567" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Notes

### When to Delete Risk Categories

#### Appropriate Scenarios
1. **Incorrect Creation**: Categories created by mistake or with incorrect information
2. **Obsolete Categories**: Categories no longer relevant to current construction phases
3. **Consolidation**: Combining similar categories to reduce complexity
4. **Project Changes**: Major changes in construction scope or methods
5. **Regulatory Updates**: Categories that no longer meet updated safety standards

#### Caution Required
1. **Active Usage**: Categories currently used in active risk assessments
2. **Historical Data**: Categories with significant historical risk data
3. **Compliance Records**: Categories required for regulatory compliance
4. **Team Dependencies**: Categories that teams rely on for daily operations

### Pre-Deletion Checklist

1. **Impact Analysis**: Review all documents that reference the category
2. **Team Notification**: Inform safety teams about the planned deletion
3. **Alternative Categories**: Ensure alternative categories exist for ongoing work
4. **Data Backup**: Consider backing up category data before deletion
5. **Approval Process**: Follow organizational approval process for category changes

### Post-Deletion Actions

1. **Document Updates**: Update affected risk assessment documents
2. **Team Training**: Inform teams about category changes and alternatives
3. **Template Updates**: Update risk assessment templates and forms
4. **Process Documentation**: Document the change in safety management procedures

### Technical Considerations

#### Cascade Deletion Behavior
- **Hierarchical Deletion**: All child elements deleted automatically
- **Transaction Safety**: Entire deletion wrapped in database transaction
- **Rollback Support**: Complete rollback if any part of deletion fails
- **Referential Integrity**: Maintains database referential integrity

#### Performance Impact
- **Large Categories**: Deletion of categories with many sub-elements may take time
- **Document Scanning**: System scans all documents for references
- **Index Updates**: Database indexes updated to reflect deletions
- **Cache Invalidation**: Related caches invalidated system-wide

### Alternative Actions

Instead of deletion, consider these alternatives:

1. **Archive Category**: Mark as inactive rather than deleting
2. **Merge Categories**: Combine with similar existing category
3. **Rename Category**: Update category name and description
4. **Move Sub-Categories**: Transfer sub-categories to different major category

### Recovery Considerations

- **Permanent Action**: Deletion is typically permanent and cannot be undone
- **Backup Strategy**: Implement backup strategy for critical category data
- **Manual Recreation**: Deleted categories must be manually recreated if needed
- **Document Impact**: Historical documents may lose category context permanently

### Compliance and Legal Considerations

- **Regulatory Requirements**: Ensure deletion complies with safety regulations
- **Audit Trail**: Maintain complete audit trail for compliance
- **Document Retention**: Consider document retention policies before deletion
- **Legal Implications**: Consider legal implications of removing safety categorization data