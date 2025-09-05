# Mobile File Sharing to Construction Sites

**Endpoint:** `PATCH /profiles/file-share-other-file-into-tong-place`

**Description:** Enables mobile users to share personal files, certificates, and documents with multiple construction sites (TongPlaces) simultaneously. This endpoint facilitates document sharing workflow for construction site compliance, certification verification, and administrative requirements through mobile applications.

## Business Context

This endpoint supports the mobile-first approach to construction site document management, enabling workers to share their certifications, licenses, and personal documents with construction sites they're associated with. It streamlines the document verification process and supports compliance requirements in the Korean construction industry.

**Korean Market Context:**
- Supports Korean construction site document compliance requirements
- Enables sharing of Korean safety certifications and professional licenses
- Facilitates Korean construction industry worker mobility and documentation
- Manages Korean construction site file permission and access control systems

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`)
- **Scope:** User can share their own files with construction sites where they have appropriate permissions
- **Rate Limiting:** Standard throttling with file sharing limitations

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Request Specification

### HTTP Method
```http
PATCH /profiles/file-share-other-file-into-tong-place
```

### Request Body Schema

```typescript
interface FileShareRequest {
  userUUID: string;              // User UUID (must match authenticated user)
  fileUUID: string;              // UUID of file to share
  tongPlaceUUIDList: string[];   // List of construction site UUIDs to share with
}
```

### Request Body Example

```json
{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "fileUUID": "file-uuid-789",
  "tongPlaceUUIDList": [
    "tong-place-uuid-001",
    "tong-place-uuid-002", 
    "tong-place-uuid-003"
  ]
}
```

### Validation Rules

- **userUUID**: Required, must be valid UUID v4 format and match authenticated user
- **fileUUID**: Required, must be valid UUID v4 format for an existing user file
- **tongPlaceUUIDList**: Required array, each element must be valid UUID v4 format
- **File Ownership**: User must own the file being shared
- **Site Permissions**: User must have appropriate permissions for each target construction site

### Request Example

```http
PATCH /profiles/file-share-other-file-into-tong-place
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "userUUID": "123e4567-e89b-12d3-a456-426614174000",
  "fileUUID": "cert-file-uuid-456",
  "tongPlaceUUIDList": [
    "gangnam-construction-001",
    "songdo-office-project-002",
    "busan-apartment-003"
  ]
}
```

## Response Specification

### Success Response (200 OK)

```json
{
  "sharedFile": {
    "uuid": "cert-file-uuid-456",
    "originalName": "safety_certificate.pdf",
    "displayName": "기초안전보건교육이수증",
    "fileType": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
    "fileSize": 2048000,
    "mimeType": "application/pdf",
    "uploadDate": "2024-01-15T10:00:00.000Z",
    "isVerified": true,
    "verificationDate": "2024-01-16T09:00:00.000Z"
  },
  "sharingResults": [
    {
      "tongPlaceUUID": "gangnam-construction-001",
      "tongPlaceName": "강남 아파트 건설현장",
      "sharingStatus": "SUCCESS",
      "shareFileUUID": "share-file-001",
      "sharedAt": "2024-08-28T12:00:00.000Z",
      "message": "파일이 성공적으로 공유되었습니다.",
      "accessLevel": "READ_ONLY",
      "expirationDate": null
    },
    {
      "tongPlaceUUID": "songdo-office-project-002",
      "tongPlaceName": "송도 오피스 건설현장",
      "sharingStatus": "SUCCESS",
      "shareFileUUID": "share-file-002",
      "sharedAt": "2024-08-28T12:00:00.000Z",
      "message": "파일이 성공적으로 공유되었습니다.",
      "accessLevel": "READ_ONLY",
      "expirationDate": null
    },
    {
      "tongPlaceUUID": "busan-apartment-003",
      "tongPlaceName": "부산 아파트 단지",
      "sharingStatus": "FAILED",
      "shareFileUUID": null,
      "sharedAt": null,
      "message": "현장 파일 한도 초과 (최대 10개)",
      "accessLevel": null,
      "expirationDate": null,
      "errorCode": "FILE_LIMIT_EXCEEDED"
    }
  ],
  "sharingSummary": {
    "totalRequested": 3,
    "successfulShares": 2,
    "failedShares": 1,
    "totalSitesWithFile": 5,
    "fileAccessGranted": true,
    "sharingCompletedAt": "2024-08-28T12:00:01.000Z"
  },
  "userPermissions": {
    "canShareMoreFiles": true,
    "remainingFileShares": 15,
    "maxFilesPerSite": 10,
    "sharedFilesThisMonth": 8,
    "monthlyShareLimit": 50
  },
  "mobileOptimization": {
    "thumbnailsGenerated": true,
    "offlineAccessEnabled": false,
    "syncStatus": "COMPLETED",
    "lastSyncDate": "2024-08-28T12:00:01.000Z"
  }
}
```

### Response Schema

```typescript
interface FileShareResponse {
  sharedFile: SharedFileInfo;
  sharingResults: SharingResult[];
  sharingSummary: SharingSummary;
  userPermissions: UserPermissions;
  mobileOptimization: MobileOptimizationInfo;
}

interface SharedFileInfo {
  uuid: string;
  originalName: string;
  displayName: string;
  fileType: string;
  fileSize: number;
  mimeType: string;
  uploadDate: string;
  isVerified: boolean;
  verificationDate: string;
}

interface SharingResult {
  tongPlaceUUID: string;
  tongPlaceName: string;
  sharingStatus: "SUCCESS" | "FAILED" | "ALREADY_EXISTS";
  shareFileUUID: string;
  sharedAt: string;
  message: string;
  accessLevel: "READ_ONLY" | "FULL_ACCESS";
  expirationDate: string;
  errorCode?: string;
}

interface SharingSummary {
  totalRequested: number;
  successfulShares: number;
  failedShares: number;
  totalSitesWithFile: number;
  fileAccessGranted: boolean;
  sharingCompletedAt: string;
}

interface UserPermissions {
  canShareMoreFiles: boolean;
  remainingFileShares: number;
  maxFilesPerSite: number;
  sharedFilesThisMonth: number;
  monthlyShareLimit: number;
}
```

### Error Responses

#### 400 Bad Request - Invalid Request Data
```json
{
  "statusCode": 400,
  "message": "Bad Request Invalid tongPlaceUUIDList format",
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

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden Insufficient permissions to share file with specified construction sites",
  "error": "Forbidden"
}
```

#### 404 Not Found - File or Site Not Found
```json
{
  "statusCode": 404,
  "message": "File not found or user does not have access to specified file",
  "error": "Not Found"
}
```

#### 429 Too Many Requests - Sharing Limit Exceeded
```json
{
  "statusCode": 429,
  "message": "Monthly file sharing limit exceeded (50 shares per month)",
  "error": "Too Many Requests"
}
```

## Business Logic Flow

1. **Authentication & Validation**
   - Validates JWT token authenticity and expiration
   - Verifies userUUID matches authenticated user
   - Validates fileUUID exists and belongs to user

2. **Permission Verification**
   - Checks user's file sharing permissions and monthly limits
   - Verifies user has access to each target construction site
   - Validates TongPlace permission profiles for each site

3. **File Sharing Processing**
   - Iterates through each TongPlace in the sharing list
   - Checks if file already exists at each construction site
   - Verifies construction site file limits (max 10 files per site)

4. **Share File Creation**
   - Creates TongPlaceOtherFile records for successful shares
   - Sets appropriate access permissions (READ_ONLY by default)
   - Generates unique share file UUIDs for tracking

5. **Error Handling & Reporting**
   - Handles individual site sharing failures gracefully
   - Records specific error reasons for failed shares
   - Continues processing remaining sites even if some fail

6. **Response Assembly**
   - Compiles sharing results for each construction site
   - Calculates sharing statistics and user permission updates
   - Includes mobile optimization metadata

## Mobile App Integration

### Android File Sharing

```kotlin
class FileShareManager {
    suspend fun shareFileToConstructionSites(
        fileUUID: String,
        tongPlaceUUIDs: List<String>
    ): FileShareResponse {
        
        val request = FileShareRequest(
            userUUID = currentUser.uuid,
            fileUUID = fileUUID,
            tongPlaceUUIDList = tongPlaceUUIDs
        )
        
        return try {
            val response = apiService.shareFileToSites(request)
            processShareResults(response)
        } catch (e: Exception) {
            handleShareError(e)
            throw e
        }
    }
    
    private fun processShareResults(response: FileShareResponse): FileShareResponse {
        // Update local file sharing cache
        updateLocalShareCache(response.sharedFile, response.sharingResults)
        
        // Track successful shares for offline access
        response.sharingResults.filter { it.sharingStatus == "SUCCESS" }.forEach { result ->
            cacheSharedFileAccess(response.sharedFile.uuid, result.tongPlaceUUID)
        }
        
        // Update user permission limits locally
        updateUserSharingLimits(response.userPermissions)
        
        return response
    }
}

// Usage in Activity
class FileManagementActivity : AppCompatActivity() {
    private fun shareFileWithSelectedSites(fileUUID: String) {
        val selectedSites = getSelectedConstructionSites()
        
        lifecycleScope.launch {
            try {
                showSharingProgress(true)
                
                val result = fileShareManager.shareFileToConstructionSites(
                    fileUUID = fileUUID,
                    tongPlaceUUIDs = selectedSites.map { it.uuid }
                )
                
                displaySharingResults(result)
                updateFileSharedStatus(result.sharedFile)
                
            } catch (e: Exception) {
                handleSharingError(e)
            } finally {
                showSharingProgress(false)
            }
        }
    }
    
    private fun displaySharingResults(result: FileShareResponse) {
        binding.apply {
            // Show sharing summary
            sharingSummaryText.text = "공유 완료: ${result.sharingSummary.successfulShares}개 현장"
            
            // Display individual results
            sharingResultsRecyclerView.adapter = SharingResultsAdapter(result.sharingResults)
            
            // Update user permissions display
            updateSharingLimitsUI(result.userPermissions)
        }
    }
}
```

### iOS File Sharing

```swift
class FileShareManager: ObservableObject {
    @Published var isSharing = false
    @Published var sharingResults: FileShareResponse?
    @Published var sharingError: Error?
    
    func shareFileToConstructionSites(
        fileUUID: String,
        tongPlaceUUIDs: [String]
    ) -> AnyPublisher<FileShareResponse, Error> {
        
        let request = FileShareRequest(
            userUUID: UserSession.shared.currentUser.uuid,
            fileUUID: fileUUID,
            tongPlaceUUIDList: tongPlaceUUIDs
        )
        
        isSharing = true
        
        return networkService.performRequest(endpoint: fileShareEndpoint, body: request)
            .decode(type: FileShareResponse.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .handleEvents(
                receiveOutput: { response in
                    self.processShareResults(response)
                },
                receiveCompletion: { _ in
                    self.isSharing = false
                }
            )
            .eraseToAnyPublisher()
    }
    
    private func processShareResults(_ response: FileShareResponse) {
        // Update local sharing cache
        FileShareCache.shared.updateSharedFiles(
            fileUUID: response.sharedFile.uuid,
            sharingResults: response.sharingResults
        )
        
        // Update user permissions
        UserPermissionsManager.shared.updateSharingLimits(response.userPermissions)
        
        // Cache successful shares for offline reference
        response.sharingResults.compactMap { result in
            result.sharingStatus == "SUCCESS" ? result : nil
        }.forEach { successResult in
            OfflineFileManager.shared.cacheSharedFile(
                fileUUID: response.sharedFile.uuid,
                tongPlaceUUID: successResult.tongPlaceUUID
            )
        }
        
        self.sharingResults = response
    }
}

// SwiftUI View
struct FileShareView: View {
    @StateObject private var shareManager = FileShareManager()
    @State private var selectedSites: [ConstructionSite] = []
    
    let fileToShare: UserFile
    
    var body: some View {
        VStack(spacing: 16) {
            FileInfoSection(file: fileToShare)
            
            ConstructionSiteSelectionList(
                selectedSites: $selectedSites,
                availableSites: availableConstructionSites
            )
            
            if shareManager.isSharing {
                SharingProgressView()
            } else if let results = shareManager.sharingResults {
                SharingResultsView(results: results)
            }
            
            Button("파일 공유") {
                shareFileToSelectedSites()
            }
            .disabled(selectedSites.isEmpty || shareManager.isSharing)
        }
        .padding()
        .navigationTitle("파일 공유")
    }
    
    private func shareFileToSelectedSites() {
        shareManager.shareFileToConstructionSites(
            fileUUID: fileToShare.uuid,
            tongPlaceUUIDs: selectedSites.map { $0.uuid }
        )
        .sink(
            receiveCompletion: { completion in
                if case .failure(let error) = completion {
                    handleError(error)
                }
            },
            receiveValue: { response in
                handleSuccessfulShare(response)
            }
        )
        .store(in: &cancellables)
    }
}
```

## File Sharing Business Rules

### Construction Site File Limits

```typescript
interface ConstructionSiteFileLimits {
  maxOtherFiles: 10;           // Maximum OTHER_FILE type files per site
  maxTotalFiles: 50;           // Maximum total files per site
  fileSizeLimit: 10485760;     // 10MB per file
  allowedFileTypes: [
    "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
    "OTHER_FILE",
    "PROFILE_DOCUMENT",
    "LICENSE_CERTIFICATE"
  ];
}
```

### User Sharing Limits

```typescript
interface UserSharingLimits {
  monthlyShareLimit: 50;       // Maximum shares per month per user
  dailyShareLimit: 10;         // Maximum shares per day per user
  maxSimultaneousSites: 20;    // Maximum sites per sharing request
  cooldownPeriod: 300;         // 5 minutes between sharing requests
}
```

### Korean Construction Industry Integration

#### Document Types for Sharing

```typescript
interface KoreanConstructionDocuments {
  safetyCertificates: {
    basic: "건설업기초안전보건교육이수증";
    specialized: "전문건설업안전교육이수증";
    management: "관리감독자안전보건교육이수증";
  };
  
  professionalLicenses: {
    crane: "크레인조종사면허증";
    excavator: "굴삭기조종사면허증";
    welding: "용접기능사자격증";
    electrical: "전기기능사자격증";
  };
  
  businessDocuments: {
    experience: "경력증명서";
    insurance: "산재보험가입증명서";
    medical: "건강진단서";
    identification: "신분증사본";
  };
}
```

## Performance & Optimization

### Mobile Performance Features

- **Batch Processing**: Share files to multiple sites in single request
- **Parallel Processing**: Simultaneous sharing to multiple construction sites
- **Error Isolation**: Failed shares don't affect successful ones
- **Offline Caching**: Cache sharing status for offline reference

### Network Optimization

- **Minimal Payload**: Only essential data in request/response
- **Compression**: Gzip compression for large sharing lists
- **Connection Reuse**: HTTP/2 connection pooling
- **Korean CDN**: Optimized for Korean mobile networks

## Security & Compliance

### File Access Control

- **User Ownership**: Users can only share files they own
- **Site Permissions**: Verify user has access to target construction sites
- **Access Levels**: Files shared with READ_ONLY permissions by default
- **Audit Logging**: Complete log of file sharing activities

### Korean Privacy Compliance

- **Personal Information Protection**: Compliance with Korean PIPA requirements
- **Consent Management**: User consent for file sharing activities
- **Data Retention**: Configurable file sharing expiration policies
- **Right to Withdraw**: Users can revoke shared file access

---

**Related Endpoints:**
- `GET /profiles/me` - Get user profile and files
- `PATCH /profiles` - Update user profile and upload files
- `GET /tong-place-other-files` - View shared files at construction sites
- `DELETE /tong-place-other-files/{fileUUID}` - Remove shared files

**Mobile Features:**
- Bulk file sharing to multiple construction sites
- Sharing status tracking and notifications
- Offline sharing queue for poor connectivity
- File access management dashboard

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Sharing Limits:** 50 shares/month, 10 files/site, 10MB/file