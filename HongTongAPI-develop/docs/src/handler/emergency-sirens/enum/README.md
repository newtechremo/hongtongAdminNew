# Emergency Sirens Enum Documentation

## 📋 Component Overview

**Path**: `./src/handler/emergency-sirens/enum`  
**Type**: FOLDER (P1 - Core Business Functionality)  
**Domain**: Safety Management - Emergency Response Constants & Types  
**Last Updated**: 2025-01-14

## 🎯 Purpose

The emergency-sirens enum module defines **type-safe constants and enumerations** for the emergency siren system. These enums provide standardized values for emergency states, activation modes, FCM notification configurations, and platform-specific messaging options within the 현장통 (HongTong) safety management platform.

## 🏗️ Technical Architecture

### Enum Structure
```
enum/
├── emergency-siren.enum.ts              # Emergency state management
├── emergency-settings.enum.ts           # Emergency activation modes
├── fcm-android.enum.ts                  # Android notification priorities
├── fcm-message.enum.ts                  # FCM message delivery types
└── fcm-web.enum.ts                      # Web push notification settings
```

### Design Patterns
- **Dual Enum Pattern**: String enums with numeric counterparts for database indexing
- **Swagger Documentation**: Business-friendly descriptions for API documentation
- **Internationalization**: Korean descriptions for user-facing content
- **Type Safety**: Strong TypeScript typing with const assertions

## 📊 Enum Analysis

### 1. Emergency State Management (`emergency-siren.enum.ts`)

**Primary Purpose**: Defines emergency siren activation and deactivation states.

#### AccidentState Enum
```typescript
export enum AccidentState {
  Activating = 0,    // Emergency is currently active
  DeActivated = 1    // Emergency has been resolved/deactivated
}
```

**Business Logic**:
- **Numeric Values**: Database-friendly integer storage
- **State Transition**: Activating → DeActivated (one-way flow)
- **Index Usage**: Optimized for database queries and filtering

#### AccidentStateName Constants
```typescript
export const AccidentStateName = {
  Activating: 'Activating',
  DeActivated: 'DeActivated',
} as const;

export type AccidentStateNameType = keyof typeof AccidentState;
```

**Features**:
- **Type Safety**: Prevents invalid state string assignments
- **Const Assertion**: Immutable constant object
- **API Compatibility**: String representations for JSON serialization

#### Swagger Documentation
```typescript
export const AccidentStateNameForSwagger = {
  Activating: '위급사이렌 발동중',    // Emergency siren activated
  DeActivated: '위급사이렌 해제됨',   // Emergency siren deactivated
} as const;
```

**Usage Context**:
- **UI Display**: Korean descriptions for user interface
- **API Documentation**: Business-friendly Swagger descriptions
- **Audit Logs**: Human-readable state change tracking

### 2. Emergency Activation Modes (`emergency-settings.enum.ts`)

**Primary Purpose**: Controls when emergency sirens can be activated based on scheduling rules.

#### EmergencySettingsMode Enum
```typescript
export enum EmergencySettingsMode {
  NONE = 'NONE',                    // Default mode (same as ALL_DAYS)
  WEEK_DAYS_ONLY = 'WEEK_DAYS_ONLY', // Monday-Friday activation only
  ALL_DAYS = 'ALL_DAYS',            // 24/7 activation including weekends/holidays
}
```

**Business Rules**:
1. **NONE**: Default fallback, equivalent to ALL_DAYS behavior
2. **WEEK_DAYS_ONLY**: Restricts emergency activation to business days
3. **ALL_DAYS**: Permits emergency activation on any day of the year

#### Numeric Index Mapping
```typescript
export const EmergencySettingsModeNumber = {
  NONE: 0,
  WEEK_DAYS_ONLY: 1,
  ALL_DAYS: 2,
} as const;
```

**Database Optimization**:
- **Dual Storage**: String enum + numeric index for flexible querying
- **Index Queries**: Numeric values for efficient database filtering
- **Range Operations**: Supports greater/less than operations on activation modes

#### Swagger Documentation
```typescript
export enum EmergencySettingsModeForSwagger {
  NONE = '미선택 모드로 ALL_DAYS 와 동일하게 모든 일 발동 가능 모드, index = 0',
  WEEK_DAYS_ONLY = '평일만 가능한 모드, index = 1',
  ALL_DAYS = '주말 공휴일 포함 모드, index = 2',
}
```

**Integration Points**:
- **Holiday Module**: Works with national holidays for WEEK_DAYS_ONLY mode
- **Time Validation**: Coordinates with time window validation logic
- **Permission System**: Respects role-based emergency activation rights

### 3. Android FCM Configuration (`fcm-android.enum.ts`)

**Primary Purpose**: Defines Android-specific Firebase Cloud Messaging notification behaviors.

#### Android Message Priority
```typescript
export enum AndroidMessagePriorityEnum {
  high = 'high',      // High priority for immediate delivery
  normal = 'normal',  // Normal priority for standard delivery
}
```

**Firebase Integration**:
- **High Priority**: Forces immediate wake-up of sleeping devices
- **Normal Priority**: Respects device battery optimization settings
- **Emergency Context**: Always uses 'high' for emergency siren notifications

#### Notification Priority (Display)
```typescript
export enum FCMNotificationPriorityEnum {
  'min' = 'min',         // Minimal UI presence
  'low' = 'low',         // Reduced UI prominence
  'default' = 'default', // Standard notification display
  'high' = 'high',       // Enhanced UI prominence
  'max' = 'max',         // Maximum UI attention
}
```

**UI Behavior Control**:
- **min/low**: Subtle notifications for non-critical updates
- **default**: Standard notification appearance
- **high/max**: Prominent display for emergency situations

#### Notification Visibility
```typescript
export enum FCMNotificationVisibilityEnum {
  'private' = 'private', // Hide sensitive content on lock screen
  'public' = 'public',   // Show full content on lock screen
  'secret' = 'secret',   // Hide notification entirely on secure lock screens
}
```

**Security Context**:
- **Emergency Notifications**: Use 'public' for immediate visibility
- **Sensitive Data**: Use 'private' to protect personal information
- **Secure Environments**: Use 'secret' for high-security workplaces

#### Notification Proxy Settings
```typescript
export enum FCMNotificationProxyEnum {
  'allow' = 'allow',  // Allow notification proxying
  'deny' = 'deny',    // Prevent notification proxying
}
```

### 4. FCM Message Types (`fcm-message.enum.ts`)

**Primary Purpose**: Categorizes different FCM message delivery mechanisms.

#### Message Delivery Types
```typescript
export enum FcmMessageTypeEnum {
  SINGLE = 'SINGLE',         // Single device token targeting
  TOPIC = 'TOPIC',           // Topic subscription messaging
  CONDITIONAL = 'CONDITIONAL', // Conditional topic messaging
  MULTICAST = 'MULTICAST',   // Multiple device token targeting
}
```

**Delivery Strategies**:

**SINGLE**:
- **Use Case**: Direct user notification (emergency initiator confirmation)
- **Target**: Specific device token
- **Performance**: Fastest delivery for individual users

**TOPIC**:
- **Use Case**: Worksite-wide emergency broadcasts
- **Target**: All users subscribed to worksite topic
- **Performance**: Efficient for large groups

**CONDITIONAL**:
- **Use Case**: Complex targeting (e.g., "contractors AND managers")
- **Target**: Boolean logic on topic subscriptions
- **Performance**: Flexible but requires careful topic management

**MULTICAST**:
- **Use Case**: Specific user group notifications (evacuee list)
- **Target**: Array of device tokens
- **Performance**: Batch delivery with individual tracking

#### Swagger Documentation
```typescript
export enum FCMMessageTypeEnumForSwagger {
  SINGLE = '전달된 디바이스 토큰을 대상으로 하는 단일 메시지 생성.',
  TOPIC = '구독중인 주제에 대한 메시지 생성.',
  CONDITIONAL = "구독중인 주제들에 대한 조건부 메시지 생성.(예: ''foo' in topics && 'bar' in topics')",
  MULTICAST = '전달된 디바이스 토큰 리스트를 대상으로 하는 메시지 생성.',
}
```

### 5. Web Push Configuration (`fcm-web.enum.ts`)

**Primary Purpose**: Controls web browser notification text direction for international support.

#### Text Direction
```typescript
export enum FCMDirEnum {
  auto = 'auto', // Browser-determined direction
  ltr = 'ltr',   // Left-to-right (Korean, English)
  rtl = 'rtl',   // Right-to-left (Arabic, Hebrew)
}
```

**Internationalization Support**:
- **auto**: Automatic detection based on content language
- **ltr**: Explicit left-to-right for Korean/English content
- **rtl**: Support for right-to-left languages in international deployments

## 🔗 Dependencies & Integration

### Internal Dependencies
```typescript
// No internal dependencies - pure constant definitions
// Usage by other modules through imports
```

### External Dependencies
```typescript
// TypeScript core types only
// No external library dependencies
```

### Integration Patterns
```typescript
// DTO Integration
import { EmergencySettingsMode } from '../enum/emergency-settings.enum';
@IsEnum(EmergencySettingsMode)
initiateMode: EmergencySettingsMode;

// Entity Integration
@Column({ default: EmergencySettingsMode.ALL_DAYS })
initiateMode: EmergencySettingsMode;

// Service Logic Integration
if (setting.initiateMode === EmergencySettingsMode.WEEK_DAYS_ONLY) {
  // Validate against weekday schedule
}
```

## 🛡️ Type Safety & Validation

### Enum Usage Patterns
```typescript
// Type-safe enum usage
const state: AccidentState = AccidentState.Activating;

// String literal type enforcement
const stateName: AccidentStateNameType = 'Activating';

// Numeric index access
const modeIndex = EmergencySettingsModeNumber.ALL_DAYS; // 2
```

### Validation Integration
```typescript
// DTO validation
@IsEnum(EmergencySettingsMode)
mode: EmergencySettingsMode;

// Numeric validation
@IsEnum(EmergencySettingsModeNumber)
modeIndex: number;

// Dynamic validation
@IsIn(Object.keys(AccidentStateName))
stateName: string;
```

## 🌐 Internationalization Support

### Korean Business Descriptions
- **User Interface**: Korean descriptions for end-user display
- **API Documentation**: Business-friendly Korean explanations
- **Audit Logs**: Localized state change descriptions

### Multi-language Preparation
```typescript
// Extensible pattern for additional languages
export const AccidentStateNameForSwagger = {
  Activating: '위급사이렌 발동중',
  DeActivated: '위급사이렌 해제됨',
} as const;

// Future: AccidentStateNameForEnglish, AccidentStateNameForJapanese
```

## 📱 Platform-Specific Configurations

### Android Optimization
- **Priority Mapping**: High priority for emergency notifications
- **Visibility Control**: Public visibility for immediate access
- **Proxy Settings**: Optimized for emergency delivery

### iOS Compatibility
- **APNS Integration**: Compatible with iOS notification priorities
- **Critical Alerts**: Support for bypass Do Not Disturb mode
- **Sound Configuration**: Custom emergency alert sounds

### Web Browser Support
- **Text Direction**: International language support
- **Browser Compatibility**: Standard web push notification features
- **Progressive Web App**: Enhanced notification capabilities

## 🔄 State Machine Integration

### Emergency Lifecycle
```typescript
// State transition validation
function validateStateTransition(
  from: AccidentState,
  to: AccidentState
): boolean {
  // Emergency can only transition from Activating to DeActivated
  if (from === AccidentState.Activating && to === AccidentState.DeActivated) {
    return true;
  }
  return false;
}
```

### Mode-based Logic
```typescript
// Activation time validation
function canActivateEmergency(
  mode: EmergencySettingsMode,
  currentTime: Date,
  isWeekday: boolean,
  isHoliday: boolean
): boolean {
  switch (mode) {
    case EmergencySettingsMode.WEEK_DAYS_ONLY:
      return isWeekday && !isHoliday;
    case EmergencySettingsMode.ALL_DAYS:
    case EmergencySettingsMode.NONE:
    default:
      return true;
  }
}
```

## 🛠️ Reconstruction Guidelines

### 1. Enum Definition Standards
```typescript
// String enum with explicit values
export enum BusinessEnum {
  VALUE_ONE = 'VALUE_ONE',
  VALUE_TWO = 'VALUE_TWO',
}

// Corresponding numeric mapping
export const BusinessEnumNumber = {
  VALUE_ONE: 0,
  VALUE_TWO: 1,
} as const;

// Swagger documentation
export enum BusinessEnumForSwagger {
  VALUE_ONE = 'Business description in Korean',
  VALUE_TWO = 'Another business description',
}
```

### 2. Type Definition Patterns
```typescript
// Type derivation from enum
export type BusinessEnumType = keyof typeof BusinessEnum;

// Const assertion for immutability
export const BusinessConstants = {
  KEY: 'value',
} as const;
```

### 3. Integration Best Practices
```typescript
// DTO validation
@IsEnum(BusinessEnum)
enumField: BusinessEnum;

// Entity default values
@Column({ default: BusinessEnum.DEFAULT_VALUE })
enumColumn: BusinessEnum;

// Service logic
if (value === BusinessEnum.SPECIFIC_VALUE) {
  // Handle specific case
}
```

## 🔍 Code Quality Metrics

- **Enum Count**: 5 enum files
- **Total Enum Values**: 20+ distinct values
- **Type Safety**: 100% TypeScript enum coverage
- **Documentation**: Korean + English descriptions
- **Integration**: Used across DTOs, entities, and services
- **Maintainability**: Consistent naming patterns

## 🎯 Business Rules Implementation

1. **Emergency State Transition**: One-way flow from Activating to DeActivated
2. **Activation Scheduling**: Mode-based time window enforcement
3. **Notification Priority**: Emergency contexts always use high priority
4. **Security Compliance**: Configurable visibility for sensitive environments
5. **Platform Optimization**: Specific configurations for Android/iOS/Web
6. **Internationalization**: Multi-language support preparation

---

**Note**: These enums provide the **type-safe foundation** for the emergency siren system, ensuring consistent behavior, proper validation, and maintainable code across all emergency management operations within the 현장통 platform.