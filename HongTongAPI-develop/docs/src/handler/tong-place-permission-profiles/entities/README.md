# TongPlace Permission Profiles Entities Documentation

## Overview
This folder contains the TypeORM entity definition for TongPlacePermissionProfile, which represents the core data model for managing user permissions and profiles within construction sites (TongPlaces). This entity serves as a junction table between Users and TongPlaces while storing comprehensive profile information.

## Architecture

### Module Classification
- **Domain**: TongPlace Permission Management
- **Layer**: Data Model Layer (Entity Definition)
- **Priority**: P1 (Core business functionality)
- **Pattern**: TypeORM Entity with complex relationships

### Dependencies
- **TypeORM**: `@Entity`, `@Column`, `@ManyToOne`, `@OneToMany`, `@OneToOne`, `@JoinColumn`
- **Swagger**: `@ApiProperty` for API documentation
- **Base Entity**: `HongTongPermissionProfileEntity` from `src/base/hongTongBaseEntity`
- **Related Entities**:
  - `TongPlace` from `tong-places/entities`
  - `User` from `users/entities`
  - `Team` from `teams/entities`
  - `FileShareTongPlacePermissionProfile` from `file-share-tong-place-permission-profiles/entities`

## Entity Analysis

### TongPlacePermissionProfile Entity

**Purpose**: Manages user permissions and detailed profiles within specific construction sites (TongPlaces).

**Table Design**:
- **Inheritance**: Extends `HongTongPermissionProfileEntity`
- **Primary Key**: Composite key (`userUUID` + `tongPlaceUUID`)
- **Soft Delete**: Supported through base entity
- **Timestamps**: Inherited audit fields

#### Core Fields

##### Organizational References
```typescript
@Column({ nullable: true })
contractorUUID?: string;  // Reference to contractor organization

@Column({ nullable: true })
partnerCompanyUUID?: string;  // Reference to partner company organization
```
- **Purpose**: Links profile to specific organizational contexts
- **Usage**: Enables dual organization support (contractors vs partner companies)
- **Nullable**: Allows flexible organizational assignment

##### Primary Key Components
```typescript
@Column({ name: 'userUUID', type: 'uuid', primary: true })
userUUID: string;

@Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
tongPlaceUUID: string;
```
- **Design**: Composite primary key ensuring unique user-TongPlace relationships
- **Type**: UUID for global uniqueness and security
- **Constraint**: One permission profile per user per TongPlace

#### Relationship Definitions

##### Team Association
```typescript
@ManyToOne(() => Team)
@JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
team: Team;
```
- **Cardinality**: Many-to-One (Multiple profiles can belong to same team)
- **Purpose**: Organizational structure within TongPlace
- **Optional**: Team assignment is not mandatory

##### User Association
```typescript
@ManyToOne(() => User, (user) => user.tongPlacePermissionProfileList, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
user: User | (User & string) | string;
```
- **Cardinality**: Many-to-One (User can have profiles in multiple TongPlaces)
- **Cascade**: Deletes profile when user is deleted
- **Bidirectional**: References `tongPlacePermissionProfileList` in User entity
- **Type Flexibility**: Supports entity, hybrid, or string reference

##### TongPlace Association
```typescript
@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlacePermissionProfileList, {
  onDelete: 'CASCADE',
})
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
tongPlace: TongPlace | (TongPlace & string) | string;
```
- **Cardinality**: Many-to-One (TongPlace can have multiple user profiles)
- **Cascade**: Deletes profile when TongPlace is deleted
- **Bidirectional**: References `tongPlacePermissionProfileList` in TongPlace entity
- **Type Flexibility**: Supports multiple reference patterns

##### File Sharing Association
```typescript
@OneToMany(() => FileShareTongPlacePermissionProfile, 
  (fileShare) => fileShare.tongPlacePermissionProfile)
@JoinColumn({ referencedColumnName: 'uuid', name: 'fileShareTongPlacePermissionProfileUUID' })
fileShareTongPlacePermissionProfileList: FileShareTongPlacePermissionProfile[];
```
- **Cardinality**: One-to-Many (Profile can have multiple shared files)
- **Purpose**: Document and file management integration
- **Lazy Loading**: Files loaded on demand

## Business Logic

### Permission Management
1. **Unique Association**: Each user can have only one permission profile per TongPlace
2. **Dual Organization**: Supports both contractor and partner company affiliations
3. **Hierarchical Permissions**: Inherits permission system from base entity
4. **Team-Based Organization**: Enables team-based access control

### Profile Data Management
1. **Comprehensive Information**: Stores extensive personal and professional data
2. **Health Records**: Manages health-related information for safety compliance
3. **Emergency Contacts**: Maintains emergency contact information
4. **Document Integration**: Links to file sharing system for document management

### Data Integrity
1. **Referential Integrity**: Cascade deletes maintain data consistency
2. **Composite Keys**: Ensures unique user-TongPlace relationships
3. **Nullable Organizations**: Flexible organizational assignment
4. **Audit Trail**: Comprehensive tracking through base entity

## Integration Points

### Internal Dependencies
- **User Management**: Core user entity relationship
- **TongPlace Management**: Construction site entity relationship
- **Team Organization**: Team-based grouping
- **File System**: Document and image management
- **Permission System**: Role-based access control

### External Systems
- **Database**: MySQL with TypeORM ORM
- **File Storage**: Integration with file sharing system
- **Authentication**: User authentication and authorization
- **API Documentation**: Swagger integration for API docs

## Technical Specifications

### Database Design
- **Table Name**: `tong_place_permission_profile` (auto-generated from entity name)
- **Primary Key**: Composite (`userUUID`, `tongPlaceUUID`)
- **Indexes**: Automatically created on UUID fields and foreign keys
- **Constraints**: Foreign key constraints on related entities

### Performance Considerations
- **Composite Primary Key**: Efficient lookups for user-TongPlace combinations
- **Lazy Loading**: File relationships loaded on demand
- **UUID Performance**: Consider indexing strategies for UUID fields
- **Cascade Operations**: Monitor performance impact of cascade deletes

### Security Features
- **UUID References**: Non-sequential identifiers for security
- **Cascade Control**: Prevents orphaned records
- **Type Safety**: Strong typing through TypeScript
- **Field Validation**: Inherited validation from base entity

## Development Guidelines

### Entity Modification
1. **Base Entity**: Preserve inheritance from `HongTongPermissionProfileEntity`
2. **Primary Key**: Do not modify composite key structure
3. **Relationships**: Maintain bidirectional relationship integrity
4. **Cascades**: Consider impact of cascade operations

### Migration Considerations
1. **Composite Key**: Special handling for primary key modifications
2. **Foreign Keys**: Coordinate changes with related entities
3. **Data Migration**: Handle existing profile data carefully
4. **Index Management**: Maintain performance indexes

### Testing Strategy
1. **Relationship Testing**: Verify all entity relationships
2. **Cascade Testing**: Test cascade delete operations
3. **Constraint Testing**: Verify unique constraints
4. **Performance Testing**: Monitor query performance

## Reconstruction Guidelines

### Entity Structure
```typescript
// 1. Import dependencies
import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';

// 2. Define entity with proper decorators
@Entity()
export class TongPlacePermissionProfile extends HongTongPermissionProfileEntity {
  // 3. Define organizational references
  @Column({ nullable: true })
  contractorUUID?: string;
  
  // 4. Define composite primary key
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  
  // 5. Define relationships with proper cascade options
  @ManyToOne(() => RelatedEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'fieldUUID' })
  relatedEntity: RelatedEntity;
}
```

### Best Practices
1. **Consistent Naming**: Follow UUID naming conventions
2. **Proper Cascades**: Use appropriate cascade options
3. **Type Flexibility**: Support multiple reference types
4. **Documentation**: Maintain comprehensive API documentation

### Common Patterns
1. **Junction Entity**: Pattern for many-to-many with additional data
2. **Composite Key**: Unique relationship enforcement
3. **Bidirectional Relations**: Maintain relationship integrity
4. **File Integration**: Standard file sharing pattern

---

*This documentation covers the TongPlace Permission Profiles entity module, which defines the core data model for user permission management within construction sites in the 현장통 (HongTong) system.*