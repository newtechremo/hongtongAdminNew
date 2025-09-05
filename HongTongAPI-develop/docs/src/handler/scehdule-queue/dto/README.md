# Schedule Queue DTO Documentation

## Component Overview

**Path**: `./src/handler/scehdule-queue/dto`  
**Type**: FOLDER  
**Priority**: P2 (Supporting functionality)  
**Domain**: Queue Management & Notifications  
**Purpose**: Defines Data Transfer Objects for scheduled queue operations and FCM notifications

## Technical Architecture

### Files in Component
- `send-initialization-state.dto.ts` - Initialization state notification DTOs
- `send-system-leave-alarm.dto.ts` - System leave alarm notification DTO

### Structure
```
src/handler/scehdule-queue/dto/
├── send-initialization-state.dto.ts
└── send-system-leave-alarm.dto.ts
```

## Core Implementation

### Initialization State DTOs
**File**: `send-initialization-state.dto.ts`

#### Contractor Initialization DTO
```typescript
export class SendContractorInitializationStateDto extends RemoFcmDataBaseDto<Contractor> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: Contractor;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
```

#### TongPlace Initialization DTO
```typescript
export class SendTongPlaceInitializationStateDto extends RemoFcmDataBaseDto<TongPlace> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: TongPlace;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
```

### System Leave Alarm DTO
**File**: `send-system-leave-alarm.dto.ts`

```typescript
export class SendSystemLeaveAlarmDto extends RemoFcmDataBaseDto<SystemLeaveAttendanceItemType> {
  constructor(params?: {
    resourceType: AllResourceType;
    receiverUUID?: string | Array<string>;
    data: SystemLeaveAttendanceItemType;
  }) {
    super();
    if (params) {
      this.resourceType = params.resourceType;
      this.data = params.data;
      if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
    }
  }
}
```

## Dependencies

### Internal Dependencies
- `../../emergency-sirens/dto/remo-fcm-base-dto` - Base FCM DTO class
- `../../contractors/entities/contractor.entity` - Contractor entity type
- `../../tong-places/entities/tong-place.entity` - TongPlace entity type
- `../../../types/message-resource-type` - Resource type definitions
- `../attendance.processor` - Attendance processing types

### External Dependencies
- None (pure TypeScript classes)

## Business Logic

### FCM Notification System
The DTOs extend `RemoFcmDataBaseDto` to standardize FCM push notifications:

#### Base Structure
- `resourceType`: Defines the type of resource being notified about
- `receiverUUID`: Target user(s) for the notification (single or multiple)
- `data`: Payload containing entity-specific information

#### Notification Types
1. **Contractor Initialization**: Notifies about contractor state changes
2. **TongPlace Initialization**: Notifies about construction site state changes
3. **System Leave Alarm**: Notifies about automatic system logout events

### Constructor Pattern
All DTOs follow a consistent constructor pattern:
- Optional parameters object
- Super class initialization
- Conditional property assignment
- Receiver UUID array support

## Integration Points

### Queue System
- **BullMQ Integration**: DTOs are serialized for queue processing
- **Worker Processing**: Consumed by queue processors
- **Scheduling**: Used in scheduled notification tasks

### FCM Service
- **Firebase Cloud Messaging**: DTOs provide notification data
- **Push Notifications**: Mobile app notifications
- **Targeting**: Single or multiple recipient support

### Related Components
- `emergency-sirens/dto/` - FCM base DTO definitions
- `contractors/entities/` - Contractor entity integration
- `tong-places/entities/` - TongPlace entity integration
- `attendance.processor` - Attendance processing integration
- `message-resource-type` - Resource type system

### Event Triggers
- **Contractor Events**: Profile updates, status changes
- **TongPlace Events**: Site initialization, configuration changes
- **System Events**: Automatic logout, session timeout

## Technical Specifications

### Data Types
- **Generic Types**: `RemoFcmDataBaseDto<T>` for type safety
- **Resource Types**: `AllResourceType` enum values
- **UUID Types**: String or string array for receivers
- **Entity Types**: Full entity objects as payload

### Performance Characteristics
- **Serialization**: Optimized for queue storage
- **Memory**: Lightweight DTO structures
- **Throughput**: Designed for high-volume notifications
- **Latency**: Minimal processing overhead

### Message Flow
1. Event occurs (initialization, system leave)
2. DTO instantiated with event data
3. DTO queued for processing
4. Queue processor sends FCM notification
5. Mobile clients receive push notification

## Reconstruction Guidelines

### File Recreation Steps

1. **Create initialization state DTO file**:
   ```bash
   touch src/handler/scehdule-queue/dto/send-initialization-state.dto.ts
   ```

2. **Define contractor initialization DTO**:
   ```typescript
   export class SendContractorInitializationStateDto extends RemoFcmDataBaseDto<Contractor> {
     constructor(params?: {
       resourceType: AllResourceType;
       receiverUUID?: string | Array<string>;
       data: Contractor;
     }) {
       super();
       if (params) {
         this.resourceType = params.resourceType;
         this.data = params.data;
         if (params.receiverUUID) this.receiverUUID = params.receiverUUID;
       }
     }
   }
   ```

3. **Create system leave alarm DTO**:
   ```typescript
   export class SendSystemLeaveAlarmDto extends RemoFcmDataBaseDto<SystemLeaveAttendanceItemType> {
     // Similar constructor pattern
   }
   ```

### Integration Requirements
1. Ensure base FCM DTO is available
2. Import required entity types
3. Configure queue system for DTO processing
4. Set up FCM service integration

### Testing Strategy
- Unit tests for DTO construction
- Integration tests with queue system
- FCM delivery verification
- Performance testing under load

## Domain Context

Within the schedule queue system, these DTOs facilitate:
- **Real-time Notifications**: Immediate push notifications for critical events
- **State Synchronization**: Keeping mobile apps in sync with server state
- **System Monitoring**: Alerting users about system-initiated actions
- **User Experience**: Providing timely feedback on system operations

The DTOs bridge the gap between business events and mobile notifications, ensuring users stay informed about important system state changes and automated actions.

### Notification Scenarios
- **Contractor Initialization**: New contractor registration, profile setup
- **TongPlace Initialization**: Site creation, configuration updates
- **System Leave Alarm**: Automatic logout due to inactivity or security

### Queue Processing
The DTOs are designed for asynchronous processing through the BullMQ system, allowing for:
- Reliable message delivery
- Retry mechanisms for failed notifications
- Scheduled notification sending
- Load balancing across worker processes