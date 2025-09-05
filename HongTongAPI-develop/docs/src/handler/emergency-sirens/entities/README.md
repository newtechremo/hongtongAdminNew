# Emergency Sirens Entities Documentation

## 📋 Component Overview

**Path**: `./src/handler/emergency-sirens/entities`  
**Type**: FOLDER (P1 - Core Business Functionality)  
**Domain**: Safety Management - Emergency Response Data Models  
**Last Updated**: 2025-01-14

## 🎯 Purpose

The emergency-sirens entities module defines **TypeORM data models** for the emergency siren system's relational database storage. These entities manage emergency siren settings, FCM notification transactions, and their relationships within the MySQL database architecture of the 현장통 (HongTong) platform.

## 🏗️ Technical Architecture

### Entity Structure
```
entities/
├── emergency-siren-setting.entity.ts     # Emergency siren configuration & settings
└── fcm-transaction.entity.ts             # FCM message transaction logging
```

### Database Integration
- **Database**: MySQL 8.0+ with TypeORM 0.3.11
- **Base Classes**: Extends `RemoBaseWithOutPKAndUUIDParanoidEntity` and `RemoBaseWithOutPKAndUUIDEntity`
- **Spatial Support**: WGS84 coordinates with SRID 4326
- **Relationships**: OneToOne and OneToMany with Contractor, TongPlace, and File entities

## 📊 Entity Analysis

### 1. EmergencySirenSettingsEntity (`emergency-siren-setting.entity.ts`)

**Primary Purpose**: Stores emergency siren configuration settings for contractor-worksite combinations.

#### Database Schema
```sql
CREATE TABLE emergency_siren_settings_entity (
  contractorUUID uuid NOT NULL,
  tongPlaceUUID uuid NOT NULL,
  emergencyShelter varchar(length) NOT NULL DEFAULT '',
  emergencyShelterCoordinates POINT SRID 4326 NULL,
  possibleInitiateStartedAt timestamp(6) NOT NULL,
  possibleInitiateEndedAt timestamp(6) NOT NULL,
  initiateMode enum NOT NULL DEFAULT 'ALL_DAYS',
  initiateModeNumber int NOT NULL DEFAULT 2,
  PRIMARY KEY (contractorUUID, tongPlaceUUID),
  -- Base entity fields (createdAt, updatedAt, deletedAt)
  -- Foreign key constraints to contractors and tong_places
);
```

#### Key Features

**Composite Primary Key**:
```typescript
@Column({ type: 'uuid', nullable: false, primary: true })
contractorUUID: string;

@Column({ type: 'uuid', nullable: false, primary: true })
tongPlaceUUID: string;
```
- **Business Logic**: One emergency setting per contractor-worksite combination
- **Constraint**: Prevents duplicate settings for same contractor-worksite pair
- **Scalability**: Efficient indexing for contractor and worksite-based queries

**Geospatial Emergency Shelter**:
```typescript
@Column({
  type: 'point',
  spatialFeatureType: 'Point',
  srid: 4326, // WGS84 coordinate system
  nullable: true,
  transformer: new MYSQLColumnCoordinatesPointTransformer(),
})
emergencyShelterCoordinates: PointBaseDto | null;
```
- **Coordinate System**: WGS84 (SRID 4326) for global compatibility
- **Format**: Point(Longitude, Latitude) in MySQL storage
- **TypeORM Mapping**: Point(Latitude, Longitude) in application layer
- **Transformer**: Custom coordinate transformation for MySQL compatibility

**Time-based Activation Windows**:
```typescript
@Column({ type: 'timestamp', precision: 6, nullable: false })
possibleInitiateStartedAt: Date;

@Column({ type: 'timestamp', precision: 6, nullable: false })
possibleInitiateEndedAt: Date;
```
- **Precision**: Microsecond accuracy (6 decimal places)
- **Timezone**: Stored as UTC+0 with timezone conversion in application layer
- **Business Rule**: Emergency sirens only activatable within this time window

**Emergency Activation Modes**:
```typescript
@Column({ nullable: false, default: EmergencySettingsMode.ALL_DAYS })
initiateMode: EmergencySettingsMode;

@Column({ nullable: false, default: EmergencySettingsModeNumber.ALL_DAYS })
initiateModeNumber: number;
```
- **Dual Storage**: String enum + numeric index for flexible querying
- **Default**: ALL_DAYS mode (24/7 activation)
- **Options**: NONE (0), WEEK_DAYS_ONLY (1), ALL_DAYS (2)

#### Entity Relationships

**Contractor Relationship** (OneToOne):
```typescript
@OneToOne(() => Contractor)
@JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
contractor: Contractor;
```

**TongPlace Relationship** (OneToOne):
```typescript
@OneToOne(() => TongPlace)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
tongPlace: TongPlace;
```

**File Attachments** (OneToMany):
```typescript
@OneToMany(() => File, (file) => file.emergencySirenSetting)
images: File[];
```
- **Purpose**: Emergency shelter images and documentation
- **Constraint**: Maximum count defined by `EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT`
- **Storage**: S3-based file storage through File entity

### 2. FcmTransactionEntity (`fcm-transaction.entity.ts`)

**Primary Purpose**: Logs FCM (Firebase Cloud Messaging) transaction records for emergency notifications.

#### Database Schema
```sql
CREATE TABLE fcm_transaction_entity (
  uuid uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  messages json NOT NULL,
  isRetryTransaction boolean NOT NULL DEFAULT false,
  -- Base entity fields (id, createdAt, updatedAt)
);
```

#### Key Features

**UUID Primary Key**:
```typescript
@Column({ type: 'uuid', generated: 'uuid', primary: true, nullable: false })
uuid: string;
```
- **Generation**: Database-generated UUID for unique identification
- **Purpose**: Transaction tracking across FCM retry mechanisms

**JSON Message Storage**:
```typescript
@Column({ type: 'json', nullable: false })
messages: string;
```
- **Format**: Serialized JSON containing FCM message payload
- **Content**: Complete message data for retry and audit purposes
- **Type**: String field containing JSON (TypeORM JSON column mapping)

**Retry Transaction Flag**:
```typescript
@Column({ type: 'boolean', nullable: false, default: false })
isRetryTransaction: boolean;
```
- **Purpose**: Distinguishes between original and retry attempts
- **Default**: false (original transaction)
- **Business Logic**: Used for FCM delivery retry mechanisms

## 🔗 Dependencies & Integration

### Internal Dependencies
```typescript
// Base entity classes
import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { RemoBaseWithOutPKAndUUIDEntity } from '../../../base/remoBaseEntity';

// Related entities
import { Contractor } from '../../contractors/entities/contractor.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { File } from '../../files/entities/file.entity';

// Utilities
import { MYSQLColumnCoordinatesPointTransformer } from '../../../utils/CoordinateUtil';
import { PointBaseDto } from '../dto/remo-coordinate-base.dto';

// Constants
import { EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { EMERGENCY_SIREN_SETTINGS_SHELTER_NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

// Enums
import { EmergencySettingsMode, EmergencySettingsModeNumber } from '../enum/emergency-settings.enum';
```

### External Dependencies
```typescript
// TypeORM framework
import { Entity, Column, OneToOne, OneToMany, JoinColumn } from 'typeorm';

// NestJS documentation
import { ApiProperty } from '@nestjs/swagger';

// Documentation utilities
import { generateGFMTable, generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
```

## 🛡️ Security & Data Integrity

### Access Control Integration
- **Contractor Scoping**: Emergency settings isolated by contractor UUID
- **Worksite Boundaries**: Settings apply only to specific TongPlace
- **File Permissions**: Image attachments inherit File entity security model

### Data Validation
```typescript
// Swagger documentation with validation metadata
@ApiProperty({
  description: 'Comprehensive business description',
  required: true,
  nullable: false,
  type: () => RelatedEntity,
})
```

### Spatial Data Security
- **Coordinate Validation**: WGS84 standard compliance
- **Precision Control**: 6-decimal precision for location accuracy
- **Nullable Coordinates**: Allows settings without specific shelter locations

## 🌐 Geospatial Features

### Coordinate System Specifications
- **Standard**: WGS84 (World Geodetic System 1984)
- **SRID**: 4326 (Spatial Reference System Identifier)
- **Precision**: 6 decimal places (≈10cm accuracy)
- **Storage Format**: MySQL POINT column type

### Coordinate Transformation
```typescript
// MySQL stores as Point(Longitude, Latitude)
// TypeORM requires Point(Latitude, Longitude)
transformer: new MYSQLColumnCoordinatesPointTransformer()
```

**Transformation Logic**:
1. **Application → Database**: (Lat, Lng) → Point(Lng, Lat)
2. **Database → Application**: Point(Lng, Lat) → (Lat, Lng)
3. **Spatial Queries**: Native MySQL spatial functions supported

## ⏰ Time Management Architecture

### Timestamp Precision
```typescript
@Column({ type: 'timestamp', precision: 6, nullable: false })
possibleInitiateStartedAt: Date;
```
- **Precision**: Microseconds (6 decimal places)
- **Timezone**: UTC+0 storage with application-layer conversion
- **Range Validation**: Start time must be before end time

### Emergency Scheduling
- **Time Windows**: Define when emergency sirens can be activated
- **Mode Integration**: Works with emergency activation modes
- **Holiday Awareness**: Integration with national holidays module

## 🔄 Entity Lifecycle

### EmergencySirenSettingsEntity Lifecycle
1. **Creation**: Contractor sets up emergency configuration for a worksite
2. **Updates**: Modification of shelter location, time windows, or activation modes
3. **Soft Deletion**: Paranoid entity with `deletedAt` timestamp
4. **Relationships**: Maintains references to contractor, worksite, and images

### FcmTransactionEntity Lifecycle
1. **Creation**: New FCM message initiated
2. **Retry Creation**: Failed message marked for retry with `isRetryTransaction: true`
3. **Audit Trail**: Permanent storage for message delivery tracking
4. **No Deletion**: Audit entities typically retain all records

## 📊 Performance Considerations

### Indexing Strategy
```sql
-- Composite primary key provides efficient contractor + worksite queries
PRIMARY KEY (contractorUUID, tongPlaceUUID)

-- Spatial index for coordinate-based queries
SPATIAL INDEX (emergencyShelterCoordinates)

-- Base entity indexes for temporal queries
INDEX (createdAt), INDEX (updatedAt), INDEX (deletedAt)
```

### Query Patterns
- **Contractor-specific**: `WHERE contractorUUID = ?`
- **Worksite-specific**: `WHERE tongPlaceUUID = ?`
- **Spatial proximity**: `ST_Distance_Sphere(coordinates, POINT(?, ?)) < ?`
- **Time-based**: `WHERE possibleInitiateStartedAt <= NOW() AND possibleInitiateEndedAt >= NOW()`

## 🧩 Integration Points

### With Other Modules
1. **Contractors Module**: Organization ownership and authorization
2. **TongPlaces Module**: Worksite location and boundary validation
3. **Files Module**: Emergency shelter image management
4. **Permissions Module**: Role-based access to emergency settings
5. **National Holidays Module**: Holiday-aware emergency scheduling

### External Services
1. **MySQL Database**: Primary relational storage
2. **Firebase Cloud Messaging**: Notification delivery tracking
3. **AWS S3**: File storage for emergency shelter images

## 🛠️ Reconstruction Guidelines

### 1. Entity Definition Standards
```typescript
@Entity()
export class EmergencyEntityName extends BaseEntityClass {
  // Primary key(s) first
  @Column({ type: 'uuid', primary: true, nullable: false })
  primaryKey: string;

  // Business columns with full documentation
  @ApiProperty({
    description: 'Clear business purpose',
    required: true,
    nullable: false,
  })
  @Column({ /* appropriate column definition */ })
  businessField: Type;

  // Relationships last
  @OneToOne(() => RelatedEntity)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'foreignKeyUUID' })
  relationshipName: RelatedEntity;
}
```

### 2. Spatial Column Implementation
```typescript
@Column({
  type: 'point',
  spatialFeatureType: 'Point',
  srid: 4326,
  nullable: true, // Allow optional coordinates
  transformer: new MYSQLColumnCoordinatesPointTransformer(),
})
coordinates: PointBaseDto | null;
```

### 3. JSON Column Best Practices
```typescript
// Use JSON for complex data structures
@Column({ type: 'json', nullable: false })
complexData: string; // Note: TypeORM maps JSON to string type

// Consider using TEXT for large JSON payloads
@Column({ type: 'text', nullable: false })
largeJsonData: string;
```

### 4. Relationship Configuration
```typescript
// Always specify explicit join columns
@JoinColumn({ referencedColumnName: 'uuid', name: 'foreignKeyUUID' })

// Use proper relationship types
@OneToOne(() => Target)    // 1:1 relationship
@OneToMany(() => Target, (target) => target.source)  // 1:N relationship
```

## 🔍 Code Quality Metrics

- **Entity Count**: 2 entities
- **Table Coverage**: Emergency settings + FCM transactions
- **Relationship Depth**: 3 levels (Contractor→EmergencySettings→Files)
- **Spatial Integration**: Full WGS84 coordinate support
- **Documentation**: 100% Swagger API documentation
- **Type Safety**: Strong TypeScript typing with transformers

## 🎯 Business Rules Implementation

1. **Composite Key Constraint**: One emergency setting per contractor-worksite pair
2. **Spatial Accuracy**: WGS84 coordinate system for global compatibility
3. **Time Window Enforcement**: Database-level timestamp precision
4. **File Attachment Limits**: Configurable image count constraints
5. **Audit Trail**: FCM transaction logging for delivery verification
6. **Soft Deletion**: Paranoid entity pattern for data retention

---

**Note**: These entities form the **data persistence layer** for the emergency siren system, providing reliable storage, efficient querying, and proper relationships for critical safety management operations within the 현장통 platform.