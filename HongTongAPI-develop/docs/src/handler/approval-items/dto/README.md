# Approval Items DTO

## Component Overview
The approval-items DTO module provides Data Transfer Objects for managing approval item operations in the HongTong construction site management platform. This module handles the creation, querying, and document-level operations for approval items within the approval workflow system.

## Technical Architecture

### File Structure
```
src/handler/approval-items/dto/
├── create-approval-item.dto.ts    # Creation and document DTOs
└── find-approval-item.dto.ts      # Query DTOs
```

### Core Dependencies
- **NestJS**: `@nestjs/swagger` for API documentation
- **class-validator**: Input validation decorators
- **Documents Module**: `ModifyRiskAssessmentMongoDBDocumentBaseDto` for document operations
- **Types Module**: Risk assessment document types

## Core Implementation

### 1. Create Approval Item DTO (create-approval-item.dto.ts)

#### CreateApprovalItemDto
```typescript
export class CreateApprovalItemDto {
  sequenceNo: number;
  approvalItemPosition: string;
  workersRepresentationStatus: boolean;
  userUUID: string;
  approvalLineUUID?: string;
}
```

**Purpose**: Creates new approval items in approval lines
**Validation Rules**:
- `sequenceNo`: Required number for approval order
- `approvalItemPosition`: Required string for position/title
- `workersRepresentationStatus`: Required boolean for worker representative status
- `userUUID`: Required valid UUID v4 string
- `approvalLineUUID`: Optional UUID v4 string for line association

**Constructor Pattern**: Supports optional parameter initialization

#### CreateApprovalItemWithLineDto
```typescript
export class CreateApprovalItemWithLineDto extends OmitType(
  CreateApprovalItemDto,
  ['approvalLineUUID']
) {}
```

**Purpose**: Creates approval items without explicit line association
**Design Pattern**: Uses NestJS `OmitType` to exclude `approvalLineUUID` field

#### CreateApprovalItemDocumentDto
```typescript
export class CreateApprovalItemDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<ApprovalItemDocument> {
  uuid: string;
  ownerUUID: string;
  sequenceNo: number;
  name: string;
  approvalState: boolean;
  approvalItemPosition: string;
  workersRepresentationStatus: boolean;
  profileUUID: string;
  signImageURL: string;
}
```

**Purpose**: Creates approval items in MongoDB document context
**Inheritance**: Extends risk assessment document base with approval-specific fields
**Additional Fields**:
- `uuid`: Entity UUID reference
- `ownerUUID`: Owner user UUID
- `name`: Approver name
- `approvalState`: Approval status
- `profileUUID`: Profile reference
- `signImageURL`: Digital signature image URL

### 2. Find Approval Item DTO (find-approval-item.dto.ts)

#### FindApprovalItemDto
```typescript
export class FindApprovalItemDto {
  approvalItemUUID: string;
}
```

**Purpose**: Query approval items by UUID
**Validation**: Optional UUID v4 string validation
**Constructor Pattern**: Supports parameter initialization

## Business Logic

### Approval Workflow Integration
The DTOs support the approval workflow where:
1. **Approval Items** represent individual approvers in a document approval process
2. **Sequence Numbers** determine the order of approval
3. **Worker Representatives** have special status in the approval chain
4. **Digital Signatures** are captured via sign image URLs

### Document Approval Process
1. **Creation**: Use `CreateApprovalItemDto` to add approvers to approval lines
2. **Document Context**: Use `CreateApprovalItemDocumentDto` for MongoDB document operations
3. **Querying**: Use `FindApprovalItemDto` to retrieve specific approval items

### Data Flow Patterns
- **MySQL Entity**: Created via `CreateApprovalItemDto`
- **MongoDB Document**: Created via `CreateApprovalItemDocumentDto`
- **Dual Storage**: Approval items exist in both databases for different purposes

## Integration Points

### With Approval Lines Module
- Approval items belong to approval lines
- `approvalLineUUID` links items to their parent line
- Sequence numbers determine approval order within lines

### With Documents Module
- Inherits from `ModifyRiskAssessmentMongoDBDocumentBaseDto`
- Integrates with risk assessment document workflow
- Supports document-level approval operations

### With Profiles Module
- `userUUID` and `profileUUID` link to user profiles
- Approver information derived from profile data

### With Files Module
- `signImageURL` references digital signature images
- Signature files stored in AWS S3 through files module

## Technical Specifications

### Validation Rules
- **UUID Validation**: All UUID fields validated as UUID v4 format
- **Required Fields**: Core approval data enforced as required
- **Optional Fields**: Flexible association with approval lines
- **Type Safety**: Strong typing for all fields

### API Documentation
- **Swagger Integration**: Full API documentation with descriptions
- **Field Descriptions**: Korean descriptions for business context
- **Required/Optional**: Clear marking of field requirements

### Constructor Patterns
- **Optional Initialization**: All DTOs support optional parameter initialization
- **Type Safety**: Constructor parameters match class properties
- **Flexible Usage**: Can be instantiated with or without parameters

## Error Handling

### Validation Errors
- **UUID Format**: Invalid UUID format validation
- **Required Fields**: Missing required field validation
- **Type Validation**: String, number, boolean type validation

### Business Logic Errors
- **Duplicate Sequences**: Sequence number conflicts within approval lines
- **Invalid References**: Non-existent user or profile references
- **Permission Errors**: Unauthorized approval item creation

## Reconstruction Guidelines

### Adding New DTOs
1. Follow existing naming pattern: `{Action}ApprovalItemDto`
2. Include appropriate validation decorators
3. Add Swagger API documentation
4. Implement constructor pattern for flexibility

### Modifying Existing DTOs
1. Maintain backward compatibility
2. Update validation rules consistently
3. Update API documentation
4. Consider impact on related modules

### Best Practices
- Use class-validator decorators for all validation
- Provide meaningful API documentation
- Support flexible constructor initialization
- Maintain consistency with entity definitions

## Domain Terminology
- **결재 라인**: Approval Line - sequence of approvers
- **결재 아이템**: Approval Item - individual approver in line
- **결재 순서**: Approval Sequence - order number in approval process
- **결재 직책**: Approval Position - role/title of approver
- **근로자 대표**: Worker Representative - employee representative
- **결재 상태**: Approval State - approval status (approved/pending)
- **서명**: Signature - digital signature for approval

✅ **Created documentation**: ./docs/src/handler/approval-items/dto/README.md