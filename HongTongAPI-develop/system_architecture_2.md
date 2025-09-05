# HyeonJangTong System Architecture Analysis - Business Domain Implementation

## Document Overview
This document analyzes the business domain implementations of the HyeonJangTong construction site management system, focusing on core business logic, domain interactions, and implementation patterns. This analysis covers the primary business entities and their services.

**Analysis Date:** 2025-07-20  
**Analysis Phase:** Phase 4 - Business Domains  
**Coverage:** Core business domains including contractors, tong places, partner companies, users, permissions, attendances, and documents

---

## Business Domain Architecture

### Core Domain Structure
The system follows a **Domain-Driven Service Architecture Pattern** with clear separation of business concerns:

```typescript
// Primary Business Domains
src/handler/
├── contractors/           # Construction companies (시공사)
├── partner-companies/     # Subcontractor companies (협력사)
├── tong-places/          # Construction sites (현장)
├── users/                # System users
├── attendances/          # Attendance tracking
├── documents/            # Safety documents & risk assessments
├── permissions/          # Access control orchestration
└── teams/                # Work teams
```

### Business Entity Relationships

#### **Primary Entity Hierarchy**
```typescript
User (Owner)
├── Contractor (1:1) - Construction company owner
├── PartnerCompany (1:many) - Can own multiple subcontractor companies
├── Team (1:many) - Can own multiple work teams
└── TongPlace (1:many) - Can own multiple construction sites

// Cross-domain relationships
Contractor
├── TongPlace (1:many) - Manages multiple construction sites
├── PartnerCompany (1:many) - Has multiple subcontractors
└── ContractorTeam (1:many) - Has multiple internal teams

TongPlace (Construction Site)
├── TongPlaceAttendance (1:many) - Daily attendance records
├── TongPlacePermission (1:many) - Site access permissions
├── PartnerCompanyJoinToTongPlace (many:many) - Subcontractor participation
└── Documents (1:many) - Safety and regulatory documents
```

#### **Permission Domain Architecture**
The system implements a **Hierarchical Role-Based Authorization Pattern**:

```typescript
// Base permission entity structure
@Entity()
export class TongPlacePermission extends HongTongPermissionEntity {
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | string;
  
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | string;
  
  @ManyToOne(() => User)
  provider: User; // Who granted the permission
  
  @ManyToOne(() => Team)
  team: Team; // Team assignment
}
```

**Why this pattern:** Uses composite keys for many-to-many relationships while maintaining referential integrity and supporting role hierarchies.

**Evidence from ContractorPermission, PartnerCompanyPermission, TongPlacePermission entities** - All follow this same pattern.

---

## Core Business Services

### **Contractors Service**
**Location:** `/src/handler/contractors/contractors.service.ts`

**Business Logic:**
```typescript
async createContractor(
  params: CreateContractorDto,
  queryRunner?: QueryRunner,
  session?: ClientSession,
): Promise<Contractor> {
  const owner = await findUser(params.ownerUUID, this.usersRepository, queryRunner);
  
  // Dual database creation
  const contractor = this.contractorsRepository.create();
  Object.entries(params.body).forEach(([key, value]) => {
    contractor[key] = value;
  });
  contractor.owner = owner;
  
  const savedContractor = await contractor.save();
  await this.createContractorInMongo(params, savedContractor, session);
  
  return contractor;
}
```

**Key Patterns:**
1. **Dual Database Transaction Pattern** - Creates entities in both MySQL and MongoDB
2. **Geospatial Data Management Pattern** - Stores longitude/latitude coordinates in MongoDB with 2dsphere indexing
3. **Error Handling** - Catches MySQL duplicate entry errors (`ER_DUP_ENTRY`) and MongoDB duplicate key errors (`11000`)

### **TongPlaces Service**  
**Location:** `/src/handler/tong-places/tong-places.service.ts`

**Business Logic:**
```typescript
async updateTongPlaceStateFromFindAPI(
  tongPlace: TongPlace,
  queryRunner?: QueryRunner,
) {
  if (!tongPlace) throw new BadRequestException();
  
  if (tongPlace.state === TongPlaceStateEnum.STOPPED || 
      tongPlace.state === TongPlaceStateEnum.COMPLETED) {
    return tongPlace;
  }
  
  const currentDate = parseISO(new Date().toISOString());
  this.setStateWithDate(tongPlace, currentDate);
  await this.save(tongPlace, queryRunner);
  return tongPlace;
}
```

**Key Patterns:**
1. **Attendance State Machine Pattern** - Automatically updates tong place state based on construction dates
2. **Time Zone Aware Processing Pattern** - Handles different time zones for global construction sites
3. **Business Rule Enforcement** - Prevents state changes for stopped/completed sites

### **Permissions Service**
**Location:** `/src/handler/permissions/permissions.service.ts`

**Central Orchestration Pattern:**
```typescript
async contractorPermissionAndPermissionProfile(
  permissionParams: CreateContractorPermissionDto,
  permissionProfileParams: CreateContractorPermissionProfileDto,
  queryRunner?: QueryRunner,
): Promise<{
  contractorPermission: ContractorPermission;
  contractorPermissionProfile: ContractorPermissionProfile;
}> {
  // Find existing permission
  const findContractorPermission = await this.contractorPermissionsService
    .findOneContractorPermission(permissionParams, true, queryRunner);
  
  let contractorPermission: ContractorPermission;
  if (findContractorPermission) {
    if (findContractorPermission.deletedAt) {
      // Recover soft-deleted permission
      const recoveredPermission = await this.contractorPermissionsService
        .recoverContractorPermission(findContractorPermission, queryRunner);
      contractorPermission = await this.contractorPermissionsService
        .updateContractorPermission(recoveredPermission, updateDto, queryRunner);
    } else {
      // Update existing permission
      contractorPermission = await this.contractorPermissionsService
        .updateContractorPermission(findContractorPermission, updateDto, queryRunner);
    }
  } else {
    // Create new permission
    contractorPermission = await this.contractorPermissionsService
      .createContractorPermission(permissionParams, queryRunner);
  }
  
  // Handle permission profile...
  return { contractorPermission, contractorPermissionProfile };
}
```

**Why this pattern:** Provides a unified interface for managing complex permission relationships while maintaining consistency across contractor, partner company, and tong place permissions.

### **Documents Service**
**Location:** `/src/handler/documents/documents.service.ts`

**Document Polymorphism Implementation:**
```typescript
// MongoDB discriminator pattern for different document types
export const DocumentDiscriminators = [
  FirstRiskAssessmentDocument,
  OccasionalRiskAssessmentDocument,
  RegularRiskAssessmentDocument,
  TBMDocumentSchema,
  WorkPlanForVehicleOperationsDocumentSchema,
  RiskAssessmentMeetingRecordDocumentSchema,
];

async createFirstRiskAssessmentDocument(
  paramsDto: CreateContractorFirstRiskAssessmentDocumentDto,
  queryRunner?: QueryRunner,
  session?: ClientSession,
) {
  const { contractor, partnerCompany, tongPlace, approvalLine, constructionTypes } = paramsDto;
  
  // Create complex nested document structure
  const approvalLineDocument = this.createApprovalLineDocument(approvalLine);
  const constructionTypeDocuments = constructionTypes.map(constructionType => {
    return new this.firstConstructionRiskLevelTypeItemModel({
      majorCategory: new this.majorRiskCategoryItemModel({
        uuid: constructionType.majorCategory.uuid,
        text: constructionType.majorCategory.text,
        subRiskCategories: constructionType.majorCategory.subCategories.map(subCategory =>
          new this.firstSubRiskCategoryItemModel({
            uuid: subCategory.uuid,
            text: subCategory.text,
            riskFactorCategories: subCategory.riskFactorCategories.map(riskFactor => {
              return new this.firstAssessmentRiskFactorCategoryItemModel({
                uuid: riskFactor.uuid,
                text: riskFactor.text,
                riskLevel: riskFactor.riskLevel,
                constructionStartDate: riskFactor.constructionStartDate,
                constructionEndDate: riskFactor.constructionEndDate,
                counterMeasureCategory: new this.riskCounterMeasureCategoryItemModel({
                  uuid: riskFactor.riskCounterMeasureCategory.uuid,
                  text: riskFactor.riskCounterMeasureCategory.text,
                }),
              });
            }),
          })
        ),
      }),
    });
  });
  
  // Complex document creation logic continues...
}
```

**Key Patterns:**
1. **Document Polymorphism Pattern** - Uses MongoDB discriminators for different document types
2. **Nested Document Composition** - Complex nested risk assessment structures
3. **Construction Domain Logic** - Specific to Korean construction industry safety requirements

---

## Attendance Domain Implementation

### **TongPlaceAttendances Service**
**Location:** `/src/handler/tong-place-attendances/tong-place-attendances.service.ts`

**Attendance Business Logic:**
```typescript
async createTongPlaceAttendance(
  params: CreateTongPlaceAttendanceDto,
  queryRunner?: QueryRunner,
): Promise<TongPlaceAttendance> {
  const [user, tongPlace, jobTitle, team] = await Promise.all([
    findUser(params.userUUID, this.usersRepository, queryRunner),
    findTongPlace(params.body.tongPlaceUUID, this.tongPlacesRepository, queryRunner),
    findJobTitle(params.body.jobTitleUUID, this.jobTitlesRepository, queryRunner),
    findTeam(params.body.teamUUID, this.teamsRepository, queryRunner),
  ]);
  
  // Time zone aware date processing
  const targetDay = moment
    .tz(params.body.attendanceTime, tongPlace.timeZoneLocale)
    .startOf('day')
    .toDate();
  const targetDayUTC = moment(params.body.attendanceTime)
    .startOf('day')
    .toDate();
  
  const tongPlaceAttendance = this.create({}, queryRunner) as TongPlaceAttendance;
  
  // Set attendance data with time zone awareness
  tongPlaceAttendance.attendanceDateLocal = targetDay;
  tongPlaceAttendance.attendanceDateUTC = targetDayUTC;
  tongPlaceAttendance.timeZone = tongPlace.timeZoneLocale;
  
  // Conditional company type assignment
  if (params.body.contractorUUID) {
    tongPlaceAttendance.contractorUUID = params.body.contractorUUID;
  }
  if (params.body.partnerCompanyUUID) {
    tongPlaceAttendance.partnerCompanyUUID = params.body.partnerCompanyUUID;
  }
  
  await this.save(tongPlaceAttendance, queryRunner);
  return tongPlaceAttendance;
}
```

**Key Patterns:**
1. **Time Zone Aware Processing Pattern** - Handles both local and UTC time storage
2. **Composite Key Entity Pattern** - Uses `userUUID + tongPlaceUUID + attendanceDateLocal` as primary key
3. **Conditional Entity Assignment** - Dynamically assigns contractor or partner company based on user affiliation

### **Cross-Domain Permission Synchronization**
**Location:** `/src/handler/permissions/permissions.service.ts`

```typescript
async synchronizeProfilesByScopeForTodayAttendance(
  paramDto: SynchronizationAllProfileDto,
  todayTongPlaceAttendance: TongPlaceAttendance,
  agreementsService: AgreementsService,
  profilesService: ProfilesService,
  queryRunner?: QueryRunner,
) {
  const { tongPlaceUUID, userUUID, scopeParamList } = paramDto;
  
  // Validate attendance context
  if (userUUID !== getUserUUIDFromHongTongAttendanceEntity(todayTongPlaceAttendance) ||
      tongPlaceUUID !== getTongPlaceUUIDFromHongTongAttendanceEntity(todayTongPlaceAttendance)) {
    throw new BadRequestException('invalid TongPlacePermissionProfile');
  }
  
  const organizationUUID = this.parseAttendanceCompanyUUIDFromTongPlaceAttendance(
    todayTongPlaceAttendance
  );
  
  // Find permission profiles across domains
  const [tongPlacePermissionProfile, otherOrganizationPermissionProfile] = 
    await Promise.all(this.createFindSynchronizationTargetPermissionProfileTasks(
      userUUID, tongPlaceUUID, organizationUUID, scopeParamList[0], queryRunner
    ));
  
  // Synchronize profile data across domains
  const userProfile = await profilesService.findProfile(userUUID, false, queryRunner);
  
  // Update both permission profiles with synchronized data
  tongPlacePermissionProfile.name = userProfile.name;
  tongPlacePermissionProfile.address = userProfile.address;
  // ... synchronize all profile fields
  
  otherOrganizationPermissionProfile.name = userProfile.name;
  otherOrganizationPermissionProfile.address = userProfile.address;
  // ... synchronize all profile fields
  
  await Promise.all([
    this.tongPlacePermissionProfilesService.update(
      { uuid: tongPlacePermissionProfile.uuid }, tongPlacePermissionProfile, queryRunner
    ),
    this.contractorPermissionProfilesService.update(
      { uuid: otherOrganizationPermissionProfile.uuid }, 
      otherOrganizationPermissionProfile, queryRunner
    ),
  ]);
  
  return { tongPlacePermissionProfile, otherOrganizationPermissionProfile };
}
```

**Why this pattern:** Ensures consistent user profile data across different organizational contexts when a user attends work at a construction site.

---

## MongoDB Schema Architecture

### **Geospatial Data Management Pattern**
**Evidence from contractor.schema.ts and tongPlace.schema.ts:**

```typescript
export class ContractorSchema extends RemoBaseSchema {
  contractorCoordinated: any; // [longitude, latitude] pair
  
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const schema = new Schema({
      contractorCoordinated: {
        type: { type: String, enum: ['Point'] },
        coordinates: {
          type: [Number],
          required: false,
        },
      },
    }, options);
    
    // 2D sphere indexing for geospatial queries
    schema.index({ contractorCoordinated: '2dsphere' });
    return { schema, options };
  };
}
```

**Why this pattern:** Enables efficient location-based queries for finding nearby contractors and construction sites using MongoDB's geospatial capabilities.

### **Document Polymorphism Pattern**
**Evidence from risk-assessment-document.schema.ts:**

```typescript
export const DocumentDiscriminators = [
  FirstRiskAssessmentDocument,
  OccasionalRiskAssessmentDocument,
  RegularRiskAssessmentDocument,
  TBMDocumentSchema,
  WorkPlanForVehicleOperationsDocumentSchema,
  RiskAssessmentMeetingRecordDocumentSchema,
];

export interface IRiskAssessmentDocument extends Document {
  kind: RiskAssessmentDocumentKindType;
}
```

**Why this pattern:** Allows storage of different document types in a single collection while maintaining type safety and enabling type-specific operations.

---

## Business Logic Patterns

### **Domain-Driven Service Architecture Pattern**
Each business domain follows a consistent structure:

```typescript
// Service pattern structure
@Injectable()
export class ContractorsService {
  constructor(
    @Inject(ContractorSchema.getModelInjectName())
    private contractorModel: Model<ContractorDocument>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
  ) {}
  
  // CRUD operations with dual database support
  create() { /* MySQL entity creation */ }
  save() { /* MySQL persistence */ }
  createContractorInMongo() { /* MongoDB document creation */ }
  upsertContractorInMongo() { /* MongoDB upsert operations */ }
  
  // Business logic methods
  async createContractor() { /* Business creation logic */ }
  async updateContractor() { /* Business update logic */ }
  async findContractor() { /* Business query logic */ }
}
```

**Key Characteristics:**
1. **Dependency Injection** - Clean separation of concerns
2. **Dual Database Operations** - Coordinated MySQL/MongoDB operations
3. **Business Logic Encapsulation** - Domain-specific operations
4. **Error Handling** - Database-specific error catching and translation

### **Business Domain Orchestration Pattern**
**Evidence from permissions.service.ts:**

The permissions service acts as an orchestrator for complex cross-domain operations:

```typescript
async getAllMergedPermissionsWithProfiles(
  userUUID: string,
  queryRunner: QueryRunner,
): Promise<GetAllMergedPermissionsWithProfiles> {
  return await queryRunner.manager.query(`
    SELECT mergedPermissions.*, tong_place.name as tongPlaceName 
    FROM (
      SELECT permissions.type AS permissionType,
             permissions.uuid AS permissionUUID, 
             permissions.userUUID AS userUUID, 
             permissions.role AS role,
             permissions.state AS state, 
             permissions.resourceUUID AS permissionResourceUUID,
             permissionProfiles.permissionProfileType AS permissionProfileType,
             permissionProfiles.uuid AS permissionProfileUUID,
             permissionProfiles.name AS name,
             permissionProfiles.birthDay AS birthDay,
             permissionProfiles.gender AS gender,
             permissionProfiles.phone AS phone,
             permissionProfiles.affiliation AS affiliation
      FROM (
        SELECT 'TongPlacePermission' AS type, uuid, userUUID, role, 
               tongPlaceUUID AS resourceUUID, state 
        FROM tong_place_permission WHERE userUUID = ?
        UNION ALL
        SELECT 'PartnerCompanyPermission' AS type, uuid, userUUID, role, 
               partnerCompanyUUID AS resourceUUID, state
        FROM partner_company_permission WHERE userUUID = ?
        UNION ALL
        SELECT 'ContractorPermission' AS type, uuid, userUUID, role, 
               contractorUUID AS resourceUUID, state 
        FROM contractor_permission WHERE userUUID = ?
      ) AS permissions
      LEFT JOIN (
        SELECT 'TongPlacePermission' AS type, 'TongPlacePermissionProfile' AS permissionProfileType,
               uuid, userUUID, tongPlaceUUID AS resourceUUID, name, birthDay, gender, phone, affiliation
        FROM tong_place_permission_profile WHERE userUUID = ?
        UNION ALL
        SELECT 'PartnerCompanyPermission' AS type, 'PartnerCompanyPermissionProfile' AS permissionProfileType,
               uuid, userUUID, partnerCompanyUUID AS resourceUUID, name, birthDay, gender, phone, affiliation
        FROM partner_company_permission_profile WHERE userUUID = ?
        UNION ALL
        SELECT 'ContractorPermission' AS type, 'ContractorPermissionProfile' AS permissionProfileType,
               uuid, userUUID, contractorUUID AS resourceUUID, name, birthDay, gender, phone, affiliation
        FROM contractor_permission_profile WHERE userUUID = ?
      ) AS permissionProfiles
      ON permissions.userUUID = permissionProfiles.userUUID
      AND permissions.resourceUUID = permissionProfiles.resourceUUID
      AND permissions.type = permissionProfiles.type
    ) mergedPermissions 
    LEFT OUTER JOIN tong_place ON mergedPermissions.permissionResourceUUID = tong_place.uuid
  `, [userUUID, userUUID, userUUID, userUUID, userUUID, userUUID]);
}
```

**Why this pattern:** Provides a unified view of user permissions across all business domains through complex SQL joins, enabling efficient permission checking and user context building.

---

## Key Architectural Insights

### **1. Dual Database Strategy**
- **MySQL** stores relational business data with strong consistency
- **MongoDB** stores document data, geospatial coordinates, and complex nested structures
- **Coordination** through shared UUIDs and transactional consistency

### **2. Domain Complexity Management**
- **Permission System** spans all business domains with consistent patterns
- **Attendance System** integrates with time zones, teams, job titles, and companies
- **Document System** handles complex Korean construction industry requirements

### **3. Business Rule Enforcement**
- **State Machine Patterns** for tong place lifecycle management
- **Cross-Domain Synchronization** for user profile consistency
- **Role-Based Access Control** with hierarchical permission structures

### **4. Korean Construction Industry Specifics**
- **시공사 (Contractor)** and **협력사 (Partner Company)** relationship modeling
- **현장 (TongPlace)** management with detailed construction lifecycle tracking
- **Safety Documentation** compliance with Korean regulatory requirements

---

## Performance and Scalability Considerations

### **Query Optimization Patterns**
```typescript
// Efficient relationship loading with specific selects
const findOneOption: FindOneOptions<TongPlace> = {
  select: TongPlaceWithContractorSelect,
  where,
  relations: { contractor: true },
};

// Pagination with counting
const [tongPlace, count] = await this.findAndCount({
  select: { ...TongPlaceWithOwnerSelect, contractor: ContractorDefaultSelect },
  where,
  skip: GetPageNo(query.page) * pageItemCount,
  take: pageItemCount,
  order,
  relations: { owner: true, contractor: true },
}, queryRunner);
```

### **Geospatial Indexing**
```typescript
schema.index({ contractorCoordinated: '2dsphere' });
schema.index({ tongPlaceCoordinated: '2dsphere' });
```

**Benefits:** Enables efficient location-based queries for contractor and construction site discovery.

---

## Summary

The HyeonJangTong system demonstrates sophisticated business domain architecture with:

1. **Clear Domain Separation** - Each business area has dedicated services and entities
2. **Consistent Patterns** - Permission, attendance, and company management follow similar architectural patterns
3. **Complex Relationship Management** - Handles the intricate relationships between users, companies, sites, and permissions
4. **Industry-Specific Logic** - Tailored for Korean construction industry requirements
5. **Dual Database Coordination** - Effectively manages both relational and document data

The architecture supports complex business workflows while maintaining code organization and enabling future scalability for the construction management domain.