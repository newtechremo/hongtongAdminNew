# Announcements Enums

## Overview

The `announcements/enum` folder contains enumeration definitions for the HongTong announcement system. This is a **P2 supporting module** that provides type-safe constants for announcement types, target audiences, and permission mappings within the multi-organizational construction site communication system.

## Technical Architecture

### File Structure
```
src/handler/announcements/enum/
└── announcement-type.enum.ts    # Comprehensive announcement type definitions
```

### Domain Placement
- **Parent Module**: Communication & Notifications
- **Domain**: Multi-organizational messaging
- **Priority**: P2 (Supporting functionality)
- **Type**: Configuration/Type Definitions

## Core Implementation

### AnnouncementTargetAudienceEnum

**Purpose**: Defines the scope and targeting strategy for announcement delivery.

```typescript
export const AnnouncementTargetAudienceEnum = {
  TONG_PLACE_ALL_MEMBER: 'TONG_PLACE_ALL_MEMBER',
  TONG_PLACE_ALL_MANAGER: 'TONG_PLACE_ALL_MANAGER', 
  EACH_AGENCY: 'EACH_AGENCY',
  ALL_TONG_PLACE: 'ALL_TONG_PLACE',
} as const;
```

**Target Audience Types**:
- `TONG_PLACE_ALL_MEMBER`: All roles at specific construction site
- `TONG_PLACE_ALL_MANAGER`: Management roles only at specific site
- `EACH_AGENCY`: Specific contractor or partner company
- `ALL_TONG_PLACE`: Cross-site broadcast to all contractor sites

### AnnouncementTypeEnum

**Purpose**: Categorizes announcements by their business function and display priority.

```typescript
export const AnnouncementTypeEnum = {
  CONTRACTOR_ANNOUNCEMENT: 'CONTRACTOR_ANNOUNCEMENT',
  TONG_PLACE_ANNOUNCEMENT: 'TONG_PLACE_ANNOUNCEMENT', 
  HEAD_QUARTERS_ANNOUNCEMENT: 'HEAD_QUARTERS_ANNOUNCEMENT',
} as const;
```

**Announcement Categories**:
- `CONTRACTOR_ANNOUNCEMENT`: Standard announcements from contractors
- `TONG_PLACE_ANNOUNCEMENT`: Site-pinned announcements (displayed at top)
- `HEAD_QUARTERS_ANNOUNCEMENT`: Company-wide announcements (always visible)

### AnnouncementEachAgencyTargetAudienceEnum

**Purpose**: Granular targeting within specific organizations when using EACH_AGENCY delivery.

```typescript
export const AnnouncementEachAgencyTargetAudienceEnum = {
  ALL: 'ALL',
  ALL_MANAGER: 'ALL_MANAGER',
  COMMON_MEMBER: 'COMMON_MEMBER', 
} as const;
```

**Agency-Level Targeting**:
- `ALL`: All members of the selected organization
- `ALL_MANAGER`: Management roles within the organization
- `COMMON_MEMBER`: Workers/common members within the organization

### AnnouncementTargetPermission

**Purpose**: Maps target audience types to specific USER_TYPE role arrays for permission validation.

```typescript
export const AnnouncementTargetPermission = Object.freeze({
  allManager: [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER],
  commonMember: [USER_TYPE.COMMON_MEMBER],
  allMember: [
    USER_TYPE.OWNER,
    USER_TYPE.CO_OWNER, 
    USER_TYPE.MANAGER,
    USER_TYPE.COMMON_MEMBER,
    USER_TYPE.VIEWER,
  ],
});
```

## Business Logic Integration

### Permission Mapping System
The enum system integrates with USER_TYPE from the users module to create a hierarchical permission system:

**Management Hierarchy**:
- `OWNER`: Full site control
- `CO_OWNER`: Shared management authority  
- `MANAGER`: Operational management
- `COMMON_MEMBER`: Worker level access
- `VIEWER`: Read-only access

### Targeting Strategy
**Site-Level Targeting**:
- Uses TongPlace as the primary scope boundary
- Supports cross-site communication for headquarters announcements
- Integrates with attendance system for delivery timing

**Organization-Level Targeting**:
- Supports contractor and partner company specific delivery
- Uses organization resource types from quota system
- Enables fine-grained role targeting within organizations

### Display Priority System
**Announcement Hierarchy**:
1. `HEAD_QUARTERS_ANNOUNCEMENT`: Always visible, FCM regardless of attendance
2. `TONG_PLACE_ANNOUNCEMENT`: Site-pinned at top of announcement lists
3. `CONTRACTOR_ANNOUNCEMENT`: Standard chronological ordering

## Swagger Documentation Integration

### Enhanced Documentation
Each enum includes corresponding Swagger documentation enums with Korean descriptions:

```typescript
export const AnnouncementTypeSwaggerEnum = {
  CONTRACTOR_ANNOUNCEMENT: '전달사항(공지)',
  TONG_PLACE_ANNOUNCEMENT: '현장 전달사항(공지). 시공사 관리자만 생성하는 전달사항.',
  HEAD_QUARTERS_ANNOUNCEMENT: '본사 전달사항(공지). 시공사 관리자만 작성 가능하며...',
} as const;
```

**Documentation Features**:
- Korean business terminology
- Detailed behavior descriptions
- Permission requirements
- FCM delivery rules

### API Integration
The enums are extensively used in OpenAPI documentation through:
- Generated markdown tables via `generateGFMTable()`
- Enum validation in DTOs
- Type-safe parameter definitions
- Rich API descriptions

## Dependencies

### Internal Dependencies
- **USER_TYPE enum**: From users module for role definitions
- **EnumUtil**: For key extraction and validation helpers
- **MarkDownUtils**: For Swagger documentation generation
- **OrganizationQuotaEnum**: For organization resource type validation

### External Dependencies
- **Utility functions**: getKeysFromEnum, getKenAndValueArrayFromEnum
- **Type system**: TypeScript const assertions for type safety

## Integration Points

### DTO Integration
**Validation patterns**:
```typescript
@IsIn(getKeysFromEnum(AnnouncementTypeEnum))
announcementType: AnnouncementType;
```

**Documentation generation**:
```typescript
description: `${generateGFMTable([
  ['value', 'description'],
  ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
])}`
```

### Service Integration
**Permission resolution**:
- Maps target audience to specific user roles
- Integrates with role-based access control
- Validates announcement creation permissions

**Delivery logic**:
- Determines FCM notification recipients
- Controls announcement visibility rules
- Manages site-specific vs. cross-site delivery

### Database Integration
**Storage patterns**:
- Stored as string values in MongoDB announcements collection
- Indexed for efficient querying by type and target audience
- Used in aggregation pipelines for announcement filtering

## Technical Specifications

### Type Safety
**Const assertions**: Uses `as const` for immutable type definitions
**Type derivation**: Generates TypeScript types from enum objects
**Validation integration**: Works with class-validator decorators

### Pattern Consistency
**Naming convention**: UPPER_SNAKE_CASE for enum values
**Self-referential**: Key equals value pattern for string enums
**Frozen objects**: `Object.freeze()` for runtime immutability

### Performance Characteristics
**Memory efficiency**: Static definitions with minimal overhead
**Query optimization**: String-based enums for efficient database queries
**Validation speed**: Fast string comparison for enum validation

## Reconstruction Guidelines

### Adding New Target Audiences
1. **Business analysis**: Identify new organizational targeting needs
2. **Permission mapping**: Define corresponding USER_TYPE arrays
3. **Swagger documentation**: Add Korean descriptions and behavior details
4. **Integration testing**: Validate delivery and permission logic

### Extending Announcement Types
1. **Display behavior**: Define visibility and priority rules
2. **Permission requirements**: Specify who can create each type
3. **FCM integration**: Configure notification delivery behavior
4. **Database indexing**: Update query optimization strategies

### Modifying Permission Mappings
1. **Impact analysis**: Review existing announcements and permissions
2. **Migration planning**: Consider data migration for permission changes
3. **Service integration**: Update permission validation logic
4. **Testing**: Comprehensive permission scenario testing

### Dependencies Management
When modifying enums:
1. Update DTO validation rules
2. Modify service permission logic
3. Update Swagger documentation
4. Review database query patterns
5. Test FCM notification delivery
6. Validate role-based access controls

## Related Components

### Direct Integration
- `announcements/dto/` - Uses enums for validation and documentation
- `announcements/schemas/` - References enums in MongoDB documents
- `users/enum/` - Integrates with USER_TYPE definitions

### Service Integration
- `message-gate-way/` - Uses for real-time notification routing
- `emergency-sirens/` - Shares FCM notification patterns
- `permissions/` - Integrates with role-based access control

### Supporting Modules
- `contractors/` - Organization targeting integration
- `partner-companies/` - Organization targeting integration
- `tong-places/` - Site-scoped announcement delivery

## Usage Examples

### DTO Validation
```typescript
@IsIn(getKeysFromEnum(AnnouncementTargetAudienceEnum))
targetAudienceType?: AnnouncementTargetAudienceType;
```

### Permission Resolution
```typescript
const targetPermissions = targetAudienceType === 'TONG_PLACE_ALL_MANAGER' 
  ? AnnouncementTargetPermission.allManager
  : AnnouncementTargetPermission.allMember;
```

### Service Logic
```typescript
if (announcementType === AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT) {
  // Send FCM regardless of attendance status
  await sendToAllUsers(targetPermissions);
}
```

---

*This enum collection provides the foundation for type-safe, permission-aware announcement delivery in the HongTong multi-organizational construction management system.*