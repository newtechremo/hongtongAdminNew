# Contractor Permission Profile Responses Documentation

## 📋 Component Overview

**Path**: `./src/handler/contractor-permission-profiles/responses`  
**Type**: API Response Model  
**Priority**: P1 (Core Business Functionality)  
**Domain**: Permission Management  

The contractor permission profile responses module defines the standardized API response structure for contractor permission profile data, ensuring consistent client-server communication with comprehensive relationship data.

## 🏗️ Technical Architecture

### Module Structure
```
responses/
└── contractor-permission-profile.success.response.ts    # Main response class
```

### Design Patterns
- **Response Inheritance**: Extends base permission profile response structure
- **Composition Pattern**: Aggregates related entity response types
- **Type Safety**: Leverages TypeScript strict typing with Swagger integration
- **API Documentation**: Self-documenting through decorators

## 📋 Core Implementation

### 1. Main Response Class
**File**: `contractor-permission-profile.success.response.ts`

```typescript
export class ContractorPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
  // Inherited fields from BasePermissionProfileResponse:
  // - Base entity fields (uuid, createdAt, updatedAt, deletedAt)
  // - Permission management (state, role)
  // - Personal information (name, phone, birthDay, gender, etc.)
  // - Professional data (affiliation, career, industry)
  // - Emergency contact information
  // - Health information (bloodType, lifestyle factors)
  // - Media files (profileImg, signature with thumbnails)

  // Relationship Fields Below...
}
```

### 2. Related Entity Relationships

#### A. Job Title Relationship
```typescript
@ApiProperty({
  description: `직책/직종`,
  required: false,
  nullable: true,
  type: () => JobTitleDefaultSuccessResponse,
})
jobTitle: JobTitleDefaultSuccessResponse;
```
- **Type**: Optional nested object
- **Purpose**: Provides job title information for the contractor profile
- **Business Context**: Defines role and responsibilities within contractor organization

#### B. Team Relationship
```typescript
@ApiProperty({
  description: `소속팀`,
  required: false,
  nullable: true,
  type: () => TeamDefaultSuccessResponse,
})
team: TeamDefaultSuccessResponse;
```
- **Type**: Optional nested object
- **Purpose**: Shows team assignment within contractor structure
- **Business Context**: Enables team-based work organization and management

#### C. User Relationship
```typescript
@ApiProperty({
  description: '권한을 가질 유저',
  required: true,
  nullable: false,
  type: () => UserWithProfileSuccessResponse,
})
user: UserWithProfileSuccessResponse;
```
- **Type**: Required nested object
- **Purpose**: Links to the underlying user account
- **Business Context**: Connects permission profile to actual system user

#### D. Contractor Relationship
```typescript
@ApiProperty({
  description: `소속된 시공사`,
  required: true,
  nullable: false,
  type: () => ContractorDefaultSuccessResponse,
})
contractor: ContractorDefaultSuccessResponse;
```
- **Type**: Required nested object
- **Purpose**: Identifies the contractor organization
- **Business Context**: Establishes organizational affiliation and access scope

## 🔗 Dependencies

### Internal Dependencies
```typescript
// Base Response Class
import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';

// Related Response Types
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
```

### External Dependencies
```typescript
// API Documentation
import { ApiProperty } from '@nestjs/swagger';
```

## 💼 Business Logic & Rules

### 1. Response Composition Strategy
**Inheritance Structure**:
```
BaseResponse
    ↓
BaseParanoidResponse
    ↓
BasePermissionProfileResponse
    ↓
ContractorPermissionProfileDefaultSuccessResponse
```

### 2. Data Completeness Levels
- **Core Profile Data**: Always included via base class inheritance
- **Required Relations**: User and contractor information always present
- **Optional Relations**: Job title and team information conditionally included
- **Sensitive Data**: Health and emergency contact information filtered based on permissions

### 3. Response Optimization
- **Nested Object Structure**: Reduces need for multiple API calls
- **Type Safety**: Ensures client applications receive expected data structure
- **Documentation Integration**: Self-documenting API through Swagger decorators

## 🔧 Integration Points

### 1. Controller Layer Integration
```typescript
// Example controller method return type
@ApiOkResponse({
  description: '시공사 권한 프로필 조회 성공',
  type: ContractorPermissionProfileDefaultSuccessResponse,
})
async getContractorPermissionProfile(): Promise<ContractorPermissionProfileDefaultSuccessResponse> {
  return await this.service.findProfileWithRelations(uuid);
}
```

### 2. Service Layer Transformation
```typescript
// Service method returning formatted response
async findProfileWithRelations(uuid: string): Promise<ContractorPermissionProfileDefaultSuccessResponse> {
  const profile = await this.repository.findOne({
    select: ContractorPermissionProfileWithRelationSelect,
    where: { uuid }
  });
  
  return this.transformToResponse(profile);
}
```

### 3. Frontend Integration Pattern
```typescript
// Client-side type usage
interface ContractorPermissionProfileData {
  // Inherits all base permission profile fields
  // Plus related entity data:
  jobTitle?: JobTitleData;
  team?: TeamData;
  user: UserData;
  contractor: ContractorData;
}
```

## 📊 Technical Specifications

### Response Data Structure

| Category | Fields | Source | Required |
|----------|--------|---------|----------|
| **Base Entity** | uuid, createdAt, updatedAt, deletedAt | BasePermissionProfileResponse | ✅ |
| **Permission** | state, role | BasePermissionProfileResponse | ✅ |
| **Personal** | name, phone, birthDay, gender, etc. | BasePermissionProfileResponse | ✅ |
| **Professional** | affiliation, career, industry | BasePermissionProfileResponse | ✅ |
| **Emergency** | emergencyContact* fields | BasePermissionProfileResponse | ✅ |
| **Health** | bloodType, lifestyle factors | BasePermissionProfileResponse | ✅ |
| **Media** | profileImg, signature with thumbnails | BasePermissionProfileResponse | ✅ |
| **Relations** | jobTitle, team, user, contractor | This response class | ✅/❌ |

### API Response Characteristics
- **Content-Type**: `application/json`
- **Response Size**: ~2-5KB depending on included relations
- **Cache Strategy**: Suitable for client-side caching with relation data
- **Versioning**: Stable structure for long-term API compatibility

## 🔄 Reconstruction Guidelines

### 1. Adding New Related Entities
```typescript
// Pattern for adding new relationship responses
@ApiProperty({
  description: 'Description of new relationship',
  required: false,  // or true for required relations
  nullable: true,   // or false for required relations
  type: () => NewEntitySuccessResponse,
})
newEntity: NewEntitySuccessResponse;
```

### 2. Response Transformation Pattern
```typescript
// Service layer transformation method
private transformToResponse(entity: ContractorPermissionProfile): ContractorPermissionProfileDefaultSuccessResponse {
  return {
    // Base fields automatically mapped
    ...entity,
    
    // Transform related entities
    jobTitle: entity.jobTitle ? this.transformJobTitle(entity.jobTitle) : null,
    team: entity.team ? this.transformTeam(entity.team) : null,
    user: this.transformUser(entity.user),
    contractor: this.transformContractor(entity.contractor),
  };
}
```

### 3. API Documentation Enhancement
```typescript
// Enhanced documentation with examples
@ApiProperty({
  description: `소속팀 정보. 팀이 배정되지 않은 경우 null`,
  required: false,
  nullable: true,
  type: () => TeamDefaultSuccessResponse,
  example: {
    uuid: "123e4567-e89b-12d3-a456-426614174000",
    name: "건설팀 A조",
    // ... other team fields
  }
})
team: TeamDefaultSuccessResponse;
```

## 📈 Usage Patterns

### 1. Standard API Responses
```typescript
// GET /api/v1/contractor-permission-profiles/{uuid}
// Returns: ContractorPermissionProfileDefaultSuccessResponse
```

### 2. List Responses
```typescript
// GET /api/v1/contractor-permission-profiles
// Returns: ContractorPermissionProfileDefaultSuccessResponse[]
```

### 3. Filtered Responses
```typescript
// Different response types based on access level
// Admin view: Full response with all relations
// User view: Limited response without sensitive data
// Public view: Minimal response with basic info only
```

## 🔒 Security & Privacy Considerations

### 1. Data Filtering
- **Role-Based Filtering**: Different response structures based on user permissions
- **Sensitive Data Protection**: Health information filtered based on access rights
- **PII Handling**: Personal information included only for authorized users

### 2. Response Validation
- **Type Safety**: Ensures no unexpected data leakage
- **Required Field Validation**: Guarantees essential data is always present
- **Null Safety**: Proper handling of optional fields to prevent client errors

### 3. API Security
- **Response Consistency**: Standardized structure prevents information disclosure
- **Data Minimization**: Only necessary data included in responses
- **Audit Trail**: Response structure supports logging and monitoring

---

*This response module ensures consistent, secure, and comprehensive API responses for contractor permission profile data in the 현장통 system, providing clients with all necessary information for permission management and organizational operations.*