# TongPlace Permissions Entities Documentation

## Component Overview
The `tong-place-permissions/entities` module contains the core database entity for managing workplace permissions in the 현장통 system. This module defines the data model for user permissions within specific TongPlaces (workplaces), implementing a role-based access control system with hierarchical permission structures.

## Technical Architecture

### Purpose
- **Permission Entity Definition**: Core database model for TongPlace user permissions
- **Relationship Management**: Complex entity relationships between users, workplaces, teams, and job titles
- **Inheritance Hierarchy**: Extends base permission entity with TongPlace-specific functionality
- **Cascade Management**: Proper deletion cascade for data integrity

### Module Structure
```
entities/
└── tong-place-permission.entity.ts    # Main TongPlace permission entity
```

## Core Implementation Details

### 1. TongPlace Permission Entity

**File**: `tong-place-permission.entity.ts`

```typescript
@Entity()
export class TongPlacePermission extends HongTongPermissionEntity {
  // Team relationship
  @ManyToOne(() => Team)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
  
  // User relationship (Primary Key)
  @ManyToOne(() => User, (user) => user.userTongPlacePermissionList, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  
  // TongPlace relationship (Primary Key)
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlacePermissionList, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  
  // Provider relationship
  @ManyToOne(() => User, (user) => user.providerTongPlacePermissionList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
  provider: User;
}
```

## Entity Architecture

### 1. Inheritance Hierarchy
```typescript
TongPlacePermission
└── extends HongTongPermissionEntity
    └── extends RemoBaseWIthOutPKParanoidEntity
        └── extends RemoBaseEntity
            └── extends BaseEntity (TypeORM)
```

**Inherited Properties from HongTongPermissionEntity**:
- `state: PERMISSION_STATE` - Permission approval state (REQUESTED/ALLOWED/DISALLOWED)
- `role: TRole` - User role (OWNER/CO_OWNER/MANAGER/USER)
- `jobTitle: JobTitle` - Associated job title
- Base entity properties (id, uuid, timestamps, soft delete)

### 2. Primary Key Strategy
**Composite Primary Key**:
- `userUUID` - User identifier
- `tongPlaceUUID` - TongPlace identifier

This ensures one permission record per user per TongPlace per role, allowing users to have multiple roles in the same TongPlace.

### 3. Relationship Patterns

#### A. User Relationships
```typescript
// Target user receiving permission
@ManyToOne(() => User, (user) => user.userTongPlacePermissionList, { onDelete: 'CASCADE' })
user: User | (User & string) | string;

// User who granted the permission
@ManyToOne(() => User, (user) => user.providerTongPlacePermissionList)
provider: User;
```

**Relationship Features**:
- **Cascade Deletion**: User deletion removes associated permissions
- **Bidirectional Mapping**: User entity has corresponding permission lists
- **Provider Tracking**: Audit trail of who granted permissions
- **Flexible Typing**: Supports entity object, string UUID, or intersection types

#### B. TongPlace Relationship
```typescript
@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlacePermissionList, { onDelete: 'CASCADE' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

**Relationship Features**:
- **Cascade Deletion**: TongPlace deletion removes all associated permissions
- **Bidirectional Mapping**: TongPlace entity maintains permission list
- **Primary Key Component**: Part of composite key ensuring uniqueness

#### C. Team Relationship
```typescript
@ManyToOne(() => Team)
team: Team;
```

**Relationship Features**:
- **Optional Association**: Users can be assigned to teams within TongPlace
- **No Cascade**: Team deletion doesn't affect permissions
- **Organizational Structure**: Supports team-based permission organization

#### D. Job Title Relationship (Inherited)
```typescript
// From HongTongPermissionEntity
@ManyToOne(() => JobTitle)
jobTitle: JobTitle;
```

**Relationship Features**:
- **Role Definition**: Job titles define user roles within TongPlace
- **Inherited Functionality**: Common across all permission types
- **Optional Assignment**: Not all permissions require job titles

## Business Logic and Rules

### 1. Permission States
- **REQUESTED**: Initial state when permission is requested
- **ALLOWED**: Approved permission with active access
- **DISALLOWED**: Rejected permission with no access

### 2. Role Hierarchy
- **OWNER**: Full administrative control over TongPlace
- **CO_OWNER**: Shared administrative privileges
- **MANAGER**: Limited administrative functions
- **USER**: Basic access permissions

### 3. Multi-Role Support
Users can have multiple roles in the same TongPlace:
```sql
-- Example: User with both MANAGER and USER roles
INSERT INTO tong_place_permission (userUUID, tongPlaceUUID, role, state)
VALUES 
  ('user-123', 'tong-place-456', 'MANAGER', 'ALLOWED'),
  ('user-123', 'tong-place-456', 'USER', 'ALLOWED');
```

### 4. Team Assignment Rules
- Teams are optional and TongPlace-specific
- Users can be assigned to different teams across different TongPlaces
- Team membership affects permission scope within TongPlace

## Database Design

### 1. Table Structure
```sql
CREATE TABLE tong_place_permission (
  id INT AUTO_INCREMENT,
  uuid CHAR(36) UNIQUE,
  userUUID CHAR(36) NOT NULL,           -- Primary Key Component
  tongPlaceUUID CHAR(36) NOT NULL,      -- Primary Key Component
  role ENUM('OWNER', 'CO_OWNER', 'MANAGER', 'USER') DEFAULT 'USER',
  state ENUM('REQUESTED', 'ALLOWED', 'DISALLOWED') DEFAULT 'REQUESTED',
  teamUUID CHAR(36) NULL,
  jobTitleUUID CHAR(36) NULL,
  providerUUID CHAR(36) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  PRIMARY KEY (userUUID, tongPlaceUUID, role),
  FOREIGN KEY (userUUID) REFERENCES user(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_place(uuid) ON DELETE CASCADE,
  FOREIGN KEY (teamUUID) REFERENCES team(uuid),
  FOREIGN KEY (jobTitleUUID) REFERENCES job_title(uuid),
  FOREIGN KEY (providerUUID) REFERENCES user(uuid)
);
```

### 2. Indexing Strategy
- **Primary Key Index**: Composite key (userUUID, tongPlaceUUID, role)
- **Foreign Key Indexes**: Automatic indexes on all foreign key columns
- **State Index**: For permission state queries
- **Provider Index**: For audit trail queries

### 3. Cascade Rules
- **User Deletion**: CASCADE - Removes all permissions for deleted user
- **TongPlace Deletion**: CASCADE - Removes all permissions for deleted TongPlace
- **Team Deletion**: SET NULL - Maintains permission but removes team association
- **JobTitle Deletion**: SET NULL - Maintains permission but removes job title
- **Provider Deletion**: SET NULL - Maintains permission but removes provider reference

## Integration Points

### 1. User Management System
- **User Entity**: Bidirectional relationship with user management
- **Profile Integration**: Links to user profiles for display information
- **Authentication**: Permissions checked during JWT token validation

### 2. TongPlace Management System
- **TongPlace Entity**: Core workplace management integration
- **Team Structure**: Organizational hierarchy within workplaces
- **Attendance System**: Permissions affect attendance visibility and access

### 3. Role Guard System
- **RoleGuard**: Uses permission data for access control
- **JWT Integration**: Permission checks in authentication flow
- **API Security**: Protects endpoints based on permission states

### 4. Audit System
- **Provider Tracking**: Records who granted permissions
- **State Changes**: Tracks permission approval workflow
- **Soft Delete**: Maintains audit trail through paranoid deletion

## Technical Specifications

### 1. Entity Configuration
- **Table Name**: `tong_place_permission` (auto-generated from class name)
- **Primary Key**: Composite key (userUUID, tongPlaceUUID, role)
- **Soft Delete**: Enabled through paranoid base entity
- **Timestamps**: Automatic creation and update tracking

### 2. Relationship Configuration
- **Lazy Loading**: Relationships loaded on demand
- **Cascade Options**: Selective cascade for data integrity
- **Join Strategies**: Uses JoinColumn for explicit column naming
- **Bidirectional Mapping**: Maintains consistency across entities

### 3. Type Safety
- **Union Types**: Supports both entity objects and UUID strings
- **Intersection Types**: Allows entity with string UUID combination
- **Null Safety**: Proper nullable configuration for optional relationships
- **TypeORM Integration**: Full TypeScript integration with database layer

## API Documentation Features

### 1. Swagger Integration
```typescript
@ApiProperty({
  description: '권한을 가질 유저',
  required: true,
  nullable: false,
  type: () => User,
})
user: User | (User & string) | string;
```

- **Korean Descriptions**: Business-focused descriptions in Korean
- **Type References**: Circular reference handling with function returns
- **Nullability**: Explicit nullable configuration
- **Required Fields**: Clear indication of required vs optional fields

### 2. Relationship Documentation
- **Bidirectional References**: Documents both sides of relationships
- **Cascade Behavior**: Documents deletion cascade rules
- **Business Context**: Explains business meaning of relationships

## Performance Considerations

### 1. Query Optimization
- **Composite Primary Key**: Efficient lookups by user and TongPlace
- **Foreign Key Indexes**: Fast relationship traversal
- **State Filtering**: Efficient permission state queries

### 2. Lazy Loading Strategy
- **On-Demand Loading**: Relationships loaded only when accessed
- **Query Builder Support**: Efficient eager loading when needed
- **Memory Management**: Prevents unnecessary data loading

### 3. Caching Strategy
- **Permission Caching**: Cache permission states for frequent access
- **Invalidation Rules**: Clear cache on permission changes
- **Redis Integration**: Distributed caching for scalability

## Reconstruction Guidelines

### 1. Entity Extension
```typescript
// Extending TongPlacePermission
export class ExtendedTongPlacePermission extends TongPlacePermission {
  @Column({ nullable: true })
  newField: string;
  
  @ManyToOne(() => NewEntity)
  newRelation: NewEntity;
}
```

### 2. New Permission Types
```typescript
// Creating similar permission entities
export class NewPermission extends HongTongPermissionEntity {
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  
  @ManyToOne(() => NewEntity, { onDelete: 'CASCADE' })
  @PrimaryColumn({ name: 'newEntityUUID', type: 'uuid' })
  newEntity: NewEntity | (NewEntity & string) | string;
}
```

### 3. Migration Patterns
```typescript
// Adding new columns
await queryRunner.addColumn('tong_place_permission', new TableColumn({
  name: 'newColumn',
  type: 'varchar',
  isNullable: true,
}));

// Adding new foreign keys
await queryRunner.createForeignKey('tong_place_permission', new TableForeignKey({
  columnNames: ['newEntityUUID'],
  referencedTableName: 'new_entity',
  referencedColumnNames: ['uuid'],
  onDelete: 'CASCADE',
}));
```

### 4. Testing Patterns
```typescript
// Entity relationship testing
const permission = await repository.findOne({
  where: { user: { uuid: 'user-123' }, tongPlace: { uuid: 'tong-place-456' } },
  relations: ['user', 'tongPlace', 'team', 'jobTitle', 'provider'],
});

expect(permission.user).toBeDefined();
expect(permission.tongPlace).toBeDefined();
expect(permission.state).toBe(PERMISSION_STATE.ALLOWED);
```

✅ Created documentation: ./docs/src/handler/tong-place-permissions/entities/README.md