# Referral Codes Module Documentation

## Overview

The Referral Codes module manages referral code generation, distribution, and usage tracking within the 현장통 (HongTong) system. This module enables sales managers to distribute referral codes to contractors and workplaces (TongPlaces), facilitating business growth through referral programs. It is classified as **P2 (Supporting Module)** in the system architecture.

## Purpose

- Generate and manage referral codes for sales managers
- Track referral code usage by contractors and workplaces
- Provide administrative controls for referral code management
- Send automated email notifications upon code issuance
- Support multi-level referral tracking and analytics
- Enable code lifecycle management (issue, update, discard, activate, remove)

## Technical Architecture

### Module Structure
```
referral-codes/
├── referral-codes.module.ts                           # NestJS module definition
├── referral-codes.service.ts                          # Main business logic
├── referral-codes.provider.ts                         # Database providers
├── referral-codes-service.spec.ts                     # Unit tests
├── referral-codes-register-contractor.service.ts      # Contractor registration logic
├── referral-codes-register-tong-place.service.ts      # TongPlace registration logic
├── admins-referral-codes.controller.ts                # Admin API endpoints
├── sales-manages-referral-codes.controller.ts         # Sales manager API endpoints
├── constants/
│   ├── referral-code-constranints.ts                  # Code constraints
│   ├── referral-code.default-select.ts                # Database selectors
│   └── referral-code.relation-select.ts              # Relation selectors
├── dto/
│   ├── discard-code.dto.ts                           # Discard operations
│   ├── get-code.dto.ts                               # Query operations
│   ├── issue-code.dto.ts                             # Code issuance
│   ├── register-code.dto.ts                          # Registration operations
│   ├── remove-code.dto.ts                            # Removal operations
│   └── update-code.dto.ts                            # Update operations
├── entities/
│   ├── referral-code.entity.ts                       # Main referral code entity
│   ├── referral-code-register-contractor.entity.ts   # Contractor registration
│   └── referral-code-register-tong-place.entity.ts   # TongPlace registration
├── enum/
│   └── referral-code-expired.ts                      # Expiration enums
└── responses/
    ├── delete-referral-code.success.response.ts
    ├── get-referral-code-list.success.response.ts
    ├── issue-referral-code.success.response.ts
    └── referral-code.success.response.ts
```

### Dependencies

#### Internal Dependencies
- `RemoLoggerModule` - Logging system
- `group-providers/referral-codes.providers` - Database providers
- `utils/executeQueryWithTransaction` - Transaction management
- `utils/getSerializedErrorHandler` - Error handling
- `aws/ses.service` - Email notifications
- `admin-profiles/admin-profiles.service` - Admin profile management

#### External Dependencies
- `typeorm` - Database ORM
- `class-validator` - DTO validation
- `class-transformer` - Object transformation
- `moment-timezone` - Date/time handling
- `libphonenumber-js` - Phone number formatting
- `@nestjs/swagger` - API documentation

## Core Implementation

### Entity Definitions

#### ReferralCodeEntity (`src/handler/referral-codes/entities/referral-code.entity.ts:17`)
```typescript
@Entity()
export class ReferralCodeEntity extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;                         // Primary identifier
  
  @Column({ type: 'varchar', unique: true, nullable: false })
  code: string;                         // Referral code string
  
  @Column({ type: 'timestamp', nullable: false })
  expiredAt: Date;                      // Expiration date
  
  @Column({ type: 'boolean', default: false })
  isDiscarded: boolean;                 // Discard status
  
  @Column({ type: 'boolean', default: false })
  isRegister: boolean;                  // Registration status
  
  @Column({ type: 'uuid', nullable: false })
  issuerUUID: string;                   // Code issuer (admin)
  
  @Column({ type: 'uuid', nullable: true })
  ownerUUID: string;                    // Code owner (sales manager)
  
  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  issuer: User;                         // Admin who issued the code
  
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  owner: User | null;                   // Sales manager who owns the code
  
  @OneToMany(() => ReferralCodeRegisterTongPlace, (register) => register.referralCode)
  registerTongPlaceList: ReferralCodeRegisterTongPlace[];
  
  @OneToMany(() => ReferralCodeRegisterContractor, (register) => register.referralCode)
  registerContractorList: ReferralCodeRegisterContractor[];
}
```

#### ReferralCodeRegisterContractor (`src/handler/referral-codes/entities/referral-code-register-contractor.entity.ts:7`)
```typescript
@Entity()
export class ReferralCodeRegisterContractor extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @Column({ type: 'uuid', generated: 'uuid', primary: true })
  uuid: string;
  
  @Column({ type: 'uuid', primary: true })
  referralCodeUUID: string;             // Foreign key to referral code
  
  @Column({ type: 'uuid', primary: true })
  contractorUUID: string;               // Foreign key to contractor
  
  @ManyToOne(() => ReferralCodeEntity, (code) => code.registerContractorList)
  referralCode: ReferralCodeEntity;
  
  @ManyToOne(() => Contractor, { onDelete: 'CASCADE' })
  contractor: Contractor;
}
```

#### ReferralCodeRegisterTongPlace (`src/handler/referral-codes/entities/referral-code-register-tong-place.entity.ts:7`)
```typescript
@Entity()
export class ReferralCodeRegisterTongPlace extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @Column({ type: 'uuid', primary: true })
  referralCodeUUID: string;             // Foreign key to referral code
  
  @Column({ type: 'uuid', primary: true })
  tongPlaceUUID: string;                // Foreign key to tong place
  
  @ManyToOne(() => ReferralCodeEntity, (code) => code.registerTongPlaceList)
  referralCode: ReferralCodeEntity;
  
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  tongPlace: TongPlace;
}
```

### Service Layer

#### ReferralCodesService (`src/handler/referral-codes/referral-codes.service.ts:70`)

**Core CRUD Operations:**
- `create()`, `find()`, `findOne()`, `save()`, `update()`, `remove()` - Standard repository operations
- `findAndCount()` - Paginated queries
- `softRemove()`, `softDelete()` - Soft deletion support

**Business Logic Methods:**

1. **issueCode()** (`src/handler/referral-codes/referral-codes.service.ts:178`)
   - Validates code uniqueness
   - Normalizes code string (NFC normalization)
   - Handles duplicate code conflicts
   - Creates new referral code entity

2. **isUniqueCode()** (`src/handler/referral-codes/referral-codes.service.ts:198`)
   - Checks code uniqueness including soft-deleted records
   - Normalizes code for comparison

3. **isExpiredCode()** (`src/handler/referral-codes/referral-codes.service.ts:211`)
   - Validates code expiration status
   - Handles non-existent codes

4. **updateCode()** (`src/handler/referral-codes/referral-codes.service.ts:227`)
   - Updates code value, expiration, or discard status
   - Validates new code uniqueness
   - Supports partial updates

5. **generateExpiredAt()** (`src/handler/referral-codes/referral-codes.service.ts:350`)
   - Calculates expiration date based on offset (day, week, month, year)
   - Uses moment-timezone for UTC calculations

6. **findUsableCodeByCodeValue()** (`src/handler/referral-codes/referral-codes.service.ts:500`)
   - Finds active, non-expired codes
   - Filters by discard status and expiration

7. **registerReferralCodeToAllOrganizations()** (`src/handler/referral-codes/referral-codes.service.ts:523`)
   - Registers codes to both contractors and TongPlaces
   - Updates registration status
   - Handles validation parameters

### Controller Layer

#### AdminsReferralCodesController (`src/handler/referral-codes/admins-referral-codes.controller.ts:75`)

**API Endpoints:**

1. **GET /admins/referral-codes/list** (`src/handler/referral-codes/admins-referral-codes.controller.ts:126`)
   - Retrieves all referral codes (super admin only)
   - Supports pagination and filtering
   - Includes usage statistics

2. **POST /admins/referral-codes** (`src/handler/referral-codes/admins-referral-codes.controller.ts:175`)
   - Issues new referral codes
   - Sends welcome email to sales managers
   - Validates code uniqueness

3. **PATCH /admins/referral-codes** (`src/handler/referral-codes/admins-referral-codes.controller.ts:271`)
   - Updates existing referral codes
   - Admin-level updates with full privileges

4. **PATCH /admins/referral-codes/discard/:referralCodeUUID** (`src/handler/referral-codes/admins-referral-codes.controller.ts:329`)
   - Discards (deactivates) referral codes
   - Prevents further usage

5. **PATCH /admins/referral-codes/activate/:referralCodeUUID** (`src/handler/referral-codes/admins-referral-codes.controller.ts:386`)
   - Reactivates discarded codes
   - Restores code functionality

6. **DELETE /admins/referral-codes/discard/:referralCodeUUID** (`src/handler/referral-codes/admins-referral-codes.controller.ts:444`)
   - Permanently removes referral codes
   - Hard delete operation

#### SalesManagesReferralCodesController (`src/handler/referral-codes/sales-manages-referral-codes.controller.ts:78`)

**API Endpoints:**

1. **GET /sales-managers/referral-codes/list** (`src/handler/referral-codes/sales-manages-referral-codes.controller.ts:125`)
   - Retrieves referral code usage for sales managers
   - Shows registered contractors and TongPlaces
   - Supports category filtering (TongPlace/Contractor)

2. **PATCH /sales-managers/referral-codes** (`src/handler/referral-codes/sales-manages-referral-codes.controller.ts:180`)
   - Allows sales managers to update their own codes
   - Limited update privileges

## Business Logic

### Code Generation and Validation

**Code Normalization:**
- NFC (Normalization Form Canonical) normalization
- Emoji prevention
- Length constraints (min/max limits)
- Uniqueness validation

**Expiration Management:**
- Configurable expiration offsets: day, week, month, year
- UTC-based expiration calculation
- Automatic expiration checking

### Registration Flow

**Multi-Organization Registration:**
1. Code validation (active, non-expired)
2. Contractor registration
3. TongPlace registration
4. Status update (isRegister = true)
5. Email notifications (if configured)

**Automatic Registration:**
- Contractors can trigger TongPlace registration
- Cross-referencing existing registrations
- Cascade registration support

### Permission Management

**Admin Privileges:**
- Full CRUD operations
- Code lifecycle management
- System-wide visibility

**Sales Manager Privileges:**
- View own code usage
- Limited update permissions
- Usage analytics access

### Email Integration

**Welcome Email Flow:**
1. Code issuance triggers email
2. Sales manager profile lookup
3. Phone number formatting
4. SES email service integration
5. Branded email templates

## Integration Points

### Authentication & Authorization

**Guard Configuration:**
- `JWTBackOfficeAdminGuard` - Admin operations
- `JWTSalesManagerGuard` - Sales manager operations
- `HealthStatusCheckGuard` - System health validation

**Role-Based Access:**
- Super admin: Full system access
- Regular admin: Limited operations
- Sales manager: Personal code management

### Database Integration

**Transaction Management:**
- All operations wrapped in transactions
- Rollback on failures
- Consistent state management

**Soft Delete Support:**
- Paranoid entities for audit trails
- Cascade delete relationships
- Historical data preservation

### External Services

**AWS SES Integration:**
- Email template generation
- International phone number formatting
- Branded email communications

**Admin Profile Service:**
- Sales manager profile lookup
- Contact information retrieval
- Company information access

## Configuration

### Environment Variables
```
SALES_MANAGER_HOST=<Sales manager portal URL>
TONG_PEOPLE_CONTACT_EMAIL=<Support email>
TONG_PEOPLE_CONTACT_PHONE=<Support phone>
```

### Code Constraints
```typescript
REFERRAL_CODE_MIN_LENGTH = 3
REFERRAL_CODE_MAX_LENGTH = 50
```

### Expiration Offsets
```typescript
REFERRAL_CODE_EXPIRED_OFFSET_ENUM = {
  day: 'day',
  week: 'week',
  month: 'month',
  year: 'year'
}
```

## Usage Examples

### Admin Code Issuance
```typescript
POST /v1/admins/referral-codes
{
  "code": "SALES2024ABC",
  "ownerUUID": "sales-manager-uuid",
  "expiredParams": {
    "expiredValue": 6,
    "offset": "month"
  }
}
```

### Sales Manager Code Query
```typescript
GET /v1/sales-managers/referral-codes/list?category=TongPlace&page=1&count=10
```

### Response Structure
```typescript
{
  "referralCodeList": [
    {
      "uuid": "referral-code-uuid",
      "code": "SALES2024ABC",
      "expiredAt": "2024-12-31T23:59:59.999Z",
      "isDiscarded": false,
      "isRegister": true,
      "issuer": { "uuid": "admin-uuid", "name": "Admin" },
      "owner": { "uuid": "sales-uuid", "name": "Sales Manager" },
      "registerTongPlaceList": [...],
      "registerContractorList": [...]
    }
  ],
  "totalCount": 25
}
```

## Technical Specifications

### Performance Considerations
- Indexed queries on code strings
- Paginated result sets
- Optimized relation loading
- Batch operations for bulk updates

### Error Handling
- Comprehensive validation
- Conflict detection (duplicate codes)
- Graceful degradation
- Detailed error messages

### Security Features
- Code normalization prevents injection
- UUID-based references
- Soft delete for audit trails
- Role-based access control

### Testing
- Unit tests for service methods
- Integration tests for API endpoints
- Mock external service dependencies
- Transaction rollback testing

## Reconstruction Guidelines

### Setting Up the Module

1. **Database Setup**
   - Create referral_code_entities table
   - Create referral_code_register_contractor table
   - Create referral_code_register_tong_place table
   - Set up foreign key constraints

2. **Service Configuration**
   - Configure AWS SES for email notifications
   - Set up environment variables
   - Configure admin profile service integration

3. **Module Integration**
   - Import ReferralCodesModule in main app module
   - Configure database providers
   - Set up authentication guards

### Extending the Module

1. **Additional Code Types**
   - Extend enum definitions
   - Add validation rules
   - Update email templates

2. **Analytics Features**
   - Add usage tracking
   - Implement reporting endpoints
   - Create dashboard integrations

3. **Integration Enhancements**
   - Add webhook notifications
   - Implement external CRM sync
   - Add bulk operations

## Domain Context

Within the 현장통 (HongTong) system, the Referral Codes module serves as a growth enabler by:

- **Sales Management**: Enabling sales managers to track referrals and growth metrics
- **Business Development**: Facilitating partner onboarding through referral programs
- **Marketing**: Providing trackable codes for campaign attribution
- **Analytics**: Generating insights on referral effectiveness and usage patterns

The module integrates with the broader system's user management, notification systems, and business intelligence platforms to provide comprehensive referral tracking and management capabilities.

---

✅ **Created documentation: ./docs/src/handler/referral-codes/README.md**