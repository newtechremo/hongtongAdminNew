# User-Specific Construction Site Search

**Endpoint:** `GET /create-tong-places-transaction/user/search`

**Description:** Retrieves construction site transactions and projects specifically associated with the authenticated user, providing a personalized view of their construction site involvement, applications, and project history through mobile applications.

## Business Context

This endpoint serves authenticated users by providing a personalized dashboard of their construction site activities, applications, project participations, and transaction history. It enables users to track their involvement in the Korean construction ecosystem and manage their professional construction site engagements.

**Korean Market Context:**
- Supports Korean worker mobility patterns across construction sites
- Integrates with Korean labor law requirements for worker site registration
- Tracks user participation in Korean construction safety education programs
- Manages user compliance with Korean construction industry certifications

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`)
- **Scope:** User can only access their own construction site data
- **Rate Limiting:** Standard throttling with personalized access patterns

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Request Specification

### HTTP Method
```http
GET /create-tong-places-transaction/user/search
```

### No Query Parameters Required

This endpoint automatically uses the authenticated user's UUID from the JWT token to retrieve their personalized construction site data.

### Request Example
```http
GET /create-tong-places-transaction/user/search
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Response Specification

### Success Response (200 OK)

```json
{
  "userTransactions": [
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
        "status": "ACTIVE"
      },
      "contractor": {
        "uuid": "contractor-uuid-456",
        "name": "대한건설 주식회사",
        "businessRegisterNumber": "123-45-67890",
        "logoImg": "https://hongtong.s3.amazonaws.com/logos/contractor.png",
        "contactPerson": "김현장",
        "contactPhone": "010-9876-5432"
      },
      "userRole": "WORKER",
      "participationStatus": "ACTIVE",
      "applicationDate": "2024-01-01T00:00:00.000Z",
      "approvalDate": "2024-01-02T09:00:00.000Z",
      "expectedStartDate": "2024-01-15T08:00:00.000Z",
      "actualStartDate": "2024-01-15T08:30:00.000Z",
      "workingDays": 45,
      "attendanceRecord": {
        "totalDays": 45,
        "presentDays": 43,
        "absentDays": 2,
        "attendanceRate": 95.6
      },
      "safetyEducation": {
        "completed": true,
        "completionDate": "2024-01-10T10:00:00.000Z",
        "certificateNumber": "SE-2024-001234",
        "validUntil": "2025-01-10T10:00:00.000Z"
      },
      "currentStatus": "WORKING",
      "lastActivity": "2024-08-28T08:30:00.000Z"
    }
  ],
  "userProfile": {
    "uuid": "user-uuid-789",
    "name": "이근로",
    "phone": "010-1234-5678",
    "specializations": ["철근 작업", "콘크리트 작업"],
    "experienceYears": 8,
    "certifications": [
      {
        "name": "건설업 기초안전보건교육",
        "number": "CERT-2023-5678",
        "validUntil": "2025-12-31"
      }
    ],
    "preferredRegions": ["서울시", "경기도"],
    "availabilityStatus": "AVAILABLE"
  },
  "statistics": {
    "totalProjectsParticipated": 12,
    "activeProjects": 1,
    "completedProjects": 11,
    "totalWorkingDays": 456,
    "averageAttendanceRate": 94.2,
    "safetyRecord": {
      "incidents": 0,
      "lastSafetyEducation": "2024-01-10T10:00:00.000Z",
      "safetyRating": "EXCELLENT"
    }
  },
  "recommendations": [
    {
      "tongPlaceUUID": "recommended-site-001",
      "tongPlaceName": "인천 송도 오피스 건설현장",
      "matchReason": "사용자 전문분야 일치 (철근 작업)",
      "expectedDuration": "3개월",
      "estimatedPay": 3500000,
      "distance": "15.2km"
    }
  ]
}
```

### Response Schema

```typescript
interface UserSpecificSearchResponse {
  userTransactions: UserTransaction[];
  userProfile: UserProfile;
  statistics: UserStatistics;
  recommendations: SiteRecommendation[];
}

interface UserTransaction {
  uuid: string;
  tongPlace: TongPlaceInfo;
  contractor: ContractorInfo;
  userRole: string;
  participationStatus: string;
  applicationDate: string;
  approvalDate: string;
  expectedStartDate: string;
  actualStartDate: string;
  workingDays: number;
  attendanceRecord: AttendanceRecord;
  safetyEducation: SafetyEducationInfo;
  currentStatus: string;
  lastActivity: string;
}

interface UserProfile {
  uuid: string;
  name: string;
  phone: string;
  specializations: string[];
  experienceYears: number;
  certifications: CertificationInfo[];
  preferredRegions: string[];
  availabilityStatus: string;
}

interface UserStatistics {
  totalProjectsParticipated: number;
  activeProjects: number;
  completedProjects: number;
  totalWorkingDays: number;
  averageAttendanceRate: number;
  safetyRecord: SafetyRecord;
}

interface SiteRecommendation {
  tongPlaceUUID: string;
  tongPlaceName: string;
  matchReason: string;
  expectedDuration: string;
  estimatedPay: number;
  distance: string;
}
```

### Error Responses

#### 401 Unauthorized - Invalid JWT
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 404 Not Found - User Not Found
```json
{
  "statusCode": 404,
  "message": "User not found or no construction site data available",
  "error": "Not Found"
}
```

#### 503 Service Unavailable - System Maintenance
```json
{
  "statusCode": 503,
  "message": "User search service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

1. **User Authentication**
   - Validates JWT token authenticity and expiration
   - Extracts user UUID from decoded token
   - Verifies system health status

2. **User Data Retrieval**
   - Finds CreateTongPlaceTransaction records associated with user
   - Retrieves user's construction site participation history
   - Gathers contractor information for each transaction

3. **Enhanced Data Processing**
   - Calculates user statistics and performance metrics
   - Processes attendance records and safety education status
   - Determines current participation status across projects

4. **Profile Enhancement**
   - Builds comprehensive user profile with specializations
   - Includes certification and safety education history
   - Adds preferred regions and availability status

5. **Recommendation Engine**
   - Analyzes user skills and preferences
   - Matches with available construction site opportunities
   - Calculates distance and compatibility scores

6. **Response Assembly**
   - Combines transaction history, profile, and statistics
   - Adds personalized recommendations
   - Optimizes data for mobile consumption

## Mobile App Integration

### Android Personal Dashboard

```kotlin
class UserConstructionDashboard {
    suspend fun loadUserConstructionData(): UserSpecificSearchResponse {
        return try {
            val response = apiService.getUserConstructionSearch()
            processUserData(response)
        } catch (e: Exception) {
            handleError(e)
            throw e
        }
    }
    
    private fun processUserData(response: UserSpecificSearchResponse) {
        // Update active projects
        updateActiveProjectsUI(response.userTransactions.filter { 
            it.participationStatus == "ACTIVE" 
        })
        
        // Update statistics dashboard
        updateStatisticsUI(response.statistics)
        
        // Show recommendations
        displayRecommendations(response.recommendations)
    }
}

// Usage in Fragment
class UserDashboardFragment : Fragment() {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        
        dashboard.loadUserConstructionData()
            .observe(this) { result ->
                when (result) {
                    is Success -> {
                        binding.apply {
                            setupActiveProjects(result.data.userTransactions)
                            displayUserStats(result.data.statistics)
                            showRecommendations(result.data.recommendations)
                        }
                    }
                    is Error -> handleError(result.error)
                }
            }
    }
}
```

### iOS Personal Dashboard

```swift
class UserConstructionDashboardManager {
    func loadUserConstructionData() -> AnyPublisher<UserSpecificSearchResponse, Error> {
        return networkService.performRequest(endpoint: userSearchEndpoint)
            .decode(type: UserSpecificSearchResponse.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .eraseToAnyPublisher()
    }
}

// SwiftUI View
struct UserDashboardView: View {
    @StateObject private var dashboardManager = UserConstructionDashboardManager()
    @State private var userData: UserSpecificSearchResponse?
    
    var body: some View {
        ScrollView {
            LazyVStack(spacing: 16) {
                if let userData = userData {
                    ActiveProjectsSection(transactions: userData.userTransactions)
                    StatisticsSection(statistics: userData.statistics)
                    RecommendationsSection(recommendations: userData.recommendations)
                }
            }
        }
        .onAppear {
            loadUserData()
        }
    }
    
    private func loadUserData() {
        dashboardManager.loadUserConstructionData()
            .sink(
                receiveCompletion: { completion in
                    if case .failure(let error) = completion {
                        handleError(error)
                    }
                },
                receiveValue: { data in
                    self.userData = data
                }
            )
            .store(in: &cancellables)
    }
}
```

## Personal Data Management Features

### Korean Labor Compliance

```typescript
interface KoreanLaborCompliance {
  safetyEducation: {
    basicRequired: boolean;
    renewalPeriod: "1년";
    certificationBody: "한국산업안전보건공단";
  };
  
  workingTimeTracking: {
    maxHoursPerDay: 8;
    maxHoursPerWeek: 40;
    overtimeLimit: 12;
    mandatoryRest: "주 1회";
  };
  
  socialInsurance: {
    nationalPension: boolean;
    healthInsurance: boolean;
    employmentInsurance: boolean;
    workersCompensation: boolean;
  };
}
```

### Performance Metrics

- **Attendance Tracking**: Real-time attendance rate calculation
- **Safety Record**: Incident tracking and safety education compliance
- **Skill Development**: Progression tracking in specialized construction skills
- **Project History**: Comprehensive record of construction site participation

## Privacy & Data Security

### Personal Data Protection

- **Data Minimization**: Only essential user data is processed and stored
- **Consent Management**: User consent for data processing and sharing
- **Right to Erasure**: User can request deletion of personal construction data
- **Data Portability**: User can export their construction site history

### Security Measures

- **Encrypted Storage**: All personal data encrypted at rest
- **Secure Transmission**: HTTPS/TLS for all data transmission
- **Access Logging**: Complete audit trail of personal data access
- **Regular Security Audits**: Periodic security assessments

## Performance Considerations

- **Personalized Caching**: Cache user-specific data for faster access
- **Incremental Updates**: Only fetch changed data since last access
- **Mobile Optimization**: Compressed data for mobile network efficiency
- **Background Sync**: Sync user data when app is in background

## Analytics & Insights

- **User Engagement**: Track user interaction with construction site data
- **Career Progression**: Monitor user skill development and project advancement
- **Regional Preferences**: Analyze user location and project preferences
- **Safety Compliance**: Track user compliance with safety requirements

---

**Related Endpoints:**
- `GET /create-tong-places-transaction/app/search` - General mobile app search
- `GET /create-tong-places-transaction/contractor/search` - Contractor-specific search
- `GET /profiles/me` - User profile management
- `GET /tong-place-attendances/user-attendance-list` - User attendance history

**Mobile Features:**
- Personal construction site timeline
- Achievement badges for safety and attendance
- Career progression tracking
- Personalized job recommendations

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Privacy Compliance:** GDPR, Korean Personal Information Protection Act