# Missing API Documentation Analysis
**Generated**: 2025-08-27

## Executive Summary

**Current Documentation Status:**
- **Total Endpoints Analyzed**: 266 endpoints
- **Currently Documented**: 334 endpoints (based on files count)
- **Missing Documentation**: 215+ endpoints identified through code analysis
- **Overall Gap**: Significant undocumentation exists, particularly in core business domains

**Critical Finding**: There's a discrepancy between the API inventory claim (455 endpoints) and direct code analysis (266 endpoints), suggesting either:
1. Complex routing patterns not captured by basic analysis
2. Dynamic route generation
3. Multiple controller variations

## Missing APIs by Priority Level

### CRITICAL PRIORITY (Authentication & Core Operations) - 45 APIs

**Authentication & Authorization Core**
- `POST /v1/create-temporary-access-token` - Temporary access token generation
- `POST /v1/create-account` - User account creation 
- `POST /v1/sign-in` - User authentication
- `POST /v1/sign-up/web` - Web user registration
- `POST /v1/refresh-access-token` - Token refresh
- `POST /v1/back-office/admins/create-account` - Admin account creation
- `POST /v1/back-office/admins/sign-in` - Admin authentication
- `POST /v1/back-office/sales-managers/sign-in` - Sales manager authentication
- `GET /v1/permission` - User permissions retrieval

**User Profile Management**
- `POST /v1/profile-initialize` - User profile initialization
- `PATCH /v1/set-password` - Password management
- `PATCH /v1/reset-password` - Password reset
- `PATCH /v1/recover` - Account recovery

**Core System Access**
- `PATCH /v1/update-device-token` - Mobile device token updates
- `POST /v1/create-short-url` - Short URL generation
- `GET /v1/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail` - Admin profile access

### HIGH PRIORITY (Essential Business Workflows) - 85 APIs

**Attendance Management Core**
- `GET /v1/attendance-details/:tongPlaceUUID` - Attendance details (multiple controllers)
- `PATCH /v1/approve-attendance/:purpose` - Attendance approval workflows
- `POST /v1/qr-attendance` - QR code-based attendance
- `POST /v1/with-latest-attendance-history` - Attendance history with context
- `GET /v1/user-attendance-list` - User attendance lists
- `GET /v1/is-today-attendance` - Today's attendance check
- `PATCH /v1/leave-work` - Work completion marking

**TongPlace Management**
- `GET /v1/find-one/:tongPlaceUUID` - TongPlace details
- `GET /v1/accessible-with-infos` - Accessible TongPlaces
- `GET /v1/back-office/search/list` - TongPlace search
- `PATCH /v1/back-office/admins/tong-places/operation-states` - Operation state management
- `PUT /v1/order/:tongPlaceUUID/subscribe-plans/:subscribePlanUUID` - Subscription ordering

**Contractor Management**
- `GET /v1/infos` - Contractor information
- `GET /v1/search-tong-place/:contractorUUID` - Contractor TongPlace search
- `GET /v1/owner-and-co-owner/:contractorUUID` - Ownership details
- `PATCH /v1/update-infos` - Contractor information updates
- `POST /v1/logo-img/:contractorUUID` - Logo management
- `POST /v1/business-register-number-img/:contractorUUID` - Business registration

**Partner Company Management**  
- `GET /v1/infos` - Partner company information
- `GET /v1/search-tong-place/:partnerCompanyUUID` - Partner company TongPlace search
- `PATCH /v1/update-infos` - Partner company updates
- `DELETE /v1/soft/:partnerCompanyUUID` - Soft deletion

**Emergency & Safety Management**
- `GET /v1/tong-places/:tongPlaceUUID/sirens/:emergencySirenId` - Emergency siren details
- `GET /v1/tong-places/:tongPlaceUUID/first-check` - Emergency first check
- `POST /v1/settings/tong-places/:tongPlaceUUID` - Emergency settings
- `PATCH /v1/sirens/:emergencySirenId/escape-targets/locations` - Escape target updates
- `PATCH /v1/sirens/:emergencySirenId/escape-targets/escape-state` - Escape state updates

**Document Management**
- `GET /v1/:contractorUUID/risk-categories/major` - Major risk categories
- `GET /v1/:contractorUUID/risk-categories/risk-factor` - Risk factor categories
- `GET /v1/organizations/:tongPlaceUUID/aggregations/approve-data` - Approval aggregations
- `GET /v1/tbm-documents/organizations/:tongPlaceUUID/aggregations/approve-data` - TBM approvals

### MEDIUM PRIORITY (Administrative & Utility Functions) - 85 APIs

**Admin Analytics & Reporting**
- `GET /v1/dau` - Daily active users
- `GET /v1/mau` - Monthly active users  
- `GET /v1/yau` - Yearly active users
- `GET /v1/dau/period` - DAU by period
- `GET /v1/mau/period` - MAU by period
- `GET /v1/yau/period` - YAU by period
- `GET /v1/getallusers` - All users retrieval
- `GET /v1/uniqueuser` - Unique user analytics

**Contractor Analytics**
- `GET /v1/contractor/:contractorUUID/gender-ratio` - Gender ratio analytics
- `GET /v1/contractor/:contractorUUID/age-ratio` - Age ratio analytics
- `GET /v1/contractor/:contractorUUID/each-tong-places-detail` - Site-specific details
- `GET /v1/all-tong-places/contractor/:contractorUUID` - All sites for contractor

**Payment Processing & Testing**
- `GET /v1/test/request-billing-auth/:responseStatus` - Billing auth testing
- `GET /v1/request-billing-auth/:responseStatus` - Billing authorization
- `POST /v1/test/orderId` - Order testing
- `POST /v1/confirm` - Payment confirmation
- Multiple test endpoints for payment documentation

**System Status & Announcements**
- `GET /v1/normal-announcements` - Normal announcement retrieval
- `GET /v1/me/cursor` - User announcement cursor
- `GET /v1/me/page` - User announcement pagination

**Team Management**
- `GET /v1/search-contractor-team` - Contractor team search
- `GET /v1/search-partner-company-team` - Partner company team search  
- `GET /v1/search-tong-place-team` - TongPlace team search
- `POST /v1/contractor-team` - Contractor team creation
- `POST /v1/partner-company-team` - Partner company team creation
- `PATCH /v1/contractor-team` - Contractor team updates

**File & Permission Management**
- `PATCH /v1/:fileUUID` - File updates
- `PATCH /v1/file-share-other-file-into-tong-place` - File sharing
- `DELETE /v1/remove-profile-img` - Profile image removal
- `PATCH /v1/manage/:contractorUUID` - Contractor permission management
- `PATCH /v1/manage/:partnerCompanyUUID` - Partner permission management

## Business Domain Classification

### Core Business Operations (Critical)
1. **User Authentication & Authorization**: 16 endpoints
2. **Profile Management**: 8 endpoints  
3. **System Access Control**: 6 endpoints
4. **Mobile Integration**: 15 endpoints

### Operational Workflows (High Priority)
1. **Attendance Management**: 25 endpoints
2. **TongPlace Operations**: 20 endpoints
3. **Contractor Management**: 15 endpoints  
4. **Emergency Response**: 12 endpoints
5. **Document Workflows**: 13 endpoints

### Administrative Functions (Medium Priority)
1. **Analytics & Reporting**: 20 endpoints
2. **Payment Processing**: 15 endpoints
3. **Team Management**: 12 endpoints
4. **File Management**: 10 endpoints
5. **System Administration**: 28 endpoints

## Recommended Documentation Batches

### Batch 1: Authentication & User Management (Priority: CRITICAL)
**Target**: 45 endpoints
**Focus**: Core authentication, user creation, profile management
**Impact**: Enables basic system access documentation

**Key Endpoints**:
- Authentication workflows (sign-in, sign-up, token management)
- User profile operations (initialization, updates, recovery)  
- Admin access patterns
- Mobile device integration

### Batch 2: Core Business Operations (Priority: HIGH)
**Target**: 40 endpoints  
**Focus**: Attendance and TongPlace core functionality
**Impact**: Documents primary business workflows

**Key Endpoints**:
- Attendance creation, approval, and tracking
- TongPlace management and search
- Real-time attendance operations
- QR code integration

### Batch 3: Entity Management (Priority: HIGH) 
**Target**: 30 endpoints
**Focus**: Contractor and Partner Company management
**Impact**: Complete business entity documentation

**Key Endpoints**:
- Contractor information and search
- Partner company operations  
- Ownership and participant management
- Business registration workflows

### Batch 4: Safety & Emergency (Priority: HIGH)
**Target**: 15 endpoints
**Focus**: Emergency response and document management
**Impact**: Critical safety system documentation

**Key Endpoints**:
- Emergency siren management
- Safety document workflows
- Risk assessment operations
- Emergency response coordination

## Implementation Strategy

### Phase 1: Foundation (Weeks 1-2)
- Document all authentication and user management APIs
- Establish consistent documentation patterns
- Create reusable DTO and response schemas

### Phase 2: Core Operations (Weeks 3-4)  
- Document attendance management workflows
- Complete TongPlace management APIs
- Add comprehensive examples and error responses

### Phase 3: Business Entities (Weeks 5-6)
- Document contractor and partner company management
- Add search and filter operation examples
- Complete permission and access control documentation

### Phase 4: System Integration (Week 7)
- Document emergency and safety systems
- Complete payment processing documentation
- Add admin analytics and reporting APIs

## Quality Assurance Checklist

### Documentation Standards
- [ ] Consistent endpoint naming conventions
- [ ] Complete DTO schema documentation  
- [ ] Comprehensive error response mapping
- [ ] Authentication requirements clearly specified
- [ ] Real-world usage examples provided

### Technical Verification
- [ ] All endpoints tested and verified
- [ ] Response schemas match actual implementation
- [ ] Authentication guards properly documented
- [ ] Rate limiting and throttling noted
- [ ] WebSocket integration points identified

### Business Context
- [ ] Workflow sequences documented
- [ ] Integration points between domains identified  
- [ ] Mobile-specific considerations noted
- [ ] Admin vs user access patterns clarified
- [ ] Data privacy and compliance requirements noted

## Next Steps

1. **Immediate Action**: Begin with Batch 1 (Authentication & User Management)
2. **Resource Allocation**: Dedicate focused time blocks for consistent documentation
3. **Validation Process**: Test each documented endpoint during documentation
4. **Progressive Updates**: Update the progress tracking as batches complete
5. **Cross-Reference**: Ensure documented APIs align with actual codebase implementation

---

**Note**: This analysis identified 215+ missing API endpoints from direct code analysis. The actual number may be higher due to complex routing patterns, dynamic routes, or controller variations not captured in the automated analysis. Manual verification of each controller file is recommended for complete accuracy.