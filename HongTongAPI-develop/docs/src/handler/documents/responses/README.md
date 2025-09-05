# Documents Responses Documentation

## Overview

The documents responses module defines comprehensive API response structures for the document management system. This P1 priority module contains 14 response definition files that handle complex risk assessment, work plan, and safety document workflows. The module provides type-safe, well-documented API contracts for all document-related operations.

## Architecture

### Module Structure
```
src/handler/documents/responses/
├── confirm-assessment-document.success.response.ts        # Document confirmation responses
├── create-first-assessment-document.success.response.ts   # Assessment document creation responses  
├── create-risk-assessment-meeting-record-document.success.response.ts # Meeting record responses
├── create-risk-category.success.response.ts               # Risk category management responses
├── create-simple-text.success.response.ts                 # Simple text document responses
├── create-tbm-document.success.response.ts                # TBM document responses
├── create-work-plan-document.success.response.ts          # Work plan document responses
├── delete-risk-category.success.response.ts               # Risk category deletion responses
├── find-assessment-document.success.response.ts           # Assessment document query responses
├── find-risk-assessment-meeting-record-document.success.response.ts # Meeting record query responses
├── find-tbm-document.success.response.ts                  # TBM document query responses
├── find-work-plan-document.success.response.ts            # Work plan query responses
├── get-organization-document-aggregation.success.response.ts # Document aggregation responses
└── search-risk-category.success.response.ts               # Risk category search responses
```

### Design Patterns
- **Hierarchical Response Structure**: Base classes with specialized extensions
- **Type Union Composition**: Flexible response types using TypeScript unions
- **Swagger Integration**: Comprehensive API documentation generation
- **MongoDB Integration**: Responses include MongoDB document metadata
- **Polymorphic Response Types**: oneOf/anyOf patterns for flexible response handling

## Core Response Categories

### 1. Assessment Document Responses

#### Base Assessment Response Structure

**Core Assessment Document Response**
```typescript
export class AssessmentDocumentBaseResponse extends MongoDBModelBaseResponse {
  isSingleTongPlaceDocument: boolean;
  contractor?: ContractorDocumentBaseResponse;
  partnerCompany?: PartnerCompanyDocumentBaseResponse;
  tongPlace: TongPlaceDocumentBaseResponse;
  kind: string; // Document collection type identifier
  startedAt: Date;
  endedAt: Date;
  isApproved: boolean;
  optionalInformation?: OptionalInformationBaseResponse;
  deletedAt?: Date;
}
```

**Key Features**:
- **Multi-Organization Support**: Handles contractor, partner company, and TongPlace documents
- **Document Classification**: Kind field identifies specific document collection
- **Approval Workflow**: Tracks document approval status
- **Soft Deletion**: Supports paranoid delete with deletedAt timestamp
- **Optional Extensions**: Flexible optional information attachment

#### Specialized Assessment Responses

**First Time Assessment Documents**
```typescript
export class CreateFirstAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {
  approvalLine: ApprovalLineDocumentBaseResponse;
  constructionTypes: FirstConstructionRiskLevelTypeItemDocumentBaseResponse[];
  riskLevelMode: RiskLevelMode; // RiskLevel vs Frequency mode
}
```

**Occasional Assessment Documents (Level-Based)**
```typescript
export class CreateOccasionalLevelAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {
  constructionTypes: OccasionalConstructionRiskLevelTypeItemDocumentBaseResponse[];
  documentConfirmData?: DocumentConfirmData; // Confirmation statistics
}
```

**Occasional Assessment Documents (Frequency-Based)**
```typescript
export class CreateOccasionalFrequencyAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {
  constructionTypes: OccasionalConstructionRiskFrequencyTypeItemDocumentBaseResponse[];
  documentConfirmData?: DocumentConfirmData; // Confirmation statistics
}
```

#### Complex Query Responses

**Multi-Type Document Search**
```typescript
export class FindAssessmentDocumentsSuccessResponse {
  documents: AssessmentDocumentBaseResponse[]; // Union of all assessment types
  totalCount: number;
}

export class FindOneDetailAssessmentDocumentsSuccessResponse {
  document: AssessmentDocumentBaseResponse; // Polymorphic document response
  riskAssessmentConfirmedList?: RiskAssessmentConfirmedListBaseResponse;
  riskAssessmentUnConfirmedList?: RiskAssessmentUnConfirmedListBaseResponse;
}
```

### 2. Risk Assessment Components

#### Risk Category Hierarchy

**Base Risk Category Structure**
```typescript
export class RiskCategoryItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  text: string; // Context-dependent content (major/sub/factor/countermeasure)
}
```

**Hierarchical Risk Structure**:
- **Major Categories**: Top-level risk classifications
- **Sub Categories**: Detailed risk breakdowns within major categories  
- **Risk Factors**: Specific risk elements within sub-categories
- **Counter Measures**: Mitigation strategies for specific risk factors

**Risk Assessment with Action Tracking**
```typescript
export class RiskOccasionalSubCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  takeActionDate: Date;
  takeActor: RiskOccasionalRiskAssessmentTakerActorBaseResponse;
  takeActionChecker: RiskOccasionalRiskAssessmentTakerActorBaseResponse;
  reviewItems: RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse[];
}
```

#### Risk Level Assessment Modes

**Level-Based Assessment (상중하)**
```typescript
export class RiskOccasionalLevelFactorCategoryItemDocumentBaseResponse extends OccasionalRiskAssessmentRiskFactorCategoryBaseResponse {
  riskLevel: RiskLevel; // HIGH, MEDIUM, LOW
  counterMeasureCategory: RiskCounterMeasureCategoryItemDocumentBaseResponse;
}
```

**Frequency-Based Assessment (빈도강도)**
```typescript
export class RiskOccasionalFrequencyFactorCategoryItemDocumentBaseResponse extends OccasionalRiskAssessmentRiskFactorCategoryBaseResponse {
  riskLevel: RiskFrequencyBaseResponse; // Priority + Frequency combination
  postImprovementRating: RiskFrequencyBaseResponse; // Post-mitigation rating
  counterMeasureCategory: RiskCounterMeasureCategoryItemDocumentBaseResponse;
}
```

### 3. Organization and User Context

#### Multi-Organization Support

**Contractor Integration**
```typescript
export class ContractorDocumentBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  name: string;
  contractorCoordinated: any; // [longitude, latitude] pair for geospatial indexing
}
```

**Partner Company Integration**
```typescript
export class PartnerCompanyDocumentBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  name: string;
  partnerCompanyCoordinated: any; // [longitude, latitude] pair
}
```

**TongPlace (현장) Integration**
```typescript
export class TongPlaceDocumentBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  name: string;
  tongPlaceCoordinated: any; // [longitude, latitude] pair
}
```

**Key Features**:
- **Geospatial Support**: All organizations include coordinate data for location-based services
- **UUID-Based Identification**: Consistent identification across all organization types
- **MongoDB Integration**: Leverages MongoDB's geospatial indexing capabilities

#### Actor and Permission Integration

**User Actor Context**
```typescript
export class RiskOccasionalRiskAssessmentTakerActorBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  permissionProfileUUID: string;
  profileType: PermissionProfileAndAttendanceInfoTypeEnum; // TONG_PLACE, PARTNER_COMPANY, CONTRACTOR
  name: string;
  contractorName?: string;
  affiliatedCompany: string;
  jobTitle: string;
}
```

### 4. Approval and Workflow Responses

#### Approval Line Structure

**Approval Workflow Management**
```typescript
export class ApprovalLineDocumentBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  name: string;
  approvalItemList: ApprovalItemDocumentBaseResponse[];
  deletedAt?: Date;
}

export class ApprovalItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  uuid: string;
  ownerUUID: string;
  sequenceNo: number; // Approval sequence order
  name: string;
  approvalState: boolean; // Approval completion status
  approvalItemPosition: string; // Job title/position
  workersRepresentationStatus: boolean; // Worker representative flag
  profileUUID: string;
  signImageURL: string; // Digital signature image
  deletedAt?: Date;
}
```

**Key Features**:
- **Sequential Approval**: Order-based approval workflow
- **Digital Signatures**: Support for signature image URLs
- **Worker Representation**: Special handling for worker representatives
- **Audit Trail**: Comprehensive tracking of approval participants

#### Confirmation Tracking

**Document Confirmation Statistics**
```typescript
export class DocumentConfirmData {
  confirmCount: number;    // Number of users who confirmed
  unConfirmCount: number;  // Number of users who haven't confirmed
}
```

**Detailed Confirmation Lists**
```typescript
export class RiskAssessmentConfirmedListBaseResponse {
  // Users who have confirmed the document
}

export class RiskAssessmentUnConfirmedListBaseResponse {
  // Users who have not yet confirmed the document
}
```

### 5. Work Plan Responses

#### Work Plan Document Structure

**Work Plan Response**
```typescript
export class FindAllWorkPlanDocumentSuccessResponse {
  documents: WorkPlanDocumentBaseResponse[];
  totalCount: number;
}
```

**Features**:
- **Equipment-Based Planning**: Integration with work plan equipment categories
- **Pagination Support**: Total count for efficient pagination
- **Type Safety**: Strongly typed work plan document responses

### 6. Simple Text and TBM Responses

#### Simple Text Documents
- **Purpose**: Handling basic text-based documents and optional information
- **Use Cases**: Notes, comments, additional information attachments
- **Integration**: Links with assessment documents for supplementary data

#### TBM (Tool Box Meeting) Documents
- **Purpose**: Safety meeting documentation and records
- **Context**: Pre-work safety briefings and tool box meetings
- **Compliance**: Regulatory requirement documentation for construction safety

## Technical Specifications

### Response Type Composition

#### Union Type Patterns
```typescript
// Flexible response types using oneOf pattern
@ApiProperty({
  oneOf: [
    { $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse') },
    { $ref: getSchemaPath('CreateOccasionalLevelAssessmentDocumentSuccessResponse') },
    { $ref: getSchemaPath('CreateOccasionalFrequencyAssessmentDocumentSuccessResponse') },
  ],
})
document: AssessmentDocumentBaseResponse;
```

#### AnyOf Patterns for List Responses
```typescript
// Flexible list responses with multiple possible types
@ApiProperty({
  anyOf: [
    { $ref: getSchemaPath('FindFirstAssessmentDocumentBaseResponse') },
    { $ref: getSchemaPath('FindOccasionalLevelAssessmentDocumentBaseResponse') },
    { $ref: getSchemaPath('FindOccasionalFrequencyAssessmentDocumentBaseResponse') },
  ],
})
documents: AssessmentDocumentBaseResponse[];
```

### MongoDB Integration

#### Base Response Structure
```typescript
export class MongoDBModelBaseResponse {
  _id: string;           // MongoDB ObjectId
  createdAt: Date;       // Document creation timestamp
  updatedAt: Date;       // Last modification timestamp
  __v: number;          // Version key
}
```

#### Geospatial Data Handling
- **Coordinate Format**: [longitude, latitude] pairs for MongoDB 2dsphere indexing
- **Geospatial Queries**: Support for location-based document filtering
- **Spatial Relationships**: Enable proximity-based document discovery

### API Documentation Integration

#### Swagger Schema Generation
- **Automatic Documentation**: Comprehensive API documentation from response classes
- **Type Validation**: Runtime type checking based on response definitions
- **Schema References**: Reusable schema components for complex nested types
- **Markdown Integration**: Rich text descriptions with formatting support

## Integration Points

### Business Domain Integration

#### Risk Assessment Workflow
1. **Document Creation**: Multi-type assessment document creation
2. **Risk Evaluation**: Level-based or frequency-based risk assessment
3. **Approval Process**: Sequential approval workflow with digital signatures
4. **Confirmation Tracking**: User-by-user confirmation status tracking
5. **Action Management**: Risk mitigation action tracking and verification

#### Safety Management Integration
- **TBM Documentation**: Tool box meeting record management
- **Compliance Tracking**: Regulatory compliance documentation
- **Incident Response**: Risk assessment triggered by safety incidents
- **Training Integration**: Safety education and document confirmation linkage

#### Workflow and Process Integration
- **Multi-Organization**: Support for contractor, partner company, and TongPlace workflows
- **Permission-Based Access**: Role-based document access and modification rights
- **Audit Trail**: Comprehensive activity logging for compliance purposes
- **Notification Systems**: Document status change notifications

### External System Integration

#### Geospatial Services
- **Location-Based Filtering**: Documents filtered by geographic proximity
- **Coordinate Validation**: Geospatial coordinate validation and normalization
- **Mapping Integration**: Support for map-based document visualization

#### File Storage Integration
- **Signature Images**: Digital signature image storage and retrieval
- **Document Attachments**: File attachment support for comprehensive documentation
- **Media Management**: Image and document asset management

## Performance Considerations

### Response Optimization

#### Data Transfer Efficiency
- **Selective Loading**: Optional fields reduce payload size when not needed
- **Pagination Support**: Built-in total count for efficient pagination implementation
- **Lazy Loading**: Promise-based lazy loading for related entities
- **Caching Strategy**: Response structures optimized for caching

#### Query Performance
- **MongoDB Optimization**: Response structures aligned with MongoDB query patterns
- **Index Strategy**: Support for efficient database indexing
- **Aggregation Pipeline**: Compatible with MongoDB aggregation operations
- **Geospatial Indexing**: Optimized for location-based queries

### Scalability Features

#### Horizontal Scaling
- **Stateless Responses**: No server state dependencies in response structures
- **Cacheability**: Response immutability supports aggressive caching
- **Load Distribution**: Response patterns support load balancer distribution

#### Vertical Scaling
- **Memory Efficiency**: Optimized object structures for memory usage
- **Serialization Performance**: Efficient JSON serialization patterns
- **Garbage Collection**: Object lifecycle optimized for GC performance

## Security Considerations

### Data Protection

#### Sensitive Information Handling
- **PII Protection**: User information appropriately masked in responses
- **Access Control**: Response content filtered based on user permissions
- **Audit Compliance**: Response structures support compliance requirements
- **Data Minimization**: Only necessary data included in responses

#### Authentication and Authorization
- **Token-Based Access**: JWT token integration for secure API access
- **Role-Based Filtering**: Response content filtered by user role
- **Organization Boundaries**: Multi-tenant data isolation
- **Permission Validation**: Real-time permission checking for response content

## Error Handling

### Response Validation

#### Type Safety
- **Runtime Validation**: Response type validation at runtime
- **Schema Compliance**: Automatic validation against OpenAPI schemas
- **Error Propagation**: Structured error response patterns
- **Graceful Degradation**: Fallback response patterns for partial failures

#### Exception Handling
- **Structured Errors**: Consistent error response formats
- **Validation Errors**: Detailed validation failure information
- **Business Logic Errors**: Domain-specific error reporting
- **System Errors**: Infrastructure error handling and reporting

## Monitoring and Observability

### Response Metrics

#### Performance Monitoring
- **Response Time Tracking**: API response time monitoring by endpoint
- **Payload Size Monitoring**: Response size tracking and optimization
- **Error Rate Tracking**: Response error rate monitoring
- **Cache Hit Ratios**: Response caching effectiveness monitoring

#### Usage Analytics
- **API Usage Patterns**: Response type usage frequency analysis
- **User Behavior**: Document interaction pattern analysis
- **Performance Bottlenecks**: Slow response identification and optimization
- **Capacity Planning**: Response volume trend analysis

### Logging Integration

#### Structured Logging
- **Response Logging**: Comprehensive response event logging
- **Performance Logging**: Response generation timing logs
- **Error Logging**: Detailed error response logging
- **Audit Logging**: Compliance-focused response audit trails

## Reconstruction Guidelines

### Setup Requirements

#### Dependencies
1. **NestJS Framework**: @nestjs/common, @nestjs/swagger for API documentation
2. **MongoDB Integration**: mongoose for database integration
3. **Validation**: class-validator, class-transformer for type validation
4. **API Documentation**: @nestjs/swagger for OpenAPI generation

#### Base Structure Setup
1. Create MongoDBModelBaseResponse base class
2. Set up geospatial coordinate handling utilities
3. Configure Swagger documentation generation
4. Implement type union and polymorphic response patterns

### Response Class Development

#### Inheritance Hierarchy
1. **Base Classes**: Create foundational response classes
2. **Specialized Extensions**: Develop domain-specific response extensions
3. **Composition Patterns**: Implement response composition for complex scenarios
4. **Type Unions**: Configure flexible response type systems

#### API Documentation
1. **Swagger Annotations**: Comprehensive @ApiProperty decorations
2. **Schema References**: Set up reusable schema components
3. **Type Validation**: Implement runtime type checking
4. **Documentation Generation**: Automated API documentation publishing

### Testing Strategy

#### Unit Testing
- **Response Construction**: Test response object creation and validation
- **Type Safety**: Verify TypeScript type compliance
- **Serialization**: Test JSON serialization and deserialization
- **Validation**: Test runtime validation behavior

#### Integration Testing
- **API Endpoint Testing**: End-to-end API response validation
- **Database Integration**: Test MongoDB response data retrieval
- **Type Union Testing**: Verify polymorphic response handling
- **Performance Testing**: Response generation performance validation

#### Contract Testing
- **API Contract Validation**: Ensure response compliance with API contracts
- **Schema Evolution**: Test backward compatibility during response changes
- **Client Integration**: Validate client-side response handling
- **Documentation Accuracy**: Verify documentation matches actual responses

## Future Considerations

### Extensibility

#### Response Evolution
- **Version Compatibility**: Backward-compatible response evolution strategies
- **Schema Migration**: Automated response schema migration tools
- **Type Extension**: Framework for extending existing response types
- **Custom Response Types**: Plugin architecture for custom response development

#### Integration Enhancement
- **Real-Time Updates**: WebSocket integration for real-time response updates
- **GraphQL Support**: GraphQL schema generation from response types
- **Event Streaming**: Response change event streaming capabilities
- **Webhook Integration**: Response change webhook notification systems

### Performance Optimization

#### Advanced Caching
- **Response Caching**: Intelligent response caching strategies
- **Cache Invalidation**: Smart cache invalidation based on response dependencies
- **Distributed Caching**: Multi-node response caching coordination
- **Edge Caching**: CDN integration for global response delivery

#### Query Optimization
- **Query Result Mapping**: Optimized database query to response mapping
- **Batch Processing**: Bulk response generation for improved performance
- **Streaming Responses**: Large response streaming capabilities
- **Compression**: Response compression for bandwidth optimization

### Compliance and Security

#### Enhanced Security
- **Response Encryption**: End-to-end response encryption capabilities
- **Field-Level Security**: Granular field-level access control
- **Data Masking**: Automated sensitive data masking in responses
- **Compliance Reporting**: Automated compliance report generation from responses

#### Audit Enhancement
- **Detailed Audit Trails**: Comprehensive response access audit logging
- **Change Tracking**: Response content change tracking and versioning
- **Compliance Monitoring**: Automated compliance monitoring based on response patterns
- **Data Retention**: Automated response data retention policy enforcement

---

**Note**: This response system is central to the documents domain API contract. All changes should maintain backward compatibility and undergo thorough testing to ensure system stability and client integration integrity.