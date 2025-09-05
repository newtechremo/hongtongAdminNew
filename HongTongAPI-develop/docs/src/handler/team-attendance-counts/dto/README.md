# Team Attendance Counts DTO Documentation

## Overview
The `team-attendance-counts/dto` folder contains Data Transfer Object (DTO) definitions for the team attendance counting system in the 현장통 (HongTong) platform. This component is part of the **Attendance Management Domain** (P1 priority) and provides API interface contracts for team-level attendance statistics operations.

## Component Purpose
This DTO module defines the input/output data structures for team attendance count operations, ensuring type safety and validation for API endpoints while following NestJS and Swagger documentation standards.

## Technical Architecture

### Module Structure
```
team-attendance-counts/dto/
├── create-team-attendance-count.dto.ts
└── update-team-attendance-count.dto.ts
```

### Design Pattern
**Strategy**: Standard NestJS DTO Pattern with Inheritance
**Validation**: Class-validator decorators (when implemented)
**Documentation**: Swagger/OpenAPI integration
**Type Safety**: TypeScript interfaces for compile-time checking

## Core Implementation Details

### File Analysis

#### 1. Create DTO (`create-team-attendance-count.dto.ts`)
```typescript
export class CreateTeamAttendanceCountDto {}
```
- **Size**: 2 lines (minimal implementation)
- **Pattern**: Empty class placeholder
- **Status**: Skeleton implementation awaiting business requirements

#### 2. Update DTO (`update-team-attendance-count.dto.ts`)
```typescript
import { PartialType } from '@nestjs/swagger';
import { CreateTeamAttendanceCountDto } from './create-team-attendance-count.dto';

export class UpdateTeamAttendanceCountDto extends PartialType(
  CreateTeamAttendanceCountDto,
) {}
```
- **Size**: 7 lines
- **Pattern**: NestJS `PartialType` inheritance pattern
- **Dependency**: Extends CreateTeamAttendanceCountDto with all fields optional

## Business Logic and Rules

### DTO Inheritance Strategy
```typescript
CreateTeamAttendanceCountDto           (Base creation fields)
         ↓
PartialType(CreateTeamAttendanceCountDto)  (All fields optional)
         ↓
UpdateTeamAttendanceCountDto           (Update operations)
```

This pattern ensures:
- **Consistency**: Update operations use same field definitions as create
- **Type Safety**: Changes to create DTO automatically propagate to update DTO
- **Maintainability**: Single source of truth for field definitions

### Expected Business Fields
Based on the `TeamAttendanceCount` entity analysis, the DTOs should include:

#### Core Fields (Expected in CreateDto)
```typescript
// Expected implementation
export class CreateTeamAttendanceCountDto {
  @ApiProperty({
    description: '대상 날짜 (로컬 타임존)',
    required: true,
    nullable: false,
    type: Date,
  })
  @IsNotEmpty()
  @IsDateString()
  targetDay: Date;

  @ApiProperty({
    description: '팀 UUID',
    required: true,
    nullable: false,
    format: 'uuid',
  })
  @IsNotEmpty()
  @IsUUID(4)
  teamUUID: string;

  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
    format: 'uuid',
  })
  @IsNotEmpty()
  @IsUUID(4)
  tongPlaceUUID: string;

  @ApiProperty({
    description: '출근 카운트',
    required: false,
    nullable: true,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  counting?: number;
}
```

### Current Implementation Status
- **Skeleton State**: Both DTOs are currently empty placeholders
- **Development Phase**: Waiting for specific business requirements
- **Pattern Readiness**: Proper inheritance structure already established

## Integration Points

### API Integration
```typescript
// Expected controller usage
@Controller('team-attendance-counts')
export class TeamAttendanceCountsController {
  @Post()
  async create(@Body() createDto: CreateTeamAttendanceCountDto) {
    return await this.service.create(createDto);
  }

  @Patch(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateDto: UpdateTeamAttendanceCountDto
  ) {
    return await this.service.update(uuid, updateDto);
  }
}
```

### Service Layer Integration
```typescript
// Expected service methods
@Injectable()
export class TeamAttendanceCountsService {
  async create(createDto: CreateTeamAttendanceCountDto): Promise<TeamAttendanceCount> {
    // Implementation would transform DTO to entity
  }

  async update(uuid: string, updateDto: UpdateTeamAttendanceCountDto): Promise<TeamAttendanceCount> {
    // Implementation would apply partial updates
  }
}
```

### Validation Integration
```typescript
// Expected validation pipeline
import { ValidationPipe } from '@nestjs/common';

// In main.ts or controller
app.useGlobalPipes(new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
}));
```

## Technical Specifications

### NestJS PartialType Benefits
```typescript
// PartialType automatically creates:
UpdateTeamAttendanceCountDto = {
  targetDay?: Date;        // Optional version of required field
  teamUUID?: string;       // Optional version of required field
  tongPlaceUUID?: string;  // Optional version of required field
  counting?: number;       // Remains optional
}
```

Benefits:
- **DRY Principle**: No duplication of field definitions
- **Automatic Updates**: Changes to create DTO propagate automatically
- **Type Safety**: Compile-time checking of field compatibility
- **Swagger Integration**: API documentation generated automatically

### Swagger Documentation Integration
```typescript
// Expected Swagger output
@ApiTags('team-attendance-counts')
@Controller('team-attendance-counts')
export class TeamAttendanceCountsController {
  @ApiOperation({
    summary: '팀 출석 카운트 생성',
    description: '새로운 팀 출석 카운트 레코드를 생성합니다.',
  })
  @ApiBody({
    description: '팀 출석 카운트 생성 데이터',
    type: CreateTeamAttendanceCountDto,
  })
  @ApiCreatedResponse({
    description: '팀 출석 카운트가 성공적으로 생성되었습니다.',
    type: TeamAttendanceCountResponse,
  })
  @Post()
  async create(@Body() createDto: CreateTeamAttendanceCountDto) {
    // Implementation
  }
}
```

## Reconstruction Guidelines

### 1. Complete Create DTO Implementation
```typescript
// create-team-attendance-count.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateTeamAttendanceCountDto {
  @ApiProperty({
    description: '대상 날짜 (로컬 타임존)',
    required: true,
    nullable: false,
    example: '2024-01-15T00:00:00.000Z',
  })
  @IsNotEmpty()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  targetDay: Date;

  @ApiProperty({
    description: '팀 UUID',
    required: true,
    nullable: false,
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID(4)
  teamUUID: string;

  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsNotEmpty()
  @IsUUID(4)
  tongPlaceUUID: string;

  @ApiProperty({
    description: '출근 카운트 초기값',
    required: false,
    nullable: true,
    minimum: 0,
    default: 0,
    example: 5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  counting?: number;

  @ApiProperty({
    description: 'UTC 대상 날짜',
    required: false,
    nullable: true,
    example: '2024-01-14T15:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  targetDayUTC?: Date;
}
```

### 2. Enhanced Update DTO
```typescript
// update-team-attendance-count.dto.ts
import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateTeamAttendanceCountDto } from './create-team-attendance-count.dto';

// Omit fields that shouldn't be updated
export class UpdateTeamAttendanceCountDto extends PartialType(
  OmitType(CreateTeamAttendanceCountDto, ['teamUUID', 'tongPlaceUUID', 'targetDay'] as const)
) {}
```

### 3. Additional DTOs (Recommended)
```typescript
// query-team-attendance-count.dto.ts
export class QueryTeamAttendanceCountDto {
  @ApiPropertyOptional({
    description: '팀 UUID 필터',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID(4)
  teamUUID?: string;

  @ApiPropertyOptional({
    description: '현장 UUID 필터',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID(4)
  tongPlaceUUID?: string;

  @ApiPropertyOptional({
    description: '시작 날짜',
    type: Date,
  })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate?: Date;

  @ApiPropertyOptional({
    description: '종료 날짜',
    type: Date,
  })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate?: Date;
}
```

### 4. Response DTOs
```typescript
// team-attendance-count-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { TeamAttendanceCount } from '../entities/team-attendance-count.entity';

export class TeamAttendanceCountResponse {
  @ApiProperty({
    description: '팀 출석 카운트 UUID',
    format: 'uuid',
  })
  uuid: string;

  @ApiProperty({
    description: '대상 날짜',
    type: Date,
  })
  targetDay: Date;

  @ApiProperty({
    description: '출석 카운트',
    minimum: 0,
  })
  counting: number;

  @ApiProperty({
    description: '생성 일시',
    type: Date,
  })
  createdAt: Date;

  @ApiProperty({
    description: '수정 일시',
    type: Date,
  })
  updatedAt: Date;

  // Transform entity to response DTO
  static fromEntity(entity: TeamAttendanceCount): TeamAttendanceCountResponse {
    const response = new TeamAttendanceCountResponse();
    response.uuid = entity.uuid;
    response.targetDay = entity.targetDay;
    response.counting = entity.counting;
    response.createdAt = entity.createdAt;
    response.updatedAt = entity.updatedAt;
    return response;
  }
}
```

## Performance Considerations

### DTO Design Impact
- **Validation Overhead**: Class-validator decorators add runtime cost
- **Transformation Cost**: Date parsing and UUID validation
- **Memory Usage**: DTO instances created for each request
- **Serialization**: JSON parsing and stringification overhead

### Optimization Strategies
- **Selective Validation**: Only validate required fields
- **Transformation Caching**: Cache compiled validation schemas
- **Minimal DTOs**: Avoid unnecessary fields in frequently-used endpoints
- **Lazy Loading**: Load detailed DTOs only when needed

## Security Considerations

### Input Validation
- **UUID Validation**: Prevents injection attacks through malformed UUIDs
- **Date Validation**: Ensures valid date formats and ranges
- **Number Validation**: Prevents negative counts and invalid numbers
- **Whitelist Pattern**: Reject unknown fields automatically

### Data Sanitization
```typescript
// Recommended sanitization
@Transform(({ value }) => {
  if (typeof value === 'string') {
    return value.trim().substring(0, 255); // Limit length
  }
  return value;
})
```

### Authorization Integration
```typescript
// Example with role-based field access
export class CreateTeamAttendanceCountDto {
  // ... regular fields

  @ApiProperty({
    description: '관리자 전용 카운트 조정',
    required: false,
  })
  @IsOptional()
  @ValidateIf((obj, value) => hasAdminRole(getCurrentUser()))
  @IsNumber()
  administratorCounting?: number;
}
```

## Related Components

### Entity Integration
- `../entities/team-attendance-count.entity.ts` - Database model
- `../constants/team-attendance-count.default-select.ts` - Query optimization

### Service Layer
- Team attendance count business logic
- Data transformation between DTOs and entities
- Validation and business rule enforcement

### Controller Layer
- API endpoint definitions
- Request/response handling
- Error response formatting

### Validation Pipeline
- Global validation pipe configuration
- Custom validators for business rules
- Error message localization

---

## Summary

The `team-attendance-counts/dto` component provides a foundational API interface structure for team attendance counting operations, currently in skeleton form but properly architected for future development. The inheritance pattern using `PartialType` demonstrates adherence to NestJS best practices and ensures maintainable, type-safe API contracts.

**Current State:**
- **Skeleton Implementation**: Basic structure with empty classes
- **Proper Architecture**: Correct inheritance pattern established
- **Ready for Enhancement**: Prepared for business requirement implementation

**Recommended Next Steps:**
1. **Field Definition**: Add specific fields based on business requirements
2. **Validation Rules**: Implement appropriate validation decorators
3. **API Documentation**: Complete Swagger documentation with examples
4. **Response DTOs**: Create dedicated response objects for API outputs

**Usage Context:** Once fully implemented, these DTOs will serve as the primary interface for team attendance count management operations, ensuring type safety, input validation, and proper API documentation for client applications and administrative interfaces.

✅ Created documentation: ./docs/src/handler/team-attendance-counts/dto/README.md