# Teams Responses Documentation

## Overview

The teams responses module defines the API response data transfer objects (DTOs) for team-related operations within the HongTong construction site management system. These response classes ensure consistent API output formats and provide comprehensive Swagger documentation for client applications.

## Component Analysis

### Priority Level: P2 (Supporting Functionality)
API response structures supporting team management operations, ensuring consistent data exchange between client and server.

## Files Structure

```
responses/
├── search-team.success.response.ts        # Search results response
├── team.success.response.ts               # Base team response
└── update-team-info.success.response.ts   # Update operation responses
```

## Technical Architecture

### Response Design Pattern
- **Base Class Extension**: Extends `BaseParanoidResponse` for consistent structure
- **Swagger Integration**: Full API documentation with `@ApiProperty` decorators
- **Type Safety**: Strong typing for all response properties
- **Inheritance Hierarchy**: Polymorphic responses for different team contexts

### Response Categories
1. **Base Responses**: Core team data structure
2. **Search Responses**: Collection results with metadata
3. **Update Responses**: Context-specific update confirmations

## Core Implementation Details

### Base Team Response (`team.success.response.ts`)

#### Class Structure
```typescript
export class TeamDefaultSuccessResponse extends BaseParanoidResponse
```

#### Core Properties
```typescript
// Essential team information
name: string                    // Team name (required)
timeZoneLocale: TIME_ZONE      // Timezone setting (required)
version: number                // Entity version (required)
```

#### Optional Properties
```typescript
// Location and contact details
address?: string               // Team address
addressDetail?: string         // Detailed address
longitude?: number             // GPS longitude
latitude?: number              // GPS latitude
email?: string                 // Team email
tel?: string                  // Landline phone
phone?: string                // Mobile phone
locale?: string               // Locale setting

// Business information
businessRegisterNumber?: string    // Business registration
dunsNumber?: string               // D-U-N-S identifier

// Media assets
logoImg?: string                     // Logo image URL
businessRegisterNumberImg?: string  // Registration certificate image
```

#### Advanced Documentation Features
```typescript
@ApiProperty({
  description: `Intl, IANA 에서 지원하는 time zone. ${generateGFMTable([
    ['키', '값'],
    ...getKenAndValueArrayFromEnum(TIME_ZONE),
  ])}`,
  required: true,
  nullable: false,
})
timeZoneLocale: TIME_ZONE;
```

### Search Response (`search-team.success.response.ts`)

#### Collection Response Structure
```typescript
export class SearchResourceTeamSuccessResponse {
  team: TeamDefaultSuccessResponse[];    // Array of team results
  count: number;                         // Total count for pagination
}
```

#### Features
- **Pagination Support**: Includes count for client-side pagination
- **Type Safety**: Strongly typed array of team responses
- **Consistent Naming**: Uses resource-specific naming convention

### Update Responses (`update-team-info.success.response.ts`)

#### Base Update Response
```typescript
export class UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  teamPermissionProfile: TeamPermissionProfileDefaultSuccessResponse;
}
```

#### Context-Specific Update Responses

##### Contractor Team Updates
```typescript
export class UpdateContractorTeamInfoSuccessDefaultResponse 
  extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  team: ContractorTeamDefaultSuccessResponse;
}
```

##### Partner Company Team Updates
```typescript
export class UpdatePartnerCompanyTeamInfoSuccessDefaultResponse 
  extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  team: PartnerCompanyTeamDefaultSuccessResponse;
}
```

##### TongPlace Team Updates
```typescript
export class UpdateTongPlaceTeamInfoSuccessDefaultResponse 
  extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  team: TongPlaceTeamDefaultSuccessResponse;
}
```

## Business Logic and Rules

### Response Data Consistency
- **Base Properties**: All responses include standard paranoid entity fields (uuid, timestamps, deletedAt)
- **Version Control**: Entity versioning for optimistic locking support
- **Nullable Fields**: Explicit nullable declarations for optional data
- **Korean Descriptions**: User-friendly descriptions in Korean for documentation

### Context-Aware Responses
- **Permission Integration**: Update responses include affected permission profiles
- **Domain-Specific Teams**: Separate response types for contractors, partner companies, and construction sites
- **Inheritance Benefits**: Shared structure with context-specific extensions

### Documentation Standards
- **Comprehensive Descriptions**: All fields have Korean descriptions
- **GFM Table Integration**: Enum values displayed as GitHub Flavored Markdown tables
- **Type References**: Proper circular reference handling with type functions
- **Nullable Specifications**: Clear indication of optional vs required fields

## Integration Points

### Internal Dependencies
- **Base Response**: `../../../base/responseBaseClass` - BaseParanoidResponse
- **Utilities**: 
  - `../../../utils/EnumUtil` - getKenAndValueArrayFromEnum
  - `../../../utils/MarkDownUtils` - generateGFMTable
- **Enums**: `../../tong-places/enum/tong-place-time-zone` - TIME_ZONE

### External Response Dependencies
- **Team Permission Profiles**: `../../team-permission-profiles/responses/`
- **Contractor Teams**: `../../contractor-teams/responses/`
- **Partner Company Teams**: `../../partner-company-teams/responses/`
- **TongPlace Teams**: `../../tong-place-teams/responses/`

### API Documentation Integration
- **Swagger UI**: Automatic API documentation generation
- **Client SDK**: Type-safe client generation support
- **Response Examples**: Rich descriptions for API consumers

## Technical Specifications

### Response Format Standards
```json
{
  "uuid": "string",
  "createdAt": "2024-03-08T15:32:01.000Z",
  "updatedAt": "2024-03-08T15:32:01.000Z",
  "deletedAt": null,
  "name": "안전팀",
  "address": "서울시 강남구...",
  "addressDetail": "101동 202호",
  "longitude": 127.0276,
  "latitude": 37.4979,
  "email": "safety@example.com",
  "tel": "02-1234-5678",
  "phone": "010-1234-5678",
  "locale": "ko-KR",
  "businessRegisterNumber": "123-45-67890",
  "dunsNumber": "987654321",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://example.com/logo.png",
  "businessRegisterNumberImg": "https://example.com/cert.pdf",
  "version": 1
}
```

### Search Response Format
```json
{
  "team": [
    // Array of TeamDefaultSuccessResponse objects
  ],
  "count": 42
}
```

### Update Response Format
```json
{
  "team": {
    // Updated team information
  },
  "teamPermissionProfile": {
    // Updated permission profile information
  }
}
```

## Advanced Features

### Dynamic Documentation
- **Enum Table Generation**: Automatically generates markdown tables for timezone enums
- **Utility Integration**: Uses project utilities for consistent documentation
- **Localization Support**: Korean descriptions with English technical details

### Type System Integration
- **Circular Reference Safety**: Uses function-based type references to prevent circular dependencies
- **Generic Response Patterns**: Reusable patterns across different team contexts
- **Strong Typing**: Ensures compile-time type safety for API responses

## System Domain Placement

According to the system architecture:
- **API Layer**: Response DTOs for client-server communication
- **Documentation Layer**: Auto-generated API documentation
- **Type Safety Layer**: Compile-time validation for response structures
- **Integration Layer**: Connects team entities with client applications

## Reconstruction Guidelines

### Base Response Implementation
1. **Extend Base Class**
   ```typescript
   export class TeamDefaultSuccessResponse extends BaseParanoidResponse
   ```

2. **Add Core Properties**
   ```typescript
   @ApiProperty({ description: '팀 이름', required: true, nullable: false })
   name: string;
   
   @ApiProperty({ description: 'time zone', required: true, nullable: false })
   timeZoneLocale: TIME_ZONE;
   ```

3. **Implement Optional Properties**
   - Use consistent nullable and required specifications
   - Add Korean descriptions for all fields
   - Group related properties logically

4. **Advanced Documentation**
   ```typescript
   @ApiProperty({
     description: `설명 ${generateGFMTable(enumTableData)}`,
     required: boolean,
     nullable: boolean,
   })
   ```

### Search Response Pattern
```typescript
export class SearchResourceTeamSuccessResponse {
  @ApiProperty({
    description: '검색된 결과',
    type: () => [BaseResponseClass],
  })
  items: BaseResponseClass[];
  
  @ApiProperty({ description: 'count' })
  count: number;
}
```

### Update Response Pattern
```typescript
export class UpdateSpecificTeamInfoSuccessResponse 
  extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  @ApiProperty({
    description: '수정된 특정 팀',
    type: () => SpecificTeamResponse,
  })
  team: SpecificTeamResponse;
}
```

## API Consumer Guidelines

### Response Property Usage
- **Required Fields**: Always present in responses
- **Optional Fields**: May be null or undefined
- **Version Field**: Use for optimistic locking in updates
- **Timestamp Fields**: Standard ISO 8601 format
- **Coordinates**: Decimal degrees format for GPS data

### Error Handling
- **Null Checks**: Verify optional properties before use
- **Type Guards**: Use TypeScript type guards for runtime safety
- **Version Conflicts**: Handle entity version mismatches in updates

## Related Components
- **Teams Controller**: Uses these responses for API endpoints
- **Teams Service**: Transforms entities to response objects
- **Teams Entities**: Source data for response construction
- **Permission System**: Integrated permission profile responses
- **Other Team Modules**: Contractor teams, partner company teams, tong place teams

## Performance Considerations
- **Response Size**: Minimized by optional property design
- **Serialization**: Efficient JSON serialization
- **Caching**: Response structure supports HTTP caching strategies
- **Pagination**: Built-in support for large result sets

## Notes
- **Swagger Integration**: Responses automatically generate comprehensive API documentation
- **Korean Localization**: User-facing descriptions in Korean with technical English terms
- **Type Safety**: Full TypeScript support prevents runtime type errors
- **Extensibility**: Response structure supports future field additions
- **Consistency**: Follows established patterns from other HongTong modules