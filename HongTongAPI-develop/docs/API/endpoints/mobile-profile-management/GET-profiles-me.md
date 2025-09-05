# Get Current User Profile (Mobile-Optimized)

**Endpoint:** `GET /profiles/me`

**Description:** Retrieves the authenticated user's comprehensive profile information optimized for mobile applications, including personal details, safety certifications, file attachments, and construction site preferences. Designed for mobile user experience with optimized data structures and image handling.

## Business Context

This endpoint provides mobile applications with complete user profile data, enabling personalized user experiences, construction site matching, and compliance tracking. It serves as the foundation for mobile user identity management and professional construction worker profile display.

**Korean Market Context:**
- Supports Korean construction worker identification and certification systems
- Integrates with Korean safety education and certification requirements
- Manages Korean mobile phone-based identity verification
- Handles Korean construction industry professional classifications

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`)
- **Scope:** User can only access their own profile information
- **Rate Limiting:** Standard throttling with profile-specific optimizations

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Request Specification

### HTTP Method
```http
GET /profiles/me
```

### No Query Parameters Required

The endpoint automatically retrieves profile information for the authenticated user based on the JWT token.

### Request Example
```http
GET /profiles/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Response Specification

### Success Response (200 OK)

```json
{
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "name": "김철수",
    "phone": "010-1234-5678",
    "email": "chulsoo.kim@example.com",
    "deviceToken": "fGjK8_4rR9G:APA91bF...",
    "appleDeviceToken": null,
    "webDeviceToken": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-08-28T12:00:00.000Z",
    "lastLoginAt": "2024-08-28T08:30:00.000Z",
    "isActive": true
  },
  "profile": {
    "uuid": "profile-uuid-789",
    "profileImg": {
      "original": "https://hongtong.s3.amazonaws.com/profiles/original/image.jpg",
      "mobile": "https://hongtong.s3.amazonaws.com/profiles/mobile/image_300x300.webp",
      "thumbnail": "https://hongtong.s3.amazonaws.com/profiles/thumb/image_100x100.webp"
    },
    "personalInfo": {
      "birth": "1990-01-15T00:00:00.000Z",
      "age": 34,
      "gender": "MALE",
      "nationality": "한국",
      "address": {
        "full": "서울시 강남구 역삼동 123-45",
        "city": "서울시",
        "district": "강남구",
        "neighborhood": "역삼동",
        "zipCode": "06234"
      }
    },
    "professionalInfo": {
      "job": "현장관리자",
      "jobCategory": "건설업",
      "experienceYears": 8,
      "specializations": ["철근공사", "안전관리", "품질관리"],
      "certifications": [
        {
          "name": "건설업기초안전보건교육",
          "issuer": "한국산업안전보건공단",
          "number": "CERT-2024-001234",
          "issueDate": "2024-01-15T00:00:00.000Z",
          "expiryDate": "2025-01-15T00:00:00.000Z",
          "isValid": true
        }
      ],
      "licenses": [
        {
          "type": "건설기계조종사면허",
          "category": "굴삭기",
          "number": "LIC-2023-567890",
          "issueDate": "2023-06-01T00:00:00.000Z",
          "expiryDate": "2028-06-01T00:00:00.000Z"
        }
      ]
    },
    "contactInfo": {
      "phoneSecond": "010-9876-5432",
      "emergencyContact": {
        "name": "김영희",
        "relationship": "배우자",
        "phone": "010-5555-1234"
      },
      "preferredContactTime": "09:00-18:00",
      "contactMethod": "전화"
    },
    "preferences": {
      "workRegions": ["서울시", "경기도"],
      "workTypes": ["아파트건설", "오피스건설"],
      "availabilityStatus": "근무가능",
      "desiredSalary": {
        "min": 3000000,
        "max": 4500000,
        "currency": "KRW",
        "period": "월급"
      },
      "workingConditions": {
        "maxTravelDistance": 30,
        "nightShiftAvailable": false,
        "weekendWorkAvailable": true,
        "overtimeAvailable": true
      }
    }
  },
  "fileList": [
    {
      "uuid": "file-uuid-001",
      "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
      "displayName": "기초안전보건교육이수증",
      "originalName": "safety_certificate.pdf",
      "fileSize": 2048000,
      "mimeType": "application/pdf",
      "uploadDate": "2024-01-15T10:00:00.000Z",
      "thumbnailUrl": "https://hongtong.s3.amazonaws.com/files/thumbs/cert_thumb.jpg",
      "downloadUrl": "https://hongtong.s3.amazonaws.com/files/safety_certificate.pdf",
      "isVerified": true,
      "verificationDate": "2024-01-16T09:00:00.000Z"
    },
    {
      "uuid": "file-uuid-002",
      "type": "OTHER_FILE",
      "displayName": "경력증명서",
      "originalName": "experience_certificate.pdf",
      "fileSize": 1536000,
      "mimeType": "application/pdf",
      "uploadDate": "2024-02-01T14:30:00.000Z",
      "thumbnailUrl": "https://hongtong.s3.amazonaws.com/files/thumbs/exp_thumb.jpg",
      "downloadUrl": "https://hongtong.s3.amazonaws.com/files/experience_certificate.pdf",
      "isVerified": false,
      "verificationDate": null
    }
  ],
  "statistics": {
    "profileCompleteness": 85.6,
    "totalProjects": 12,
    "activeProjects": 1,
    "safetyScore": 95.2,
    "attendanceRate": 94.8,
    "lastActivityDate": "2024-08-28T08:30:00.000Z"
  },
  "mobileOptimization": {
    "profileImageLoaded": true,
    "certificatesOptimized": true,
    "offlineDataCached": true,
    "lastSyncDate": "2024-08-28T12:00:00.000Z"
  }
}
```

### Response Schema

```typescript
interface MobileUserProfileResponse {
  user: UserBasicInfo;
  profile: UserProfile;
  fileList: UserFile[];
  statistics: ProfileStatistics;
  mobileOptimization: MobileOptimizationInfo;
}

interface UserBasicInfo {
  uuid: string;
  name: string;
  phone: string;
  email: string;
  deviceToken: string;
  appleDeviceToken: string;
  webDeviceToken: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
  isActive: boolean;
}

interface UserProfile {
  uuid: string;
  profileImg: ProfileImageUrls;
  personalInfo: PersonalInfo;
  professionalInfo: ProfessionalInfo;
  contactInfo: ContactInfo;
  preferences: UserPreferences;
}

interface ProfileImageUrls {
  original: string;
  mobile: string;      // 300x300 WebP optimized for mobile
  thumbnail: string;   // 100x100 WebP optimized for thumbnails
}

interface UserFile {
  uuid: string;
  type: string;
  displayName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  uploadDate: string;
  thumbnailUrl: string;
  downloadUrl: string;
  isVerified: boolean;
  verificationDate: string;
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

#### 404 Not Found - Profile Not Found
```json
{
  "statusCode": 404,
  "message": "User profile not found",
  "error": "Not Found"
}
```

#### 503 Service Unavailable - System Maintenance
```json
{
  "statusCode": 503,
  "message": "Profile service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

1. **User Authentication**
   - Validates JWT token authenticity and expiration
   - Extracts user UUID from decoded token
   - Verifies system health status

2. **Profile Data Retrieval**
   - Retrieves user profile information from database
   - Gathers associated file attachments and certifications
   - Calculates profile completeness and statistics

3. **File Filtering & Optimization**
   - Filters files to show only relevant certificates and documents
   - Applies mobile-specific image optimization
   - Generates optimized download URLs for mobile consumption

4. **Mobile-Specific Processing**
   - Creates multiple image size variants for different mobile use cases
   - Optimizes file metadata for mobile display
   - Includes offline caching information

5. **Statistics Calculation**
   - Calculates profile completeness percentage
   - Generates safety and attendance scores
   - Includes project participation statistics

6. **Response Assembly**
   - Combines user data, profile information, and statistics
   - Optimizes response structure for mobile consumption
   - Includes mobile-specific optimization metadata

## Mobile App Integration

### Android Profile Management

```kotlin
class UserProfileManager {
    suspend fun loadUserProfile(): MobileUserProfileResponse {
        return try {
            val response = apiService.getUserProfile()
            processProfileData(response)
        } catch (e: Exception) {
            handleProfileError(e)
            throw e
        }
    }
    
    private fun processProfileData(profile: MobileUserProfileResponse): MobileUserProfileResponse {
        // Cache profile images for offline use
        cacheProfileImages(profile.profile.profileImg)
        
        // Cache certificates and important files
        cacheCertificates(profile.fileList)
        
        // Update local profile statistics
        updateLocalStatistics(profile.statistics)
        
        return profile
    }
    
    private fun cacheProfileImages(imageUrls: ProfileImageUrls) {
        GlobalScope.launch {
            // Download and cache mobile-optimized images
            imageCache.cacheImage(imageUrls.mobile, "profile_mobile")
            imageCache.cacheImage(imageUrls.thumbnail, "profile_thumb")
        }
    }
}

// Usage in Fragment
class UserProfileFragment : Fragment() {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        
        profileManager.loadUserProfile()
            .observe(this) { result ->
                when (result) {
                    is Success -> {
                        binding.apply {
                            displayUserInfo(result.data.user)
                            setupProfileImage(result.data.profile.profileImg)
                            displayCertifications(result.data.fileList)
                            updateStatistics(result.data.statistics)
                        }
                    }
                    is Error -> handleError(result.error)
                }
            }
    }
}
```

### iOS Profile Management

```swift
class UserProfileManager: ObservableObject {
    @Published var userProfile: MobileUserProfileResponse?
    @Published var isLoading = false
    @Published var errorMessage: String?
    
    func loadUserProfile() {
        isLoading = true
        
        networkService.performRequest(endpoint: profileEndpoint)
            .decode(type: MobileUserProfileResponse.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .sink(
                receiveCompletion: { completion in
                    self.isLoading = false
                    if case .failure(let error) = completion {
                        self.errorMessage = error.localizedDescription
                    }
                },
                receiveValue: { profile in
                    self.userProfile = profile
                    self.cacheProfileData(profile)
                }
            )
            .store(in: &cancellables)
    }
    
    private func cacheProfileData(_ profile: MobileUserProfileResponse) {
        // Cache profile images locally
        imageCache.cache(url: profile.profile.profileImg.mobile, key: "profile_mobile")
        imageCache.cache(url: profile.profile.profileImg.thumbnail, key: "profile_thumb")
        
        // Cache important certificates offline
        profile.fileList.forEach { file in
            if file.type == "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE" {
                fileCache.cache(url: file.thumbnailUrl, key: "cert_\(file.uuid)")
            }
        }
    }
}

// SwiftUI View
struct UserProfileView: View {
    @StateObject private var profileManager = UserProfileManager()
    
    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 16) {
                if let profile = profileManager.userProfile {
                    ProfileHeaderView(user: profile.user, profileImg: profile.profile.profileImg)
                    PersonalInfoSection(personalInfo: profile.profile.personalInfo)
                    ProfessionalInfoSection(professionalInfo: profile.profile.professionalInfo)
                    CertificationsSection(certificates: profile.fileList)
                    StatisticsSection(statistics: profile.statistics)
                } else if profileManager.isLoading {
                    ProfileLoadingView()
                }
            }
            .padding()
        }
        .onAppear {
            profileManager.loadUserProfile()
        }
        .refreshable {
            profileManager.loadUserProfile()
        }
    }
}
```

## Mobile UX Optimization Features

### Image Optimization Strategy

```typescript
interface MobileImageOptimization {
  formats: {
    webp: "Primary format for modern mobile browsers";
    jpg: "Fallback format for older devices";
  };
  
  sizes: {
    original: "Full resolution for detailed viewing";
    mobile: "300x300 for profile display";
    thumbnail: "100x100 for lists and quick preview";
  };
  
  caching: {
    strategy: "aggressive";
    duration: "7 days";
    offlineAccess: true;
  };
}
```

### Offline Profile Features

- **Profile Caching**: Complete profile data cached for 24 hours
- **Image Caching**: Profile images and certificate thumbnails cached locally
- **Sync Status**: Indicates when profile was last synchronized
- **Offline Indicators**: Shows which data is available offline

## Korean Construction Industry Integration

### Safety Certification Management

```typescript
interface KoreanSafetyCertifications {
  basicSafetyEducation: {
    name: "건설업기초안전보건교육";
    duration: "4시간";
    renewalPeriod: "2년";
    mandatoryFor: "모든 건설근로자";
  };
  
  specializedTraining: {
    craneOperation: "크레인 조종사 면허";
    excavatorOperation: "굴삭기 조종사 면허";
    welding: "용접 기능사";
    electricalWork: "전기 기능사";
  };
  
  complianceTracking: {
    expirationAlerts: "만료 30일 전 알림";
    renewalReminders: "갱신 필요시 푸시 알림";
    employerNotification: "고용주 공유 기능";
  };
}
```

## Performance Considerations

- **Mobile Image Optimization**: WebP format with multiple size variants
- **Lazy Loading**: Large files and certificates loaded on demand
- **Caching Strategy**: Aggressive caching for frequently accessed profile data
- **Network Optimization**: Compressed responses for mobile bandwidth

## Privacy & Security

### Personal Data Protection

- **Data Minimization**: Only essential profile data exposed to mobile apps
- **Secure Storage**: Sensitive data encrypted both in transit and at rest
- **Access Control**: User can control what profile information is visible
- **Audit Logging**: Complete log of profile access and modifications

### Mobile Security Features

- **Biometric Authentication**: Support for fingerprint and face recognition
- **PIN Protection**: Additional PIN layer for sensitive profile operations
- **Auto-Logout**: Automatic logout after inactivity period
- **Secure Image Caching**: Encrypted local storage for profile images

---

**Related Endpoints:**
- `PATCH /profiles` - Update user profile information
- `POST /profiles/basic-safety-and-health-training-certificate` - Add safety certifications
- `DELETE /profiles/remove-profile-img` - Remove profile image
- `PATCH /profiles/file-share-other-file-into-tong-place` - Share profile files

**Mobile Features:**
- Profile completion progress tracking
- Quick profile editing from mobile
- Certificate expiration notifications
- Profile sharing with employers

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Mobile Optimization:** Images, Caching, Offline Support