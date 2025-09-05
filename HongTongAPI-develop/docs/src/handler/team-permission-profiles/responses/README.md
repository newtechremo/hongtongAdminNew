# Team Permission Profiles Responses Documentation

## Component Overview

**Path**: `./src/handler/team-permission-profiles/responses`  
**Type**: Response DTO Folder  
**Priority**: P1 (Core Business Functionality)  
**Parent Module**: Team Permission Profiles

The responses folder contains API response type definitions for team permission profile operations, providing structured output formats for REST API endpoints in the team permission management system.

## Purpose and Business Context

This folder defines the response data structures for team permission profiles, which manage the relationship between users and teams within the construction site management system. Team permission profiles contain detailed user information, permission states, and role assignments for team-based access control.

In the HongTong construction management context, teams represent work groups within construction sites (TongPlaces), and permission profiles define what personal and professional information is accessible when a user is associated with a specific team.

## Technical Architecture

### File Structure
```
responses/
└── team-permission-profile.success.response.ts    # Primary success response type
```

### Dependencies

#### Internal Dependencies
- `../../../base/responseBaseClass` - Base permission profile response class
- `../../teams/responses/team.success.response` - Team response type
- `../../users/responses/user.success.response` - User response type

#### External Dependencies
- `@nestjs/swagger` - API documentation decorators

## Core Implementation Details

### TeamPermissionProfileDefaultSuccessResponse

**File**: `team-permission-profile.success.response.ts`  
**Purpose**: Defines the response structure for team permission profile API endpoints

#### Class Definition
```typescript
export class TeamPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
  user: UserDefaultSuccessResponse;
  team: TeamDefaultSuccessResponse;
}
```

#### Key Features

1. **Inheritance Structure**
   - Extends `BasePermissionProfileResponse`
   - Inherits common permission profile fields from base class
   - Provides specialized team-based context

2. **Relationship Properties**
   - `user`: Complete user information (UserDefaultSuccessResponse type)
   - `team`: Complete team information (TeamDefaultSuccessResponse type)

3. **API Documentation**
   - Comprehensive Swagger/OpenAPI annotations
   - Korean language descriptions for API consumers
   - Type safety with TypeScript decorators

#### Field Specifications

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `user` | `UserDefaultSuccessResponse` | Yes | 권한프로필의 유저 (Permission profile user) |
| `team` | `TeamDefaultSuccessResponse` | Yes | 소속된 팀 (Associated team) |

Plus all inherited fields from `BasePermissionProfileResponse`:
- Personal information (name, phone, birthDay, gender, etc.)
- Professional details (affiliation, career, representativeIndustry)
- Emergency contact information
- Health information (bloodType, smoking/drinking habits)
- Profile assets (profileImg, signature)
- Permission state and role information

## Business Logic and Rules

### Permission Profile Context
- Each team permission profile represents a user's membership in a specific team
- Contains both user personal information and team-specific context
- Supports detailed professional and personal data for construction site management

### Data Composition
- Combines user identity information with team association
- Provides complete context for permission-based operations
- Enables team-based access control and reporting

### Relationship Management
- Links users to teams through permission profiles
- Maintains referential integrity through TypeScript typing
- Supports cascading operations through related entities

## Integration Points

### Controller Usage
Used by `TeamPermissionProfilesController` for:
- GET endpoints returning team permission profile data
- Success responses for create/update operations
- List endpoints with team permission profile arrays

### Service Integration
- `TeamPermissionProfilesService` returns instances of this response type
- Used in permission profile queries and updates
- Integrated with user and team services through relationships

### Base Class Integration
- Inherits extensive field set from `BasePermissionProfileResponse`
- Leverages common permission profile patterns
- Maintains consistency across permission profile types

## Technical Specifications

### Response Format
```json
{
  "uuid": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "deletedAt": "timestamp?",
  "state": "PERMISSION_STATE",
  "affiliation": "string",
  "phone": "string",
  "locale": "string",
  "name": "string",
  "birthDay": "date",
  "gender": "string",
  "nationality": "string",
  "address": "string",
  "addressDetail": "string",
  "representativeIndustry": "string",
  "career": "string",
  "emergencyContactName": "string",
  "emergencyContactRelation": "string",
  "emergencyContactPhone": "string",
  "bloodType": "string",
  "dailySmoking": "boolean",
  "weeklyDrinking": "boolean",
  "oneTimeAlcoholDrink": "boolean",
  "careerDisclosureStatus": "boolean",
  "profileImg": "string",
  "signature": "string",
  "user": {
    // UserDefaultSuccessResponse structure
  },
  "team": {
    // TeamDefaultSuccessResponse structure  
  }
}
```

### Serialization
- Automatic serialization through NestJS response interceptors
- Type-safe serialization with class-transformer
- Swagger documentation generation from decorators

## Development Guidelines

### Usage Patterns
```typescript
// Controller endpoint example
@Get('/team-permission-profiles/:uuid')
@ApiOkResponse({
  type: TeamPermissionProfileDefaultSuccessResponse,
  description: 'Team permission profile retrieved successfully'
})
async getTeamPermissionProfile(): Promise<TeamPermissionProfileDefaultSuccessResponse> {
  // Implementation
}
```

### Extension Guidelines
1. Maintain inheritance from `BasePermissionProfileResponse`
2. Preserve relationship property types
3. Keep API documentation in Korean for consistency
4. Follow existing naming conventions

### Testing Considerations
- Ensure response structure matches API contracts
- Validate relationship data serialization
- Test inherited fields from base response class
- Verify Swagger documentation accuracy

## Reconstruction Guidelines

### Implementation Steps
1. **Create Response Class**
   ```typescript
   export class TeamPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
     // Add relationship properties
   }
   ```

2. **Add Relationship Properties**
   - User relationship with proper typing
   - Team relationship with proper typing
   - Comprehensive API documentation

3. **Configure Swagger Documentation**
   - Korean descriptions for user-facing documentation
   - Proper type references for relationships
   - Required/nullable specifications

4. **Integration Points**
   - Import in controller files
   - Use in service method return types
   - Include in API response decorators

### Critical Considerations
- **Type Safety**: Maintain strict TypeScript typing for relationships
- **API Documentation**: Ensure comprehensive Swagger annotations
- **Inheritance**: Properly extend base response class
- **Consistency**: Follow established naming and documentation patterns

### Dependencies Setup
Ensure proper imports for:
- Base response classes from `../../../base/responseBaseClass`
- Related response types from sibling modules
- NestJS Swagger decorators

This response type is essential for team-based permission management in the HongTong construction site management system, providing structured output for team permission profile operations while maintaining type safety and comprehensive API documentation.