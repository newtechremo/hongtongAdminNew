import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT,
  EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { Type } from 'class-transformer';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RiskType,
  RiskTypeEnum,
  RiskTypeForSwaggerEnum,
} from '../enum/risk-type.enum';

export class ToggleEmployeeFeedBackPublicStateParamsDto {
  @ApiProperty({
    description: '종사자 의견청취작성 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '종사자 의견청취 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  employeeFeedBackUUID: string;
}

export class ToggleEmployeeFeedBackPublicStateDto extends ToggleEmployeeFeedBackPublicStateParamsDto {}

export class UpdateEmployeeFeedBackInformationParamsDto {
  @ApiProperty({
    description: '종사자 의견청취작성 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '종사자 의견청취 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  employeeFeedBackUUID: string;
}

export class UpdateEmployeeFeedBackInformationBodyBaseDto {
  @ApiProperty({
    description: `종사자 의견청취 처리 전, 후 상태. true 면 처리 전, false 면 처리 후${lineBreakFromMD}
      현재 종사자 처리가 처리 후가 되려면 다른 종사자 의견청취의 처리전 종사자 의견청취로 세팅도 같이 되어야 한다.(beforeFeedBackUUID)
      또한 현재 종사자 의견청취의 afterFeedBackUUID 또한 세팅 되어야한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isProcessing?: boolean;
  @ApiProperty({
    description: `종사자 의견청취 내용. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
  content?: string;

  @ApiProperty({
    description: `종사자 의견청취 위치. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
  place?: string;
  @ApiProperty({
    description: `종사자 의견청취 첨부 이미지 url 리스트. ${EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT)
  images?: string[];

  @ApiProperty({
    description: `종사자 의견청취에서 삭제할 첨부 이미지 파일 UUID 리스트. ${EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT} 개 제한`,
    required: false,
    nullable: false,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT)
  removeImageFileUUIDList?: string[];
}

export class UpdateBeforeEmployeeFeedBackInformationBodyDto extends UpdateEmployeeFeedBackInformationBodyBaseDto {}
export class UpdateAfterEmployeeFeedBackInformationBodyDto extends UpdateEmployeeFeedBackInformationBodyBaseDto {
  @ApiProperty({
    description: `종사자 의견청취 위험 형태${lineBreakFromMD}
    0 ~ 10 까지의 상수이며 의미는 아래와 같다.${lineBreakFromMD}
    
    ${generateGFMTable([
      ['설명', '값'],
      ...getKenAndValueArrayFromEnum(RiskTypeForSwaggerEnum),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskTypeEnum,
  })
  @IsOptional()
  @Type(() => Number)
  @IsEnum(RiskTypeEnum)
  riskType?: RiskType;
}

export class UpdateEmployeeFeedBackInformationBaseDto {
  @ApiProperty({
    description: '종사자 의견청취작성 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '종사자 의견청취 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  employeeFeedBackUUID: string;

  @ApiProperty({
    description: `종사자 의견청취 처리 전, 후 상태. true 면 처리 전, false 면 처리 후${lineBreakFromMD}
      현재 종사자 처리가 처리 후가 되려면 다른 종사자 의견청취의 처리전 종사자 의견청취로 세팅도 같이 되어야 한다.(beforeFeedBackUUID)
      또한 현재 종사자 의견청취의 afterFeedBackUUID 또한 세팅 되어야한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isProcessing?: boolean;
  @ApiProperty({
    description: `종사자 의견청취 내용. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
  content?: string;

  @ApiProperty({
    description: `종사자 의견청취 위치. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
  place?: string;
}
export class UpdateBeforeEmployeeFeedBackInformationDto extends UpdateEmployeeFeedBackInformationBaseDto {}
export class UpdateAfterEmployeeFeedBackInformationDto extends UpdateEmployeeFeedBackInformationBaseDto {
  @ApiProperty({
    description: `종사자 의견청취 위험 형태${lineBreakFromMD}
    0 ~ 10 까지의 상수이며 의미는 아래와 같다.${lineBreakFromMD}
    
    ${generateGFMTable([
      ['설명', '값'],
      ...getKenAndValueArrayFromEnum(RiskTypeForSwaggerEnum),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskTypeEnum,
  })
  @IsOptional()
  @Type(() => Number)
  @IsEnum(RiskTypeEnum)
  riskType?: RiskType;
}
