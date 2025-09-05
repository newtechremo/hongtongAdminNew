# Delete TongPlace Sub Risk Category

Deletes a sub risk category from a major risk category within a TongPlace. This operation removes the sub-category and all its associated risk factors and counter-measures.

## Endpoint

```
DELETE /documents/tong-places/:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub/:subCategoryUUID
```

## Description

This endpoint deletes a sub risk category from a specific major risk category within a TongPlace. Deleting a sub-category removes all associated risk factors and their counter-measures. This operation should be used carefully as it may affect existing risk assessment documents that reference the deleted sub-category and its risk factors.

## Authentication

- **Required**: JWT Bearer Token
- **Roles**: `OWNER`, `CO_OWNER`, `MANAGER` for the specified TongPlace
- **Guards**: HealthStatus, JWT, EmergencySiren, Role

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the TongPlace containing the risk category |
| `majorCategoryUUID` | string (UUID) | Yes | UUID of the major risk category containing the sub-category |
| `subCategoryUUID` | string (UUID) | Yes | UUID of the sub risk category to delete |

## Request Body

This endpoint does not require a request body.

## Response

### Success Response (200)

```typescript
{
  result: {
    success: boolean;                     // Deletion success status
    deletedSubCategory: {
      _id: string;                        // MongoDB document ID of deleted sub-category
      uuid: string;                       // UUID of deleted sub risk category
      text: string;                       // Name/description of deleted sub-category
      majorCategoryUUID: string;          // Parent major category UUID
      tongPlaceUUID: string;              // Associated TongPlace UUID
      riskFactorCount: number;            // Number of risk factors that were deleted
      counterMeasureCount: number;        // Number of counter measures that were deleted
    };
    cascadeDeleted: {                     // Information about cascaded deletions
      riskFactorCategories: Array<{
        _id: string;
        uuid: string;
        text: string;
        counterMeasureCategory: {
          _id: string;
          uuid: string;
          text: string;
        };
      }>;
      totalRiskFactors: number;           // Total risk factors deleted
      totalCounterMeasures: number;       // Total counter measures deleted
    };
    affectedDocuments: {                  // Information about affected documents
      count: number;                      // Number of documents that referenced this sub-category
      documentIds: Array<string>;         // List of affected document IDs
      types: Array<string>;               // Types of affected documents
    };
    warnings?: Array<{                    // Warnings about potential impacts
      type: string;                       // Warning type
      message: string;                    // Warning description
      severity: string;                   // Warning severity (info, warning, critical)
    }>;
  }
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid sub risk category deletion request",
  "error": "Bad Request",
  "details": [
    "Invalid subCategoryUUID format",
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
  "message": "Insufficient permissions to delete risk sub-categories",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Sub risk category not found",
  "error": "Not Found",
  "details": [
    "Sub-category not found in the specified major category",
    "Major category not found in TongPlace"
  ]
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Cannot delete sub risk category",
  "error": "Conflict",
  "details": [
    "Sub-category is currently in use by active risk assessments",
    "Sub-category deletion would violate data integrity constraints"
  ]
}
```

## Business Rules

### Deletion Prerequisites
1. **Category Existence**: Sub-category must exist within the specified major category
2. **Hierarchy Validation**: Major category must exist within the specified TongPlace
3. **Permission Check**: User must have appropriate permissions for the TongPlace
4. **Active Status**: Both sub-category and parent major category must be active

### Cascade Deletion Rules
1. **Risk Factors**: All risk factors within the sub-category are deleted
2. **Counter Measures**: All counter measures associated with risk factors are deleted
3. **Document References**: References in existing documents are affected
4. **Template Updates**: Risk assessment templates are updated to remove references

### Impact Assessment
1. **Document Scanning**: System identifies all documents referencing the sub-category
2. **Active Assessment Check**: Verifies impact on ongoing risk assessments
3. **Template Analysis**: Checks impact on risk assessment templates
4. **Historical Data**: Assesses impact on historical risk data integrity

## Integration Points

### Risk Assessment System
- **Template Updates**: Risk assessment templates updated to remove deleted sub-category
- **Active Assessments**: Ongoing assessments may need manual updates
- **Validation Rules**: Assessment validation updated to reflect category changes

### Document Management
- **Reference Cleanup**: Document references to deleted sub-category are handled
- **Version Control**: Document versions tracked when referenced categories are deleted
- **Integrity Checks**: Ensures document integrity after category deletion

### Analytics and Reporting
- **Data Aggregation**: Risk analytics updated to exclude deleted category data
- **Historical Reports**: Historical reports may show gaps where category existed
- **Trend Analysis**: Risk trend analysis adjusted for category lifecycle changes

## Usage Examples

### Delete Obsolete Sub-Category

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/987fcdeb-51a2-43d7-8912-123456789abc/sub/456e789f-01a2-34b5-6789-cdef01234567" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Delete Incorrectly Created Sub-Category

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/789fabcd-12e3-45f6-7890-abcdef123456/sub/bcdef012-3456-789a-bcde-f0123456789a" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Delete Unused Work Phase Sub-Category

```bash
curl -X DELETE "https://api.example.com/documents/tong-places/123e4567-e89b-12d3-a456-426614174000/risk-categories/major/cdef0123-4567-89ab-cdef-0123456789ab/sub/def01234-5678-9abc-def0-123456789abc" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Notes

### When to Delete Sub Risk Categories

#### Appropriate Scenarios
1. **Incorrect Creation**: Sub-categories created by mistake or with wrong information
2. **Work Phase Completion**: Sub-categories specific to completed construction phases
3. **Consolidation**: Merging similar sub-categories to reduce complexity
4. **Scope Changes**: Construction scope changes making certain sub-categories irrelevant
5. **Reorganization**: Restructuring risk categories for better organization

#### Caution Required
1. **Active Usage**: Sub-categories used in current or recent risk assessments
2. **Historical Importance**: Sub-categories with significant historical risk data
3. **Team Dependencies**: Sub-categories that safety teams actively use
4. **Compliance Requirements**: Sub-categories required for regulatory compliance

### Pre-Deletion Checklist

1. **Usage Analysis**: Review all documents and templates using the sub-category
2. **Alternative Categories**: Ensure alternative sub-categories exist for ongoing work
3. **Team Communication**: Notify relevant teams about the planned deletion
4. **Data Migration**: Consider migrating risk factors to other sub-categories
5. **Approval Process**: Follow organizational procedures for category changes

### Post-Deletion Actions

1. **Document Review**: Review and update affected risk assessment documents
2. **Template Updates**: Update risk assessment templates and forms
3. **Team Training**: Inform teams about category changes and alternatives
4. **Process Documentation**: Document the change in safety procedures
5. **Monitoring**: Monitor for any issues following the deletion

### Technical Considerations

#### Cascade Deletion Process
- **Transaction Safety**: Entire deletion process wrapped in database transaction
- **Order of Operations**: Risk factors deleted before sub-category
- **Referential Integrity**: Maintains database consistency throughout process
- **Rollback Support**: Complete rollback if any step fails

#### Performance Implications
- **Sub-Category Size**: Larger sub-categories with many risk factors take longer to delete
- **Document References**: Time required increases with number of referencing documents
- **Index Updates**: Database indexes updated to reflect deletions
- **Cache Invalidation**: Related caches cleared system-wide

### Alternative Actions

Consider these alternatives before deletion:

1. **Archive**: Mark sub-category as inactive instead of deleting
2. **Merge**: Combine with similar existing sub-category
3. **Rename**: Update name and description for changed scope
4. **Move Risk Factors**: Transfer risk factors to different sub-category
5. **Split**: Break large sub-category into multiple smaller ones

### Impact on Risk Management

#### Documentation Impact
- **Assessment Templates**: Templates lose reference to deleted sub-category
- **Historical Assessments**: Past assessments may show missing category references
- **Compliance Records**: May affect completeness of compliance documentation

#### Operational Impact
- **User Training**: Teams need training on new category structure
- **Workflow Changes**: Risk assessment workflows may need updating
- **Mobile Apps**: Mobile application interfaces updated to reflect changes

### Recovery and Mitigation

#### Data Recovery
- **Backup Strategy**: Implement comprehensive backup before deletion
- **Manual Recreation**: Deleted sub-categories must be manually recreated
- **Risk Factor Recreation**: Associated risk factors also need manual recreation
- **Historical Context**: Historical context may be permanently lost

#### Mitigation Strategies
- **Gradual Transition**: Phase out sub-category usage before deletion
- **Communication Plan**: Comprehensive communication to all stakeholders
- **Training Program**: Train teams on new category structure
- **Documentation Updates**: Update all related documentation and procedures