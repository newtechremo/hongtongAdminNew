# Comprehensive Profile Update

**Endpoint:** `PATCH /profiles`

**Description:** Comprehensive user profile update endpoint supporting multipart form data uploads, including profile images, electronic signatures, documents, and extensive personal/professional information updates. Designed for mobile applications with full-featured profile management capabilities.

## Business Context

This endpoint serves as the primary profile management interface for mobile applications, enabling users to update their complete construction worker profile, upload certifications, manage documents, and maintain their professional identity in the Korean construction ecosystem.

**Korean Market Context:**
- Supports Korean construction worker profile requirements and health information tracking
- Integrates with Korean emergency contact systems and family relationship classifications
- Manages Korean construction site health and safety documentation requirements
- Handles Korean blood type classification and medical information standards

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`)
- **Scope:** User can only update their own profile information
- **Rate Limiting:** Standard throttling with file upload considerations

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data
```

## Request Specification

### HTTP Method
```http
PATCH /profiles
```

### Content Type
```http
Content-Type: multipart/form-data
```

### Request Body (Multipart Form Data)

#### Personal Information Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | User's full name |
| `birthDay` | string (ISO 8601) | No | Date of birth |
| `gender` | enum | No | Gender (`MALE`, `FEMALE`, `OTHER`) |
| `nationality` | string | No | Nationality (default: "한국") |
| `address` | string | No | Primary address |
| `addressDetail` | string | No | Detailed address information |

#### Professional Information Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `representativeIndustry` | string | No | Primary industry/specialization |
| `career` | number | No | Years of experience |
| `careerDisclosureStatus` | boolean | No | Whether to publicly display career information |

#### Emergency Contact Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `emergencyContactName` | string | No | Emergency contact person's name |
| `emergencyContactGender` | enum | No | Emergency contact gender |
| `emergencyContactRelation` | number | No | Relationship code (spouse, parent, sibling, etc.) |
| `emergencyContactPhone` | string | No | Emergency contact phone number |
| `emergencyContactLocale` | string | No | Phone number locale (e.g., 'ko-KR') |

#### Health Information Fields (Korean Standards)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `bloodType` | number | No | Blood type code (A, B, AB, O, RH+/-) |
| `dailySmoking` | number | No | Daily smoking amount classification |
| `weeklyDrinking` | number | No | Weekly drinking frequency classification |
| `oneTimeAlcoholDrink` | number | No | Alcohol consumption per session |
| `highestBloodPressure` | number | No | Systolic blood pressure |
| `lowestBloodPressure` | number | No | Diastolic blood pressure |
| `underlyingDiseases` | boolean | No | Whether user has underlying medical conditions |

#### File Upload Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `profileImg` | file | No | Profile image (original resolution) |
| `profileImg_thumbnail` | file | No | Profile image thumbnail |
| `signature` | file | No | Electronic signature (original) |
| `signature_thumbnail` | file | No | Electronic signature thumbnail |
| `otherFiles` | file[] | No | Additional documents (certificates, licenses) |
| `otherFile_thumbnails` | file[] | No | Thumbnails for additional documents |

#### File Management Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `deleteFileUUIDList` | string[] | No | Comma-separated list of file UUIDs to delete |

#### Phone Number Update

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `phone` | object | No | Phone number update object (CreateAccountDto structure) |

### Request Example

```http
PATCH /profiles
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="name"

김철수
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="representativeIndustry"

철근공사
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="career"

8
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyContactName"

김영희
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyContactPhone"

010-5555-1234
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="emergencyContactRelation"

1
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="profileImg"; filename="profile.jpg"
Content-Type: image/jpeg

[Binary image data]
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="otherFiles"; filename="safety_certificate.pdf"
Content-Type: application/pdf

[Binary PDF data]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

## Response Specification

### Success Response (200 OK)

```json
{
  "profile": {
    "uuid": "profile-uuid-123",
    "name": "김철수",
    "birth": "1990-01-15T00:00:00.000Z",
    "gender": "MALE",
    "nationality": "한국",
    "address": "서울시 강남구 역삼동 123-45",
    "addressDetail": "현대아파트 101동 502호",
    "representativeIndustry": "철근공사",
    "career": 8,
    "profileImg": "https://hongtong.s3.amazonaws.com/profiles/updated_profile.jpg",
    "signature": "https://hongtong.s3.amazonaws.com/signatures/electronic_signature.png",
    "emergencyContact": {
      "name": "김영희",
      "gender": "FEMALE",
      "relation": 1,
      "relationName": "배우자",
      "phone": "010-5555-1234",
      "locale": "ko-KR"
    },
    "healthInformation": {
      "bloodType": 1,
      "bloodTypeName": "A형",
      "dailySmoking": 0,
      "weeklyDrinking": 1,
      "oneTimeAlcoholDrink": 2,
      "highestBloodPressure": 120,
      "lowestBloodPressure": 80,
      "underlyingDiseases": false
    },
    "careerDisclosureStatus": true,
    "phoneSecond": "010-9876-5432",
    "updatedAt": "2024-08-28T12:00:00.000Z"
  },
  "uploadedFiles": [
    {
      "uuid": "file-uuid-001",
      "type": "PROFILE_IMG",
      "originalName": "profile.jpg",
      "fileSize": 1024000,
      "uploadUrl": "https://hongtong.s3.amazonaws.com/profiles/profile.jpg",
      "thumbnailUrl": "https://hongtong.s3.amazonaws.com/profiles/thumbs/profile_thumb.jpg"
    },
    {
      "uuid": "file-uuid-002",
      "type": "OTHER_FILE",
      "originalName": "safety_certificate.pdf",
      "fileSize": 2048000,
      "uploadUrl": "https://hongtong.s3.amazonaws.com/documents/safety_certificate.pdf",
      "thumbnailUrl": "https://hongtong.s3.amazonaws.com/documents/thumbs/safety_cert_thumb.jpg"
    }
  ],
  "deletedFiles": [
    {
      "uuid": "deleted-file-uuid-001",
      "originalName": "old_certificate.pdf",
      "deletedAt": "2024-08-28T12:00:00.000Z"
    }
  ],
  "updateSummary": {
    "fieldsUpdated": ["name", "career", "emergencyContactName", "emergencyContactPhone"],
    "filesUploaded": 2,
    "filesDeleted": 1,
    "profileCompleteness": 92.5,
    "lastModified": "2024-08-28T12:00:00.000Z"
  }
}
```

### Response Schema

```typescript
interface ComprehensiveProfileUpdateResponse {
  profile: UpdatedProfileInfo;
  uploadedFiles: UploadedFileInfo[];
  deletedFiles: DeletedFileInfo[];
  updateSummary: UpdateSummary;
}

interface UpdatedProfileInfo {
  uuid: string;
  name: string;
  birth: string;
  gender: string;
  nationality: string;
  address: string;
  addressDetail: string;
  representativeIndustry: string;
  career: number;
  profileImg: string;
  signature: string;
  emergencyContact: EmergencyContactInfo;
  healthInformation: HealthInformation;
  careerDisclosureStatus: boolean;
  phoneSecond: string;
  updatedAt: string;
}

interface EmergencyContactInfo {
  name: string;
  gender: string;
  relation: number;
  relationName: string;
  phone: string;
  locale: string;
}

interface HealthInformation {
  bloodType: number;
  bloodTypeName: string;
  dailySmoking: number;
  weeklyDrinking: number;
  oneTimeAlcoholDrink: number;
  highestBloodPressure: number;
  lowestBloodPressure: number;
  underlyingDiseases: boolean;
}

interface UploadedFileInfo {
  uuid: string;
  type: string;
  originalName: string;
  fileSize: number;
  uploadUrl: string;
  thumbnailUrl: string;
}
```

### Error Responses

#### 400 Bad Request - Invalid File Format
```json
{
  "statusCode": 400,
  "message": "Bad Request Invalid file format. Only JPG, PNG, PDF files are allowed.",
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

#### 413 Payload Too Large - File Size Exceeded
```json
{
  "statusCode": 413,
  "message": "File size exceeds maximum limit (10MB per file)",
  "error": "Payload Too Large"
}
```

#### 422 Unprocessable Entity - Validation Error
```json
{
  "statusCode": 422,
  "message": "Validation failed",
  "errors": [
    {
      "field": "emergencyContactPhone",
      "message": "Invalid phone number format for ko-KR locale"
    },
    {
      "field": "career",
      "message": "Career must be a positive number"
    }
  ]
}
```

## Business Logic Flow

1. **Authentication & Validation**
   - Validates JWT token authenticity and expiration
   - Verifies system health status
   - Validates multipart form data structure

2. **File Upload Processing**
   - Processes uploaded files (profile images, signatures, documents)
   - Generates thumbnails for images and document previews
   - Uploads files to AWS S3 with proper access controls
   - Creates file records in database

3. **Profile Data Update**
   - Updates personal information fields
   - Processes emergency contact information with Korean relationship classifications
   - Updates health information according to Korean medical standards
   - Manages professional information and career details

4. **File Management**
   - Deletes specified files from storage and database
   - Updates file associations with profile
   - Maintains file access permissions

5. **Data Validation & Processing**
   - Validates Korean phone number formats and locales
   - Processes Korean emergency contact relationship codes
   - Validates health information ranges and classifications

6. **Response Assembly**
   - Compiles updated profile information
   - Includes file upload results and deletion confirmations
   - Calculates profile completeness percentage

## Mobile App Integration

### Android Profile Update

```kotlin
class ProfileUpdateManager {
    suspend fun updateProfileComprehensive(
        profileData: UpdateProfileRequest,
        profileImage: File? = null,
        signatureImage: File? = null,
        documents: List<File>? = null,
        deleteFileUUIDs: List<String>? = null
    ): ComprehensiveProfileUpdateResponse {
        
        val requestBody = MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            
        // Add text fields
        profileData.name?.let { requestBody.addFormDataPart("name", it) }
        profileData.career?.let { requestBody.addFormDataPart("career", it.toString()) }
        profileData.representativeIndustry?.let { requestBody.addFormDataPart("representativeIndustry", it) }
        
        // Add emergency contact information
        profileData.emergencyContactName?.let { requestBody.addFormDataPart("emergencyContactName", it) }
        profileData.emergencyContactPhone?.let { requestBody.addFormDataPart("emergencyContactPhone", it) }
        profileData.emergencyContactRelation?.let { requestBody.addFormDataPart("emergencyContactRelation", it.toString()) }
        
        // Add health information
        profileData.bloodType?.let { requestBody.addFormDataPart("bloodType", it.toString()) }
        profileData.highestBloodPressure?.let { requestBody.addFormDataPart("highestBloodPressure", it.toString()) }
        profileData.lowestBloodPressure?.let { requestBody.addFormDataPart("lowestBloodPressure", it.toString()) }
        
        // Add files
        profileImage?.let { 
            val imageBody = it.asRequestBody("image/jpeg".toMediaType())
            requestBody.addFormDataPart("profileImg", it.name, imageBody)
        }
        
        signatureImage?.let {
            val sigBody = it.asRequestBody("image/png".toMediaType())
            requestBody.addFormDataPart("signature", it.name, sigBody)
        }
        
        documents?.forEach { doc ->
            val docBody = doc.asRequestBody("application/pdf".toMediaType())
            requestBody.addFormDataPart("otherFiles", doc.name, docBody)
        }
        
        // Add deletion list
        deleteFileUUIDs?.let { uuids ->
            requestBody.addFormDataPart("deleteFileUUIDList", uuids.joinToString(","))
        }
        
        return apiService.updateProfileComprehensive(requestBody.build())
    }
}

// Usage in Activity
class ProfileEditActivity : AppCompatActivity() {
    private fun saveProfileChanges() {
        lifecycleScope.launch {
            try {
                val updateRequest = buildUpdateRequest()
                val result = profileUpdateManager.updateProfileComprehensive(
                    profileData = updateRequest,
                    profileImage = selectedProfileImage,
                    signatureImage = selectedSignature,
                    documents = selectedDocuments,
                    deleteFileUUIDs = filesToDelete
                )
                
                handleUpdateSuccess(result)
                
            } catch (e: Exception) {
                handleUpdateError(e)
            }
        }
    }
}
```

### iOS Profile Update

```swift
class ProfileUpdateManager: ObservableObject {
    func updateProfileComprehensive(
        profileData: UpdateProfileRequest,
        profileImage: UIImage? = nil,
        signatureImage: UIImage? = nil,
        documents: [DocumentFile]? = nil,
        deleteFileUUIDs: [String]? = nil
    ) -> AnyPublisher<ComprehensiveProfileUpdateResponse, Error> {
        
        var request = URLRequest(url: profileUpdateEndpoint)
        request.httpMethod = "PATCH"
        
        let boundary = "Boundary-\(UUID().uuidString)"
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
        
        let httpBody = NSMutableData()
        
        // Add text fields
        if let name = profileData.name {
            httpBody.appendString(string: "--\(boundary)\r\n")
            httpBody.appendString(string: "Content-Disposition: form-data; name=\"name\"\r\n\r\n")
            httpBody.appendString(string: "\(name)\r\n")
        }
        
        if let career = profileData.career {
            httpBody.appendString(string: "--\(boundary)\r\n")
            httpBody.appendString(string: "Content-Disposition: form-data; name=\"career\"\r\n\r\n")
            httpBody.appendString(string: "\(career)\r\n")
        }
        
        // Add profile image
        if let profileImage = profileImage,
           let imageData = profileImage.jpegData(compressionQuality: 0.8) {
            httpBody.appendString(string: "--\(boundary)\r\n")
            httpBody.appendString(string: "Content-Disposition: form-data; name=\"profileImg\"; filename=\"profile.jpg\"\r\n")
            httpBody.appendString(string: "Content-Type: image/jpeg\r\n\r\n")
            httpBody.append(imageData)
            httpBody.appendString(string: "\r\n")
        }
        
        // Add documents
        documents?.forEach { document in
            httpBody.appendString(string: "--\(boundary)\r\n")
            httpBody.appendString(string: "Content-Disposition: form-data; name=\"otherFiles\"; filename=\"\(document.filename)\"\r\n")
            httpBody.appendString(string: "Content-Type: \(document.mimeType)\r\n\r\n")
            httpBody.append(document.data)
            httpBody.appendString(string: "\r\n")
        }
        
        // Add deletion list
        if let deleteUUIDs = deleteFileUUIDs, !deleteUUIDs.isEmpty {
            httpBody.appendString(string: "--\(boundary)\r\n")
            httpBody.appendString(string: "Content-Disposition: form-data; name=\"deleteFileUUIDList\"\r\n\r\n")
            httpBody.appendString(string: "\(deleteUUIDs.joined(separator: ","))\r\n")
        }
        
        httpBody.appendString(string: "--\(boundary)--\r\n")
        request.httpBody = httpBody as Data
        
        return URLSession.shared.dataTaskPublisher(for: request)
            .map(\.data)
            .decode(type: ComprehensiveProfileUpdateResponse.self, decoder: JSONDecoder())
            .eraseToAnyPublisher()
    }
}
```

## Korean Construction Industry Features

### Emergency Contact Relationship Codes

```typescript
interface KoreanEmergencyContactRelations {
  1: "배우자";      // Spouse
  2: "부모";        // Parent
  3: "자녀";        // Child
  4: "형제/자매";   // Sibling
  5: "조부모";      // Grandparent
  6: "친척";        // Relative
  7: "친구";        // Friend
  8: "동료";        // Colleague
  9: "기타";        // Other
}
```

### Health Information Classifications

```typescript
interface KoreanHealthClassifications {
  bloodTypes: {
    1: "A형";
    2: "B형"; 
    3: "AB형";
    4: "O형";
    5: "Rh- A형";
    6: "Rh- B형";
    7: "Rh- AB형";
    8: "Rh- O형";
  };
  
  smokingLevels: {
    0: "비흡연";      // Non-smoker
    1: "1갑 미만";    // Less than 1 pack
    2: "1-2갑";       // 1-2 packs
    3: "2갑 이상";    // More than 2 packs
  };
  
  drinkingFrequency: {
    0: "음주 안함";   // No drinking
    1: "주 1-2회";    // 1-2 times per week
    2: "주 3-4회";    // 3-4 times per week
    3: "거의 매일";   // Almost daily
  };
}
```

## File Upload Specifications

### Supported File Types

- **Profile Images**: JPG, PNG, WebP (max 5MB)
- **Electronic Signatures**: PNG, JPG (max 2MB)
- **Documents**: PDF, JPG, PNG (max 10MB each)
- **Maximum Files**: 10 files per update request

### Image Processing

- **Profile Images**: Automatically resized to multiple formats (original, mobile, thumbnail)
- **Thumbnails**: Generated for all document types
- **Compression**: Optimized for mobile display and bandwidth
- **Formats**: WebP for modern browsers, JPG fallback for compatibility

## Performance Considerations

- **File Upload Optimization**: Chunked upload for large files
- **Thumbnail Generation**: Asynchronous processing with immediate response
- **Database Transactions**: Atomic updates ensure data consistency
- **S3 Integration**: Direct upload with pre-signed URLs for better performance

---

**Related Endpoints:**
- `GET /profiles/me` - Retrieve current user profile
- `POST /profiles/basic-safety-and-health-training-certificate` - Add safety certifications
- `DELETE /profiles/remove-profile-img` - Remove profile image
- `PATCH /profiles/file-share-other-file-into-tong-place` - Share files with construction sites

**File Management Features:**
- Batch file upload and deletion
- Automatic thumbnail generation
- Version control for profile images
- Document verification workflow

**Last Updated:** 2024-08-28
**API Version:** 1.0
**File Upload Limits:** 10MB per file, 50MB total per request