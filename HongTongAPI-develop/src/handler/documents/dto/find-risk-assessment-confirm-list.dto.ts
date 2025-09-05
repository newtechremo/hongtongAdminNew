import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsMongoId,
  IsString,
  ValidateNested,
} from 'class-validator';

export class FindRiskAssessmentConfirmListDto {
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsString()
  document: string;

  constructor(params?: { checkWorkingDate: Date; document: string }) {
    if (params) {
      this.checkWorkingDate = params.checkWorkingDate;
      this.document = params.document;
    }
  }
}

export class FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto {
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId({ each: true })
  documents: string[];

  constructor(params?: { checkWorkingDate: Date; documents: string[] }) {
    if (params) {
      this.checkWorkingDate = params.checkWorkingDate;
      this.documents = params.documents;
    }
  }
}

export class FindMappedTBMUnConfirmedAndConfirmedCountItemDto {
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  document: string;

  constructor(params?: { checkWorkingDate: Date; document: string }) {
    if (params) {
      this.checkWorkingDate = params.checkWorkingDate;
      this.document = params.document;
    }
  }
}

export class FindMappedTBMUnConfirmedAndConfirmedCountListDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  findDtoList: FindMappedTBMUnConfirmedAndConfirmedCountItemDto[];

  constructor(params?: {
    findDtoList: FindMappedTBMUnConfirmedAndConfirmedCountItemDto[];
  }) {
    if (params) {
      this.findDtoList = params.findDtoList;
    }
  }
}

export class FindMappedSafetyEducationUnConfirmedAndConfirmedCountItemDto {
  @ApiProperty({
    description: `안전교육 교육일 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  document: string;

  constructor(params?: { checkWorkingDate: Date; document: string }) {
    if (params) {
      this.checkWorkingDate = params.checkWorkingDate;
      this.document = params.document;
    }
  }
}

export class FindMappedSafetyEducationUnConfirmedAndConfirmedCountListDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  findDtoList: FindMappedSafetyEducationUnConfirmedAndConfirmedCountItemDto[];

  constructor(params?: {
    findDtoList: FindMappedSafetyEducationUnConfirmedAndConfirmedCountItemDto[];
  }) {
    if (params) {
      this.findDtoList = params.findDtoList;
    }
  }
}
