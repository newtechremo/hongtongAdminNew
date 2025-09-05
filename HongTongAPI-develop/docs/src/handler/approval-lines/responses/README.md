# Approval Lines Response Types Documentation

## Overview

The approval-lines responses folder contains response type definitions for the approval line workflow system in the HongTong construction management platform. These responses handle the data structures returned by approval line APIs for document workflow management.

## Component Structure

```
responses/
├── approval-line.success.response.ts      # Main approval line response types
└── search-partner-company.success.response.ts  # Partner company search response
```

## Technical Architecture

### Base Response Classes

The responses follow the established pattern hierarchy:

```typescript
BaseResponseWithOutPKParanoid → ApprovalLineDefaultSuccessResponse
```

### Response Types

#### 1. ApprovalLineDefaultSuccessResponse

**File**: `approval-line.success.response.ts:14-60`

Primary response type for approval line operations.

**Key Properties**:
- `category`: ApprovalLineCategoryType - 결재 라인 카테고리 (위험성평가, TBM, 안전교육 등)
- `name`: string - 결재 라인 명칭
- `pinState`: boolean - 결재 라인 고정 여부
- `tongPlace`: string - 현장UUID
- `contractorUUID`: string (optional) - 시공사 결재 라인
- `partnerCompanyUUID`: string (optional) - 협력사 결재 라인
- `approvalItemList`: ApprovalItemDefaultSuccessResponse[] - 결재 라인 아이템 리스트

**Special Features**:
- Uses `generateGFMTable` utility to create markdown table documentation for category enum
- Integrates with approval-items responses for nested approval item data

#### 2. TongPlacePermissionProfileNameAndJobTitle

**File**: `approval-line.success.response.ts:62-82`

Helper response type for user permission profile information.

**Key Properties**:
- `userUUID`: string - 사용자 UUID
- `name`: string - 이름
- `jobTitle`: JobTitleDefaultSuccessResponse - 직책/직종 정보

#### 3. SearchApprovalLineAuthorizedPersonSuccessResponse

**File**: `approval-line.success.response.ts:83-104`

Response type for searching authorized personnel for approval lines.

**Key Properties**:
- `contractorPermissionProfile`: ContractorPermissionProfileDefaultSuccessResponse (optional)
- `partnerCompanyPermissionProfile`: PartnerCompanyPermissionProfileDefaultSuccessResponse (optional)
- `count`: string - 검색 결과 수

#### 4. SearchPartnerCompanyForCreateApprovalLineSuccessResponse

**File**: `search-partner-company.success.response.ts:4-19`

Response type for searching partner companies when creating approval lines.

**Key Properties**:
- `partnerCompanies`: PartnerCompanyDefaultSuccessResponse[] - 검색된 협력사 리스트
- `totalCount`: number - 전체 검색 결과 수

## Dependencies

### Internal Dependencies

- `../../../base/responseBaseClass` - Base response class
- `../../../utils/EnumUtil` - Enum utility functions
- `../../../utils/MarkDownUtils` - Markdown generation utilities
- `../enum/approval-line-category.enum` - Approval line category definitions
- `../../approval-items/responses/approval-item.success.response` - Approval item responses
- `../../job-titles/responses/job-title.success.response` - Job title responses
- `../../contractor-permission-profiles/responses/contractor-permission-profile.success.response` - Contractor permission responses
- `../../partner-company-permission-profiles/responses/partner-company-permission-profile.success.response` - Partner company permission responses
- `../../partner-companies/responses/partner-company.success.response` - Partner company responses

### External Dependencies

- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### Enum Documentation Pattern

The approval line responses use a sophisticated documentation pattern:

```typescript
@ApiProperty({
  description: `결재 라인 카테고리 (위험성평가, TBM, 안전교육 등)${generateGFMTable(
    [['키, 설명'], ...getKenAndValueArrayFromEnum(APPROVAL_LINE_CATEGORY)],
  )}`,
  required: true,
  nullable: false,
})
category: ApprovalLineCategoryType;
```

This pattern:
- Provides Korean description
- Automatically generates Swagger documentation tables
- Shows all possible enum values with descriptions
- Maintains consistency across API documentation

### Business Logic Rules

1. **Mutual Exclusivity**: Either `contractorUUID` OR `partnerCompanyUUID` must be present, but not both
2. **Hierarchical Relationships**: Response types maintain proper relationships between approval lines and their items
3. **Permission Integration**: Search responses integrate with permission profile systems

## Integration Points

### With Other Components

1. **Approval Items**: Nested approval item data in approval line responses
2. **Job Titles**: Job title information in permission profile responses
3. **Permission Profiles**: Both contractor and partner company permission integration
4. **Partner Companies**: Partner company search and selection functionality

### API Usage

These responses are used by:
- Approval line creation and management APIs
- Permission-based approval workflow systems
- Partner company search and selection interfaces
- Document workflow approval processes

## Technical Specifications

### Response Format Standards

All responses follow these patterns:

1. **Property Naming**: camelCase with descriptive Korean descriptions
2. **Nullable/Required**: Explicitly defined for all properties
3. **Type References**: Use `type: () => [Type]` for array types
4. **Documentation**: Rich Swagger documentation with business context

### Error Handling

Response types are designed to work with the standard error handling system:
- BadRequestResponse for validation errors
- NotFoundResponse for missing resources
- ForbiddenResponse for permission errors

## Reconstruction Guidelines

### Adding New Response Types

1. **Extend Base Classes**: Use appropriate base response classes
2. **Follow Naming Conventions**: Use descriptive names with business context
3. **Include Documentation**: Add comprehensive ApiProperty descriptions
4. **Maintain Relationships**: Properly reference related response types

### Modifying Existing Responses

1. **Backward Compatibility**: Ensure existing API consumers aren't broken
2. **Update Documentation**: Keep Swagger documentation current
3. **Test Integration**: Verify all dependent APIs work correctly
4. **Version Control**: Consider versioning for breaking changes

## Best Practices

### Response Design

1. **Granular Types**: Create specific response types for different use cases
2. **Reusable Components**: Extract common patterns into reusable types
3. **Clear Semantics**: Use descriptive names that reflect business purpose
4. **Consistent Patterns**: Follow established response structure patterns

### Documentation

1. **Business Context**: Include Korean descriptions for business users
2. **Technical Details**: Provide technical specifications for developers
3. **Examples**: Include example usage patterns
4. **Relationships**: Document how responses relate to other components

## Security Considerations

1. **Data Filtering**: Responses should only include data accessible to the requesting user
2. **Permission Checks**: Approval line responses respect user permission levels
3. **Sensitive Data**: Avoid exposing internal system details in responses
4. **Validation**: All response data should be validated before serialization

---

*This documentation provides a comprehensive guide to the approval-lines response types, their structure, and integration patterns within the HongTong construction management system.*