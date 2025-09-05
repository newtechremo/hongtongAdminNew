# Attendance Accidents Responses Documentation

## 📋 Overview

The `attendance-accidents/responses` folder contains API response DTOs for the attendance accidents management system, which handles safety incidents during work attendance periods. This is part of the P1 core business functionality for workplace safety management in the 현장통 (HongTong) construction site management system.

## 🏗 Component Architecture

### Directory Structure
```
src/handler/attendance-accidents/responses/
├── attendance-accident.success.response.ts           # Base accident response DTO
├── find-attendance-accident-responder-profile.response.ts  # Responder profile response
└── find-attendance-accident.success.response.ts      # Complete accident response with relations
```

### Technical Architecture
- **Layer**: API Response Layer (REST API responses)
- **Framework**: NestJS with Swagger API documentation
- **Pattern**: Response DTO pattern extending base classes
- **Dependencies**: 
  - Base response classes from `../../../base/responseBaseClass`
  - Related response types from job-titles, teams, users modules
  - Utility functions for Swagger documentation

## 📄 Core Components

### 1. AttendanceAccidentDefaultSuccessResponse
**File**: `attendance-accident.success.response.ts`

#### Purpose
Base response DTO containing core attendance accident information without relations.

#### Structure
```typescript
export class AttendanceAccidentDefaultSuccessResponse extends BaseResponse {
  tongPlaceUUID: string;           // 현장 (TongPlace) identifier
  attendanceDateLocal: string;     // Local timezone attendance date
  attendanceDateUTC: string;       // UTC attendance date for queries
  accidentOccurTime: Date;         // Accident occurrence time
  accidentMeasureTime: Date;       // Accident response/measure time
  accidentReason: string;          // Accident cause/reason
  accidentMeasure: string;         // Measures taken
}
```

#### Key Features
- **Timezone Handling**: Dual date storage (local + UTC) for accurate time tracking
- **Incident Tracking**: Complete accident lifecycle from occurrence to resolution
- **Search Optimization**: UTC fields specifically marked for search operations
- **Safety Documentation**: Detailed reason and measure fields for compliance

### 2. FindResponderPermissionProfileDefaultResponse
**File**: `find-attendance-accident-responder-profile.response.ts`

#### Purpose
Response DTO for accident responder permission profiles, defining who can respond to accidents.

#### Structure
```typescript
export class FindResponderPermissionProfileDefaultResponse extends BasePermissionProfileResponse {
  jobTitle: JobTitleDefaultSuccessResponse;    // 직책/직종 (Job title/position)
  team: TeamDefaultSuccessResponse;            // 소속팀 (Team affiliation)
  user: UserWithProfileSuccessResponse;        // 권한을 가질 유저 (Authorized user)
  resource: string;                            // Resource type (contractor/partnerCompany/tongPlace)
}
```

#### Key Features
- **Permission Management**: Links users to accident response capabilities
- **Resource Flexibility**: Supports multiple resource types (contractor, partner company, workplace)
- **Organizational Structure**: Includes job title and team context
- **User Integration**: Complete user profile information

### 3. FindAttendanceAccidentSuccessResponse & Related Classes
**File**: `find-attendance-accident.success.response.ts`

#### Purpose
Complete accident response with all related entities including requester and responder information.

#### Structure

##### AttendanceAccidentRequester
```typescript
export class AttendanceAccidentRequester {
  name: string;                    // 사고 등록자 이름 (Accident reporter name)
  phone: string;                   // 연락처 (Contact number)
  affiliatedCompany: string;       // 소속 회사 (Affiliated company)
  affiliatedCompanyType: string;   // 소속 타입 (Company type)
  jobTitle: JobTitleDefaultSuccessResponse;  // 직책 (Job title)
}
```

##### AttendanceAccidentResponder
```typescript
export class AttendanceAccidentResponder {
  contractorResponder: ContractorPermissionProfileDefaultSuccessResponse;
  partnerCompanyResponder: PartnerCompanyPermissionProfileDefaultSuccessResponse;
  tongPlaceResponder: TongPlacePermissionProfileDefaultSuccessResponse;
}
```

##### Complete Response
```typescript
export class FindAttendanceAccidentSuccessResponse extends AttendanceAccidentDefaultSuccessResponse {
  register: AttendanceAccidentRequester;    // 사고 등록자 (Accident reporter)
  responder: AttendanceAccidentResponder;   // 사고 조치자 (Accident responder)
}
```

#### Key Features
- **Multi-Level Response**: Supports individual accidents and paginated lists
- **Role Separation**: Clear distinction between accident reporters and responders
- **Flexible Responder Types**: Supports contractor, partner company, and workplace responders
- **Rich Documentation**: Uses GFM table generation for enum documentation
- **Count Information**: Includes count field for pagination support

## 🔗 Dependencies

### Internal Dependencies
- `../../../base/responseBaseClass` - Base response classes
- `../../job-titles/responses/job-title.success.response` - Job title responses
- `../../teams/responses/team.success.response` - Team responses  
- `../../users/responses/user.success.response` - User responses
- `../../contractor-permission-profiles/responses/` - Contractor permission responses
- `../../partner-company-permission-profiles/responses/` - Partner company permission responses
- `../../tong-place-permission-profiles/responses/` - Workplace permission responses

### External Dependencies
- `@nestjs/swagger` - API documentation decorators
- `../../../utils/MarkDownUtils` - GFM table generation
- `../../../utils/EnumUtil` - Enum utility functions
- `../../tong-place-attendance-infos/enum/affiliated-company-type` - Company type enums

## 💼 Business Logic & Rules

### Accident Management Workflow
1. **Incident Registration**: Any authorized user can register an accident
2. **Responder Assignment**: System identifies qualified responders based on permissions
3. **Response Tracking**: Measures and timelines are documented
4. **Multi-Organization Support**: Contractors, partner companies, and workplace staff can all be involved

### Permission Model
- **Hierarchical Response**: Different organization levels can respond to accidents
- **Role-Based Access**: Job titles and team memberships determine response capabilities
- **Resource Scoping**: Permissions are scoped to specific resources (contractor/company/workplace)

### Data Integrity
- **Timezone Consistency**: Dual timezone storage ensures accurate reporting across regions
- **Audit Trail**: Complete tracking from incident to resolution
- **Contact Information**: Emergency contact details preserved for all parties

## 🔧 Integration Points

### API Integration
- **GET Endpoints**: Support for individual accident retrieval and list queries
- **Swagger Documentation**: Full API documentation with enum tables
- **Pagination Support**: Count field enables proper pagination implementation

### Database Integration
- **MySQL Relations**: Integrates with permission profile entities
- **MongoDB Documents**: May store additional document attachments
- **Cross-Module Relations**: Links to users, teams, job titles across the system

### External Systems
- **Emergency Notifications**: Response data can trigger FCM push notifications
- **Reporting Systems**: Structured data supports safety compliance reporting
- **Audit Systems**: Complete trail supports regulatory compliance

## 📋 Technical Specifications

### Response Format Standards
- **Base Class Extension**: All responses extend appropriate base classes
- **Swagger Integration**: Full API documentation with @ApiProperty decorators
- **Null Safety**: Explicit nullable/required field definitions
- **Type Safety**: TypeScript interfaces ensure compile-time validation

### Performance Considerations
- **Efficient Queries**: UTC date fields optimized for database queries
- **Lazy Loading**: Permission profiles loaded separately to avoid N+1 queries
- **Caching**: Response objects suitable for Redis caching

### Security Considerations
- **Permission Filtering**: Only authorized responders included in responses
- **Data Sensitivity**: Personal information (phone numbers) properly marked
- **Audit Compliance**: Complete tracking for regulatory requirements

## 🚀 Reconstruction Guidelines

### Adding New Response Fields
1. **Extend Base Classes**: Always extend appropriate base response classes
2. **Add Swagger Documentation**: Include comprehensive @ApiProperty decorators
3. **Handle Nullability**: Explicitly define required/nullable properties
4. **Update Related DTOs**: Ensure consistency across request/response DTOs

### Modifying Permission Model
1. **Update Responder Classes**: Modify AttendanceAccidentResponder for new organization types
2. **Add New Profile Types**: Create new permission profile response classes
3. **Update Documentation**: Use GFM table generation for new enums
4. **Test Integration**: Verify with actual permission system

### Performance Optimization
1. **Response Caching**: Implement Redis caching for frequently accessed data
2. **Field Selection**: Add field selection support for large responses
3. **Pagination Enhancement**: Implement cursor-based pagination for large datasets
4. **Relation Optimization**: Use selective loading for complex relations

### Documentation Updates
1. **Swagger Enhancements**: Keep enum documentation current with GFM tables
2. **Code Comments**: Maintain Korean/English descriptions for domain terms
3. **Integration Docs**: Update API documentation for new endpoints
4. **Business Rules**: Document new safety compliance requirements

## 🔍 Domain Context

### Safety Management System
This component is part of the comprehensive safety management system within 현장통, handling:
- **Accident Documentation**: Formal recording of workplace incidents
- **Response Coordination**: Organizing appropriate response teams
- **Compliance Reporting**: Supporting regulatory safety requirements
- **Communication**: Facilitating communication between all parties

### Organizational Relationships
- **TongPlace (현장)**: Construction sites where accidents occur
- **Contractor (근로자)**: Individual workers involved in or responding to accidents
- **PartnerCompany (협력사)**: Subcontractor companies with response capabilities
- **Permission Profiles**: Define who can respond to different types of accidents

This response system ensures that workplace safety incidents are properly documented, responded to, and resolved with appropriate organizational oversight and regulatory compliance.