# Consortiums Entities Documentation

## Component Overview
**Path**: `./src/handler/consortiums/entities`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)

This folder contains the TypeORM entity definitions for the consortiums module, which manages consortium (컨소시엄) relationships between contractors in the HongTong construction site management system.

## Purpose and Context

The consortiums entities layer defines the database schema and relationships for consortium management. In the construction industry, consortiums represent formal partnerships between contractors (시공사) to collaborate on specific projects or share access to construction sites (현장).

## Technical Architecture

### File Structure
```
src/handler/consortiums/entities/
└── consortium.entity.ts        # Main consortium entity definition
```

### Dependencies
- **Internal**: 
  - `RemoBaseWIthOutPKParanoidEntity`: Base entity with soft delete
  - `Contractor`: Contractor entity for relationships
  - `TongPlace`: Construction site entity
  - `PERMISSION_STATE`: Permission state enumeration
  - `USER_TYPE`: User type enumeration
  - `TRole`: Role type definition
- **External**: 
  - `typeorm`: ORM decorators and types
  - `@nestjs/swagger`: API documentation decorators

## Core Implementation

### Consortium Entity
```typescript
@Entity()
export class Consortium extends RemoBaseWIthOutPKParanoidEntity {
  state: PERMISSION_STATE;           // Permission state
  role: TRole;                       // User role
  request: Contractor;               // Requesting contractor
  accept: Contractor;                // Accepting contractor
  tongPlaceList: Promise<TongPlace[]>; // Associated construction sites
}
```

### Entity Characteristics
- **Composite Primary Key**: Uses multiple foreign keys as primary keys
- **Soft Delete**: Inherits paranoid deletion from base entity
- **Promise-based Relations**: Uses lazy loading for performance
- **Cascade Deletion**: Maintains referential integrity

## Business Logic and Rules

### Consortium Workflow
1. **Request Creation**: One contractor requests consortium partnership
2. **Permission State**: Tracks approval workflow through `PERMISSION_STATE`
3. **Role Assignment**: Defines user role within consortium
4. **Site Access**: Grants access to specific construction sites

### Permission States
Based on `PERMISSION_STATE` enum:
- `REQUESTED`: Initial consortium request
- `APPROVED`: Consortium approved and active
- `REJECTED`: Consortium request denied
- `SUSPENDED`: Temporarily inactive
- `CANCELED`: Consortium terminated

### Role Management
- Uses `USER_TYPE.COMMON_MEMBER` as default role
- Supports `TRole` type for flexible role assignment
- Integrates with permission system for access control

## Database Schema

### Table Structure
```sql
CREATE TABLE consortium (
  requestUUID UUID PRIMARY KEY REFERENCES contractors(uuid),
  acceptUUID UUID PRIMARY KEY REFERENCES contractors(uuid),
  tongPlaceUUID UUID PRIMARY KEY REFERENCES tong_places(uuid),
  state VARCHAR DEFAULT 'REQUESTED',
  role VARCHAR DEFAULT 'COMMON_MEMBER',
  uuid UUID UNIQUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL
);
```

### Relationships
- **Many-to-One**: Consortium → Contractor (request)
- **Many-to-One**: Consortium → Contractor (accept)
- **One-to-Many**: Consortium → TongPlace (tongPlaceList)

### Indexes
- Primary key on (requestUUID, acceptUUID, tongPlaceUUID)
- Foreign key indexes on all UUID references
- Unique constraint on entity UUID

## Integration Points

### Contractor Integration
```typescript
// In contractor.entity.ts
@OneToMany(() => Consortium, (consortium) => consortium.request)
requestConsortiumList: Promise<Consortium[]>;

@OneToMany(() => Consortium, (consortium) => consortium.accept)
acceptConsortiumList: Promise<Consortium[]>;
```

### TongPlace Integration
```typescript
// In tong-place.entity.ts
@ManyToOne(() => Consortium, (consortium) => consortium.tongPlaceList)
consortium: Consortium;
```

### Permission System
- Integrates with `PERMISSION_STATE` for approval workflow
- Uses `TRole` for role-based access control
- Supports hierarchical permission checking

## Technical Specifications

### Primary Key Strategy
```typescript
@PrimaryColumn({ name: 'requestUUID', type: 'uuid' })
@PrimaryColumn({ name: 'acceptUUID', type: 'uuid' })
@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
```

**Design Rationale**:
- Composite primary key prevents duplicate consortium requests
- Ensures unique combinations of request/accept/site
- Supports efficient querying by any component

### Lazy Loading Pattern
```typescript
tongPlaceList: Promise<TongPlace[]>;
```

**Benefits**:
- Reduces initial query overhead
- Loads related data only when accessed
- Improves performance for large datasets

### Cascade Deletion
```typescript
@ManyToOne(() => Contractor, (contractor) => contractor.requestConsortiumList, {
  onDelete: 'CASCADE',
})
```

**Behavior**:
- Automatically removes consortiums when contractors are deleted
- Maintains referential integrity
- Prevents orphaned consortium records

## API Documentation

### Swagger Integration
```typescript
@ApiProperty({
  description: `권한 상태 ${generateGFMTable([
    ['키', '설명 '],
    ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
  ])}`,
  required: true,
  nullable: false,
  enum: PERMISSION_STATE,
})
```

**Features**:
- Auto-generated enum tables for documentation
- Korean language descriptions
- Required field specifications
- Type safety through enum constraints

## Usage Guidelines

### Creating Consortiums
```typescript
const consortium = new Consortium();
consortium.request = requestingContractor;
consortium.accept = acceptingContractor;
consortium.state = PERMISSION_STATE.REQUESTED;
consortium.role = USER_TYPE.COMMON_MEMBER;
await consortiumRepository.save(consortium);
```

### Querying Consortiums
```typescript
// Find all consortiums for a contractor
const consortiums = await consortiumRepository.find({
  where: [
    { request: { uuid: contractorUUID } },
    { accept: { uuid: contractorUUID } }
  ],
  relations: ['request', 'accept', 'tongPlaceList']
});
```

### Permission Checking
```typescript
// Check if consortium allows access to site
const hasAccess = await consortiumRepository.findOne({
  where: {
    request: { uuid: contractorUUID },
    tongPlaceList: { uuid: tongPlaceUUID },
    state: PERMISSION_STATE.APPROVED
  }
});
```

## Related Components

### Within consortiums module
- **consortiums.service.ts**: Business logic for consortium management
- **consortiums.controller.ts**: API endpoints for consortium operations
- **../dto/**: Data transfer objects for API communication

### Cross-module dependencies
- **contractors module**: Contractor entity relationships
- **tong-places module**: Construction site associations
- **permissions module**: Access control integration
- **users module**: User role management

## Domain Knowledge

### Terms Used
- **컨소시엄 (Consortium)**: Partnership between contractors
- **시공사 (Contractor)**: Construction contractor/company
- **현장 (TongPlace)**: Construction site/workplace
- **권한 상태**: Permission state for approval workflow
- **요청 시공사**: Requesting contractor in consortium
- **수락 시공사**: Accepting contractor in consortium

### Business Context
In construction industry:
- Contractors form consortiums for large projects
- Shared resources and expertise
- Joint bidding for government contracts
- Risk and responsibility sharing
- Access to partner construction sites

## Reconstruction Guidelines

### When Extending Entity
1. **Add new fields** with appropriate validation
2. **Update API documentation** with Korean descriptions
3. **Consider database migrations** for schema changes
4. **Test relationship integrity** with related entities
5. **Update DTOs** to reflect entity changes

### Performance Optimization
```typescript
// Add indexes for frequent queries
@Index(['state', 'createdAt'])
@Index(['request', 'accept'])
```

### Validation Enhancement
```typescript
// Add entity-level validation
@Check('state IN ("REQUESTED", "APPROVED", "REJECTED", "SUSPENDED", "CANCELED")')
```

## Testing Requirements

### Unit Tests
```typescript
describe('Consortium Entity', () => {
  it('should create consortium with valid relationships', () => {
    // Test entity creation
  });
  
  it('should enforce composite primary key constraints', () => {
    // Test unique constraint validation
  });
});
```

### Integration Tests
- Database relationship integrity
- Cascade deletion behavior
- Permission state transitions
- Role-based access control

## Maintenance Notes

### Database Considerations
- Monitor composite primary key performance
- Consider partitioning for large datasets
- Implement proper indexing strategy
- Handle concurrent consortium requests

### Code Quality
- Maintain consistent API documentation
- Follow established relationship patterns
- Use appropriate cascade options
- Implement proper error handling

### Security Considerations
- Validate contractor ownership before consortium creation
- Implement proper authorization checks
- Audit consortium state changes
- Monitor for unauthorized access attempts

---

✅ **Created documentation**: `./docs/src/handler/consortiums/entities/README.md`