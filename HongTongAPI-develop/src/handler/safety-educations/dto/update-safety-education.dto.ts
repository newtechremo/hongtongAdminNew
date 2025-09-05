import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsDate,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { CreateSafetyEducationEducationTimeItemDto } from './create-safety-education.dto';

export type UpdateSafetyEducationTimeParamsDtoPropsType = {
  safetyEducationId: string;
  tongPlaceUUID: string;
};
export type UpdateSafetyEducationDayParamsDtoPropsType =
  UpdateSafetyEducationTimeParamsDtoPropsType;
export class UpdateSafetyEducationTimeParamsDto {
  @ApiProperty({
    description: `교육시간 수정될 안전교육 _id(ObjectId)`,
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
  constructor(props?: UpdateSafetyEducationTimeParamsDtoPropsType) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.safetyEducationId = props.safetyEducationId;
    }
  }
}

export class UpdateSafetyEducationTimeByPartnerCompanyParamsDto extends UpdateSafetyEducationTimeParamsDto {
  @ApiProperty({
    description: `협력사(PartnerCompany) UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  partnerCompanyUUID: string;
  constructor(
    props?: UpdateSafetyEducationTimeParamsDtoPropsType & {
      partnerCompanyUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}

export class UpdateSafetyEducationDayParamsDto {
  @ApiProperty({
    description: `교육일 수정될 안전교육 _id(ObjectId)`,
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
  constructor(props?: UpdateSafetyEducationDayParamsDtoPropsType) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class UpdateSafetyEducationDayByPartnerCompanyParamsDto extends UpdateSafetyEducationDayParamsDto {
  @ApiProperty({
    description: `협력사(partnerCompany) UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  partnerCompanyUUID: string;
  constructor(
    props?: UpdateSafetyEducationDayParamsDtoPropsType & {
      partnerCompanyUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}

export class removeSafetyEducationEducationTimeItemDto {
  @ApiProperty({
    description: `제거될 교육시간 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  educationTimeId: string;

  constructor(params?: { educationTimeId: string }) {
    if (params) {
      this.educationTimeId = params.educationTimeId;
    }
  }
}

export class UpdateSafetyEducationTimeBodyDto {
  @ApiProperty({
    description: '교육시간 파라미터 리스트',
    required: true,
    nullable: false,
    type: () => [CreateSafetyEducationEducationTimeItemDto],
  })
  @ArrayMinSize(0)
  @ArrayMaxSize(2)
  @ValidateNested({ each: true })
  insertEducationTimes: CreateSafetyEducationEducationTimeItemDto[];
  @ApiProperty({
    description: '교육시간 파라미터 리스트',
    required: true,
    nullable: false,
    type: () => [removeSafetyEducationEducationTimeItemDto],
  })
  @ArrayMinSize(0)
  @ArrayMaxSize(2)
  @ValidateNested({ each: true })
  removeEducationTimes: removeSafetyEducationEducationTimeItemDto[];
}

export class UpdateSafetyEducationBodyDto {
  @ApiProperty({
    description: '교육일. API 요청 시점보다 이후 날짜여야함.',
    required: true,
    nullable: false,
  })
  @IsDateString()
  educationDate: Date;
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

export class UpdateSafetyEducationTimeDto {
  @ApiProperty({
    description: `안전교육시간 수정될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `현장(tongPlace)`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlace;
  @ApiProperty({
    description: '수정할 교육시간 파라미터',
    required: true,
    nullable: false,
    type: () => UpdateSafetyEducationTimeBodyDto,
  })
  @ValidateNested()
  educationTimesParams: UpdateSafetyEducationTimeBodyDto;

  constructor(params?: {
    safetyEducationId: string;
    tongPlace: TongPlace;
    educationTimesParams: UpdateSafetyEducationTimeBodyDto;
  }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.tongPlace = params.tongPlace;
      this.educationTimesParams = params.educationTimesParams;
    }
  }
}

export class UpdateSafetyEducationDayDto {
  @ApiProperty({
    description: `교육일 수정될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `현장(tongPlace)`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlace;
  @ApiProperty({
    description: '수정될 교육일',
    required: true,
    nullable: false,
  })
  @IsDate()
  educationDate: Date;

  constructor(params?: {
    safetyEducationId: string;
    tongPlace: TongPlace;
    educationDate: Date;
  }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.tongPlace = params.tongPlace;
      this.educationDate = params.educationDate;
    }
  }
}
export class UpdateSafetyEducationDayByPartnerCompanyDto extends UpdateSafetyEducationDayDto {
  @ApiProperty({
    description: `협력사(PartnerCompany) uuid`,
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
  constructor(
    props?: {
      safetyEducationId: string;
      tongPlace: TongPlace;
      educationDate: Date;
    } & { partnerCompanyUUID: string },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}

export class ConfirmSafetyEducationParamsDto {
  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '시공사 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;

  @ApiProperty({
    description: '참석할 안전교육의 _id(ObjectId)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
}
export class ConfirmPartnerCompanySafetyEducationParamsDto {
  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '협력사 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;

  @ApiProperty({
    description: '참석할 안전교육의 _id(ObjectId)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
}
export class ConfirmSafetyEducationBodyDto {
  @ApiProperty({
    description: `안전교육 참석 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `안전교육 확인자 확인용인 경우 세팅하는 확인 대상 유저 UUID${lineBreakFromMD}
    
    *주의*
    안전교육은 API 호출자의 토큰정보 기반으로 확인자 세팅되며
    이 파라미터가 전달 될 시 토큰정보는 무시되고 이 정보를 기반으로 확인자 세팅됨.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  userUUID?: string;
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
