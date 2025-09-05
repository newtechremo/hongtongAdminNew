# Documents-Contractors Advanced Operations API Documentation

## Overview

This document provides comprehensive technical documentation for the next batch of 15 priority endpoints from the Documents-Contractors module. These endpoints handle advanced TBM document operations, meeting record management, risk category management, document state transitions, and work plan operations.

---

## TBM Advanced Operations (4 Endpoints)

### 1. POST /:contractorUUID/tbm-documents/:documentId/a-cha-accidents

#### 1. Endpoint Overview
Adds an accident record (아차사고) to an existing TBM (Tool Box Meeting) document. This endpoint allows users to document near-miss incidents or accidents that occurred during construction activities, providing important safety insights and compliance tracking.

**Primary Purpose**: Add accident records to TBM documents for safety compliance and incident tracking.

#### 2. HTTP Method & URL
```
POST /v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents
```

**Base URL**: `https://api.example.com/v1`
**Full URL**: `https://api.example.com/v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents`

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document |

##### Request Body
```typescript
{
  text: string;  // Accident description, 500 characters max
}
```

#### 5. Request/Response Examples

##### Request Example
```http
POST /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/tbm-documents/64f8b5c2a1b2c3d4e5f6a789/a-cha-accidents
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "text": "작업 중 도구가 떨어져 다칠 뻔한 사고가 발생했습니다. 안전모를 착용하여 큰 부상은 없었습니다."
}
```

##### Success Response (200 OK)
```json
{
  "tbmDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a789",
    "kind": "TbmDocument",
    "taskDescription": "기초 공사 작업",
    "workingDay": "2024-08-24T00:00:00.000Z",
    "aChaAccidents": [
      {
        "_id": "64f8b5c2a1b2c3d4e5f6a790",
        "text": "작업 중 도구가 떨어져 다칠 뻔한 사고가 발생했습니다. 안전모를 착용하여 큰 부상은 없었습니다.",
        "authorUUID": "550e8400-e29b-41d4-a716-446655440001",
        "createdAt": "2024-08-24T09:30:00.000Z"
      }
    ],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "approveState": "PENDING",
    "createdAt": "2024-08-24T08:00:00.000Z",
    "updatedAt": "2024-08-24T09:30:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Validation**: Validates contractor UUID and document ID existence
2. **Authorization**: Ensures user has access to the specific contractor and TBM document
3. **Transaction Processing**: Uses dual database transaction (MySQL + MongoDB)
4. **Document Update**: Adds accident record to TBM document's aChaAccidents array
5. **Audit Trail**: Records the author UUID and timestamp for accountability

#### 7. Error Handling

| Error Code | Scenario | Response |
|------------|----------|----------|
| 400 | Invalid request body | Bad Request with validation details |
| 401 | Authentication failure | Unauthorized access message |
| 403 | Insufficient permissions | Forbidden access to resource |
| 404 | TBM document not found | Document not found message |
| 422 | Text exceeds 500 characters | Unprocessable entity |
| 500 | Database transaction failure | Internal server error |

---

### 2. DELETE /:contractorUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId

#### 1. Endpoint Overview
Removes a specific accident record from a TBM document. This endpoint allows authorized users to delete accident records that were added in error or are no longer relevant, maintaining document accuracy.

**Primary Purpose**: Remove specific accident records from TBM documents for data accuracy.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/a-cha-accidents/{aChaAccidentId}
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document |
| `aChaAccidentId` | string (ObjectId) | Yes | MongoDB ObjectId of the accident record to delete |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/tbm-documents/64f8b5c2a1b2c3d4e5f6a789/a-cha-accidents/64f8b5c2a1b2c3d4e5f6a790
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "tbmDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a789",
    "kind": "TbmDocument",
    "taskDescription": "기초 공사 작업",
    "workingDay": "2024-08-24T00:00:00.000Z",
    "aChaAccidents": [],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "approveState": "PENDING",
    "createdAt": "2024-08-24T08:00:00.000Z",
    "updatedAt": "2024-08-24T09:45:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Document Lookup**: Finds TBM document and validates access permissions
2. **Record Validation**: Ensures the specified accident record exists in the document
3. **Soft Delete**: Removes the accident record from the document's array
4. **Transaction Processing**: Uses dual database transaction for data consistency
5. **Response**: Returns updated TBM document without the deleted accident record

---

### 3. POST /:contractorUUID/tbm-documents/:documentId/notes

#### 1. Endpoint Overview
Adds a note (비고) to an existing TBM document. This endpoint allows users to add additional comments, observations, or important information related to the safety meeting that wasn't captured in other fields.

**Primary Purpose**: Add supplementary notes to TBM documents for additional context and information.

#### 2. HTTP Method & URL
```
POST /v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document |

##### Request Body
```typescript
{
  text: string;  // Note content, 500 characters max
}
```

#### 5. Request/Response Examples

##### Request Example
```http
POST /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/tbm-documents/64f8b5c2a1b2c3d4e5f6a789/notes
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "text": "오늘 날씨가 좋지 않아 야외 작업 시 특별히 주의가 필요합니다. 미끄럼 방지 장비 필수 착용."
}
```

##### Success Response (200 OK)
```json
{
  "tbmDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a789",
    "kind": "TbmDocument",
    "taskDescription": "기초 공사 작업",
    "workingDay": "2024-08-24T00:00:00.000Z",
    "notes": [
      {
        "_id": "64f8b5c2a1b2c3d4e5f6a791",
        "text": "오늘 날씨가 좋지 않아 야외 작업 시 특별히 주의가 필요합니다. 미끄럼 방지 장비 필수 착용.",
        "authorUUID": "550e8400-e29b-41d4-a716-446655440001",
        "createdAt": "2024-08-24T09:45:00.000Z"
      }
    ],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "approveState": "PENDING",
    "createdAt": "2024-08-24T08:00:00.000Z",
    "updatedAt": "2024-08-24T09:45:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Document Access**: Validates contractor ownership and user permissions
2. **Note Creation**: Creates note object with author information and timestamp
3. **Document Update**: Adds note to TBM document's notes array
4. **Transaction Processing**: Ensures data consistency across MySQL and MongoDB
5. **Audit Trail**: Records note creation with full attribution

---

### 4. DELETE /:contractorUUID/tbm-documents/:documentId/notes/:noteId

#### 1. Endpoint Overview
Removes a specific note from a TBM document. This endpoint allows authorized users to delete notes that are no longer relevant or were added in error, maintaining document cleanliness and accuracy.

**Primary Purpose**: Remove specific notes from TBM documents for data management.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/tbm-documents/{documentId}/notes/{noteId}
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `documentId` | string (ObjectId) | Yes | MongoDB ObjectId of the TBM document |
| `noteId` | string (ObjectId) | Yes | MongoDB ObjectId of the note to delete |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/tbm-documents/64f8b5c2a1b2c3d4e5f6a789/notes/64f8b5c2a1b2c3d4e5f6a791
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "tbmDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a789",
    "kind": "TbmDocument",
    "taskDescription": "기초 공사 작업",
    "workingDay": "2024-08-24T00:00:00.000Z",
    "notes": [],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "approveState": "PENDING",
    "createdAt": "2024-08-24T08:00:00.000Z",
    "updatedAt": "2024-08-24T10:00:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Permission Verification**: Ensures user has access to contractor and document
2. **Note Existence Check**: Validates that the specified note exists in the document
3. **Removal Operation**: Removes note from the document's notes array
4. **Data Consistency**: Maintains transaction integrity across databases
5. **Updated Response**: Returns the document with the note successfully removed

---

## Meeting Record Operations (4 Endpoints)

### 5. POST /:contractorUUID/risk-assessment-meeting-record-documents/:documentId/files

#### 1. Endpoint Overview
Adds files/attachments to a risk assessment meeting record document. This endpoint supports file uploads (images, PDFs, etc.) to provide visual evidence, supporting documentation, or additional materials related to the safety meeting.

**Primary Purpose**: Upload and attach files to meeting record documents for comprehensive documentation.

#### 2. HTTP Method & URL
```
PATCH /v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}/files
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentRecordMeetingDocumentId` | string (ObjectId) | Yes | Meeting record document ID |

##### File Upload
- **Field Name**: `files`
- **Max Files**: 10
- **Supported Types**: Images (JPG, PNG), Documents (PDF), etc.
- **File Size Limit**: Configurable per file type

#### 5. Request/Response Examples

##### Request Example
```http
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessment-meeting-record-documents/64f8b5c2a1b2c3d4e5f6a792/files
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

--boundary
Content-Disposition: form-data; name="files"; filename="meeting_photo.jpg"
Content-Type: image/jpeg

[binary data]
--boundary--
```

##### Success Response (200 OK)
```json
{
  "riskAssessmentMeetingRecordDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a792",
    "kind": "RiskAssessmentMeetingRecordDocument",
    "meetingPlaceName": "현장 사무소",
    "description": "안전 회의 기록",
    "meetingDay": "2024-08-24T10:00:00.000Z",
    "attachments": [
      {
        "_id": "64f8b5c2a1b2c3d4e5f6a793",
        "fileName": "meeting_photo.jpg",
        "fileSize": 256000,
        "mimeType": "image/jpeg",
        "fileURL": "https://s3.amazonaws.com/bucket/files/meeting_photo.jpg",
        "uploadedAt": "2024-08-24T10:15:00.000Z"
      }
    ],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "createdAt": "2024-08-24T09:00:00.000Z",
    "updatedAt": "2024-08-24T10:15:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **File Validation**: Checks file types, sizes, and security constraints
2. **S3 Upload**: Uploads files to AWS S3 with appropriate permissions
3. **Document Update**: Adds file metadata to document's attachments array
4. **Transaction Processing**: Ensures consistency across storage systems
5. **Security Check**: Scans files for malware and validates content

---

### 6. DELETE /:contractorUUID/risk-assessment-meeting-record-documents/:documentId/files

#### 1. Endpoint Overview
Removes files from a risk assessment meeting record document. This endpoint allows users to delete specific attachments that are no longer needed or were uploaded in error, helping maintain document organization.

**Primary Purpose**: Remove specific file attachments from meeting record documents.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}/files
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentRecordMeetingDocumentId` | string (ObjectId) | Yes | Meeting record document ID |

##### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `fileURL` | string | Yes | URL of the file to be deleted |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessment-meeting-record-documents/64f8b5c2a1b2c3d4e5f6a792/files?fileURL=https://s3.amazonaws.com/bucket/files/meeting_photo.jpg
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "riskAssessmentMeetingRecordDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a792",
    "kind": "RiskAssessmentMeetingRecordDocument",
    "meetingPlaceName": "현장 사무소",
    "description": "안전 회의 기록",
    "meetingDay": "2024-08-24T10:00:00.000Z",
    "attachments": [],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "createdAt": "2024-08-24T09:00:00.000Z",
    "updatedAt": "2024-08-24T10:30:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **File Location**: Identifies file in document's attachments array
2. **Permission Check**: Validates user access to document and file
3. **S3 Deletion**: Removes file from AWS S3 storage
4. **Document Update**: Removes file metadata from attachments array
5. **Cleanup**: Ensures no orphaned file references remain

---

### 7. PATCH /:contractorUUID/risk-assessment-meeting-record-documents/:documentId/notes

#### 1. Endpoint Overview
Adds notes to a risk assessment meeting record document. This endpoint allows users to append additional observations, decisions made during the meeting, or follow-up actions that need to be documented.

**Primary Purpose**: Add supplementary notes to meeting record documents for comprehensive documentation.

#### 2. HTTP Method & URL
```
PATCH /v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}/notes
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentRecordMeetingDocumentId` | string (ObjectId) | Yes | Meeting record document ID |

##### Request Body
```typescript
{
  note: {
    text: string;     // Note content
    authorUUID?: string;  // Will be set automatically from JWT
  }
}
```

#### 5. Request/Response Examples

##### Request Example
```http
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessment-meeting-record-documents/64f8b5c2a1b2c3d4e5f6a792/notes
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "note": {
    "text": "회의 중 논의된 안전 장비 추가 구매 건에 대해 다음 주까지 예산 검토 예정"
  }
}
```

##### Success Response (200 OK)
```json
{
  "riskAssessmentMeetingRecordDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a792",
    "kind": "RiskAssessmentMeetingRecordDocument",
    "meetingPlaceName": "현장 사무소",
    "description": "안전 회의 기록",
    "meetingDay": "2024-08-24T10:00:00.000Z",
    "notes": [
      {
        "_id": "64f8b5c2a1b2c3d4e5f6a794",
        "text": "회의 중 논의된 안전 장비 추가 구매 건에 대해 다음 주까지 예산 검토 예정",
        "authorUUID": "550e8400-e29b-41d4-a716-446655440001",
        "createdAt": "2024-08-24T10:45:00.000Z"
      }
    ],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "createdAt": "2024-08-24T09:00:00.000Z",
    "updatedAt": "2024-08-24T10:45:00.000Z"
  }
}
```

---

### 8. DELETE /:contractorUUID/risk-assessment-meeting-record-documents/:documentId/notes/:noteId

#### 1. Endpoint Overview
Removes a specific note from a risk assessment meeting record document. This endpoint allows authorized users to delete notes that are outdated, incorrect, or no longer relevant to maintain document accuracy.

**Primary Purpose**: Remove specific notes from meeting record documents for data accuracy.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/risk-assessment-meeting-record-documents/{riskAssessmentRecordMeetingDocumentId}/notes
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentRecordMeetingDocumentId` | string (ObjectId) | Yes | Meeting record document ID |

##### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `noteId` | string (ObjectId) | Yes | ID of the note to be deleted |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessment-meeting-record-documents/64f8b5c2a1b2c3d4e5f6a792/notes?noteId=64f8b5c2a1b2c3d4e5f6a794
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "riskAssessmentMeetingRecordDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a792",
    "kind": "RiskAssessmentMeetingRecordDocument",
    "meetingPlaceName": "현장 사무소",
    "description": "안전 회의 기록",
    "meetingDay": "2024-08-24T10:00:00.000Z",
    "notes": [],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "createdAt": "2024-08-24T09:00:00.000Z",
    "updatedAt": "2024-08-24T11:00:00.000Z"
  }
}
```

---

## Risk Category Management (2 Endpoints)

### 9. POST /:contractorUUID/risk-categories/sub

#### 1. Endpoint Overview
Creates a new sub-category within an existing major risk category for a contractor. This endpoint allows contractors to customize their risk categorization system by adding specific sub-categories that reflect their unique operational risks and safety considerations.

**Primary Purpose**: Create contractor-specific risk sub-categories for detailed risk management.

#### 2. HTTP Method & URL
```
POST /v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `majorCategoryUUID` | string (UUID v4) | Yes | Parent major category UUID |

##### Request Body
```typescript
{
  text: string;  // Sub-category name/description
}
```

#### 5. Request/Response Examples

##### Request Example
```http
POST /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-categories/major/660e8400-e29b-41d4-a716-446655440000/sub
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "text": "고소 작업 시 추락 위험"
}
```

##### Success Response (201 Created)
```json
{
  "riskSubCategory": {
    "uuid": "770e8400-e29b-41d4-a716-446655440000",
    "text": "고소 작업 시 추락 위험",
    "majorCategoryUUID": "660e8400-e29b-41d4-a716-446655440000",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "isActive": true,
    "createdAt": "2024-08-24T11:15:00.000Z",
    "updatedAt": "2024-08-24T11:15:00.000Z",
    "majorCategory": {
      "uuid": "660e8400-e29b-41d4-a716-446655440000",
      "text": "작업 안전",
      "isActive": true
    }
  }
}
```

#### 6. Business Logic & Database Operations

1. **Major Category Validation**: Ensures the parent major category exists and belongs to the contractor
2. **Uniqueness Check**: Validates that the sub-category text is unique within the major category
3. **Permission Verification**: Confirms user has rights to create categories for the contractor
4. **Database Insert**: Creates new risk sub-category record in MySQL database
5. **Relationship Mapping**: Establishes proper foreign key relationships

---

### 10. DELETE /:contractorUUID/risk-categories/sub/:categoryId

#### 1. Endpoint Overview
Deletes a contractor's custom risk sub-category. This endpoint allows removal of sub-categories that are no longer relevant or were created in error. The deletion includes validation to ensure the sub-category is not referenced in active risk assessments.

**Primary Purpose**: Remove contractor-specific risk sub-categories for category management.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/risk-categories/major/{majorCategoryUUID}/sub/{subCategoryUUID}
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (create, read, update)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `majorCategoryUUID` | string (UUID v4) | Yes | Parent major category UUID |
| `subCategoryUUID` | string (UUID v4) | Yes | Sub-category UUID to delete |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-categories/major/660e8400-e29b-41d4-a716-446655440000/sub/770e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "message": "Risk sub-category deleted successfully",
  "deletedSubCategory": {
    "uuid": "770e8400-e29b-41d4-a716-446655440000",
    "text": "고소 작업 시 추락 위험",
    "majorCategoryUUID": "660e8400-e29b-41d4-a716-446655440000",
    "contractorUUID": "550e8400-e29b-41d4-a716-446655440000",
    "deletedAt": "2024-08-24T11:30:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Existence Verification**: Confirms sub-category exists and belongs to the contractor
2. **Usage Check**: Validates no active risk assessments reference this sub-category
3. **Soft Delete**: Marks the sub-category as deleted rather than hard deletion
4. **Cascade Effects**: Handles any dependent records or relationships
5. **Audit Trail**: Records the deletion action for compliance tracking

---

## Document State Management (3 Endpoints)

### 11. PATCH /:contractorUUID/risk-assessments/:documentId/approval-state

#### 1. Endpoint Overview
Toggles or updates the approval state of a risk assessment document. This endpoint manages the document approval workflow, allowing authorized users to approve, reject, or reset the approval status of risk assessment documents as part of the safety compliance process.

**Primary Purpose**: Manage approval workflow state transitions for risk assessment documents.

#### 2. HTTP Method & URL
```
PATCH /v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/approval-state
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full approval authority)
- `CO_OWNER` - Co-owner with full approval authority  
- `MANAGER` - Site manager (conditional approval rights)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentId` | string (ObjectId) | Yes | Risk assessment document ID |

##### Request Body
```typescript
{
  approvalState: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED";
  approverComments?: string;  // Optional comments from approver
  reasonCode?: string;        // Reason for rejection/return
}
```

#### 5. Request/Response Examples

##### Request Example
```http
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessments/64f8b5c2a1b2c3d4e5f6a795/approval-state
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "approvalState": "APPROVED",
  "approverComments": "안전 계획이 충분히 검토되었으며 현장 적용 가능합니다."
}
```

##### Success Response (200 OK)
```json
{
  "riskAssessmentDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a795",
    "kind": "RiskAssessmentDocument",
    "approveState": "APPROVED",
    "approvalWorkflow": {
      "currentStep": 3,
      "totalSteps": 3,
      "finalApprovalStatus": "APPROVED",
      "approvalHistory": [
        {
          "step": 3,
          "approverUUID": "550e8400-e29b-41d4-a716-446655440001",
          "approverName": "김현장",
          "status": "APPROVED",
          "comments": "안전 계획이 충분히 검토되었으며 현장 적용 가능합니다.",
          "approvedAt": "2024-08-24T11:45:00.000Z"
        }
      ]
    },
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "createdAt": "2024-08-24T08:00:00.000Z",
    "updatedAt": "2024-08-24T11:45:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Workflow Validation**: Confirms current approval state and permitted transitions
2. **Approver Authorization**: Validates user has authority to approve at current workflow step
3. **State Transition**: Updates document approval state and workflow status
4. **Notification Trigger**: Sends FCM notifications to relevant parties
5. **Audit Trail**: Records approval action with full attribution and timestamps

---

### 12. POST /:contractorUUID/risk-assessments/:documentId/review-items

#### 1. Endpoint Overview
Adds review items or comments to a risk assessment document. This endpoint allows reviewers to add specific feedback, required changes, or observations during the document review process, creating a structured review trail.

**Primary Purpose**: Add structured review feedback to risk assessment documents.

#### 2. HTTP Method & URL
```
POST /v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (review authority)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentId` | string (ObjectId) | Yes | Risk assessment document ID |

##### Request Body
```typescript
{
  text: string;                    // Review comment text
  constructionTypeId?: string;     // Optional construction type reference
  majorCategoryId?: string;        // Optional major risk category reference
  subCategoryId?: string;          // Optional sub risk category reference
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";  // Issue severity
  status?: "OPEN" | "RESOLVED" | "DEFERRED";           // Review item status
}
```

#### 5. Request/Response Examples

##### Request Example
```http
POST /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessments/64f8b5c2a1b2c3d4e5f6a795/review-items
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "text": "고소 작업 시 안전 장비 착용 절차가 구체적으로 명시되지 않았습니다. 상세한 착용 방법과 점검 절차를 추가해 주세요.",
  "constructionTypeId": "64f8b5c2a1b2c3d4e5f6a796",
  "severity": "HIGH",
  "status": "OPEN"
}
```

##### Success Response (201 Created)
```json
{
  "reviewItem": {
    "_id": "64f8b5c2a1b2c3d4e5f6a797",
    "text": "고소 작업 시 안전 장비 착용 절차가 구체적으로 명시되지 않았습니다. 상세한 착용 방법과 점검 절차를 추가해 주세요.",
    "constructionTypeId": "64f8b5c2a1b2c3d4e5f6a796",
    "severity": "HIGH",
    "status": "OPEN",
    "reviewerUUID": "550e8400-e29b-41d4-a716-446655440001",
    "reviewerName": "김검토자",
    "riskAssessmentId": "64f8b5c2a1b2c3d4e5f6a795",
    "createdAt": "2024-08-24T12:00:00.000Z",
    "updatedAt": "2024-08-24T12:00:00.000Z"
  },
  "riskAssessmentDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a795",
    "approveState": "UNDER_REVIEW",
    "reviewItems": [
      {
        "_id": "64f8b5c2a1b2c3d4e5f6a797",
        "text": "고소 작업 시 안전 장비 착용 절차가 구체적으로 명시되지 않았습니다. 상세한 착용 방법과 점검 절차를 추가해 주세요.",
        "severity": "HIGH",
        "status": "OPEN",
        "reviewerName": "김검토자",
        "createdAt": "2024-08-24T12:00:00.000Z"
      }
    ],
    "updatedAt": "2024-08-24T12:00:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Document Validation**: Ensures risk assessment document exists and is accessible
2. **Review Authority**: Validates user has permission to add review items
3. **Item Creation**: Creates review item with proper categorization and metadata
4. **Document Update**: Adds review item to document and updates status if needed
5. **Notification System**: Notifies document creator of new review feedback

---

### 13. DELETE /:contractorUUID/risk-assessments/:documentId/review-items/:reviewItemId

#### 1. Endpoint Overview
Removes a specific review item from a risk assessment document. This endpoint allows authorized users to delete review comments that are no longer relevant, resolved, or were added in error, helping maintain a clean review trail.

**Primary Purpose**: Remove specific review items from risk assessment documents.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/risk-assessments/{riskAssessmentId}/review-items
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (review authority)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `riskAssessmentId` | string (ObjectId) | Yes | Risk assessment document ID |

##### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `majorCategoryId` | string | No | Major category filter |
| `subCategoryId` | string | No | Sub category filter |
| `reviewId` | string (ObjectId) | Yes | Review item ID to delete |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessments/64f8b5c2a1b2c3d4e5f6a795/review-items?reviewId=64f8b5c2a1b2c3d4e5f6a797
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "message": "Review item deleted successfully",
  "deletedReviewItem": {
    "_id": "64f8b5c2a1b2c3d4e5f6a797",
    "text": "고소 작업 시 안전 장비 착용 절차가 구체적으로 명시되지 않았습니다.",
    "severity": "HIGH",
    "status": "RESOLVED",
    "deletedAt": "2024-08-24T12:30:00.000Z"
  },
  "riskAssessmentDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a795",
    "approveState": "PENDING",
    "reviewItems": [],
    "updatedAt": "2024-08-24T12:30:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Item Verification**: Confirms review item exists and belongs to the document
2. **Permission Check**: Validates user has authority to delete the review item
3. **Soft Delete**: Marks review item as deleted rather than permanent removal
4. **Document Update**: Updates document's review status if all items resolved
5. **Activity Log**: Records deletion action for audit and compliance purposes

---

## Work Plan Operations (2 Endpoints)

### 14. PATCH /:contractorUUID/work-plan-documents/vehicle-operation/:workPlanDocumentId/work-plan-actors/:actorId/status

#### 1. Endpoint Overview
Updates the settlement/completion status of a specific work plan actor in a vehicle operation work plan document. This endpoint allows marking individual workers or equipment operators as settled (완료) or unsettled (미완료) in their assigned tasks.

**Primary Purpose**: Toggle work plan actor completion status for task tracking.

#### 2. HTTP Method & URL
```
PATCH /v1/documents/contractors/{contractorUUID}/work-plan-documents/vehicle-operation/{workPlanDocumentId}/work-plan-actors
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (update authority)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `workPlanDocumentId` | string (ObjectId) | Yes | Work plan document ID |

##### Request Body
```typescript
{
  _id: string;         // Actor ID within the work plan
  isSettled: boolean;  // Settlement status (true = completed, false = pending)
  target: string;      // Target identifier for the actor
}
```

#### 5. Request/Response Examples

##### Request Example
```http
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/work-plan-documents/vehicle-operation/64f8b5c2a1b2c3d4e5f6a798/work-plan-actors
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "_id": "64f8b5c2a1b2c3d4e5f6a799",
  "isSettled": true,
  "target": "excavator_operator_001"
}
```

##### Success Response (200 OK)
```json
{
  "workPlanDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a798",
    "kind": "WorkPlanForVehicleOperationsDocument",
    "taskDescription": "굴삭기 운영 작업 계획",
    "workingDay": "2024-08-24T00:00:00.000Z",
    "workPlanActors": [
      {
        "_id": "64f8b5c2a1b2c3d4e5f6a799",
        "target": "excavator_operator_001",
        "actorName": "김굴삭기",
        "role": "굴삭기 운전자",
        "isSettled": true,
        "settledAt": "2024-08-24T13:00:00.000Z",
        "assignedTasks": [
          "기초 굴착 작업",
          "토사 운반"
        ]
      }
    ],
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "completionStatus": {
      "totalActors": 3,
      "settledActors": 2,
      "completionPercentage": 66.7
    },
    "updatedAt": "2024-08-24T13:00:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Document Validation**: Ensures work plan document exists and user has access
2. **Actor Identification**: Locates specific actor within the work plan document
3. **Status Update**: Updates actor settlement status and timestamp
4. **Progress Calculation**: Recalculates overall work plan completion percentage
5. **Notification**: Notifies relevant parties of task completion status changes

---

### 15. DELETE /:contractorUUID/work-plan-documents/:documentId

#### 1. Endpoint Overview
Performs a soft delete of a work plan document. This endpoint marks the document as deleted while preserving data for audit and compliance purposes. The document becomes unavailable for normal operations but remains in the system for historical tracking.

**Primary Purpose**: Soft delete work plan documents while maintaining audit trail.

#### 2. HTTP Method & URL
```
DELETE /v1/documents/contractors/{contractorUUID}/work-plan-documents/{documentId}
```

#### 3. Authentication & Authorization

**Authentication Required**: Yes  
**Authorization Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`  
**Bearer Token**: Required in Authorization header  

**Required Roles**: 
- `OWNER` - Construction site owner (full access)
- `CO_OWNER` - Co-owner with full access  
- `MANAGER` - Site manager (delete authority)

#### 4. Request Parameters

##### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | Yes | Contractor unique identifier |
| `documentId` | string (ObjectId) | Yes | Work plan document ID to delete |

#### 5. Request/Response Examples

##### Request Example
```http
DELETE /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/work-plan-documents/64f8b5c2a1b2c3d4e5f6a798
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

##### Success Response (200 OK)
```json
{
  "message": "Work plan document successfully deleted",
  "deletedDocument": {
    "_id": "64f8b5c2a1b2c3d4e5f6a798",
    "kind": "WorkPlanForVehicleOperationsDocument",
    "taskDescription": "굴삭기 운영 작업 계획",
    "workingDay": "2024-08-24T00:00:00.000Z",
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "companyName": "건설회사"
    },
    "approveState": "PENDING",
    "isDeleted": true,
    "deletedAt": "2024-08-24T13:30:00.000Z",
    "deletedBy": "550e8400-e29b-41d4-a716-446655440001",
    "createdAt": "2024-08-24T08:00:00.000Z"
  }
}
```

#### 6. Business Logic & Database Operations

1. **Document Verification**: Confirms document exists and belongs to contractor
2. **Permission Check**: Validates user has authority to delete the document
3. **Dependency Check**: Ensures no active references or dependencies exist
4. **Soft Delete**: Marks document as deleted with timestamp and user attribution
5. **Cleanup**: Handles any related cleanup tasks like notification cancellations

---

## Common Response Patterns

### Success Response Structure
All endpoints follow a consistent response pattern:
```typescript
{
  [resourceName]: {
    _id: string;
    kind: string;
    // ... resource-specific fields
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
  }
}
```

### Error Response Structure
```typescript
{
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp: string;
  path: string;
}
```

### Common Error Codes
| Code | Scenario | Description |
|------|----------|-------------|
| 400 | Bad Request | Invalid parameters or request body |
| 401 | Unauthorized | Authentication failure |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 422 | Unprocessable Entity | Validation errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | System error |

---

## Technical Implementation Notes

### Transaction Management
- All endpoints use dual database transactions (MySQL + MongoDB)
- Rollback mechanisms ensure data consistency
- Connection pooling optimizes performance

### File Upload Security
- File type validation and virus scanning
- Size limits enforced per file type
- S3 server-side encryption for security
- Secure URL generation for file access

### Notification System
- FCM push notifications for state changes
- Approval workflow notifications
- Real-time updates for relevant users

### Audit Trail
- Complete action logging with user attribution
- Timestamp tracking for all modifications
- Soft delete patterns maintain historical data

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0