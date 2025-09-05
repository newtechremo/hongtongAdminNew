# Contractor-Specific Construction Site Search

**Endpoint:** `GET /create-tong-places-transaction/contractor/search`

**Description:** Provides construction site search functionality specifically for contractors, enabling contractor organizations to discover project opportunities, search for collaboration opportunities, and find construction sites that match their capabilities and business focus through mobile applications.

## Business Context

This endpoint serves contractor organizations by providing a specialized search interface for construction projects, TongPlace opportunities, and business collaboration possibilities. It supports contractors in discovering new business opportunities and managing their project pipeline in the Korean construction market.

**Korean Market Context:**
- Supports Korean construction industry contractor classification systems
- Integrates with Korean construction license verification and business registration
- Enables discovery of projects matching contractor specializations and capabilities
- Facilitates contractor networking and subcontractor relationship building

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`) + Role-Based Access Control (`RoleGuard`)
- **Required Roles:** Contractor with roles: `OWNER`, `CO_OWNER`, `MANAGER`, `VIEWER`
- **Scope:** Contractor organization members can search for relevant business opportunities
- **Rate Limiting:** Standard throttling with contractor-specific access patterns

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Role-Based Access:**
- **OWNER**: Full contractor search access and business opportunity discovery
- **CO_OWNER**: Shared contractor privileges with project search capabilities
- **MANAGER**: Management-level project discovery and search
- **VIEWER**: Read-only access to contractor opportunity searches

## Request Specification

### HTTP Method
```http
GET /create-tong-places-transaction/contractor/search
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | number | No | Page number for pagination (default: 1) |
| `limit` | number | No | Number of results per page (default: 10, max: 100) |
| `contractorUUID` | string | Yes | Contractor UUID for which to search opportunities |
| `state` | string[] | No | Filter by TongPlace permission states |

### Request Example
```http
GET /create-tong-places-transaction/contractor/search?contractorUUID=123e4567-e89b-12d3-a456-426614174000&page=1&limit=20&state=APPROVED
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Validation Rules

- **contractorUUID**: Required, must be valid UUID v4 format
- **page**: Optional, positive integer (default: 1)
- **limit**: Optional, 1-100 range (default: 10)
- **state**: Optional array of permission states
- **User Authorization**: User must have contractor permissions for specified UUID

## Response Specification

### Success Response (200 OK)

```json
{
  "contractorOpportunities": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "tongPlace": {
        "uuid": "tong-place-uuid-123",
        "name": "서울 강남 아파트 건설현장",
        "address": "서울시 강남구 테헤란로 123",
        "latitude": 37.5665,
        "longitude": 126.9780,
        "constructionType": "아파트",
        "startDate": "2024-01-01",
        "endDate": "2024-12-31",
        "status": "ACTIVE",
        "projectScale": "대형",
        "estimatedBudget": 15000000000
      },
      "requesterInfo": {
        "type": "GENERAL_CONTRACTOR",
        "companyName": "한국종합건설 주식회사",
        "name": "박현장",
        "phone": "010-9876-5432",
        "businessRegisterNumber": "987-65-43210"
      },
      "opportunityDetails": {
        "requiredSpecialization": ["철근공사", "콘크리트공사", "안전관리"],
        "estimatedDuration": "8개월",
        "workerRequirement": 30,
        "equipmentNeeded": ["타워크레인", "콘크리트펌프카"],
        "contractType": "하도급 계약",
        "paymentTerms": "월 정산",
        "qualificationRequirements": [
          "건설업 면허 보유",
          "동종 공사 경력 5년 이상",
          "산업안전보건법 준수"
        ]
      },
      "matchScore": 85.6,
      "matchReasons": [
        "전문분야 일치 (철근공사)",
        "지역 근접성 (5.2km)",
        "유사 프로젝트 경험 보유"
      ],
      "state": "APPROVED",
      "applicationDeadline": "2024-09-15T23:59:59.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T12:00:00.000Z"
    }
  ],
  "contractorProfile": {
    "uuid": "contractor-uuid-456",
    "name": "대한건설 주식회사",
    "businessRegisterNumber": "123-45-67890",
    "specializations": ["철근공사", "토목공사", "건축공사"],
    "licenseTypes": ["일반건설업", "전문건설업"],
    "workforceSize": 150,
    "equipmentInventory": [
      "타워크레인 3대",
      "굴삭기 5대",
      "덤프트럭 8대"
    ],
    "completedProjects": 47,
    "currentActiveProjects": 3,
    "averageProjectValue": 2500000000,
    "safetyRating": "우수",
    "businessRegions": ["서울시", "경기도", "인천시"]
  },
  "searchStatistics": {
    "totalOpportunities": 156,
    "matchingSpecialization": 89,
    "nearbyProjects": 67,
    "urgentApplications": 12,
    "averageMatchScore": 72.3
  },
  "pagination": {
    "currentPage": 1,
    "totalPages": 16,
    "totalItems": 156,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "recommendations": {
    "highPriorityOpportunities": [
      {
        "tongPlaceUUID": "urgent-project-001",
        "tongPlaceName": "부산 해운대 오피스텔 건설",
        "urgencyLevel": "높음",
        "reason": "지원 마감 임박 (3일 남음)",
        "estimatedValue": 3200000000
      }
    ],
    "skillMatchOpportunities": [
      {
        "tongPlaceUUID": "skill-match-001",
        "tongPlaceName": "인천 송도 아파트 단지",
        "matchPercentage": 92.1,
        "reason": "전문분야 완벽 일치",
        "estimatedValue": 4500000000
      }
    ]
  }
}
```

### Response Schema

```typescript
interface ContractorSearchResponse {
  contractorOpportunities: ContractorOpportunity[];
  contractorProfile: ContractorProfile;
  searchStatistics: SearchStatistics;
  pagination: PaginationInfo;
  recommendations: ContractorRecommendations;
}

interface ContractorOpportunity {
  uuid: string;
  tongPlace: TongPlaceInfo;
  requesterInfo: RequesterInfo;
  opportunityDetails: OpportunityDetails;
  matchScore: number;
  matchReasons: string[];
  state: string;
  applicationDeadline: string;
  createdAt: string;
  updatedAt: string;
}

interface OpportunityDetails {
  requiredSpecialization: string[];
  estimatedDuration: string;
  workerRequirement: number;
  equipmentNeeded: string[];
  contractType: string;
  paymentTerms: string;
  qualificationRequirements: string[];
}

interface ContractorProfile {
  uuid: string;
  name: string;
  businessRegisterNumber: string;
  specializations: string[];
  licenseTypes: string[];
  workforceSize: number;
  equipmentInventory: string[];
  completedProjects: number;
  currentActiveProjects: number;
  averageProjectValue: number;
  safetyRating: string;
  businessRegions: string[];
}
```

### Error Responses

#### 400 Bad Request - Missing Contractor UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request contractorUUID is required.",
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid JWT
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Contractor Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden Insufficient contractor permissions",
  "error": "Forbidden"
}
```

#### 404 Not Found - Contractor Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found or no opportunities available",
  "error": "Not Found"
}
```

## Business Logic Flow

1. **Contractor Authentication & Authorization**
   - Validates JWT token authenticity and expiration
   - Verifies user has required contractor role permissions
   - Confirms contractorUUID parameter is provided and valid

2. **Contractor Profile Retrieval**
   - Retrieves contractor organization details and capabilities
   - Gathers contractor specializations, licenses, and equipment
   - Analyzes contractor's historical performance and current capacity

3. **Opportunity Search Execution**
   - Executes transactional search for construction site opportunities
   - Applies contractor-specific filtering based on specializations
   - Implements pagination for mobile performance optimization

4. **Match Score Calculation**
   - Analyzes compatibility between contractor capabilities and project requirements
   - Calculates match scores based on specialization, location, and experience
   - Generates match reasons and compatibility explanations

5. **Enhanced Response Assembly**
   - Enriches opportunities with detailed project information
   - Includes contractor profile context for decision-making
   - Adds recommendations for high-priority and high-match opportunities

## Mobile App Integration

### Android Contractor Search

```kotlin
class ContractorSearchService {
    suspend fun searchContractorOpportunities(
        contractorUUID: String,
        page: Int = 1,
        limit: Int = 20,
        states: List<String>? = null
    ): ContractorSearchResponse {
        
        val queryParams = buildMap {
            put("contractorUUID", contractorUUID)
            put("page", page.toString())
            put("limit", limit.toString())
            states?.forEach { state ->
                put("state", state)
            }
        }
        
        return apiService.searchContractorOpportunities(queryParams)
    }
    
    fun filterBySpecialization(
        opportunities: List<ContractorOpportunity>,
        specializations: List<String>
    ): List<ContractorOpportunity> {
        return opportunities.filter { opportunity ->
            opportunity.opportunityDetails.requiredSpecialization.any { required ->
                specializations.contains(required)
            }
        }.sortedByDescending { it.matchScore }
    }
}

// Usage in Activity
class ContractorOpportunitiesActivity : AppCompatActivity() {
    private fun loadOpportunities() {
        lifecycleScope.launch {
            try {
                val opportunities = contractorSearchService.searchContractorOpportunities(
                    contractorUUID = currentContractor.uuid,
                    page = 1,
                    limit = 20,
                    states = listOf("APPROVED", "ACTIVE")
                )
                
                updateUI(opportunities)
                displayRecommendations(opportunities.recommendations)
                
            } catch (e: Exception) {
                handleError(e)
            }
        }
    }
}
```

### iOS Contractor Search

```swift
class ContractorOpportunityManager {
    func searchOpportunities(
        contractorUUID: String,
        page: Int = 1,
        limit: Int = 20,
        states: [String]? = nil
    ) -> AnyPublisher<ContractorSearchResponse, Error> {
        
        var queryItems = [URLQueryItem]()
        queryItems.append(URLQueryItem(name: "contractorUUID", value: contractorUUID))
        queryItems.append(URLQueryItem(name: "page", value: "\(page)"))
        queryItems.append(URLQueryItem(name: "limit", value: "\(limit)"))
        
        states?.forEach { state in
            queryItems.append(URLQueryItem(name: "state", value: state))
        }
        
        return networkService.performRequest(
            endpoint: contractorSearchEndpoint,
            queryItems: queryItems
        )
        .decode(type: ContractorSearchResponse.self, decoder: JSONDecoder())
        .receive(on: DispatchQueue.main)
        .eraseToAnyPublisher()
    }
}

// SwiftUI View
struct ContractorOpportunitiesView: View {
    @StateObject private var opportunityManager = ContractorOpportunityManager()
    @State private var opportunities: ContractorSearchResponse?
    let contractorUUID: String
    
    var body: some View {
        NavigationView {
            List {
                if let opportunities = opportunities {
                    ForEach(opportunities.contractorOpportunities, id: \.uuid) { opportunity in
                        OpportunityCardView(opportunity: opportunity)
                    }
                }
            }
            .navigationTitle("프로젝트 기회")
            .onAppear(perform: loadOpportunities)
        }
    }
    
    private func loadOpportunities() {
        opportunityManager.searchOpportunities(contractorUUID: contractorUUID)
            .sink(
                receiveCompletion: handleCompletion,
                receiveValue: { self.opportunities = $0 }
            )
            .store(in: &cancellables)
    }
}
```

## Business Intelligence Features

### Korean Construction Market Integration

```typescript
interface KoreanConstructionMarketData {
  licenseVerification: {
    generalConstruction: "일반건설업";
    specializedConstruction: "전문건설업";
    architecturalConstruction: "건축공사업";
    civilEngineering: "토목공사업";
  };
  
  contractorClassification: {
    scaleRanking: "가, 나, 다, 라급";
    specialtyAreas: string[];
    regionalLicenses: string[];
  };
  
  paymentTerms: {
    monthlySettlement: "월 정산";
    progressPayment: "기성 정산";
    completionPayment: "준공 정산";
    retentionMoney: "보증금 (10%)";
  };
}
```

### Match Score Algorithm

- **Specialization Match**: 40% weight - Direct match between contractor specializations and project requirements
- **Geographic Proximity**: 25% weight - Distance between contractor base and project location
- **Experience Level**: 20% weight - Contractor's experience in similar project types
- **Capacity Availability**: 10% weight - Contractor's current workload and availability
- **Safety Record**: 5% weight - Contractor's safety rating and compliance history

## Performance Considerations

- **Contractor-Specific Caching**: Cache contractor profile and capabilities data
- **Match Score Optimization**: Pre-calculated match scores for frequently searched contractors
- **Geographic Indexing**: Spatial indexes for location-based opportunity matching
- **Real-Time Updates**: WebSocket notifications for new opportunities matching contractor profile

## Analytics & Business Intelligence

- **Opportunity Metrics**: Track opportunity discovery patterns and application rates
- **Match Effectiveness**: Monitor match score accuracy and contractor satisfaction
- **Market Trends**: Analyze construction market opportunities by region and specialization
- **Competitive Analysis**: Compare contractor positioning within market opportunities

---

**Related Endpoints:**
- `GET /contractors/infos` - Contractor profile management
- `GET /contractors/search-tong-place/{contractorUUID}` - Contractor-specific TongPlace search
- `GET /create-tong-places-transaction/app/search` - General mobile app search
- `POST /contractors/logo-img/{contractorUUID}` - Contractor branding

**Business Features:**
- Opportunity alert notifications
- Application deadline reminders
- Competitor analysis dashboard
- Market trend insights

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Business Intelligence:** Korean Construction Market Integration