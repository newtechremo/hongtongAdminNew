# Types Module Documentation

## Overview
The types module provides TypeScript type definitions and interfaces for the HongTong API system. It contains reusable type definitions that ensure type safety across authentication, quota management, WebSocket communications, and various business domain operations.

## Module Structure

### Core Type Files
- **AuthGuardDataTypes.ts**: Authentication and authorization type definitions
- **quota-type.ts**: Quota management and subscription plan types
- **express.d.ts**: Express framework type extensions
- **message-resource-type.ts**: Resource type definitions for messaging

### Specialized Type Categories
- **docs/**: API documentation and client mapping types
- **dto/document/**: Document-related data transfer types
- **goods/**: Subscription plan and commerce types
- **type-orm/**: TypeORM query and criteria types

### Business Domain Types
- **order-subscribe-plan-handler-types.ts**: Payment and subscription handling
- **magic-business-register-number-record-types.ts**: Special registration handling
- **prepared-job-title-and-occupation-map-types.ts**: Job title and occupation mappings

## Technical Architecture

### Authentication Type System
```typescript
// JWT token data types
export type TJWTUserDataType = any;
export type TJWTAdminDataType = any;
export type TJWTSocketUserDataType = {
  uuid: string;
};
export type TJWTTemporaryDataType = {
  phone: string;
  code: string;
};

// Permission structure
export type TJWTOrganizationPermissionItemType = {
  [key in TOrganizationResourceKey | 'Team']: TRole[];
};
export type TJWTPermissionType = {
  Contractor?: TJWTOrganizationPermissionItemType;
  PartnerCompany?: TJWTOrganizationPermissionItemType;
  TongPlace?: TJWTOrganizationPermissionItemType;
  Team?: TJWTOrganizationPermissionItemType;
};
```

### Quota Type System
```typescript
// Atomic quota structure
export type TDefaultAtomicQuotaRecord = {
  type: TResourceQuota;
  value: number;
  unitOfValue: TResourceStorageUnitOfValue;
};

// Subscription plan quota aggregation
export type TDefaultSubscribePlanAtomicQuotaRecord = Record<
  TAtomicQuotaType,
  TDefaultAtomicQuotaRecord
>;

// Multi-tier quota hierarchy
export type TBySubscribePlanQuotaRecord = Record<
  TRemoSubscribePlanType,
  TDefaultSubscribePlanAtomicQuotaRecord
>;

export type TServiceQuotaRecord = Record<
  TServiceCategoryKeyForQuota,
  TBySubscribePlanQuotaRecord
>;

export type TOrganizationQuotaRecord = Record<
  TOrganizationResourceKey,
  TServiceQuotaRecord
>;
```

### Express Framework Extensions
```typescript
declare global {
  namespace Express {
    export interface Request {
      decodedToken?: TAuthGuardDataTypes &
        TTemporaryAuthGuardType &
        TPermissionGuardDataTypes &
        TRoleGuardDecodedToken;
      isOperatingNormallyInfo: ServerHealthStatusInfo;
      filesTotalSizeMap?: Map<string, number>;
    }
  }
}

// Enhanced Socket.IO interface
export interface RemoSocket extends Socket {
  decodedToken?: TAuthGuardSocketDataTypes;
  platform?: ConnectPlatform;
  tongPlaceData?: {
    tongPlace?: TongPlace;
    permission?: TongPlacePermission;
    attendance?: TongPlaceAttendance;
  };
}
```

## Implementation Details

### Authentication Guard Types
The authentication system supports multiple guard types:
- **TAuthGuardDataTypes**: Standard HTTP authentication
- **TAuthGuardSocketDataTypes**: WebSocket authentication
- **TTemporaryAuthGuardType**: Temporary authorization codes
- **TPermissionGuardDataTypes**: Role-based permissions

Each guard type includes:
- Authentication state tracking
- User/admin identification
- Permission context information

### Quota Management Types
The quota system implements a 4-tier hierarchy:
1. **Organization Level**: Contractor, PartnerCompany, TongPlace
2. **Service Level**: Storage, UserRegister, SendSms, ExcelPdf
3. **Subscription Level**: FREE, BASIC, PRO, PROMOTION, PAY-AS-YOU-GO
4. **Resource Level**: Individual quota limits with units

### Resource Type Definitions
```typescript
// Unified resource type for messaging
export type AllResourceType =
  | keyof typeof OrganizationQuotaEnum
  | PermissionProfileAndAttendanceInfoType
  | AnnouncementType
  | RiskAssessmentDocumentKindType
  | SafetyEducationResourceKeyType
  | 'emergencysirensschemas';
```

### Document and Construction Types
```typescript
// Risk assessment document types
export type RiskCounterMeasureType = string;
export type RiskFactorCategoryRecordType = Record<string, RiskCounterMeasureType>;
export type RiskSubCategoryRecordType = Record<string, RiskFactorCategoryRecordType>;
export type RiskMajorCategoryRecordType = Record<string, RiskSubCategoryRecordType>;

// Construction type modifications
export type ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType = {
  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};
```

## Business Logic Integration

### Job Title and Occupation Mapping
```typescript
export type PreparedOccupationMapType = {
  [key in Partial<TONG_PLACE_TYPE>]: string[];
};
export type PreparedJobTitlesType = Array<string>;
export type PreparedJobTitleAndOccupationMapType = {
  jobPositions: PreparedJobTitlesType;
  occupationMap: PreparedOccupationMapType;
};
```

### Payment and Subscription Handling
```typescript
export type OrderSubscribePlanHandlerResultType = {
  isUpdate: boolean;
  isCreate: boolean;
  createdPayment?: Payment;
  updatedPayment?: Payment;
  resultCode: OrderSubscribePlanHandlerResultCodeType;
};
```

### Magic Business Registration
```typescript
export type magicBusinessRegisterNumberItemType = {
  readonly name: string;
  readonly staticRandomPassword: string;
};
export type magicBusinessRegisterNumberRecordType = Readonly<
  Record<string, magicBusinessRegisterNumberItemType>
>;
```

## Core Dependencies

### Internal Dependencies
- `../guard/dto/role-guard.dto`: Role-based access control types
- `../handler/users/enum/user-type.enum`: User type enumerations
- `../handler/atomic-quota/enums/`: Quota-related enumerations
- `../handler/subscribe-plans/enums/`: Subscription plan enumerations
- `../handler/organization-quota/enums/`: Organization quota enumerations

### External Dependencies
- `socket.io`: WebSocket communication types
- `typeorm`: Database query types and MongoDB ObjectId
- Express framework type extensions

## Integration Points

### Authentication System Integration
- Used by JWT guards for token validation
- Integrated with role-based access control
- Supports temporary authorization workflows
- Enables WebSocket authentication

### Quota Management Integration
- Consumed by subscription plan services
- Used in resource allocation decisions
- Integrated with payment processing
- Supports multi-tier quota enforcement

### WebSocket Communication
- Extends Socket.IO types for platform-specific data
- Supports TongPlace-specific context
- Enables real-time permission checking
- Facilitates attendance tracking

### API Documentation
- Supports client-server mapping
- Enables API documentation generation
- Facilitates cross-platform integration
- Supports relationship descriptions

## Technical Specifications

### Type Safety Features
- Strict TypeScript type checking
- Readonly properties for immutable data
- Generic type parameters for reusability
- Union types for enumeration values

### Performance Considerations
- Efficient type inference
- Minimal runtime overhead
- Optimized for compilation speed
- Memory-efficient type structures

### Extension Patterns
- Namespace augmentation for Express
- Interface extension for Socket.IO
- Generic type parameterization
- Composition over inheritance

## Usage Examples

### Authentication Context
```typescript
// In controllers
const userPermissions: TJWTPermissionType = req.decodedToken?.permission;
const contractorRoles = userPermissions?.Contractor?.Contractor;

// In WebSocket handlers
const socket: RemoSocket = client;
const tongPlaceData = socket.tongPlaceData;
```

### Quota Management
```typescript
// Quota record access
const storageQuota: TDefaultAtomicQuotaRecord = {
  type: 'StorageQuota',
  value: 1000,
  unitOfValue: 'MB'
};

// Subscription plan quota
const planQuota: TBySubscribePlanQuotaRecord = {
  'FREE': freeQuotas,
  'BASIC': basicQuotas,
  'PRO': proQuotas
};
```

## Reconstruction Guidelines

### Adding New Type Definitions
1. Create new .ts file in appropriate subdirectory
2. Export type definitions with descriptive names
3. Add JSDoc comments for complex types
4. Import required dependencies
5. Update related modules that consume the types

### Extending Authentication Types
1. Add new fields to relevant TJWTDataType interfaces
2. Update TAuthGuardDataTypes union
3. Modify Express namespace extensions
4. Update guard implementations

### Adding Quota Types
1. Define new TDefaultAtomicQuotaRecord types
2. Add to TDefaultSubscribePlanAtomicQuotaRecord
3. Update quota constants in settings module
4. Implement quota enforcement logic

### Modifying WebSocket Types
1. Extend RemoSocket interface
2. Add new context data types
3. Update WebSocket handlers
4. Ensure backward compatibility

### Type Organization Best Practices
1. Group related types in same file
2. Use descriptive type names with suffixes
3. Document complex type relationships
4. Maintain consistency with existing patterns
5. Consider breaking changes to dependent modules

This types module provides the foundation for type safety and consistency across the HongTong API system, enabling robust authentication, quota management, and business domain operations.