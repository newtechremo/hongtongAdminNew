# Risk-Categories Module Documentation

## Overview

The Risk-Categories module is a critical P1 component that provides the foundational hierarchical structure for risk assessment and safety management in the HongTong construction platform. It implements a sophisticated 4-tier categorization system that supports multi-context risk management across contractors, partner companies, and construction sites.

## Business Purpose

This module serves as the backbone of construction safety risk management, enabling:

- **Systematic Risk Classification**: Structured 4-level hierarchy for comprehensive risk categorization
- **Multi-Context Risk Management**: Customizable risk categories for different organizational levels
- **Template-Based Standardization**: Excel-driven initialization ensuring industry standard compliance
- **Risk Assessment Foundation**: Core data structure supporting all risk assessment workflows
- **Safety Documentation Integration**: Risk categories drive safety document structure and validation
- **Regulatory Compliance**: Standardized categorization meeting construction safety regulations

## Technical Architecture

### Module Structure

```
risk-categories/
├── risk-categories.module.ts              # Main NestJS module
├── risk-categories.controller.ts          # REST API endpoints
├── risk-categories.service.ts             # Core business logic
├── risk-categories.provider.ts            # Database providers
├── entities/                              # MySQL entities (12 entities)
│   ├── Meta Templates (4 entities)
│   │   ├── risk-meta-major-category.entity.ts      # Meta major categories
│   │   ├── risk-meta-sub-category.entity.ts        # Meta sub categories
│   │   ├── risk-meta-risk-factor-category.entity.ts # Meta risk factors
│   │   └── risk-meta-counter-measure-category.entity.ts # Meta countermeasures
│   ├── Contractor-Specific (4 entities)
│   │   ├── contractor-risk-major-category.entity.ts      # Contractor major categories
│   │   ├── contractor-risk-sub-category.entity.ts        # Contractor sub categories
│   │   ├── contractor-risk-risk-factor-category.entity.ts # Contractor risk factors
│   │   └── contractor-risk-counter-measure-category.entity.ts # Contractor countermeasures
│   └── TongPlace-Specific (4 entities)
│       ├── tong-place-risk-major-category.entity.ts      # Site major categories
│       ├── tong-place-risk-sub-category.entity.ts        # Site sub categories
│       ├── tong-place-risk-risk-factor-category.entity.ts # Site risk factors
│       └── tong-place-risk-counter-measure-category.entity.ts # Site countermeasures
├── schemas/                               # MongoDB schemas (11 files)
│   ├── contractor-risk-*-category-item.schema.ts # Contractor risk items
│   ├── tong-place-risk-*-category-item.schema.ts # TongPlace risk items
│   └── assessment-specific schemas for various risk assessment types
├── dto/                                   # Data transfer objects (1 file)
├── constants/                             # Module constants (6 files)
├── migrations/                            # Template initialization (1 file)
└── templates/                             # Excel template files (1 file)
```

### Four-Tier Hierarchical Architecture

```
Risk Category Hierarchy:
├── Major Category (대분류)
│   └── Sub Category (소분류)
│       └── Risk Factor Category (위험요인)
│           └── Counter Measure Category (개선대책)
```

#### Hierarchy Levels Explained

**1. Major Category (대분류)**
- **Purpose**: Top-level risk domains (e.g., "High-altitude work", "Electrical hazards")
- **Scope**: Broad industry-standard risk classifications
- **Examples**: 고소작업 (High-altitude work), 전기작업 (Electrical work), 중장비작업 (Heavy equipment work)

**2. Sub Category (소분류)**
- **Purpose**: Specific risk scenarios within major categories
- **Scope**: Detailed breakdown of major risk domains
- **Examples**: Under "High-altitude work" → "Scaffold work", "Crane operation", "Rooftop work"

**3. Risk Factor Category (위험요인)**
- **Purpose**: Specific hazards and risk elements
- **Scope**: Identifiable risk factors requiring attention
- **Examples**: "Fall from height", "Electrical shock", "Equipment malfunction"

**4. Counter Measure Category (개선대책)**
- **Purpose**: Mitigation strategies and safety measures
- **Scope**: Actionable prevention and protection measures
- **Examples**: "Safety harness usage", "Electrical isolation", "Regular maintenance"

### Triple-Context Implementation

#### Meta Templates (System Defaults)
**Purpose**: Industry-standard risk category templates
- **Source**: Excel-based template initialization
- **Scope**: System-wide default categories
- **Maintenance**: Version-controlled template updates
- **Inheritance**: Base for contractor and site customization

**Entities**:
```typescript
RiskMetaMajorCategory           // Template major categories
RiskMetaSubCategory            // Template sub categories  
RiskMetaRiskFactorCategory     // Template risk factors
RiskMetaCounterMeasureCategory // Template countermeasures
```

#### Contractor-Specific Categories
**Purpose**: Contractor-customized risk categories
- **Source**: Inherited from meta templates with customization
- **Scope**: Individual contractor operations
- **Customization**: Can add/modify categories for specific needs
- **Inheritance**: Base for site-specific customization

**Entities**:
```typescript
ContractorRiskMajorCategory           // Contractor major categories
ContractorRiskSubCategory            // Contractor sub categories
ContractorRiskRiskFactorCategory     // Contractor risk factors
ContractorRiskCounterMeasureCategory // Contractor countermeasures
```

#### TongPlace-Specific Categories
**Purpose**: Site-specific risk category customization
- **Source**: Inherited from contractor categories with site-specific modifications
- **Scope**: Individual construction sites
- **Customization**: Site-specific risk considerations
- **Context**: Location, project type, environmental factors

**Entities**:
```typescript
TongPlaceRiskMajorCategory           // Site major categories
TongPlaceRiskSubCategory            // Site sub categories
TongPlaceRiskRiskFactorCategory     // Site risk factors
TongPlaceRiskCounterMeasureCategory // Site countermeasures
```

### Dual Database Architecture

**MySQL (TypeORM) - Primary Storage**
- **12 Entity Structure**: Complete hierarchical entity system
- **Relational Integrity**: Foreign key constraints ensuring hierarchy consistency
- **Soft Delete Support**: Maintains audit trail with `deletedAt` timestamps
- **Performance Optimization**: Selective loading with predefined column sets
- **UUID Primary Keys**: Distributed system support and security

**MongoDB (Mongoose) - Document Integration**
- **Risk Assessment Documents**: Embedded hierarchical risk data in assessments
- **Document Workflows**: Risk categories integrated into safety documentation
- **Flexible Schema**: Support for various assessment types and patterns
- **Performance**: Embedded data reduces join operations in complex queries

## Core Business Logic

### RiskCategoriesService (`risk-categories.service.ts`)

**Primary Responsibilities**:
- **Template Management**: Excel-based category initialization and updates
- **Hierarchy Management**: Complete CRUD operations maintaining relationships
- **Multi-Context Operations**: Contractor and site-specific category management
- **Search & Query**: Advanced search capabilities with context awareness
- **Data Migration**: Bulk import and export operations
- **Integration Support**: API support for documents and safety modules

#### Key Service Methods

**Template Operations**:
```typescript
// Initialize default categories from meta templates
saveDefaultAllRiskCategories(contractorUUID: string): Promise<void>
saveDefaultAllTongPlaceRiskCategories(tongPlaceUUID: string): Promise<void>

// Excel-based bulk import
insertContractorConstructionTypesFromExcel(contractorUUID: string, file: Express.Multer.File)
insertTongPlaceConstructionTypesFromExcel(tongPlaceUUID: string, file: Express.Multer.File)
```

**Search Operations**:
```typescript
// Context-aware search with pagination
findContractorRiskFactorCategories(params: SearchParams): Promise<PaginatedResult>
findTongPlaceRiskFactorCategories(params: SearchParams): Promise<PaginatedResult>
findPartnerCompanyRiskFactorCategories(params: SearchParams): Promise<PaginatedResult>

// Hierarchical retrieval
findRiskCategoryHierarchy(context: string, entityUUID: string): Promise<Hierarchy>
```

**CRUD Operations**:
```typescript
// Category creation with hierarchy validation
createRiskCategory(level: CategoryLevel, data: CategoryData): Promise<Category>

// Update with cascade considerations
updateRiskCategory(categoryUUID: string, data: UpdateData): Promise<Category>

// Soft delete with cascade protection
deleteRiskCategory(categoryUUID: string): Promise<void>
```

### Template System Integration

#### Excel Template Processing
**Template File**: `/risk-categories/templates/risk-category-template-v1.xlsx`
- **Structure**: 4-sheet Excel workbook (Major, Sub, Risk Factor, Counter Measure)
- **Format**: Korean text with proper Unicode normalization (NFC)
- **Validation**: Rich text handling and content validation
- **Migration**: Automated parsing during system initialization

#### Template Provider System
```typescript
@Injectable()
export class RiskCategoriesDefaultTemplatesProvider {
  // Cached template factory for performance
  private templateCache: Map<string, CategoryTemplate[]>
  
  // Load templates from Meta entities at startup
  async loadDefaultTemplates(): Promise<void>
  
  // Provide cached templates for category creation
  getTemplate(level: CategoryLevel): CategoryTemplate[]
}
```

#### Migration-Based Initialization
**Migration**: `1711008061021-risk-category.migration.ts`
- **Process**: Parses Excel template and creates meta categories
- **Validation**: Unicode normalization and data integrity checks
- **Rollback**: Supports migration rollback with data cleanup
- **Versioning**: Template version tracking with `xlsxVersion` field

## Integration Architecture

### Documents Module Integration

#### Risk Assessment Document Structure
```typescript
// Documents use risk categories for assessment structure
RiskAssessmentDocument {
  constructionTypes: {
    majorCategory: RiskMajorCategory,
    subCategory: RiskSubCategory,
    riskFactors: RiskFactorCategory[],
    counterMeasures: CounterMeasureCategory[]
  }
}
```

#### Search Builder Integration
The module provides specialized search builders for documents:
- **SearchContractorRiskFactorBuilder**: Contractor context risk factor search
- **SearchTongPlaceRiskFactorBuilder**: Site context risk factor search
- **SearchPartnerCompanyRiskFactorBuilder**: Partner company context search

#### Document Validation
- **Category Validation**: Ensures selected risk categories exist and are valid
- **Hierarchy Validation**: Validates parent-child relationships in risk selections
- **Context Validation**: Ensures categories match document context (contractor/site)

### Safety-Educations Integration

#### Educational Content Mapping
- **Risk-Based Training**: Safety education topics derived from risk categories
- **Category-Specific Content**: Educational materials mapped to risk categories
- **Training Requirements**: Risk levels drive mandatory training requirements
- **Progress Tracking**: Education completion tracked against risk categories

#### Content Delivery Integration
```typescript
// Safety education references risk categories for content structure
SafetyEducationDocument {
  riskCategories: {
    targetRisks: RiskFactorCategory[],
    mitigationTraining: CounterMeasureCategory[],
    specificHazards: RiskContext
  }
}
```

### Multi-Organization Context Integration

#### Contractor Integration
- **Onboarding**: New contractors receive default risk category sets
- **Customization**: Contractors can add/modify categories for specific operations
- **Inheritance**: Contractor categories serve as base for site customization
- **Compliance**: Contractor-level risk management compliance tracking

#### TongPlace Integration
- **Site Setup**: New construction sites inherit contractor risk categories
- **Localization**: Site-specific risk considerations and modifications
- **Environmental**: Local hazards and conditions incorporated
- **Project-Specific**: Risk categories adapted for specific project types

#### Partner Company Integration
- **Multi-Site Management**: Consistent risk categories across multiple sites
- **Standardization**: Company-wide risk management standardization
- **Reporting**: Aggregated risk reporting across company operations
- **Best Practices**: Shared risk management practices and learnings

## Data Flow & Business Rules

### Category Initialization Flow
```
1. System Startup → Load Excel Template → Parse and Validate
2. Meta Category Creation → Template Storage → Cache Initialization
3. Contractor Onboarding → Copy Meta Templates → Create Contractor Categories
4. Site Creation → Copy Contractor Categories → Create Site Categories
5. Customization → Modify Categories → Maintain Hierarchy Integrity
```

### Hierarchy Integrity Rules
1. **Parent-Child Consistency**: Child categories must reference valid parents
2. **Cascade Operations**: Deleting parent categories removes all children
3. **Default Protection**: System default categories cannot be deleted
4. **Soft Delete**: Maintains referential integrity through soft deletion
5. **Version Control**: Template changes tracked with version numbers

### Context Isolation Rules
1. **Contractor Boundaries**: Strict data isolation between contractors
2. **Site Boundaries**: Site-specific categories isolated from other sites
3. **Template Inheritance**: Changes to templates don't affect existing customizations
4. **Permission Validation**: Context-appropriate access control enforcement

### Customization Rules
1. **Additive Changes**: Can add categories but cannot remove defaults
2. **Modification Limits**: Can modify text but not hierarchy structure
3. **Default Preservation**: System defaults remain accessible for reference
4. **Audit Trail**: All customizations tracked with user attribution

## Performance Optimization

### Caching Strategy
1. **Template Caching**: Meta templates cached at application startup
2. **Query Optimization**: Predefined select constants for efficient queries
3. **Hierarchy Caching**: Frequently accessed hierarchies cached in Redis
4. **Search Optimization**: Indexed columns for fast text search

### Database Optimization
1. **Selective Loading**: Custom select constants minimize data transfer
2. **Pagination**: Efficient handling of large category sets
3. **Batch Operations**: Bulk category creation and updates
4. **Connection Pooling**: Optimized database connection management

### Query Performance
```typescript
// Optimized select constants for each entity
export const CONTRACTOR_RISK_MAJOR_CATEGORY_SELECT = [
  'uuid', 'name', 'default', 'sortIndex', 'createdAt'
] as const;

// Efficient query builder usage
const queryBuilder = this.contractorRiskMajorCategoryRepository
  .createQueryBuilder('category')
  .select(CONTRACTOR_RISK_MAJOR_CATEGORY_SELECT.map(col => `category.${col}`))
  .where('category.contractorUUID = :contractorUUID', { contractorUUID })
  .orderBy('category.sortIndex', 'ASC');
```

## API Endpoints

### Category Management
```
GET    /api/v1/risk-categories/contractors/{contractorUUID}/major     # Get contractor major categories
GET    /api/v1/risk-categories/contractors/{contractorUUID}/sub       # Get contractor sub categories
GET    /api/v1/risk-categories/contractors/{contractorUUID}/factors   # Get contractor risk factors
GET    /api/v1/risk-categories/contractors/{contractorUUID}/measures  # Get contractor countermeasures

GET    /api/v1/risk-categories/tong-places/{tongPlaceUUID}/major      # Get site major categories
GET    /api/v1/risk-categories/tong-places/{tongPlaceUUID}/sub        # Get site sub categories
GET    /api/v1/risk-categories/tong-places/{tongPlaceUUID}/factors    # Get site risk factors
GET    /api/v1/risk-categories/tong-places/{tongPlaceUUID}/measures   # Get site countermeasures
```

### Search & Query
```
POST   /api/v1/risk-categories/contractors/{contractorUUID}/search    # Search contractor categories
POST   /api/v1/risk-categories/tong-places/{tongPlaceUUID}/search     # Search site categories
POST   /api/v1/risk-categories/partner-companies/{companyUUID}/search # Search company categories
```

### Template Operations
```
POST   /api/v1/risk-categories/contractors/{contractorUUID}/initialize # Initialize from templates
POST   /api/v1/risk-categories/tong-places/{tongPlaceUUID}/initialize  # Initialize site categories
POST   /api/v1/risk-categories/contractors/{contractorUUID}/excel      # Bulk import from Excel
POST   /api/v1/risk-categories/tong-places/{tongPlaceUUID}/excel       # Site bulk import
```

### Administrative Operations
```
GET    /api/v1/risk-categories/meta/templates                         # Get system templates
PUT    /api/v1/risk-categories/meta/templates/{templateUUID}          # Update template
POST   /api/v1/risk-categories/meta/migration                         # Run template migration
```

## Security & Compliance

### Access Control
1. **Context Validation**: Users can only access categories in their context
2. **Role-Based Permissions**: Different permissions for different user roles
3. **Template Protection**: System templates protected from unauthorized changes
4. **Audit Logging**: Complete activity tracking for compliance

### Data Security
1. **Input Validation**: Comprehensive validation for all category operations
2. **SQL Injection Protection**: Parameterized queries and ORM protection
3. **File Upload Security**: Secure Excel file processing and validation
4. **Data Encryption**: Sensitive category data encrypted at rest

### Regulatory Compliance
1. **Audit Trail**: Complete history of category changes and usage
2. **Data Retention**: Soft delete ensures compliance with retention requirements
3. **Access Logging**: Detailed logging for regulatory audit purposes
4. **Version Control**: Template versioning for compliance tracking

## Error Handling

### Common Error Scenarios
1. **Hierarchy Violations**: Attempting to create invalid parent-child relationships
2. **Default Category Operations**: Trying to delete or inappropriately modify defaults
3. **Context Violations**: Accessing categories outside user's authorized context
4. **Template Processing**: Excel parsing errors and data validation failures
5. **Concurrency Issues**: Simultaneous modifications to category hierarchies

### Error Response Patterns
```typescript
// Standard error response format
{
  "message": "Detailed error description",
  "code": "RISK_CATEGORY_ERROR_CODE",
  "context": {
    "categoryLevel": "MAJOR_CATEGORY",
    "operation": "DELETE",
    "affectedEntities": ["uuid1", "uuid2"]
  }
}
```

## Reconstruction Guidelines

### Module Dependencies
```typescript
@Module({
  imports: [
    RemoLoggerModule,
    DatabaseModule,
    MongodbModule,
    TypeOrmModule.forFeature([
      // Meta Template Entities
      RiskMetaMajorCategory,
      RiskMetaSubCategory,
      RiskMetaRiskFactorCategory,
      RiskMetaCounterMeasureCategory,
      // Contractor Entities
      ContractorRiskMajorCategory,
      ContractorRiskSubCategory,
      ContractorRiskRiskFactorCategory,
      ContractorRiskCounterMeasureCategory,
      // TongPlace Entities
      TongPlaceRiskMajorCategory,
      TongPlaceRiskSubCategory,
      TongPlaceRiskRiskFactorCategory,
      TongPlaceRiskCounterMeasureCategory
    ]),
    MongooseModule.forFeature([
      // MongoDB schemas for document integration
      ContractorRiskMajorCategoryItemSchema.getSchema(),
      ContractorRiskSubCategoryItemSchema.getSchema(),
      // ... additional schemas
    ])
  ],
  controllers: [RiskCategoriesController],
  providers: [
    RiskCategoriesService,
    RiskCategoriesDefaultTemplatesProvider,
    ...riskCategoriesProvider
  ],
  exports: [
    RiskCategoriesService,
    RiskCategoriesDefaultTemplatesProvider
  ]
})
```

### Essential Setup Requirements
1. **Template Migration**: Execute risk category template migration
2. **Excel Template**: Ensure template file availability and validation
3. **Database Setup**: Both MySQL and MongoDB properly configured
4. **Cache Configuration**: Redis setup for performance optimization
5. **File Processing**: Excel processing libraries and security configuration

### Critical Data Dependencies
1. **Meta Templates**: System default categories must be initialized first
2. **Contractor Setup**: Each contractor needs default category initialization
3. **Site Setup**: Each TongPlace requires category inheritance setup
4. **Integration Data**: Categories must be available before document operations
5. **Migration State**: Template migration state must be tracked and validated

## Future Enhancement Opportunities

### Advanced Features
1. **AI-Powered Categorization**: Machine learning for automatic risk categorization
2. **Dynamic Risk Assessment**: Real-time risk level calculation based on conditions
3. **Predictive Analytics**: Risk prediction based on historical category usage
4. **Visual Hierarchy Management**: Graphical interface for category management
5. **Multi-Language Support**: Internationalization for global deployment

### Integration Enhancements
1. **External Standards**: Integration with international safety standards (ISO, OSHA)
2. **Third-Party Systems**: API integration with external risk management systems
3. **IoT Integration**: Real-time risk monitoring and category adjustment
4. **Mobile Optimization**: Enhanced mobile experience for field risk assessment
5. **Offline Support**: Offline risk category access for remote locations

### Performance & Scalability
1. **Advanced Caching**: Multi-level caching with intelligent invalidation
2. **Database Optimization**: Advanced indexing and query optimization
3. **Microservices Architecture**: Service decomposition for enhanced scalability
4. **Event-Driven Updates**: Real-time category updates across distributed systems
5. **Global Distribution**: Multi-region deployment with data synchronization

---

*This documentation represents the complete analysis of the Risk-Categories module as a P1 core business component. The module provides the foundational risk categorization system essential for construction safety management, risk assessment workflows, and regulatory compliance across the HongTong platform.*