# Teams Entities Documentation

## Overview

The teams entities module defines the core data models for team management within the HongTong construction site management system. This module provides the foundational TypeORM entity and interface definitions for team-related data structures.

## Component Analysis

### Priority Level: P2 (Supporting Functionality)
As defined in the system architecture, teams entities are supporting functionality that enables team organization and management across construction sites, contractors, and partner companies.

## Files Structure

```
entities/
├── team.entity.ts         # Main Team TypeORM entity
└── team.interface.ts      # Team interface definition
```

## Technical Architecture

### Entity Design Pattern
- **Base Class**: Extends `RemoBaseParanoidVersioningEntity`
- **Soft Delete**: Supports paranoid deletion with versioning
- **Database Table**: `teams` (auto-generated from entity name)
- **Primary Key**: Inherited UUID-based primary key system

### Interface Implementation
- Implements `ITeam` interface for type safety
- Clean separation between data contract (interface) and persistence layer (entity)

## Core Implementation Details

### Team Entity (`team.entity.ts`)

#### Essential Properties
```typescript
// Core team identification
name: string                    // Team name (required, NAME_LENGTH_CONSTANT)
default: boolean               // Default team flag (false by default)
isTemplate: boolean           // Template data flag (false by default)
timeZoneLocale: TIME_ZONE     // Team timezone (Asia/Seoul default)
```

#### Location Properties
```typescript
// Address and geolocation
address?: string              // Team address (optional)
addressDetail?: string        // Detailed address (optional)
longitude?: number           // Decimal(11,8) precision
latitude?: number            // Decimal(10,8) precision
```

#### Contact Information
```typescript
// Communication details
email?: string               // Team email
tel?: string                // Landline telephone
phone?: string              // Mobile phone
locale?: string             // Locale setting
```

#### Business Registration
```typescript
// Legal and business identifiers
businessRegisterNumber?: string    // Business registration number
dunsNumber?: string               // D-U-N-S number (Data Universal Numbering System)
```

#### Media Assets
```typescript
// Image resources
logoImg?: string                     // Logo image URL (URL_LENGTH_CONSTANT)
businessRegisterNumberImg?: string  // Business registration certificate image
```

#### Relationships
```typescript
// Database relations
@ManyToOne(() => User)
owner: User                 // Team owner (required, references users table)
```

### Commented Relationships
The entity contains extensive commented-out relationship definitions that suggest future or legacy integrations:

- `TeamPermission[]` - Team permission management
- `TeamAttendance[]` - Team attendance tracking  
- `TeamPermissionProfile[]` - Team permission profiles
- `TeamAttendanceCount[]` - Team attendance statistics

These commented relationships indicate a comprehensive team management system design that may be implemented incrementally.

## Business Logic and Rules

### Team Classification
1. **Default Teams**: Marked with `default: true` for system-generated teams
2. **Template Teams**: Marked with `isTemplate: true` for template data initialization
3. **Regular Teams**: User-created teams for actual operations

### Data Validation
- **Name**: Required field with varchar length constraint
- **Owner**: Required relationship to User entity
- **Coordinates**: High precision decimal storage for accurate geolocation
- **URLs**: Standardized length for image storage references

### Geographic Features
- Supports precise GPS coordinates for team location tracking
- Decimal precision optimized for global coordinate systems
- Longitude: 11 digits total, 8 decimal places
- Latitude: 10 digits total, 8 decimal places

## Integration Points

### Internal Dependencies
- **User Entity**: Required owner relationship (`src/handler/users/entities/user.entity.ts`)
- **Base Entity**: Inherits from `RemoBaseParanoidVersioningEntity` (`src/base/remoBaseEntity`)
- **Constants**: Uses `NAME_LENGTH_CONSTANT` and `URL_LENGTH_CONSTANT` (`src/constants/VarcharConstants`)
- **Timezone Enum**: Uses `TIME_ZONE` from tong-places module

### External System Integration
- **File Storage**: Logo and document images reference external URLs (likely AWS S3)
- **Geolocation Services**: Coordinate storage supports mapping service integration
- **Business Registration**: D-U-N-S number support for international business identification

## Technical Specifications

### Database Schema
```sql
-- Generated table structure (conceptual)
CREATE TABLE teams (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  name VARCHAR(NAME_LENGTH_CONSTANT) NOT NULL,
  default BOOLEAN NOT NULL DEFAULT FALSE,
  isTemplate BOOLEAN NOT NULL DEFAULT FALSE,
  address VARCHAR(255) NULL,
  addressDetail VARCHAR(255) NULL,
  longitude DECIMAL(11,8) NULL,
  latitude DECIMAL(10,8) NULL,
  email VARCHAR(255) NULL,
  tel VARCHAR(255) NULL,
  phone VARCHAR(255) NULL,
  locale VARCHAR(255) NULL,
  businessRegisterNumber VARCHAR(255) NULL,
  dunsNumber VARCHAR(255) NULL,
  timeZoneLocale ENUM(...) NOT NULL DEFAULT 'Asia/Seoul',
  logoImg VARCHAR(URL_LENGTH_CONSTANT) NULL,
  businessRegisterNumberImg VARCHAR(URL_LENGTH_CONSTANT) NULL,
  ownerUUID VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  version INT NOT NULL DEFAULT 1,
  
  FOREIGN KEY (ownerUUID) REFERENCES users(uuid)
);
```

### Swagger Documentation
All properties are fully documented with `@ApiProperty` decorators for automatic API documentation generation, including:
- Field descriptions in Korean
- Required/optional status
- Nullable specifications
- Type information

## System Domain Placement

According to the system map, teams are positioned as:
- **Domain Category**: Supporting organizational structure
- **Usage Context**: Cross-cutting functionality used by contractors, partner companies, and tong places
- **Integration Level**: Medium - connects user management with organizational structures

## Reconstruction Guidelines

### Entity Recreation Steps
1. **Base Setup**
   ```typescript
   import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
   import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
   import { ITeam } from './team.interface';
   ```

2. **Core Properties Implementation**
   - Add required string name with length constraint
   - Add boolean flags for default and template status  
   - Add timezone with proper enum default

3. **Optional Properties Addition**
   - Contact information (email, phone, tel)
   - Address with coordinates (decimal precision)
   - Business identifiers (registration number, D-U-N-S)
   - Image URLs with length constraints

4. **Relationship Configuration**
   - ManyToOne relationship to User entity
   - Proper foreign key column naming (ownerUUID)
   - Promise-based lazy loading for future relationships

5. **Documentation Integration**
   - Full Swagger property documentation
   - Korean language descriptions
   - Proper nullable and required specifications

### Interface Alignment
Ensure the entity implementation stays aligned with `ITeam` interface:
- All interface properties must be present in entity
- Optional properties should be consistently marked
- Type definitions must match exactly

## Related Modules
- `src/handler/users/` - User management and ownership
- `src/handler/team-permissions/` - Team permission management
- `src/handler/team-attendances/` - Team attendance tracking
- `src/handler/contractor-teams/` - Contractor team associations
- `src/handler/partner-company-teams/` - Partner company team associations
- `src/handler/tong-place-teams/` - Construction site team assignments

## Notes
- The extensive commented relationships suggest this is a foundational entity with planned expansions
- Geographic precision indicates this system supports location-based team management
- Business registration fields suggest enterprise-level team management capabilities
- Template flag system indicates sophisticated team setup automation