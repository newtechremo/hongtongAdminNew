import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  SAFETY_EDUCATION_NOTE_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import {
  DESCRIPTION_LENGTH_CONSTANT,
  NAME_LENGTH_CONSTANT,
  SAFETY_EDUCATION_USER_INPUT_EDUCATION_CATEGORY_MAX_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { ApprovalLine } from '../../approval-lines/entities/approval-line.entity';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { DefaultFilePropsType } from '../../files/schemas/default-file.schema';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { SafetyEducationMetaData } from '../entities/safetyEducationMetaData.entity';
import {
  SAFETY_EDUCATION_CATEGORY,
  SAFETY_EDUCATION_CATEGORY_SWAGGER,
} from '../enum/safety-education-category.enum';
import {
  SAFETY_EDUCATION_METHOD,
  SAFETY_EDUCATION_METHOD_SWAGGER,
} from '../enum/safety-education-method.enum';

export class CreateSafetyEducationParamsBaseDto {
  @ApiProperty({
    description: '안전교육 만들 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(props?: { tongPlaceUUID: string }) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class CreateContractorSafetyEducationParamsDto extends CreateSafetyEducationParamsBaseDto {
  @ApiProperty({
    description: '안전교육 만들 시공사 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  constructor(props?: { tongPlaceUUID: string } & { contractorUUID: string }) {
    super(props);
    if (props) {
      this.contractorUUID = props.contractorUUID;
    }
  }
}
export class CreatePartnerCompanySafetyEducationParamsDto extends CreateSafetyEducationParamsBaseDto {
  @ApiProperty({
    description: '안전교육 만들 협력사 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
  constructor(
    props?: { tongPlaceUUID: string } & { partnerCompanyUUID: string },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}

export class CreateSafetyEducationEducationTimeItemDto {
  @ApiProperty({
    description: '교육시간 시작시간',
    required: true,
    nullable: false,
  })
  @IsDateString()
  startedAt: Date;
  @ApiProperty({
    description: '교육시간 종료시간',
    required: true,
    nullable: false,
  })
  @IsDateString()
  endedAt: Date;

  constructor(params?: { startedAt: Date; endedAt: Date }) {
    if (params) {
      this.startedAt = params.startedAt;
      this.endedAt = params.endedAt;
    }
  }
}

export class CreateSafetyEducationReviewItemDto {
  @ApiProperty({
    description: `안전교육 비고 텍스트 컨텐츠. ${SAFETY_EDUCATION_NOTE_LENGTH}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(SAFETY_EDUCATION_NOTE_LENGTH)
  text: string;

  constructor(params?: { text: string }) {
    if (params) {
      this.text = params.text;
    }
  }
}

export class CreateSafetyEducationBodyDto {
  @ApiProperty({
    description: '안전교육에 들어갈 결제라인 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  approveLineUUID: string;
  @ApiProperty({
    description: `안전교육종류.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      getKenAndValueArrayFromEnum(SAFETY_EDUCATION_CATEGORY_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
    enum: SAFETY_EDUCATION_CATEGORY,
  })
  @IsEnum(SAFETY_EDUCATION_CATEGORY)
  educationCategory: SAFETY_EDUCATION_CATEGORY;
  @ApiProperty({
    description: '안전교육에 들어갈 교육구분 리스트(특수교육인경우만)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4, { each: true })
  safetyEducationMetaDataUUIDList?: string[];
  @ApiProperty({
    description:
      '안전교육에 들어갈 교육구분 내용(직접입력인 내용과 함께 safetyEducationMetaDataUUIDList 에 해당하는 데이터들 문자열 합친 데이터가 세팅됨)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  educationCategorySub?: string;
  @ApiProperty({
    description: '직접 입력한 교육 구분으로 문서에만 저장된다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, SAFETY_EDUCATION_USER_INPUT_EDUCATION_CATEGORY_MAX_LENGTH_CONSTANT)
  userInputEducationCategory?: string;
  @ApiProperty({
    description: '교육일',
    required: true,
    nullable: false,
  })
  @IsDateString()
  educationDate: Date;
  @ApiProperty({
    description: '교육시간 파라미터 리스트',
    required: true,
    nullable: false,
    type: () => [CreateSafetyEducationEducationTimeItemDto],
  })
  @ValidateNested({ each: true })
  educationTimes: CreateSafetyEducationEducationTimeItemDto[];

  @ApiProperty({
    description: `교육대상 텍스트. ${NAME_LENGTH_CONSTANT} 자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @Length(0, NAME_LENGTH_CONSTANT)
  educationTarget: string;
  @ApiProperty({
    description: `교육 주관 (강사) 텍스트. ${NAME_LENGTH_CONSTANT} 자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @Length(0, NAME_LENGTH_CONSTANT)
  educationInstructor: string;
  @ApiProperty({
    description: `대상 공종 텍스트. ${NAME_LENGTH_CONSTANT} 자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @Length(0, NAME_LENGTH_CONSTANT)
  targetTypeOfWork: string;
  @ApiProperty({
    description: `교육 내용 텍스트. ${NAME_LENGTH_CONSTANT} 자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @Length(0, DESCRIPTION_LENGTH_CONSTANT)
  educationContent: string;
  @ApiProperty({
    description: `교육 방식${lineBreakFromMD}
    ${generateGFMTable([
      ['키, 설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_METHOD_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
    enum: SAFETY_EDUCATION_METHOD,
  })
  @IsEnum(SAFETY_EDUCATION_METHOD)
  educationalMethod: SAFETY_EDUCATION_METHOD;
  @ApiProperty({
    description: `교육 장소 최대 ${NAME_LENGTH_CONSTANT} 자`,
    required: true,
    nullable: false,
  })
  @IsString()
  @Length(0, NAME_LENGTH_CONSTANT)
  placeOfEducation: string;
  @ApiProperty({
    description: `교육 내용 텍스트. ${NAME_LENGTH_CONSTANT} 자 제한`,
    required: false,
    nullable: false,
    type: () => [CreateSafetyEducationReviewItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  notes?: CreateSafetyEducationReviewItemDto[];
  @ApiProperty({
    description: `교육사진 이미지 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  safetyEducationImages?: string[];

  @ApiProperty({
    description: `첨부파일 리스트. ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개까지 총 20MB 제한.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  attachments?: string[];

  @ApiProperty({
    description: `요청보내는 클라이언트의 Time zone. ${generateLink(
      'IANA',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}에 정의된 TZ identifier 이다.`,
    required: false,
    nullable: false,
    enum: TIME_ZONE,
  })
  @IsOptional()
  @IsEnum(TIME_ZONE)
  timeZone?: TIME_ZONE;
}

export class CreateSafetyEducationReviewDto extends CreateSafetyEducationReviewItemDto {
  @ApiProperty({
    description: `작성자(User) uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  authorUUID: string;

  constructor(params?: { text: string; authorUUID: string }) {
    super(params);
    if (params) {
      this.authorUUID = params.authorUUID;
    }
  }
}

export class CreateSafetyEducationDto {
  authorName: string;
  jobTitle: string;
  tongPlace: TongPlaceDocument;
  tongPlaceEntity: TongPlace;
  partnerCompany?: PartnerCompanyDocument;
  contractor?: ContractorDocument;
  approvalLine: ApprovalLine;
  educationCategory: SAFETY_EDUCATION_CATEGORY;
  safetyEducationMetaData?: SafetyEducationMetaData[];
  educationCategorySub?: string;
  userInputEducationCategory?: string;
  educationDate: Date;
  educationTimes: CreateSafetyEducationEducationTimeItemDto[];
  educationTarget: string;
  educationInstructor: string;
  targetTypeOfWork: string;
  educationContent: string;
  educationalMethods: SAFETY_EDUCATION_METHOD;
  placeOfEducation: string;
  safetyEducationImages?: string[];
  attachments?: DefaultFilePropsType[];
  notes?: CreateSafetyEducationReviewDto[];
}
