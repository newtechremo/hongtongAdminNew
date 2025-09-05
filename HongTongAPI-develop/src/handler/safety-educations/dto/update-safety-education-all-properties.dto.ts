import { BadRequestException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  isJSON,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Length,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  SAFETY_EDUCATION_META_DATA_MAX_LENGTH,
  SAFETY_EDUCATION_META_DATA_MIN_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import {
  DESCRIPTION_LENGTH_CONSTANT,
  NAME_LENGTH_CONSTANT,
  SAFETY_EDUCATION_USER_INPUT_EDUCATION_CATEGORY_MAX_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  CreateDefaultFileDto,
  CreateDefaultFileDtoType,
} from '../../documents/dto/create-default-file.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from '../../documents/dto/update-document.dto';

import { SimpleTextItemDocument } from '../../documents/schemas/simple-text-item-schema';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import {
  SAFETY_EDUCATION_CATEGORY,
  SAFETY_EDUCATION_CATEGORY_SWAGGER,
} from '../enum/safety-education-category.enum';
import {
  SAFETY_EDUCATION_METHOD,
  SAFETY_EDUCATION_METHOD_SWAGGER,
} from '../enum/safety-education-method.enum';
import { SafetyEducationMetaDataDocument } from '../schemas/safety-education-meta-data.schema';
import { SafetyEducationTimeDocument } from '../schemas/safety-education-time.schema';

export class UpdateSafetyEducationMetaDataItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<SafetyEducationMetaDataDocument> {
  @ApiProperty({
    description: `특별교육 메타데이터 UUID`,
    required: true,
    nullable: false,
  })
  @Type(() => String)
  @IsUUID(4)
  uuid: string;
  @ApiProperty({
    description: `특별교육 메타데이터 정렬용 인덱스`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortingIndex?: number;
  @ApiProperty({
    description: `특별 교육용인지 여부`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isSpecial: boolean;
  @ApiProperty({
    description: `특별교육 메타데이터 제목`,
    required: true,
    nullable: false,
  })
  @Type(() => String)
  @IsString()
  title: string;
  @ApiProperty({
    description: `특별교육 메타데이터 내용`,
    required: true,
    nullable: false,
  })
  @Type(() => String)
  @IsString()
  content: string;
  @ApiProperty({
    description: `특별교육 메타데이터 버전코드(엑셀로 마이그레이션 할 때 한번씩 올라간게 생김)`,
    required: true,
    nullable: false,
  })
  @Type(() => Number)
  @IsNumber()
  version: number;
  constructor(
    props?: {
      uuid: string;
      sortingIndex: number;
      isSpecial: boolean;
      title: string;
      content: string;
      version: number;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.sortingIndex = props.sortingIndex;
      this.isSpecial = props.isSpecial;
      this.title = props.title;
      this.content = props.content;
      this.version = props.version;
    }
  }
}
export class UpdateSafetyEducationAttachmentItemDto extends CreateDefaultFileDto {
  constructor(props?: CreateDefaultFileDtoType) {
    super(props);
  }
}
export class UpdateSafetyEducationReviewItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<SimpleTextItemDocument> {
  @ApiProperty({
    description: `안전교육 비고 작성자 uuid`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID()
  authorUUID?: string;
  @ApiProperty({
    description: `안전교육 비고 텍스트 컨텐츠. ${DESCRIPTION_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(DESCRIPTION_LENGTH_CONSTANT)
  text: string;
  constructor(
    props?: {
      authorUUID?: string;
      text: string;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      if (props.authorUUID) this.authorUUID = props.authorUUID;
      this.text = props.text;
    }
  }
}
export class UpdateSafetyEducationEducationTimeItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<SafetyEducationTimeDocument> {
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
  constructor(
    props?: {
      startedAt: Date;
      endedAt: Date;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      if (props.startedAt) this.startedAt = props.startedAt;
      if (props.endedAt) this.endedAt = props.endedAt;
    }
  }
}
export class UpdateSafetyEducationAllPropertiesParamsDto {
  @ApiProperty({
    description: `수정될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `현장(tongPlace) UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  tongPlaceUUID: string;
  constructor(props?: { safetyEducationId: string; tongPlaceUUID: string }) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class UpdateSafetyEducationAllPropertiesByPartnerCompanyParamsDto extends UpdateSafetyEducationAllPropertiesParamsDto {
  @ApiProperty({
    description: `현장(tongPlace) UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  partnerCompanyUUID: string;
  constructor(
    props?: { safetyEducationId: string; tongPlaceUUID: string } & {
      partnerCompanyUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}
export class UpdateSafetyEducationAllPropertiesBodyDto {
  @ApiProperty({
    description: '안전교육에 들어갈 교육구분 데이터 리스트(특수교육인경우만)',
    required: false,
    nullable: false,
    type: () => [UpdateSafetyEducationMetaDataItemDto],
  })
  @IsOptional()
  @Type(() => UpdateSafetyEducationMetaDataItemDto)
  @IsArray()
  @ArrayMinSize(SAFETY_EDUCATION_META_DATA_MIN_LENGTH)
  @ArrayMaxSize(SAFETY_EDUCATION_META_DATA_MAX_LENGTH)
  @ValidateNested({ each: true })
  safetyEducationMetaData?: UpdateSafetyEducationMetaDataItemDto[];
  @ApiProperty({
    description: '안전교육에 들어갈 교육구분 리스트(특수교육인경우만)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4, { each: true })
  safetyEducationMetaDataUUIDList?: string[];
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
    type: () => [UpdateSafetyEducationEducationTimeItemDto],
  })
  @Type(() => UpdateSafetyEducationEducationTimeItemDto)
  @IsArray()
  @ValidateNested({ each: true })
  educationTimes: UpdateSafetyEducationEducationTimeItemDto[];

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
    description: `교육 내용 텍스트. ${NAME_LENGTH_CONSTANT} 자 제한. API 호출 시 
    JSON String 으로 세팅해서 전송하도록 한다.`,
    required: false,
    nullable: false,
    type: () => [UpdateSafetyEducationReviewItemDto],
  })
  @IsOptional()
  @Transform(({ key, value }) => {
    if (!isJSON(value)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid ${key}. notes must be a json string`,
      });
    }
    return plainToInstance(
      UpdateSafetyEducationReviewItemDto,
      JSON.parse(value),
    );
  })
  notes?: UpdateSafetyEducationReviewItemDto[];
  @ApiProperty({
    description: `기존 문서의 교육사진 이미지 리스트로 화면에서 사용자가 제거한 이미즈 url 은 제외하고 세팅하도록 한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  safetyEducationImages?: string[];
  @ApiProperty({
    description: `교육사진 이미지 추가할 파일`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  additionalSafetyEducationImages?: string[];

  @ApiProperty({
    description: `안전교육 첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
    type: () => [UpdateSafetyEducationAttachmentItemDto],
  })
  @IsOptional()
  @Type(() => UpdateSafetyEducationAttachmentItemDto)
  @ValidateNested({ each: true })
  attachments?: UpdateSafetyEducationAttachmentItemDto[];
  @ApiProperty({
    description: `첨부파일 추가할 파일`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  additionalAttachments?: string[];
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
export class UpdateSafetyEducationAllPropertiesDto {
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
    description: '안전교육에 들어갈 교육구분 데이터 리스트(특수교육인경우만)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => UpdateSafetyEducationMetaDataItemDto)
  @IsArray()
  @ArrayMinSize(SAFETY_EDUCATION_META_DATA_MIN_LENGTH)
  @ArrayMaxSize(SAFETY_EDUCATION_META_DATA_MAX_LENGTH)
  @ValidateNested({ each: true })
  safetyEducationMetaData?: UpdateSafetyEducationMetaDataItemDto[];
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
    type: () => [UpdateSafetyEducationEducationTimeItemDto],
  })
  @Type(() => UpdateSafetyEducationEducationTimeItemDto)
  @ValidateNested({ each: true })
  educationTimes: UpdateSafetyEducationEducationTimeItemDto[];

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
    type: () => [UpdateSafetyEducationReviewItemDto],
  })
  @IsOptional()
  @Type(() => UpdateSafetyEducationReviewItemDto)
  @ValidateNested({ each: true })
  notes?: UpdateSafetyEducationReviewItemDto[];
  @ApiProperty({
    description: `교육사진 이미지 url 리스트`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  safetyEducationImages?: string[];

  @ApiProperty({
    description: `안전교육 첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
    type: () => [UpdateSafetyEducationAttachmentItemDto],
  })
  @IsOptional()
  @Type(() => UpdateSafetyEducationAttachmentItemDto)
  @ValidateNested({ each: true })
  attachments?: UpdateSafetyEducationAttachmentItemDto[];

  constructor(props?: {
    educationCategory: SAFETY_EDUCATION_CATEGORY;
    educationCategorySub?: string;
    userInputEducationCategory?: string;
    safetyEducationMetaData?: UpdateSafetyEducationMetaDataItemDto[];
    educationDate: Date;
    educationTimes: UpdateSafetyEducationEducationTimeItemDto[];
    educationTarget: string;
    educationInstructor: string;
    targetTypeOfWork: string;
    educationContent: string;
    educationalMethod: SAFETY_EDUCATION_METHOD;
    placeOfEducation: string;
    notes?: UpdateSafetyEducationReviewItemDto[];
    safetyEducationImages?: string[];
    attachments?: UpdateSafetyEducationAttachmentItemDto[];
  }) {
    if (props) {
      if (props.educationCategory)
        this.educationCategory = props.educationCategory;
      if (props.educationCategorySub)
        this.educationCategorySub = props.educationCategorySub;
      if (props.userInputEducationCategory)
        this.userInputEducationCategory = props.userInputEducationCategory;
      if (props.safetyEducationMetaData)
        this.safetyEducationMetaData =
          props.safetyEducationMetaData[0] instanceof
          UpdateSafetyEducationMetaDataItemDto
            ? props.safetyEducationMetaData
            : plainToInstance(
                UpdateSafetyEducationMetaDataItemDto,
                props.safetyEducationMetaData,
              );
      if (props.educationDate) this.educationDate = props.educationDate;
      if (props.educationTimes)
        this.educationTimes =
          props.educationTimes[0] instanceof
          UpdateSafetyEducationEducationTimeItemDto
            ? props.educationTimes
            : plainToInstance(
                UpdateSafetyEducationEducationTimeItemDto,
                props.educationTimes,
              );
      if (props.educationTarget) this.educationTarget = props.educationTarget;
      if (props.educationInstructor)
        this.educationInstructor = props.educationInstructor;
      if (props.targetTypeOfWork)
        this.targetTypeOfWork = props.targetTypeOfWork;
      if (props.educationContent)
        this.educationContent = props.educationContent;
      if (props.educationalMethod)
        this.educationalMethod = props.educationalMethod;
      if (props.placeOfEducation)
        this.placeOfEducation = props.placeOfEducation;
      if (props.notes)
        this.notes =
          props.notes instanceof UpdateSafetyEducationReviewItemDto
            ? props.notes
            : plainToInstance(UpdateSafetyEducationReviewItemDto, props.notes);
      if (props.safetyEducationImages)
        this.safetyEducationImages = props.safetyEducationImages;
      if (props.attachments) {
        this.attachments =
          props.attachments[0] instanceof UpdateSafetyEducationAttachmentItemDto
            ? props.attachments
            : plainToInstance(
                UpdateSafetyEducationAttachmentItemDto,
                props.attachments,
              );
      }
    }
  }
}
