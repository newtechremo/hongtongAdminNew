# Agreements Module

## 📋 Component Overview

**Path**: `./src/handler/agreements`  
**Type**: P2 Supporting Module  
**Purpose**: Manages digital agreements and consent forms for construction site workers

This module handles various types of legal agreements and consent forms that construction workers must complete, including personal information consent, safety training completion, health questionnaires, and safety management pledges.

## 🏗️ Technical Architecture

### Module Structure
```
agreements/
├── constants/
│   └── agreement.default-select.ts
├── dto/
│   ├── agreement-sector-item-result.dto.ts
│   ├── agreement-sector-item.dto.ts
│   ├── agreement-sector.dto.ts
│   ├── agreement-template.dto.ts
│   ├── create-agreement.dto.ts
│   └── find-agreement.dto.ts
├── entities/
│   └── agreement.entity.ts
├── responses/
│   └── agreement.success.response.ts
├── templates/
│   ├── agreement-parsing-from-xlsx.spec.ts
│   ├── agreement-template-v1.xlsx
│   └── sheetName.ts
├── agreement-template.provider.ts
├── agreements.module.ts
├── agreements.provider.ts
├── agreements.service.ts
├── agreements.service.spec.ts
└── (no controller - service-only module)
```

### Layer Architecture
```
Service Layer → Repository → Entity + Template System
```

## 📊 Data Model

### Entity Structure
```typescript
@Entity()
export class Agreement extends RemoBaseParanoidEntity implements IAgreement {
  @Column({ nullable: false })
  fileUUID: string;               // Associated file UUID
  
  @Column({ nullable: false })
  userUUID: string;               // User who completed the agreement
  
  @Column({ nullable: false })
  resource: AttendanceCompanyType; // CONTRACTOR, PARTNER_COMPANY, TONG_PLACE
  
  @Column({ nullable: false })
  resourcePermissionProfileUUID: string; // Permission profile UUID
  
  @Column({ nullable: false })
  type: FileEnumType;             // Agreement type (enum)
  
  @Column({ nullable: true, type: 'simple-json' })
  agreementJson: string;          // JSON data of completed agreement
}
```

### Agreement Types
Based on `FILE_ENUM`, the system supports:
- **CONSENT_TO_PERSONAL_INFORMATION**: Personal information consent (개인정보수집이용및제공동의서)
- **TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION**: Training completion and safety gear receipt (교육이수및보호구수령서)
- **SAFETY_MANAGEMENT_PLEDGE**: Safety management pledge (안전관리서약서)
- **HEALTH_QUESTIONNAIRE**: Health questionnaire (건강문진표)

## 🔧 Core Implementation

### Service Layer (`agreements.service.ts`)

The service provides both **generic repository operations** and **business-specific methods**:

#### Generic Repository Methods
- `create()`, `save()`, `findOne()`, `find()`, `findAndCount()`
- `update()`, `remove()`, `softRemove()`, `delete()`, `softDelete()`
- All methods support optional `QueryRunner` for transactions

#### Business-Specific Methods

1. **getAgreementForm(locale?: ValidatorJS.MobilePhoneLocale)**
   - Returns agreement templates based on locale
   - Currently supports Korean ('ko-KR') with fallback

2. **createAgreement(params: CreateAgreementDto, queryRunner?: QueryRunner)**
   - Creates new agreement with transformation
   - Uses `instanceToPlain()` for proper serialization

3. **findOneAgreement(params: FindAgreementDto, queryRunner?: QueryRunner)**
   - Finds single agreement with predefined select fields
   - Dynamic where clause construction

4. **findAgreementsByPermissionProfileUUID(resourcePermissionProfileUUID, resource, queryRunner?)**
   - Finds agreements by permission profile and resource type
   - Filters by specific agreement types (consent, training, safety, health)

### Template System

The module includes a sophisticated template system for managing agreement forms:

```typescript
export class AgreementTemplate extends AgreementTemplateBase {
  protected readonly sectors: AgreementSector[];
  
  addSector(sector: AgreementSector): AgreementSector[]
  getSectors(): AgreementSector[]
}
```

#### Template Structure
- **Title**: Agreement document title
- **Locale**: Language/region (currently 'ko-KR')
- **Sectors**: Array of agreement sections

#### Sector Types
- **AgreementCheckSectorItem**: Checkbox items
- **AgreementSelectSectorItem**: Selection items  
- **AgreementInputSectorItem**: Input fields

#### Result Types
- **AgreementSectorBooleanItemResult**: Boolean responses
- **AgreementSectorStringItemResult**: Text responses
- **AgreementSectorNumberItemResult**: Numeric responses

### Template Provider
```typescript
export const agreementTemplateKRProvider = [
  {
    provide: AGREEMENTS_TEMPLATE_KR,
    useFactory: async (): Promise<AgreementTemplateKRProviderType> => {
      // Loads from agreementTemplate-KR.json
      // Parses and creates AgreementTemplate instances
    },
  },
];
```

## 📡 API Interface

### DTOs

#### CreateAgreementDto
```typescript
{
  fileUUID: string;
  userUUID: string;
  resource: AttendanceCompanyType;
  resourcePermissionProfileUUID: string;
  type: FileEnumType;
  agreementJson: any;
}
```

#### FindAgreementDto
```typescript
{
  uuid?: string;
  fileUUID?: string;
  userUUID?: string;
  resource?: AttendanceCompanyType;
  resourcePermissionProfileUUID?: string;
  type?: FileEnumType;
}
```

### Response Models
```typescript
export class AgreementDefaultSuccessResponse extends BaseParanoidResponse {
  fileUUID: string;
  userUUID: string;
  resource: AttendanceCompanyType;
  resourcePermissionProfileUUID: string;
  type: FileEnumType;
  agreementJson: string;
}
```

## 🔌 Dependencies

### Internal Dependencies
- `../../files/enum/file.enum`: File type enums
- `../../tong-place-attendance-infos/enum/affiliated-company-type`: Company type enums
- `../../base/remoBaseEntity`: Base entity with paranoid deletion
- `../../constants/ProvideConstants`: Injection constants
- `../../utils/validators/localeValidator`: Locale validation
- `../../utils/EnumUtil`: Enum utilities

### External Dependencies
- **TypeORM**: Database operations
- **class-validator**: DTO validation
- **class-transformer**: Object transformation
- **Validator.js**: Locale validation

## 💼 Business Logic

### Agreement Workflow
1. **Template Loading**: System loads predefined agreement templates from JSON
2. **Form Generation**: Templates are parsed into structured form objects
3. **User Completion**: Users fill out agreement forms
4. **Validation**: Form data is validated against templates
5. **Storage**: Completed agreements are stored with JSON data
6. **Retrieval**: Agreements can be retrieved by various criteria

### Multi-Resource Support
The system supports agreements for different resource types:
- **CONTRACTOR**: Individual contractors
- **PARTNER_COMPANY**: Partner companies  
- **TONG_PLACE**: Construction sites

Each resource type has its own permission profile system for access control.

### Localization
Currently supports Korean ('ko-KR') agreements with:
- Korean form titles and content
- Proper locale validation
- Template mapping system

## 🔄 Integration Points

### File Management Integration
- Links to files module for document attachments
- Tracks file UUIDs associated with agreements
- Supports file type validation

### Permission System Integration
- Integrates with permission profile system
- Resource-based access control
- Permission profile UUID tracking

### User Management Integration
- Tracks user completion of agreements
- Links to user UUID for audit trails
- Supports user-specific agreement retrieval

## 📋 Technical Specifications

### JSON Storage
Agreements are stored as JSON in the database using TypeORM's `simple-json` type:
```typescript
@Column({ nullable: true, type: 'simple-json' })
agreementJson: string;
```

### Template File Structure
Templates are loaded from `agreementTemplate-KR.json` with structure:
```json
{
  "개인정보수집이용및제공동의서": {
    "sector1": {
      "섹터": "개인정보",
      "타이틀": "개인정보 수집 및 이용 동의",
      "동의타입": "check",
      "결과타입": "boolean",
      "동의항목": [...]
    }
  }
}
```

### Sheet Name Mapping
```typescript
export const sheetName = {
  'ko-KR': {
    PERSONAL_INFORMATION: '개인정보수집이용및제공동의서',
    TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT: '교육이수및보호구수령서',
    SAFETY_MANAGEMENT_PLEDGE: '안전관리서약서',
    HEALTH_QUESTIONNAIRE: '건강문진표',
  },
};
```

## 🛠️ Reconstruction Guidelines

### 1. Module Registration
```typescript
// In app.module.ts
@Module({
  imports: [AgreementsModule],
})
```

### 2. Service Usage
```typescript
// In consuming service
constructor(
  private readonly agreementsService: AgreementsService,
) {}

// Create agreement
const agreement = await this.agreementsService.createAgreement({
  fileUUID: 'file-uuid',
  userUUID: 'user-uuid',
  resource: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
  resourcePermissionProfileUUID: 'profile-uuid',
  type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
  agreementJson: formData,
});
```

### 3. Template Usage
```typescript
// Get agreement form template
const template = await this.agreementsService.getAgreementForm('ko-KR');
const personalInfoTemplate = template.PERSONAL_INFORMATION;
```

### 4. Query by Permission Profile
```typescript
// Find agreements by permission profile
const agreements = await this.agreementsService.findAgreementsByPermissionProfileUUID(
  'profile-uuid',
  ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
);
```

## 🎯 Domain Context

**Domain**: Legal & Compliance Management  
**Subdomain**: Digital Agreement Processing  
**Bounded Context**: Construction site worker legal documentation and consent management

This module serves as the foundation for legal compliance in construction site operations, ensuring that all necessary agreements are properly completed and stored.

## 🔍 Key Insights

1. **Template-Driven Architecture**: Flexible template system allows for easy addition of new agreement types
2. **Multi-Resource Support**: Handles agreements for different entity types (contractors, companies, sites)
3. **JSON Flexibility**: Stores complex form data as JSON for flexible schema evolution
4. **Transaction Support**: Full transaction support for data integrity
5. **Localization Ready**: Built with internationalization in mind
6. **No Direct API**: Service-only module, likely consumed by other modules rather than exposing direct endpoints

---

**Note**: This module has no controller, indicating it's designed as an internal service used by other modules rather than a direct API endpoint. The Excel template file (`agreement-template-v1.xlsx`) suggests there may be Excel-based template management capabilities.