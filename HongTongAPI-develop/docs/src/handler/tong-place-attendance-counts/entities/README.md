# TongPlace Attendance Counts Entities Documentation

## 📋 Component Overview

**Location**: `./src/handler/tong-place-attendance-counts/entities`  
**Type**: Entity Layer - Core Business Data Model  
**Priority**: P1 (Core business functionality)  
**Domain**: TongPlace Attendance Management

This folder contains TypeORM entities for managing attendance count statistics at the TongPlace (현장) level, providing aggregated attendance data for construction sites.

## 🏗️ Entity Structure

### TongPlaceAttendanceCount Entity

**File**: `tong-place-attendance-count.entity.ts`

#### Purpose
Tracks aggregated attendance statistics for individual construction sites (TongPlace), enabling efficient reporting and analytics for site-level attendance management.

#### Class Hierarchy
```typescript
HongTongAttendanceCountEntity (Base Class)
    ↓
TongPlaceAttendanceCount (Derived Entity)
```

#### Core Properties

##### Inherited from HongTongAttendanceCountEntity
- **Base Entity Fields**: Inherits standard attendance counting fields from the base attendance count entity
- **Attendance Metrics**: Likely includes fields for counting various attendance states and statistics
- **Temporal Data**: Timestamp fields for tracking when counts were calculated

##### TongPlace-Specific Properties
```typescript
@ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceAttendanceCountList)
@JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
@PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
tongPlace: TongPlace | (TongPlace & string) | string;
```

**Key Characteristics**:
- **Primary Key**: Uses `tongPlaceUUID` as the primary key, indicating a 1:1 relationship between TongPlace and its attendance count
- **Cascade Deletion**: `onDelete: 'CASCADE'` ensures attendance counts are automatically deleted when the associated TongPlace is removed
- **Type Flexibility**: Union type allows for both entity object and string UUID representations

## 🔗 Relationships

### Parent Relationship
- **TongPlace** (Many-to-One): Each attendance count record belongs to exactly one TongPlace
  - Foreign Key: `tongPlaceUUID`
  - Cascade behavior: DELETE CASCADE
  - Navigation property: `tongPlace.tongPlaceAttendanceCountList`

### Database Constraints
- **Primary Key**: `tongPlaceUUID` (UUID type)
- **Foreign Key**: References `tong_places.uuid`
- **Cascade Deletion**: Attendance counts are automatically removed when parent TongPlace is deleted

## 🎯 Business Logic

### Attendance Aggregation
This entity serves as an aggregation point for attendance-related statistics at the TongPlace level, likely tracking:
- Total attendance counts
- Daily/weekly/monthly attendance summaries
- Attendance state distributions
- Historical attendance metrics

### Data Integrity
- **Referential Integrity**: Ensures all attendance counts are associated with valid TongPlaces
- **Cascade Management**: Automatically maintains data consistency when TongPlaces are removed
- **UUID-based Keys**: Provides stable, globally unique identifiers

## 🔧 Technical Implementation

### TypeORM Configuration
```typescript
@Entity()
export class TongPlaceAttendanceCount extends HongTongAttendanceCountEntity
```

### API Documentation
- **Swagger Integration**: All fields documented with `@ApiProperty` decorators
- **Type Safety**: Strict TypeScript typing with nullable/required specifications
- **Description**: Korean language descriptions for business context

### Database Schema
- **Table Name**: `tong_place_attendance_count` (auto-generated from entity name)
- **Primary Key**: `tongPlaceUUID` (UUID)
- **Foreign Key**: `tongPlaceUUID` → `tong_places.uuid`

## 🔄 Integration Points

### Related Components
- **TongPlace Entity** (`../tong-places/entities/tong-place.entity.ts`): Parent entity
- **HongTongAttendanceCountEntity** (`../../../base/hongTongBaseEntity`): Base class providing common attendance counting functionality
- **TongPlace Attendance Services**: Services that calculate and update these count statistics

### Data Flow
1. **Attendance Events**: Individual attendance records trigger count updates
2. **Aggregation Process**: Background processes calculate and store count statistics
3. **Reporting Queries**: Dashboard and reporting features query these pre-calculated counts
4. **Real-time Updates**: Count changes propagate to real-time monitoring systems

## 📊 Usage Patterns

### Common Operations
1. **Count Retrieval**: Fetching attendance statistics for TongPlace dashboards
2. **Bulk Updates**: Batch recalculation of attendance counts during off-peak hours
3. **Historical Analysis**: Querying count trends over time periods
4. **Performance Monitoring**: Using counts for attendance rate calculations

### Performance Considerations
- **Pre-aggregated Data**: Stores calculated counts to avoid expensive real-time aggregations
- **Index Strategy**: Primary key on `tongPlaceUUID` enables fast lookups
- **Cascade Efficiency**: CASCADE DELETE reduces need for manual cleanup operations

## 🛡️ Security & Access Control

### Data Protection
- **UUID-based References**: Non-sequential identifiers prevent enumeration attacks
- **Cascading Deletes**: Ensures no orphaned attendance count records
- **Type Safety**: TypeScript union types provide compile-time safety

### Access Patterns
- Typically accessed by:
  - TongPlace administrators and managers
  - Reporting and analytics services
  - Dashboard aggregation queries
  - Attendance monitoring systems

## 🔧 Reconstruction Guidelines

### Dependencies Required
```typescript
// Core TypeORM imports
import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

// Swagger documentation
import { ApiProperty } from '@nestjs/swagger';

// Related entities
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

// Base entity
import { HongTongAttendanceCountEntity } from '../../../base/hongTongBaseEntity';
```

### Entity Setup Checklist
1. ✅ Extend `HongTongAttendanceCountEntity` base class
2. ✅ Apply `@Entity()` decorator for TypeORM registration
3. ✅ Configure `@ManyToOne` relationship to TongPlace
4. ✅ Set up `@JoinColumn` with proper column mapping
5. ✅ Define `@PrimaryColumn` with UUID type
6. ✅ Add `@ApiProperty` documentation for Swagger
7. ✅ Configure CASCADE DELETE for data consistency

### Integration Requirements
- **Database Migration**: Ensure foreign key constraints are properly created
- **Repository Registration**: Include in provider configuration for dependency injection
- **Service Integration**: Connect with attendance calculation and reporting services
- **API Exposure**: Include in relevant controller endpoints for data access

## 📈 Business Value

### Key Benefits
1. **Performance Optimization**: Pre-calculated counts eliminate expensive real-time aggregations
2. **Reporting Efficiency**: Fast access to attendance statistics for dashboards and reports
3. **Data Consistency**: Centralized count management ensures accuracy across the system
4. **Scalability**: Aggregated data supports efficient queries even with large attendance datasets

### Metrics Supported
- Site-level attendance summaries
- Attendance trend analysis
- Performance benchmarking across TongPlaces
- Resource allocation based on attendance patterns

---

**Last Updated**: 2024-07-14  
**Entity Count**: 1  
**Relationships**: 1 (Many-to-One with TongPlace)  
**Primary Key**: tongPlaceUUID (UUID)