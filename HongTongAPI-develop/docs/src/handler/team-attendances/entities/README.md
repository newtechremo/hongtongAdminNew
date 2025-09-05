# Team Attendances Entities Documentation

## Overview
The `team-attendances/entities` folder contains the TypeORM entity definition for team-based attendance tracking in the 현장통 (HongTong) system. This module is part of the **Attendance Management Domain** (P1 priority) and serves as a specialized attendance tracking system for team-level operations.

## Component Purpose
This entity enables attendance tracking at the team level, allowing teams to collectively record attendance at specific workplace sites (TongPlace). It extends the base attendance infrastructure to support group-based workforce management scenarios common in construction projects.

## Technical Architecture

### Entity Structure
```typescript
@Entity()
export class TeamAttendance extends HongTongAttendanceEntity
```

### Inheritance Hierarchy
```
RemoBaseWIthOutPKParanoidEntity (Base)
  ↓
HongTongAttendanceEntity (Attendance Base)
  ↓  
TeamAttendance (Team-specific Implementation)
```

## Core Implementation Details

### Primary File Analysis
**File**: `team-attendance.entity.ts` (53 lines)

### Entity Definition
```typescript
export class TeamAttendance extends HongTongAttendanceEntity {
  // Composite Primary Key Relations
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team | (Team & string) | string;
  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  
  // Optional Reference
  jobTitle: JobTitle;
}
```

### Relationship Mappings

#### 1. User Relationship (`user`)
- **Type**: `@ManyToOne(() => User)`
- **Join**: `userUUID` → `User.uuid`
- **Cardinality**: Many team attendances can belong to one user
- **Description**: "출근한 유저" (User who checked in)
- **Constraint**: Primary column, required, not nullable

#### 2. Team Relationship (`team`)
- **Type**: `@ManyToOne(() => Team)`
- **Join**: `teamUUID` → `Team.uuid`
- **Cardinality**: Many team attendances belong to one team
- **Description**: "출근 기록될 팀" (Team where attendance is recorded)
- **Constraint**: Primary column with `CASCADE` delete, required, not nullable

#### 3. TongPlace Relationship (`tongPlace`)
- **Type**: `@ManyToOne(() => TongPlace)`
- **Join**: `tongPlaceUUID` → `TongPlace.uuid`
- **Cardinality**: Many team attendances can occur at one workplace
- **Description**: "출근한 현장" (Workplace where attendance occurred)
- **Constraint**: Primary column, required, not nullable

#### 4. JobTitle Relationship (`jobTitle`)
- **Type**: `@ManyToOne(() => JobTitle)`
- **Join**: `jobTitleUUID` → `JobTitle.uuid`
- **Cardinality**: Many team attendances can have one job title
- **Description**: "직책/직종" (Position/Job type)
- **Constraint**: Optional, nullable

## Business Logic and Rules

### Composite Primary Key Strategy
The entity uses a **composite primary key** consisting of:
- `userUUID` (User identifier)
- `teamUUID` (Team identifier)  
- `tongPlaceUUID` (Workplace identifier)

This design ensures:
- **Uniqueness**: One user can only have one attendance record per team per workplace per day
- **Data Integrity**: Prevents duplicate attendance entries
- **Efficient Querying**: Optimized lookups by user-team-workplace combinations

### Inherited Attendance Features
From `HongTongAttendanceEntity`, this entity inherits:
- **Time Tracking**: `attendanceTime`, `leaveWorkTime`
- **Timezone Support**: `attendanceDateLocal`, `attendanceDateUTC`
- **Approval Workflow**: `attendanceApproved`, `isFirstAttendance`
- **Status Management**: `note` (무사고/시스템퇴근), `role`
- **Company Information**: `affiliatedCompany`

### Team-Specific Business Rules
1. **Team Membership Validation**: Users must be valid team members
2. **Workplace Authorization**: Teams must have permission to access specific TongPlaces
3. **Role-Based Tracking**: Supports different user roles within teams
4. **Job Title Flexibility**: Optional job title allows for varied team compositions

## Integration Points

### Database Integration
- **Primary Database**: MySQL via TypeORM
- **Table Name**: `team_attendances` (auto-generated from entity name)
- **Indexes**: Composite primary key provides natural indexing
- **Foreign Keys**: Four foreign key relationships

### Module Dependencies
```typescript
// Direct Dependencies
import { User } from '../../users/entities/user.entity';
import { Team } from '../../teams/entities/team.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { HongTongAttendanceEntity } from '../../../base/hongTongBaseEntity';
```

### Cross-Domain Integration
- **User Management**: Links to individual user records
- **Team Management**: Connects to team organizational structure
- **Workplace Management**: Associates with specific construction sites
- **Job Title System**: Optional categorization by role
- **Attendance Counting**: Feeds into team-level attendance statistics

## Technical Specifications

### Type Safety Features
```typescript
// Flexible typing for different usage scenarios
user: User | (User & string) | string;
team: Team | (Team & string) | string;
tongPlace: TongPlace | (TongPlace & string) | string;
```

This union type pattern allows:
- **Full Entity Loading**: Complete object with all properties
- **Lazy Loading**: Entity with string UUID for efficient queries
- **UUID-Only**: Simple string identifier for lightweight operations

### API Documentation Integration
- **Swagger Integration**: All relationships documented with `@ApiProperty`
- **Korean Descriptions**: Localized field descriptions
- **Type References**: Proper TypeScript type annotations for API generation

### Database Constraints
- **Cascade Behavior**: Team deletion cascades to team attendances
- **UUID References**: All foreign keys use UUID format
- **Nullable Controls**: Explicit nullable/non-nullable constraints

## Reconstruction Guidelines

### 1. Entity Recreation Steps
```bash
# 1. Ensure base entity exists
src/base/hongTongBaseEntity.ts (HongTongAttendanceEntity)

# 2. Verify dependency entities
src/handler/users/entities/user.entity.ts
src/handler/teams/entities/team.entity.ts  
src/handler/tong-places/entities/tong-place.entity.ts
src/handler/job-titles/entities/job-title.entity.ts

# 3. Create team attendance entity
src/handler/team-attendances/entities/team-attendance.entity.ts
```

### 2. Required Database Migration
```sql
CREATE TABLE team_attendances (
  userUUID CHAR(36) NOT NULL,
  teamUUID CHAR(36) NOT NULL,
  tongPlaceUUID CHAR(36) NOT NULL,
  jobTitleUUID CHAR(36) NULL,
  
  -- Inherited from HongTongAttendanceEntity
  attendanceDateLocal TIMESTAMP NOT NULL,
  attendanceTime TIMESTAMP(6) NOT NULL,
  attendanceDateUTC TIMESTAMP NOT NULL,
  leaveWorkTime TIMESTAMP(6) NULL,
  leaveWorkDateUTC TIMESTAMP NULL,
  affiliatedCompany VARCHAR(255) NULL,
  note ENUM(...) NULL,
  attendanceApproved BOOLEAN NOT NULL DEFAULT FALSE,
  isFirstAttendance BOOLEAN NOT NULL DEFAULT TRUE,
  role ENUM(...) NOT NULL DEFAULT 'COMMON_MEMBER',
  timeZone ENUM(...) NOT NULL DEFAULT 'Asia/Seoul',
  
  -- Inherited from RemoBaseWIthOutPKParanoidEntity
  uuid CHAR(36) NOT NULL UNIQUE,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,
  
  PRIMARY KEY (userUUID, teamUUID, tongPlaceUUID),
  FOREIGN KEY (userUUID) REFERENCES users(uuid),
  FOREIGN KEY (teamUUID) REFERENCES teams(uuid) ON DELETE CASCADE,
  FOREIGN KEY (tongPlaceUUID) REFERENCES tong_places(uuid),
  FOREIGN KEY (jobTitleUUID) REFERENCES job_titles(uuid)
);
```

### 3. Module Integration
```typescript
// In team-attendances.module.ts
@Module({
  imports: [
    TypeOrmModule.forFeature([TeamAttendance]),
    // Other required modules
  ],
  providers: [
    // Repository providers
    ...teamAttendancesProviders,
    TeamAttendancesService
  ],
  controllers: [TeamAttendancesController],
  exports: [TeamAttendancesService]
})
export class TeamAttendancesModule {}
```

### 4. Provider Configuration
```typescript
// In team-attendances.provider.ts
export const teamAttendancesProviders = [
  {
    provide: 'TEAM_ATTENDANCES_REPOSITORY',
    useFactory: (dataSource: DataSource) => 
      dataSource.getRepository(TeamAttendance),
    inject: ['DATA_SOURCE'],
  },
];
```

## Performance Considerations

### Query Optimization
- **Composite Index**: Natural indexing via composite primary key
- **Join Optimization**: Careful selection of loaded relationships
- **Batch Operations**: Efficient bulk attendance processing

### Scaling Factors
- **High Volume**: Team attendances can generate significant daily records
- **Concurrent Access**: Multiple team members checking in simultaneously
- **Historical Data**: Long-term accumulation requires archival strategies

## Security Considerations

### Access Control
- **Team Membership**: Users should only access their team's attendances
- **Workplace Permissions**: Validate team access to specific TongPlaces
- **Role-Based Filtering**: Different visibility based on user roles

### Data Validation
- **Referential Integrity**: Ensure all foreign key relationships exist
- **Time Consistency**: Validate timezone and timestamp relationships
- **Business Rules**: Enforce attendance approval workflows

## Related Components

### Sibling Modules
- `team-attendance-counts/` - Statistical aggregation
- `contractor-attendances/` - Individual contractor tracking
- `partner-company-attendances/` - Company-level tracking
- `tong-place-attendances/` - Site-level tracking

### Integration Systems
- **Notification System**: Team attendance alerts
- **Reporting System**: Team productivity analytics
- **Approval Workflows**: Team lead approval processes
- **Mobile Applications**: Team check-in interfaces

---

## Summary

The `team-attendances/entities` component provides a sophisticated team-level attendance tracking system that integrates seamlessly with the broader 현장통 attendance management infrastructure. Its composite primary key design and comprehensive relationship mappings make it well-suited for complex construction project scenarios where team-based workforce management is essential.

**Key Strengths:**
- **Comprehensive Relationships**: Full integration with user, team, workplace, and job title systems
- **Flexible Typing**: Union types support various loading strategies
- **Inheritance Benefits**: Leverages proven attendance base functionality
- **Data Integrity**: Composite primary key prevents duplicate entries

**Usage Context:** This entity is ideal for construction projects where teams work collectively at specific sites and need centralized attendance tracking with proper approval workflows and role-based access control.