# DELETE /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}

## 1. Endpoint Overview

The Contractor Safety Education Document Removal API provides secure deletion capabilities for safety education documents with comprehensive audit trail maintenance and regulatory compliance preservation. This endpoint supports both soft deletion (for audit compliance) and permanent removal (for data privacy compliance) while maintaining referential integrity across related systems including attendance records, confirmation tracking, and approval workflows.

**Key Features:**
- Comprehensive safety education document removal with audit trail preservation
- Multi-stage deletion process supporting both soft delete and permanent removal
- File cleanup for associated images, attachments, and multimedia content
- Referential integrity maintenance across attendance, confirmation, and approval systems
- Regulatory compliance preservation with configurable deletion policies
- Permission-based deletion control with multi-level authorization
- Integration with document lifecycle management and retention policies
- Support for bulk deletion operations and cascading dependency cleanup

## 2. HTTP Method & URL

```http
DELETE /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}
```

**Path Parameters:**
- `contractorUUID` (required): UUID of the contractor organization that owns the safety education document
- `tongPlaceUUID` (required): UUID of the construction site where the safety education was conducted
- `safetyEducationId` (required): MongoDB ObjectId of the safety education document to be removed

## 3. Authentication & Authorization

**Authentication:**
- **Guard Type**: `JWTUserGuard` (JWT-based authentication)
- **Token Type**: Bearer token required in Authorization header
- **Additional Guards**: 
  - `HealthStatusCheckGuard`: System health validation
  - `EmergencySirenGuard`: Emergency state compliance validation

**Authorization:**
- **Guard Type**: `RoleGuard` (Role-based access control)
- **Required Permissions**: Contractor management permissions with document deletion capabilities
- **Access Control**: Users must have elevated permissions for document removal operations
- **Resource Validation**: System validates document ownership and deletion authorization

**Permission Matrix:**
| User Role | Required Permission | Deletion Capabilities |
|-----------|-------------------|----------------------|
| Contractor Owner | Full contractor permissions | Complete document removal including permanent deletion |
| Document Author | Document creation permissions | Soft deletion of own documents only |
| Safety Manager | Safety management permissions | Safety education document removal with audit trail |
| Site Manager | Site management permissions | Limited document removal with approval requirements |
| System Admin | Administrative permissions | Complete removal including system cleanup |

**Security Constraints:**
- **Document Ownership Validation**: Document must belong to the specified contractor
- **Deletion Permission Requirements**: User must have explicit document deletion permissions
- **Audit Trail Preservation**: Deletion activities must maintain regulatory compliance audit trails
- **Referential Integrity**: System validates and handles all dependent relationships

## 4. Request Parameters

### Path Parameters
```typescript
{
  contractorUUID: string;      // UUID v4, contractor owning the safety education document
  tongPlaceUUID: string;       // UUID v4, construction site for document validation
  safetyEducationId: string;   // MongoDB ObjectId, safety education document to remove
}
```

### Query Parameters
```typescript
{
  // Deletion Configuration
  deletionType?: 'SOFT' | 'PERMANENT'; // Optional: Deletion type (default: SOFT)
  preserveAuditTrail?: boolean;        // Optional: Maintain audit trail (default: true)
  
  // File Cleanup Options
  removeFiles?: boolean;               // Optional: Remove associated files from S3 (default: true)
  removeAttachments?: boolean;         // Optional: Remove document attachments (default: true)
  removeImages?: boolean;              // Optional: Remove safety education images (default: true)
  
  // Dependency Management
  removeConfirmations?: boolean;       // Optional: Remove confirmation records (default: false)
  removeNotes?: boolean;              // Optional: Remove associated notes (default: true)
  forceRemoval?: boolean;             // Optional: Force removal despite dependencies (admin only)
  
  // Compliance Configuration
  retentionOverride?: boolean;        // Optional: Override retention policies (admin only)
  auditReason?: string;               // Optional: Reason for deletion (for audit trail)
}
```

### Deletion Types
- `SOFT`: Document marked as deleted but preserved for audit and recovery (default)
- `PERMANENT`: Complete removal from all systems (requires elevated permissions)

### Validation Rules
- All UUIDs must be valid format (UUID v4 for UUIDs, ObjectId for MongoDB document)
- Safety education document must exist and belong to the specified contractor
- User must have contractor permissions for the specified contractor organization
- Document must not have unresolved dependencies unless `forceRemoval` is specified
- Permanent deletion requires additional authorization and audit logging
- `auditReason` required for permanent deletions in production environments

## 5. Request/Response Examples

### Request Example - Standard Soft Deletion
```http
DELETE /v1/safety-educations/contractors/550e8400-e29b-41d4-a716-446655440000/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/documents/60f7b2c8e1b2a3d4e5f6g7h8?auditReason=Document%20created%20in%20error
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Request Example - Permanent Deletion with File Cleanup
```http
DELETE /v1/safety-educations/contractors/550e8400-e29b-41d4-a716-446655440000/tong-places/6ba7b810-9dad-11d1-80b4-00c04fd430c8/documents/60f7b2c8e1b2a3d4e5f6g7h8?deletionType=PERMANENT&removeFiles=true&removeConfirmations=true&forceRemoval=true&auditReason=Data%20privacy%20compliance%20removal
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response Example - Soft Deletion
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "deletionResult": {
    "safetyEducationId": "60f7b2c8e1b2a3d4e5f6g7h8",
    "deletionType": "SOFT",
    "deletionStatus": "COMPLETED",
    "deletedAt": "2024-01-20T10:30:00.000Z",
    "deletedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8",
    "auditReason": "Document created in error"
  },
  "documentSummary": {
    "educationCategory": "NORMAL_EDUCATION",
    "educationDate": "2024-01-15T00:00:00.000Z",
    "educationTarget": "Construction workers",
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ABC Construction Co."
    },
    "tongPlace": {
      "uuid": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
      "name": "Downtown Office Complex Construction Site"
    },
    "originalCreationDate": "2024-01-15T08:00:00.000Z"
  },
  "cleanupResults": {
    "filesRemoved": {
      "images": {
        "count": 3,
        "totalSizeBytes": 5242880,
        "files": [
          "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/training-session-1.jpg",
          "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-demo-2.jpg",
          "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/group-photo-3.jpg"
        ]
      },
      "attachments": {
        "count": 2,
        "totalSizeBytes": 3145728,
        "files": [
          "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/safety-manual.pdf",
          "contractors/550e8400-e29b-41d4-a716-446655440000/safety-education/60f7b2c8e1b2a3d4e5f6g7h8/emergency-procedures.docx"
        ]
      }
    },
    "dependencyCleanup": {
      "notesRemoved": 2,
      "confirmationsPreserved": true,
      "approvalLinePreserved": true
    }
  },
  "auditTrail": {
    "auditId": "audit-60f7b2c8e1b2a3d4e5f6g7j8",
    "operation": "SAFETY_EDUCATION_SOFT_DELETE",
    "performedBy": {
      "userUUID": "6ba7b820-9dad-11d1-80b4-00c04fd430c8",
      "userName": "Site Manager Kim",
      "userRole": "CONTRACTOR_MANAGER"
    },
    "timestamp": "2024-01-20T10:30:00.000Z",
    "reason": "Document created in error",
    "complianceNotation": "Deletion performed in accordance with data management policy DMG-001",
    "retentionPolicy": "Soft deleted document retained for 7 years per regulatory requirements"
  },
  "complianceStatus": {
    "regulatoryCompliance": "MAINTAINED",
    "auditTrailPreserved": true,
    "dataRetentionCompliant": true,
    "recoverableUntil": "2031-01-20T10:30:00.000Z"
  }
}
```

### Success Response Example - Permanent Deletion
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "deletionResult": {
    "safetyEducationId": "60f7b2c8e1b2a3d4e5f6g7h8",
    "deletionType": "PERMANENT",
    "deletionStatus": "COMPLETED",
    "deletedAt": "2024-01-20T10:30:00.000Z",
    "deletedBy": "6ba7b820-9dad-11d1-80b4-00c04fd430c8",
    "auditReason": "Data privacy compliance removal"
  },
  "cleanupResults": {
    "databaseRecordsRemoved": {
      "safetyEducationDocument": 1,
      "confirmationRecords": 15,
      "unconfirmationRecords": 3,
      "noteRecords": 2,
      "auditLogEntries": 8
    },
    "filesRemoved": {
      "images": {
        "count": 3,
        "totalSizeBytes": 5242880
      },
      "attachments": {
        "count": 2,
        "totalSizeBytes": 3145728
      }
    },
    "dependencyCleanup": {
      "approvalLineUpdated": true,
      "attendanceRecordsCleaned": true,
      "reportingMetricsUpdated": true,
      "cacheEntriesInvalidated": true
    }
  },
  "auditTrail": {
    "auditId": "audit-60f7b2c8e1b2a3d4e5f6g7j9",
    "operation": "SAFETY_EDUCATION_PERMANENT_DELETE",
    "performedBy": {
      "userUUID": "6ba7b820-9dad-11d1-80b4-00c04fd430c8",
      "userName": "System Administrator",
      "userRole": "SYSTEM_ADMIN"
    },
    "timestamp": "2024-01-20T10:30:00.000Z",
    "reason": "Data privacy compliance removal",
    "complianceNotation": "Permanent deletion performed under GDPR Article 17 (Right to Erasure)",
    "authorizationLevel": "SYSTEM_ADMIN_APPROVED",
    "irreversibleWarning": "This operation cannot be undone"
  },
  "complianceStatus": {
    "dataPrivacyCompliant": true,
    "permanentRemovalConfirmed": true,
    "noRecoveryPossible": true,
    "gdprCompliant": true
  }
}
```

### Error Response Examples

**403 Forbidden - Insufficient Deletion Permissions**
```json
{
  "statusCode": 403,
  "message": "FORBIDDEN_REQUEST insufficient permissions for document deletion",
  "error": "Forbidden"
}
```

**404 Not Found - Safety Education Document**
```json
{
  "statusCode": 404,
  "message": "Safety education document not found or not accessible",
  "error": "Not Found"
}
```

**409 Conflict - Unresolved Dependencies**
```json
{
  "statusCode": 409,
  "message": "Cannot delete safety education document due to unresolved dependencies",
  "error": "Conflict",
  "dependencies": {
    "activeConfirmations": 15,
    "pendingApprovals": 1,
    "linkedReports": 2
  }
}
```

**422 Unprocessable Entity - Document Not Owned by Contractor**
```json
{
  "statusCode": 422,
  "message": "Safety education document does not belong to specified contractor",
  "error": "Unprocessable Entity"
}
```

## 6. Business Logic

### Safety Education Document Deletion Flow
```typescript
// 1. Document and permission validation
const safetyEducation = await this.safetyEducationService.findOne(safetyEducationId);
if (!safetyEducation) {
  throw new NotFoundException("Safety education document not found");
}

// Validate contractor ownership
if (safetyEducation.contractor?.uuid !== contractorUUID) {
  throw new UnprocessableEntityException("Document does not belong to specified contractor");
}

// Validate deletion permissions
const hasPermission = req.decodedToken.user.permission.Contractor?.[contractorUUID];
if (!hasPermission || !hasPermission.canDeleteDocuments) {
  throw new ForbiddenException("Insufficient permissions for document deletion");
}

// 2. Dependency analysis
const dependencies = await this.analyzeDependencies(safetyEducationId);
if (dependencies.hasBlockingDependencies && !forceRemoval) {
  throw new ConflictException("Cannot delete document due to unresolved dependencies", dependencies);
}

// 3. Execute deletion based on type
if (deletionType === 'PERMANENT') {
  await this.executePermanentDeletion(safetyEducation, cleanupOptions);
} else {
  await this.executeSoftDeletion(safetyEducation, cleanupOptions);
}
```

### Dependency Analysis and Cleanup
```typescript
// Comprehensive dependency analysis before deletion
const analyzeDependencies = async (safetyEducationId: string) => {
  const [confirmations, unconfirmations, notes, approvalItems, reports] = await Promise.all([
    this.confirmedListModel.countDocuments({ document: ObjectId(safetyEducationId) }),
    this.unconfirmedListModel.countDocuments({ document: ObjectId(safetyEducationId) }),
    this.safetyEducationModel.findById(safetyEducationId, 'notes'),
    this.approvalItemModel.countDocuments({ safetyEducationId }),
    this.reportModel.countDocuments({ referencedDocuments: safetyEducationId })
  ]);

  const dependencies = {
    activeConfirmations: confirmations,
    activeUnconfirmations: unconfirmations,
    associatedNotes: notes?.notes?.length || 0,
    pendingApprovals: approvalItems,
    linkedReports: reports,
    hasBlockingDependencies: (confirmations > 0 || unconfirmations > 0) && !removeConfirmations
  };

  return dependencies;
};

// Cascading dependency cleanup
const executeDependencyCleanup = async (safetyEducationId: string, options: CleanupOptions) => {
  const cleanupTasks = [];

  if (options.removeConfirmations) {
    cleanupTasks.push(
      this.confirmedListModel.deleteMany({ document: ObjectId(safetyEducationId) }),
      this.unconfirmedListModel.deleteMany({ document: ObjectId(safetyEducationId) })
    );
  }

  if (options.removeNotes) {
    cleanupTasks.push(
      this.safetyEducationModel.updateOne(
        { _id: ObjectId(safetyEducationId) },
        { $unset: { notes: 1 } }
      )
    );
  }

  if (options.removeFiles) {
    const fileCleanupTasks = await this.prepareFileCleanup(safetyEducationId);
    cleanupTasks.push(...fileCleanupTasks);
  }

  await Promise.all(cleanupTasks);
};
```

### File Cleanup Operations
```typescript
// S3 file cleanup for safety education documents
const executeFileCleanup = async (safetyEducation: SafetyEducationDocument) => {
  const filesToDelete = [];
  
  // Collect image files
  if (safetyEducation.safetyEducationImages) {
    filesToDelete.push(...safetyEducation.safetyEducationImages.map(url => ({
      type: 'image',
      url,
      key: this.extractS3KeyFromUrl(url)
    })));
  }
  
  // Collect attachment files
  if (safetyEducation.attachments) {
    filesToDelete.push(...safetyEducation.attachments.map(attachment => ({
      type: 'attachment',
      url: attachment.url,
      key: this.extractS3KeyFromUrl(attachment.url),
      originalName: attachment.originalName,
      sizeInBytes: attachment.sizeInBytes
    })));
  }
  
  // Execute S3 deletion operations
  const deletionResults = await Promise.allSettled(
    filesToDelete.map(file => this.s3Service.deleteObject({
      Bucket: process.env.AWS_S3_PRIVATE_BUCKET,
      Key: file.key
    }))
  );
  
  return {
    filesProcessed: filesToDelete.length,
    successfulDeletions: deletionResults.filter(r => r.status === 'fulfilled').length,
    failedDeletions: deletionResults.filter(r => r.status === 'rejected').length,
    deletedFiles: filesToDelete
  };
};
```

## 7. Error Handling

### HTTP Status Codes
- **200 OK**: Safety education document successfully deleted
- **400 Bad Request**: Invalid request parameters or malformed document ID
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Insufficient permissions for document deletion
- **404 Not Found**: Safety education document not found
- **409 Conflict**: Cannot delete due to unresolved dependencies
- **422 Unprocessable Entity**: Document ownership validation failures
- **429 Too Many Requests**: Rate limiting exceeded
- **500 Internal Server Error**: Database deletion or file cleanup errors

### Deletion Process Errors
1. **Permission Validation Failures**: User lacks required deletion permissions
2. **Document Ownership Violations**: Document doesn't belong to specified contractor
3. **Dependency Resolution Errors**: Blocking dependencies prevent deletion
4. **File Cleanup Failures**: S3 file deletion errors during cleanup
5. **Database Consistency Errors**: Transaction failures during multi-collection cleanup
6. **Audit Trail Creation Failures**: Audit logging errors during deletion process

## 8. Database Operations

### Primary Data Sources
- **MongoDB Collections**:
  - `SafetyEducation`: Main document deletion or soft delete marking
  - `RiskAssessmentConfirmedList`: Confirmation records cleanup
  - `RiskAssessmentUnConfirmedList`: Unconfirmed records cleanup
  - `AuditLog`: Deletion audit trail creation
- **AWS S3**: Physical file deletion from secure storage buckets
- **MySQL Tables**:
  - `contractors`: Contractor permission validation
  - `audit_logs`: Additional audit trail in relational format

### Transactional Deletion Process
```javascript
// MongoDB transaction for safe deletion
const session = await this.mongoConnection.startSession();

try {
  await session.withTransaction(async () => {
    // Soft deletion: mark document as deleted
    if (deletionType === 'SOFT') {
      await this.safetyEducationModel.updateOne(
        { _id: ObjectId(safetyEducationId) },
        {
          $set: {
            isDeleted: true,
            deletedAt: new Date(),
            deletedBy: req.decodedToken.user.uuid,
            deletionReason: auditReason,
            deletionType: 'SOFT'
          }
        },
        { session }
      );
    } else {
      // Permanent deletion: remove document completely
      await this.safetyEducationModel.deleteOne(
        { _id: ObjectId(safetyEducationId) },
        { session }
      );
    }

    // Remove dependent records if requested
    if (removeConfirmations) {
      await Promise.all([
        this.confirmedListModel.deleteMany({ document: ObjectId(safetyEducationId) }, { session }),
        this.unconfirmedListModel.deleteMany({ document: ObjectId(safetyEducationId) }, { session })
      ]);
    }

    // Create audit trail record
    await this.auditLogModel.create([{
      operation: deletionType === 'PERMANENT' ? 'SAFETY_EDUCATION_PERMANENT_DELETE' : 'SAFETY_EDUCATION_SOFT_DELETE',
      resourceType: 'SAFETY_EDUCATION',
      resourceId: safetyEducationId,
      performedBy: req.decodedToken.user.uuid,
      performedAt: new Date(),
      reason: auditReason,
      metadata: {
        contractorUUID,
        tongPlaceUUID,
        deletionOptions: cleanupOptions
      }
    }], { session });
  });
} finally {
  await session.endSession();
}
```

### File Deletion Coordination
```typescript
// Coordinated file and database cleanup
const executeCoordinatedDeletion = async (safetyEducation: SafetyEducationDocument) => {
  // 1. Execute database operations first
  const databaseResult = await this.executeDatabaseDeletion(safetyEducation);
  
  // 2. Execute file cleanup (can be async for soft delete)
  const fileCleanupPromise = this.executeFileCleanup(safetyEducation);
  
  // 3. For permanent deletion, wait for file cleanup
  if (deletionType === 'PERMANENT') {
    const fileResult = await fileCleanupPromise;
    return { databaseResult, fileResult };
  } else {
    // For soft delete, file cleanup can continue in background
    fileCleanupPromise.catch(error => {
      this.logger.error('Background file cleanup failed', error);
      // Log but don't fail the deletion
    });
    return { databaseResult, fileResult: { status: 'BACKGROUND_PROCESSING' } };
  }
};
```

## 9. Integration Points

### External Services
- **AWS S3**: Secure file deletion for images and attachments
- **Contractor Service**: Permission validation and ownership verification
- **TongPlace Service**: Construction site validation and access control
- **Audit Service**: Comprehensive deletion audit trail creation
- **Notification Service**: Stakeholder notifications for document deletions

### Related APIs
- `GET /v1/safety-educations/list/{tongPlaceUUID}`: List remaining safety education documents
- `POST /v1/safety-educations/contractors/{contractorUUID}/tong-places/{tongPlaceUUID}`: Create replacement safety education
- `GET /v1/audit-logs/safety-education/{safetyEducationId}`: View deletion audit trail
- `DELETE /v1/safety-educations/partner-companies/{partnerCompanyUUID}/tong-places/{tongPlaceUUID}/documents/{safetyEducationId}`: Partner company document deletion

### System Integration
- **Cache Invalidation**: Related cache entries invalidated after deletion
- **Dashboard Updates**: Safety education metrics updated to reflect deletions
- **Mobile Synchronization**: Deleted documents removed from mobile app caches
- **Reporting Systems**: Deletion impacts reflected in compliance and audit reports

## 10. Performance Considerations

### Deletion Optimization Strategies
- **Batch File Operations**: Multiple S3 file deletions processed in batches
- **Background Cleanup**: Non-critical cleanup operations performed asynchronously
- **Transaction Optimization**: Minimal transaction scope for database consistency
- **Connection Pooling**: Efficient database connection management during complex deletions

### Scalability Factors
- **File Cleanup Queuing**: Large file cleanup operations queued for background processing
- **Database Transaction Management**: Optimized transaction handling for complex multi-collection operations
- **Memory Management**: Efficient memory usage during large file deletion operations
- **Concurrent Deletion Limits**: Rate limiting for concurrent deletion requests

### Performance Monitoring Metrics
- **Deletion Processing Time**: Monitor time to complete full deletion process
- **File Cleanup Duration**: Track S3 file deletion performance
- **Database Transaction Time**: Monitor transaction execution time for complex deletions
- **Background Process Completion**: Track completion rates for background cleanup operations

## 11. Security & Compliance

### Access Control Security
- **Multi-Level Authorization**: JWT authentication plus contractor-specific deletion permissions
- **Document Ownership Verification**: Strict validation of document ownership before deletion
- **Audit Trail Maintenance**: Comprehensive logging of all deletion activities
- **Permission Escalation Controls**: Higher permissions required for permanent deletions

### Data Protection
- **Secure File Deletion**: S3 files securely removed with proper cleanup verification
- **Personal Data Compliance**: GDPR-compliant permanent deletion capabilities
- **Audit Trail Preservation**: Deletion audit trails maintained for regulatory compliance
- **Recovery Protection**: Soft-deleted documents protected from unauthorized recovery

### Construction Safety Compliance
- **Regulatory Compliance Preservation**: Deletion processes maintain regulatory audit trail requirements
- **Safety Record Integrity**: Document deletion doesn't compromise safety compliance tracking
- **Legal Protection**: Proper deletion audit trails protect organizations from legal liability
- **Quality Assurance**: Deletion processes ensure data quality and system integrity

### Business Compliance
- **Document Lifecycle Management**: Deletion supports proper document lifecycle management
- **Liability Protection**: Proper deletion processes protect organizations from data liability
- **Insurance Compliance**: Deletion audit trails support insurance compliance requirements
- **Quality Control**: Systematic deletion processes ensure consistent data management quality

---

**Last Updated**: 2024-01-15  
**API Version**: v1  
**Documentation Version**: 1.0