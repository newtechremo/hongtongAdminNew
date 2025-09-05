# Client Images Documentation

## Component Overview

**Path**: `./client/images/`  
**Type**: FOLDER (Static Assets)  
**Priority**: P3 (Configuration/Utilities)  
**Files**: 1 file  

This folder contains static image assets used for documentation and system state visualization within the HongTong construction site management system.

## Technical Architecture

### Structure
```
client/images/
└── user-state.png          # User state flow diagram
```

### Purpose
- **Static Asset Storage**: Contains visual documentation assets
- **System Documentation**: Provides visual representations of system workflows
- **State Flow Visualization**: Illustrates user lifecycle and state transitions

## Core Implementation Details

### File Analysis

#### user-state.png
- **Type**: PNG image diagram
- **Purpose**: Visual representation of user state transitions in the system
- **Content**: Korean language flowchart showing user lifecycle states
- **Usage**: Documentation and system understanding

### State Flow Diagram Analysis

The `user-state.png` file illustrates the complete user lifecycle in the HongTong system:

#### State Transitions (Left Flow - Individual Users)
1. **유저로부터 받은 인증** → `NEED_PASSWORD_SET`
2. **비밀번호 설정** → `ACCOUNT_INITIALIZED`
3. **추가 정보 입력 (프로필)** → `PROFILE_SETTING_INITIALIZED`
4. **약관 동의** → `TERMS_OF_SERVICE_AGREEMENT`
5. **전자서명 등록** → `SIGNATURE_INITIALIZED_AND_COMPLETED`
6. **탈퇴** → `REMOVED`

#### State Transitions (Middle Flow - Workers with Attendance)
1. **단건 등록 (당일 출근)** → `PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE`
2. **비밀번호 설정 (레간 비밀번호) + 추가 정보 입력 (프로필)** → `PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE`
3. **약관 동의** → `TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE`
4. **전자서명 등록** → `SIGNATURE_INITIALIZED_AND_COMPLETED`
5. **현장장이 출근허가API 호출** → User removal process

#### State Transitions (Right Flow - Bulk Registration)
1. **단건 등록 (추후 출근)** → `PROFILE_SETTING_INITIALIZED`
2. **비밀번호 설정 (레간 비밀번호) + 추가 정보 입력 (프로필)** → `PROFILE_SETTING_INITIALIZED`
3. **약관 동의** → `TERMS_OF_SERVICE_AGREEMENT`
4. **전자서명 등록** → `SIGNATURE_INITIALIZED_AND_COMPLETED`

## Dependencies

### Internal Dependencies
- No code dependencies (static asset)
- Referenced in documentation and possibly API responses

### External Dependencies
- None (static PNG file)

## Business Logic and Rules

### User State Management
- **Multi-path Registration**: Supports both immediate attendance and future attendance registration
- **Progressive Completion**: Users advance through defined states sequentially
- **Attendance Integration**: Special handling for users who register with immediate attendance needs
- **Removal Process**: Clear termination path for user accounts

### State Validation Rules
- Each state transition requires completion of previous state
- Attendance-based registration has parallel processing paths
- Electronic signature is final step before full activation
- User removal can occur from the final active state

## Integration Points

### System Integration
- **User Management Module**: Referenced in user registration and state tracking
- **Attendance System**: Integrated with attendance-based registration flow
- **Authentication System**: Connects to password setting and account initialization
- **Document System**: Related to terms of service and electronic signature processes

### API Integration
- **User Registration APIs**: Follow the state flow defined in diagram
- **Attendance Permission APIs**: Handle attendance-based user flows
- **User Removal APIs**: Process user termination workflows

## Technical Specifications

### File Specifications
- **Format**: PNG (Portable Network Graphics)
- **Content**: Korean language state flow diagram
- **Purpose**: Documentation and system understanding
- **Location**: Static asset serving directory

### Supported Operations
- Static file serving
- Documentation reference
- System workflow visualization

## Reconstruction Guidelines

### Setup Requirements
1. **Directory Structure**: Maintain `client/images/` folder structure
2. **File Placement**: Place image assets in designated images folder
3. **Documentation**: Update this README when adding new images

### Adding New Images
1. Place image files in `client/images/` directory
2. Use descriptive filenames (e.g., `user-state.png`)
3. Update documentation with new asset descriptions
4. Consider internationalization for text-heavy diagrams

### Maintenance
- **Regular Review**: Ensure state diagrams match current system implementation
- **Version Control**: Track changes to visual documentation
- **Accessibility**: Consider alternative text descriptions for screen readers

## Usage Examples

### Documentation Reference
```markdown
![User State Flow](./client/images/user-state.png)
```

### System Integration
The state flow diagram serves as reference for:
- User registration API development
- State transition validation logic
- Business process documentation
- Developer onboarding materials

---

**Note**: This static asset folder is part of the P3 priority level components, focusing on configuration and documentation utilities. The user state diagram is essential for understanding the complete user lifecycle in the HongTong system.