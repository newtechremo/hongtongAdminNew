import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { transformWrapper } from '../../../utils/transformWrapper';
import {
  SAFETY_EDUCATION_CATEGORY,
  SAFETY_EDUCATION_CATEGORY_SWAGGER,
} from '../enum/safety-education-category.enum';

export class GetAllSafetyEducationParamsDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
export class FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyParamsDto extends GetAllSafetyEducationParamsDto {
  @ApiProperty({
    description: `협력사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}

export class GetAllSafetyEducationQueryDto extends PageNation {
  @ApiProperty({
    description: `조회할 안전교육 종류.${lineBreakFromMD}
    ${generateGFMTable([
      ['값', '설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_CATEGORY_SWAGGER),
    ])}`,
    required: false,
    nullable: false,
    enum: SAFETY_EDUCATION_CATEGORY_SWAGGER,
  })
  @IsOptional()
  @IsString()
  educationCategory?: SAFETY_EDUCATION_CATEGORY;
  @ApiProperty({
    description: `시공사 UUID. 시공사 화면에서 검색 할 때만 사용.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID. 협력사 화면에서 검색 할 때만 사용.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `안전교육 리스트 조회할 월
    educationDate 가 포함되어있는 월간 데이터 조회.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  educationDate?: Date;

  @ApiProperty({
    description: `삭제된 문서 포함 여부.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  withDeleted?: boolean;
}

export class GetOneDetailSafetyEducationParamsDto {
  @ApiProperty({
    description: `상세 조회할 안전교육 document _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class GetOneDetailSafetyEducationDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  constructor(props?: { documentId: string }) {
    if (props) {
      this.documentId = props.documentId;
    }
  }
}
export class FindLatestOneSafetyEducationByEducationCategoryQueryDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsEnum(SAFETY_EDUCATION_CATEGORY)
  educationCategory: SAFETY_EDUCATION_CATEGORY;
  constructor(props?: { educationCategory: SAFETY_EDUCATION_CATEGORY }) {
    if (props) {
      this.educationCategory = props.educationCategory;
    }
  }
}
export class FindLatestOneSafetyEducationByEducationCategoryDto extends FindLatestOneSafetyEducationByEducationCategoryQueryDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  constructor(
    props?: { educationCategory: SAFETY_EDUCATION_CATEGORY } & {
      tongPlaceUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyDto extends FindLatestOneSafetyEducationByEducationCategoryQueryDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  constructor(
    props?: { educationCategory: SAFETY_EDUCATION_CATEGORY } & {
      tongPlaceUUID: string;
      partnerCompanyUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}
export class GetAllSafetyEducationDto extends PageNation {
  tongPlaceUUID: string;
  educationCategory?: SAFETY_EDUCATION_CATEGORY;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  educationDate?: Date;
  withDeleted?: boolean;
}
