# Team Attendances DTO Documentation

## Overview

The `team-attendances/dto` module defines Data Transfer Objects for the TeamAttendances domain. This is a P1 priority module containing core API interface definitions for team attendance management operations. Currently, the module represents a minimal implementation pattern typical of placeholder or future-expansion domains.

## Component Structure

### Files in this Module
- `create-team-attendance.dto.ts` - DTO for creating new team attendance records
- `update-team-attendance.dto.ts` - DTO for updating existing team attendance records

## Core Implementation

### CreateTeamAttendanceDto

**Purpose**: Defines the data structure for creating new team attendance records via API requests.

**Implementation**:
```typescript
export class CreateTeamAttendanceDto {}
```

**Current State**: Empty class implementation - placeholder for future development

**Design Pattern**: Follows the standard NestJS DTO naming convention

### UpdateTeamAttendanceDto

**Purpose**: Defines the data structure for updating existing team attendance records.

**Implementation**:
```typescript
export class UpdateTeamAttendanceDto extends PartialType(CreateTeamAttendanceDto) {}
```

**Current State**: Extends CreateTeamAttendanceDto as a PartialType, making all fields optional

**Design Pattern**: Uses NestJS `PartialType` utility for automatic field optionality

## Technical Architecture

### Dependencies

**Internal Dependencies**:
- `CreateTeamAttendanceDto` (within same module)

**External Dependencies**:
- `@nestjs/swagger` - Provides `PartialType` utility
- NestJS framework for DTO patterns

### Integration Points

This DTO module is designed to integrate with:
- **TeamAttendancesController** - For request/response data validation
- **TeamAttendancesService** - For business logic parameter typing
- **API Documentation** - Swagger/OpenAPI schema generation
- **Validation Pipeline** - NestJS validation decorators (when implemented)

## Business Logic

### Domain Context

The team attendance system represents:
- **Team-Level Attendance**: Attendance tracking at team organizational level
- **Collective Operations**: Potentially bulk or team-wide attendance management
- **Hierarchical Structure**: Attendance within team context rather than individual

### Expected Implementation Patterns

Based on the system architecture and related modules, the complete implementation would likely include:

**CreateTeamAttendanceDto Fields**:
- `userUUID: string` - User participating in team attendance
- `teamUUID: string` - Target team for attendance
- `tongPlaceUUID: string` - Work site location
- `attendanceTime?: Date` - Optional custom attendance time
- `jobTitleUUID?: string` - Optional job title for the attendance
- `note?: string` - Optional attendance notes

**UpdateTeamAttendanceDto Fields**:
- All CreateTeamAttendanceDto fields as optional (via PartialType)
- `leaveWorkTime?: Date` - Optional departure time update
- `attendanceApproved?: boolean` - Optional approval status update

## Technical Specifications

### NestJS PartialType Pattern

The `PartialType` utility provides:
- **Automatic Optionality**: All fields from CreateTeamAttendanceDto become optional
- **Type Safety**: Maintains TypeScript type checking
- **Swagger Integration**: Automatically generates correct API documentation
- **Validation Inheritance**: Inherits validation rules while making fields optional

### Expected Validation Patterns

When fully implemented, these DTOs would likely include:

```typescript
// Example expected implementation
export class CreateTeamAttendanceDto {
  @ApiProperty({ description: 'User UUID for attendance' })
  @IsUUID(4)
  @IsString()
  userUUID: string;

  @ApiProperty({ description: 'Team UUID for attendance' })
  @IsUUID(4)
  @IsString()
  teamUUID: string;

  @ApiProperty({ description: 'TongPlace UUID for attendance' })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  @ApiProperty({ description: 'Optional attendance time', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  attendanceTime?: Date;
}
```

## Current Implementation Status

### Development State
- **Placeholder Implementation**: Both DTOs are currently empty/minimal
- **Framework Ready**: Structure is in place for rapid development
- **Pattern Compliant**: Follows established naming and inheritance patterns

### Missing Components
- Field definitions and validation decorators
- API documentation annotations
- Business logic validation rules
- Transform decorators for data conversion

## Reconstruction Guidelines

### Essential Components to Preserve

1. **Class Names**: Maintain `CreateTeamAttendanceDto` and `UpdateTeamAttendanceDto`
2. **Inheritance Pattern**: Preserve `PartialType` usage for update DTO
3. **File Structure**: Keep separate files for create and update DTOs
4. **Export Pattern**: Maintain named exports for both classes

### Implementation Requirements

When developing the full implementation:

1. **Field Definitions**: Add all necessary fields based on TeamAttendance entity
2. **Validation Decorators**: Use class-validator decorators for input validation
3. **API Documentation**: Add Swagger decorators for API documentation
4. **Transform Logic**: Include data transformation decorators where needed

### Critical Dependencies for Full Implementation

- **TeamAttendance Entity**: Must reference entity fields for consistency
- **Related DTOs**: Should align with User, Team, TongPlace DTO patterns
- **Validation Libraries**: class-validator and class-transformer
- **Swagger Decorators**: @nestjs/swagger for API documentation

### Integration Patterns

```typescript
// Expected controller integration
@Post()
async create(@Body() createTeamAttendanceDto: CreateTeamAttendanceDto) {
  return await this.teamAttendancesService.create(createTeamAttendanceDto);
}

@Patch(':uuid')
async update(
  @Param('uuid') uuid: string,
  @Body() updateTeamAttendanceDto: UpdateTeamAttendanceDto
) {
  return await this.teamAttendancesService.update(uuid, updateTeamAttendanceDto);
}
```

This DTO module represents a foundational structure for team attendance API operations. While currently minimal, it follows established patterns and provides a framework for comprehensive implementation when business requirements are fully defined. The module demonstrates the system's modular approach and readiness for future development in the team attendance domain.