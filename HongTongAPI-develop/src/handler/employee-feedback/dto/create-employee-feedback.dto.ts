import { ApiProperty } from '@nestjs/swagger';
import {
  EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT,
  EMPLOYEE_FEEDBACK_IMAGES_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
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
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { Type } from 'class-transformer';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RiskType,
  RiskTypeEnum,
  RiskTypeForSwaggerEnum,
  RiskTypeNumberKeyEnum,
} from '../enum/risk-type.enum';

export class CreateEmployeeFeedbackBodyDto {
  @ApiProperty({
    description: `종사자 의견청취 처리 전, 후 상태. true 면 처리 전, false 면 처리 후${lineBreakFromMD}
      현재 종사자 처리가 처리 후가 되려면 다른 종사자 의견청취의 처리전 종사자 의견청취로 세팅도 같이 되어야 한다.(beforeFeedBackUUID)`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isProcessing: boolean;
  @ApiProperty({
    description: `종사자 의견청취 내용. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
  content: string;

  @ApiProperty({
    description: `종사자 의견청취 위치. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT)
  place: string;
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
  @ApiProperty({
    description: `처리 전 종사자 의견 청취 UUID. 세팅이 되어있으면 해당 종사자 의견청취는 처리 후 종사자 의견청취임.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  beforeFeedBackUUID?: string;

  @ApiProperty({
    description: `작성자 권한 프로필 UUID.${lineBreakFromMD}
    ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile 중 하나의 UUID${lineBreakFromMD}
    permissionProfileType 에 따라 구분하도록 한다.${lineBreakFromMD}
    검색시에는 종사자 의견청취 검색 -> 검색결과에서 permissionProfileUUID 를 타입별로 분리해서 각 PermissionProfile 에 대해서 조회 후 결과 병합하여 사용한다.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  permissionProfileUUID: string;
  @ApiProperty({
    description: `작성자 권한 프로필 의 종류(현장,협력사,시공사).${lineBreakFromMD}
    ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile 중 하나${lineBreakFromMD}
    permissionProfileUUID 에 세팅된 프로필 uuid 가 어떤 권한 프로필인지 나타내는 값.${lineBreakFromMD}
    검색시에는 종사자 의견청취 검색 -> 검색결과에서 permissionProfileUUID 를 타입별로 분리해서 각 PermissionProfile 에 대해서 조회 후 결과 병합하여 사용한다.`,
    required: true,
    nullable: false,
    enum: [
      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
      PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile,
      PermissionProfileAndAttendanceInfoTypeEnum.PartnerCompanyPermissionProfile,
    ],
  })
  @IsIn([
    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
    PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile,
    PermissionProfileAndAttendanceInfoTypeEnum.PartnerCompanyPermissionProfile,
  ])
  permissionProfileType: PermissionProfileAndAttendanceInfoType;

  @ApiProperty({
    description: `작성 시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `작성 협력사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID?: string;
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
  constructor(params?: {
    isProcessing: boolean;
    content: string;
    place?: string;
    riskType?: RiskType;
    permissionProfileUUID: string;
    permissionProfileType: PermissionProfileAndAttendanceInfoType;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    beforeFeedBackUUID?: string;
    images?: string[];
  }) {
    if (params) {
      this.isProcessing = params.isProcessing;
      this.content = params.content;
      this.place = params.place ? params.place : '';
      this.permissionProfileUUID = params.permissionProfileUUID;
      this.permissionProfileType = params.permissionProfileType;
      if (params.contractorUUID) this.contractorUUID = params.contractorUUID;
      if (params.partnerCompanyUUID)
        this.partnerCompanyUUID = params.partnerCompanyUUID;
      if (params.beforeFeedBackUUID)
        this.beforeFeedBackUUID = params.beforeFeedBackUUID;
      if (params.riskType) this.riskType = params.riskType;
      if (params.images) this.images = params.images;
    }
  }
}
export class CreateEmployeeFeedBackParamDto {
  @ApiProperty({
    description: `작성 현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class CreateEmployeeFeedbackDto extends CreateEmployeeFeedbackBodyDto {
  @ApiProperty({
    description: `작성 현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `작성자 user.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  authorUUID: string;

  constructor(params?: {
    authorUUID: string;
    isProcessing: boolean;
    content: string;
    place?: string;
    riskType?: RiskType;
    permissionProfileUUID: string;
    permissionProfileType: PermissionProfileAndAttendanceInfoType;
    tongPlaceUUID: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    images?: string[];
    beforeFeedBackUUID?: string;
  }) {
    super(params);
    if (params) {
      this.authorUUID = params.authorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      if (params.beforeFeedBackUUID)
        this.beforeFeedBackUUID = params.beforeFeedBackUUID;
      if (params.riskType) this.riskType = params.riskType;
    }
  }
}
export class CreateAfterEmployeeFeedbackDto extends CreateEmployeeFeedbackDto {
  @ApiProperty({
    description: `작성자 user.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  authorUUID: string;
  @ApiProperty({
    description: `처리 전 종사자 의견 청취 UUID. 세팅이 되어있으면 해당 종사자 의견청취는 처리 후 종사자 의견청취임.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  beforeFeedBackUUID: string;
  @ApiProperty({
    description: `종사자 의견청취 위험 형태${lineBreakFromMD}
    0 ~ 10 까지의 상수이며 의미는 아래와 같다.${lineBreakFromMD}
    
    ${generateGFMTable([
      ['값', '설명'],
      ...getKenAndValueArrayFromEnum(RiskTypeNumberKeyEnum),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskTypeEnum,
  })
  @IsOptional()
  @IsEnum(RiskTypeEnum)
  riskType: RiskType;
  constructor(params?: {
    authorUUID: string;
    isProcessing: boolean;
    content: string;
    permissionProfileUUID: string;
    permissionProfileType: PermissionProfileAndAttendanceInfoType;
    tongPlaceUUID: string;
    riskType: RiskTypeEnum;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    images?: string[];
    beforeFeedBackUUID: string;
  }) {
    super(params);
    if (params) {
      this.authorUUID = params.authorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.beforeFeedBackUUID = params.beforeFeedBackUUID;
      this.riskType = params.riskType;
    }
  }
}
