# Referral Codes Entities Documentation

## Overview

The `/src/handler/referral-codes/entities` folder contains TypeORM entity definitions for the referral codes system. This P2 priority supporting functionality provides the data layer for managing promotional referral codes and their registrations to TongPlaces and Contractors.

## Architecture

### Component Structure
```
entities/
├── referral-code.entity.ts                      # Main referral code entity
├── referral-code-register-contractor.entity.ts  # Contractor registration junction
└── referral-code-register-tong-place.entity.ts  # TongPlace registration junction
```

### Priority Classification
- **Priority Level**: P2 (Supporting functionality)
- **Domain**: Marketing and User Acquisition
- **Business Context**: Referral-based user onboarding and tracking system

## Technical Implementation

### 1. ReferralCodeEntity (referral-code.entity.ts)

#### Purpose
Core entity representing referral codes with expiration, ownership, and registration tracking.

#### Entity Definition
```typescript
@Entity()
export class ReferralCodeEntity extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;

  @Column({
    type: 'varchar',
    length: REFERRAL_CODE_MAX_LENGTH,
    unique: true,
    nullable: false,
  })
  code: string;

  @Column({ type: 'timestamp', nullable: false })
  expiredAt: Date;

  @Column({ type: 'boolean', nullable: false, default: false })
  isDiscarded: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  isRegister: boolean;

  @Column({ type: 'uuid', nullable: false })
  issuerUUID: string;

  @Column({ type: 'uuid', nullable: true })
  ownerUUID: string;
}
```

#### Key Properties
- **uuid**: Primary key (UUID v4)
- **code**: Unique referral code string (2-768 characters)
- **expiredAt**: Timestamp for code expiration
- **isDiscarded**: Soft delete flag
- **isRegister**: Indicates if code has been used
- **issuerUUID**: Reference to code creator (User)
- **ownerUUID**: Reference to code owner (nullable User)

#### Entity Relationships
```typescript
// Many-to-One: Referral Code -> User (Issuer)
@ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'issuerUUID',
})
issuer: User;

// One-to-One: Referral Code -> User (Owner)
@OneToOne(() => User, { onDelete: 'CASCADE', nullable: true })
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'ownerUUID',
})
owner: User | null;

// One-to-Many: Referral Code -> TongPlace Registrations
@OneToMany(
  () => ReferralCodeRegisterTongPlace,
  (register) => register.referralCode,
)
registerTongPlaceList: ReferralCodeRegisterTongPlace[];

// One-to-Many: Referral Code -> Contractor Registrations
@OneToMany(
  () => ReferralCodeRegisterContractor,
  (register) => register.referralCode,
)
registerContractorList: ReferralCodeRegisterContractor[];
```

#### Business Rules
- **Code Uniqueness**: Enforced at database level
- **Expiration Management**: Timestamp-based expiration
- **Soft Deletion**: Uses `isDiscarded` flag
- **Ownership Model**: Issuer creates, Owner manages
- **Registration Tracking**: Maintains usage history

### 2. ReferralCodeRegisterContractor (referral-code-register-contractor.entity.ts)

#### Purpose
Junction entity tracking referral code registrations to specific Contractors.

#### Entity Definition
```typescript
@Entity()
export class ReferralCodeRegisterContractor extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @Column({ type: 'uuid', generated: 'uuid', primary: true })
  uuid: string;

  @Column({
    type: 'uuid',
    nullable: false,
    primary: true,
  })
  referralCodeUUID: string;

  @Column({ type: 'uuid', primary: true, nullable: false })
  contractorUUID: string;
}
```

#### Key Properties
- **uuid**: Primary key (auto-generated UUID)
- **referralCodeUUID**: Reference to referral code (part of composite key)
- **contractorUUID**: Reference to contractor (part of composite key)

#### Entity Relationships
```typescript
// Many-to-One: Registration -> Referral Code
@ManyToOne(() => ReferralCodeEntity, (code) => code.registerContractorList, {
  onDelete: 'CASCADE',
  nullable: false,
})
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'referralCodeUUID',
})
referralCode: ReferralCodeEntity;

// Many-to-One: Registration -> Contractor
@ManyToOne(() => Contractor, { onDelete: 'CASCADE', nullable: false })
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'contractorUUID',
})
contractor: Contractor;
```

#### Business Rules
- **Composite Primary Key**: Combines uuid, referralCodeUUID, and contractorUUID
- **Cascade Deletion**: Deleted when referral code or contractor is deleted
- **Unique Associations**: Prevents duplicate registrations
- **Audit Trail**: Maintains registration history

### 3. ReferralCodeRegisterTongPlace (referral-code-register-tong-place.entity.ts)

#### Purpose
Junction entity tracking referral code registrations to specific TongPlaces.

#### Entity Definition
```typescript
@Entity()
export class ReferralCodeRegisterTongPlace extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @Column({
    type: 'uuid',
    nullable: false,
    primary: true,
  })
  referralCodeUUID: string;

  @Column({ type: 'uuid', primary: true, nullable: false })
  tongPlaceUUID: string;
}
```

#### Key Properties
- **referralCodeUUID**: Reference to referral code (part of composite key)
- **tongPlaceUUID**: Reference to TongPlace (part of composite key)

#### Entity Relationships
```typescript
// Many-to-One: Registration -> Referral Code
@ManyToOne(() => ReferralCodeEntity, (code) => code.registerTongPlaceList, {
  onDelete: 'CASCADE',
  nullable: false,
})
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'referralCodeUUID',
})
referralCode: ReferralCodeEntity;

// Many-to-One: Registration -> TongPlace
@ManyToOne(() => TongPlace, { onDelete: 'CASCADE', nullable: false })
@JoinColumn({
  referencedColumnName: 'uuid',
  name: 'tongPlaceUUID',
})
tongPlace: TongPlace;
```

#### Business Rules
- **Composite Primary Key**: Combines referralCodeUUID and tongPlaceUUID
- **Cascade Deletion**: Deleted when referral code or TongPlace is deleted
- **Unique Associations**: Prevents duplicate registrations
- **Audit Trail**: Maintains registration history

## Dependencies

### Internal Dependencies
- `../../../base/remoBaseEntity` - Base entity classes
- `../../users/entities/user.entity` - User entity for issuer/owner
- `../../contractors/entities/contractor.entity` - Contractor entity for registrations
- `../../tong-places/entities/tong-place.entity` - TongPlace entity for registrations
- `../constants/referral-code-constranints` - Validation constants

### External Dependencies
- `typeorm` - ORM decorators and types
  - `Column` - Column definition
  - `Entity` - Entity decorator
  - `JoinColumn` - Foreign key configuration
  - `ManyToOne` - Many-to-one relationships
  - `OneToMany` - One-to-many relationships
  - `OneToOne` - One-to-one relationships
  - `PrimaryGeneratedColumn` - Primary key generation

## Business Logic

### Referral Code Lifecycle
1. **Creation**: ReferralCodeEntity created with issuer
2. **Ownership**: Optional owner assignment for management
3. **Registration**: Associated with TongPlaces or Contractors
4. **Expiration**: Automatic expiration based on timestamp
5. **Discard**: Soft deletion while preserving history
6. **Cleanup**: Hard deletion cascades to registrations

### Data Integrity
- **Referential Integrity**: Foreign key constraints
- **Cascade Operations**: Automatic cleanup on deletions
- **Unique Constraints**: Prevents duplicate codes and registrations
- **Null Handling**: Proper null handling for optional fields

### Audit and Tracking
- **Paranoid Entity**: Soft delete capability
- **Timestamps**: Created/Updated timestamps from base entity
- **Registration History**: Complete usage tracking
- **Ownership Chain**: Issuer and owner tracking

## Integration Points

### With Other Components
- **Constants**: Uses validation constraints for column definitions
- **DTOs**: Validates against entity structure
- **Services**: Provides data access layer
- **Controllers**: Supports API operations

### Database Integration
- **TypeORM**: Full ORM integration with decorators
- **MySQL**: Optimized for relational database
- **Migrations**: Database schema evolution support
- **Indexing**: Optimized for query performance

### External System Integration
- **User System**: Links to user management
- **TongPlace System**: Integrates with workplace management
- **Contractor System**: Connects to worker management
- **Audit System**: Provides audit trail capabilities

## Technical Specifications

### Database Design
- **Table Names**: Auto-generated from entity names
- **Primary Keys**: UUID-based for global uniqueness
- **Indexes**: Unique constraints on code field
- **Relationships**: Well-defined foreign key relationships

### Performance Considerations
- **Indexing**: Unique index on code field
- **Query Optimization**: Efficient relationship queries
- **Cascade Operations**: Efficient deletion handling
- **Memory Usage**: Lazy loading for large collections

### Data Types
- **UUID**: Version 4 UUID for all identifiers
- **VARCHAR**: Variable length strings with max constraints
- **TIMESTAMP**: Precise datetime handling
- **BOOLEAN**: Efficient flag storage

## Reconstruction Guidelines

### Adding New Entity Fields
1. **Database Migration**: Create TypeORM migration
2. **Validation**: Add appropriate validation decorators
3. **Documentation**: Update API documentation
4. **Testing**: Add corresponding test cases
5. **Backward Compatibility**: Consider existing data

### Modifying Relationships
1. **Impact Analysis**: Assess relationship changes
2. **Migration Strategy**: Plan data migration
3. **Service Updates**: Update related services
4. **Testing**: Comprehensive relationship testing
5. **Documentation**: Update relationship documentation

### Best Practices
1. **Consistency**: Follow established entity patterns
2. **Validation**: Comprehensive constraint validation
3. **Relationships**: Proper relationship configuration
4. **Performance**: Consider query performance impact
5. **Security**: Validate data integrity constraints

### Database Optimization
1. **Indexing**: Strategic index placement
2. **Query Patterns**: Optimize for common queries
3. **Relationship Loading**: Efficient eager/lazy loading
4. **Constraint Management**: Proper constraint handling

## Related Documentation
- [Referral Codes Constants Documentation](../constants/README.md)
- [Referral Codes DTO Documentation](../dto/README.md)
- [System Architecture](../../../../../0. SYSTEM_ARCHITECTURE.md)
- [Technical Patterns](../../../../../2. PATTERNS.md)

---

*This documentation follows the P2 analysis level for supporting functionality, focusing on main interfaces and key logic for the referral codes entity system.*