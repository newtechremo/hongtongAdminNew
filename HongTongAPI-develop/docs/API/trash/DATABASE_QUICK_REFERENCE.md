# HongTong API Database Quick Reference

## Database Overview
- **Architecture**: Dual Database (MySQL + MongoDB)
- **MySQL Entities**: 76 TypeORM entities
- **MongoDB Collections**: 60+ schemas
- **Scale**: 625,000+ construction workers
- **Compliance**: Korean 중대재해처벌법 (Critical Accident Punishment Act)

## Core Tables/Collections Reference

### MySQL Core Entities

| Entity | Purpose | Key Fields | Relationships |
|--------|---------|------------|---------------|
| `User` | Central identity | `phone` (unique), `isAdmin`, `adminRole` | 1:1 Profile, Contractor; 1:Many permissions |
| `TongPlace` | Construction sites | `state`, `allowState`, `constructionDates` | Many permissions, attendances, teams |
| `Contractor` | Construction companies | `businessRegisterNumber` (unique), `allowState` | 1:Many TongPlaces, PartnerCompanies |
| `PartnerCompany` | Subcontractor companies | `businessRegisterNumber` (unique) | Many:Many TongPlace joins |
| `Profile` | Personal details | `name`, `birthDay`, health data | 1:1 User |
| `JobTitle` | Positions/Occupations | `position`, `occupation`, `category` | Referenced by permissions/attendance |
| `Team` | Work teams | `name`, `allowState`, `default` | Team-based permissions and attendance |

### Permission System Tables

| Pattern | Tables | Purpose |
|---------|--------|---------|
| `{Org}Permission` | TongPlace, Contractor, PartnerCompany, Team | Role-based access control |
| `{Org}PermissionProfile` | TongPlace, Contractor, PartnerCompany, Team | Personal data per organization |

### Attendance System Tables

| Pattern | Tables | Purpose |
|---------|--------|---------|
| `{Org}Attendance` | TongPlace, Contractor, PartnerCompany, Team | GPS-verified attendance tracking |
| `{Org}AttendanceInfo` | TongPlace, Contractor, PartnerCompany, Team | First/last attendance summary |
| `{Org}AttendanceCount` | TongPlace, Contractor, PartnerCompany, Team | Daily statistics by role/age |

### MongoDB Core Collections

| Collection | Purpose | Key Features |
|------------|---------|--------------|
| `riskassessmentdocuments` | Safety risk assessments | Discriminator pattern, embedded approval |
| `safetyeducations` | Training records | Education categories, time tracking |
| `announcements` | System announcements | Multi-language, target audience |
| `contractors` | Geographic contractor data | 2dsphere indexing for location |

## Enums & Constants Reference

### Permission States
```typescript
PERMISSION_STATE {
  REQUESTED = 0,    // Initial request
  ALLOWED = 1,      // Approved access  
  DISALLOWED = 2    // Rejected access
}
```

### User Roles (Hierarchical)
```typescript
USER_TYPE {
  ADMIN,           // System administrator
  SALES_MANAGER,   // Sales/referral manager
  OWNER,           // Organization owner
  CO_OWNER,        // Co-owner
  MANAGER,         // Manager
  COMMON_MEMBER    // Regular worker
}
```

### TongPlace States
```typescript
TongPlaceStateEnum {
  NOT_STARTED,     // Before construction
  IN_OPERATION,    // During construction
  COMPLETED,       // Construction finished
  STOPPED          // Construction halted
}
```

### Job Title Categories
```typescript
JOB_TITLE_CATEGORY {
  POSITION,        // Management positions
  ARCHITECTURE,    // Building construction
  CIVIL_ENGINEERING, // Infrastructure
  PLANT            // Industrial facilities
}
```

## Key Migration Commands

### Database Migrations
```bash
# Job Title Templates
yarn jobTitle:saveLocal
yarn jobTitle:revertLocal

# Team Templates  
yarn team:saveLocal
yarn team:revertLocal

# Risk Categories
yarn riskCategory:saveLocal
yarn riskCategory:revertLocal

# Subscription Plans
yarn subscribePlan:saveLocal
yarn subscribePlan:revertLocal

# Safety Education Metadata
yarn safetyEducationMetaData:saveLocal
yarn safetyEducationMetaData:revertLocal
```

### MongoDB Operations
```bash
# Database Backup/Restore
yarn dumpMongo:local
yarn restoreMongo:local
yarn dumpMongo:test
yarn restoreMongo:test
```

### ERD Generation
```bash
# Generate Entity Relationship Diagrams
yarn drawErd:local
yarn drawErd:dev
yarn drawErd:prod
```

## Common Query Patterns

### User Authentication
```sql
SELECT * FROM user WHERE phone = ? AND deletedAt IS NULL;
```

### Active TongPlaces for User
```sql
SELECT tp.* FROM tong_place tp
JOIN tong_place_permission tpp ON tp.uuid = tpp.tongPlaceUUID  
WHERE tpp.userUUID = ? AND tpp.state = 1 AND tp.deletedAt IS NULL;
```

### Daily Attendance Count
```sql
SELECT counting, administratorCounting, commonMemberCounting 
FROM tong_place_attendance_count 
WHERE tongPlaceUUID = ? AND targetDay = ?;
```

### MongoDB Document Query
```javascript
// Find risk assessments for TongPlace
db.riskassessmentdocuments.find({
  "tongPlace.uuid": "tongplace-uuid",
  "isApproved": true,
  "deletedAt": null
});
```

## Entity Relationships Quick Map

### Core User Flow
```
User → Profile (personal data)
User → Contractor (if owner) → TongPlaces → PartnerCompanies
User → Permissions (by organization) → PermissionProfiles
User → Attendances (by organization) → AttendanceInfo/Counts
```

### Document Flow
```
MySQL User/TongPlace → MongoDB Documents (risk assessments, safety)
MongoDB embeds MySQL snapshots for performance
S3 stores file attachments referenced in MongoDB
```

### Permission Hierarchy
```
ADMIN > SALES_MANAGER > OWNER > CO_OWNER > MANAGER > COMMON_MEMBER
Each role inherits permissions from lower levels
Organization-specific permissions override global roles
```

## Performance Considerations

### MySQL Optimizations
- Connection pool: 20 connections
- Query timeout: 15 seconds (for template operations)
- Timezone: UTC+0 with local conversion
- Indexes on createdAt, updatedAt, deletedAt for all entities

### MongoDB Optimizations
- 2dsphere indexes for geospatial queries
- Compound indexes for document queries
- Discriminator pattern for document types
- Embedded schemas for performance vs normalization

## Compliance Features

### Audit Trail
- Soft delete with `deletedAt` timestamps
- Version control with optimistic locking
- Immutable document history
- Complete attendance tracking

### Safety Compliance
- Mandatory safety education documentation
- Real-time GPS-verified attendance
- Accident tracking and reporting
- Emergency contact management
- Risk assessment workflows

## File Storage Integration

### AWS S3 Pattern
- Files uploaded to S3 buckets
- URLs stored in MySQL/MongoDB
- Thumbnail generation for images
- Access control via pre-signed URLs
- Integration with document attachments

## Common Troubleshooting

### Permission Issues
1. Check `PERMISSION_STATE` (0=REQUESTED, 1=ALLOWED, 2=DISALLOWED)
2. Verify role hierarchy alignment
3. Confirm organization relationships exist

### Attendance Problems  
1. Verify timezone settings (`TIME_ZONE` enum)
2. Check GPS coordinate validity
3. Confirm attendance approval status

### Migration Failures
1. Increase query timeout for template data
2. Check JSON template file paths
3. Verify DataSource configuration

This quick reference provides immediate access to the most commonly needed information about the HongTong API database architecture.