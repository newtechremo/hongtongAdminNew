import { ApiProperty } from '@nestjs/swagger';
import {
  REFERRAL_CODE_MAX_LENGTH,
  REFERRAL_CODE_MIN_LENGTH,
} from '../constants/referral-code-constranints';
import {
  IsDate,
  IsIn,
  IsInt,
  isNumber,
  IsNumber,
  isNumberString,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import {
  REFERRAL_CODE_EXPIRED_OFFSET_ENUM,
  ReferralCodeExpiredOffsetEnumType,
} from '../enum/referral-code-expired';
import { Type } from 'class-transformer';

export type IssueCodeExpiredDtoPropsTypes = {
  expiredValue: number;
  offset: ReferralCodeExpiredOffsetEnumType;
};
export type IssueCodeBodyDtoPropsTypes = {
  code: string;
  ownerUUID?: string;
  tongPlaceUUID?: string;
  contractorUUID?: string;
  expiredParams?: IssueCodeExpiredDtoPropsTypes | IssueCodeExpiredDto;
};
export class IssueCodeExpiredDto {
  @ApiProperty({
    description: `만료시간 값(정수형) 1 보다는 커야한다. offset 에 따라 달라진다.${lineBreakFromMD}
    사용 가능한 offset 은 아래 표를 참고한다.
    ${generateGFMTable([
      ['키', '값 '],
      ...getKenAndValueArrayFromEnum(REFERRAL_CODE_EXPIRED_OFFSET_ENUM),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @IsInt()
  expiredValue: number;
  @ApiProperty({
    description: `만료시간 값(정수형) 1 보다는 커야한다. offset 에 따라 달라진다.${lineBreakFromMD}
    사용 가능한 offset 은 아래 표를 참고한다.
    ${generateGFMTable([
      ['키', '값 '],
      ...getKenAndValueArrayFromEnum(REFERRAL_CODE_EXPIRED_OFFSET_ENUM),
    ])}`,
    required: true,
    nullable: false,
    enum: getKeysFromEnum(REFERRAL_CODE_EXPIRED_OFFSET_ENUM),
  })
  @IsIn(getKeysFromEnum(REFERRAL_CODE_EXPIRED_OFFSET_ENUM))
  offset: ReferralCodeExpiredOffsetEnumType;
  constructor(props?: IssueCodeExpiredDtoPropsTypes) {
    if (props) {
      if (isNumberString(props.expiredValue) || isNumber(props.expiredValue))
        this.expiredValue = parseInt(props.expiredValue.toString());
      this.offset = props.offset;
    }
  }
}
export class IssueCodeBodyDto {
  @ApiProperty({
    description: `발행 code 문자열. 최소 ${REFERRAL_CODE_MIN_LENGTH} 자 이상 최대 ${REFERRAL_CODE_MAX_LENGTH} 자 이내로 중복은 있을 수 없다.
    또한 이모지 사용하지 않도록 주의하도록 한다. NFC 정규화 함.`,
    required: true,
    nullable: false,
  })
  @MinLength(REFERRAL_CODE_MIN_LENGTH)
  @MaxLength(REFERRAL_CODE_MAX_LENGTH)
  @IsString()
  code: string;
  @ApiProperty({
    description: `소유자 uuid.(발행자와 별도로 해당 추천코드 소유자(예: 세일즈 매니저) uuid)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  ownerUUID?: string;
  @ApiProperty({
    description: `현장 uuid.(사용 현장 식별자 uuid)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `시공사 uuid.(사용 시공사 식별자 uuid)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `만료시간 정보. 세팅 안하고 보낸 경우는 발행한 시간으로부터 1일 후 만료`,
    required: false,
    nullable: false,
  })
  @Type(() => IssueCodeExpiredDto)
  @IsOptional()
  @ValidateNested()
  expiredParams?: IssueCodeExpiredDto;
  constructor(props?: IssueCodeBodyDtoPropsTypes) {
    if (props) {
      this.code = props.code.toString().normalize('NFC');
      if (props.ownerUUID) this.ownerUUID = props.ownerUUID;
      if (props.tongPlaceUUID) this.tongPlaceUUID = props.tongPlaceUUID;
      if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
      if (props.expiredParams) {
        if (props instanceof IssueCodeExpiredDto)
          this.expiredParams = props.expiredParams;
        else this.expiredParams = new IssueCodeExpiredDto(props.expiredParams);
      } else {
        this.expiredParams = new IssueCodeExpiredDto({
          expiredValue: 1,
          offset: REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        });
      }
    }
  }
}
export class IssueCodeDto {
  @ApiProperty({
    description: `발행 code 문자열. 최소 ${REFERRAL_CODE_MIN_LENGTH} 자 이상 최대 ${REFERRAL_CODE_MAX_LENGTH} 자 이내로 중복은 있을 수 없다.
    또한 이모지 사용하지 않도록 주의하도록 한다. NFC 정규화 함.`,
    required: true,
    nullable: false,
  })
  @MinLength(REFERRAL_CODE_MIN_LENGTH)
  @MaxLength(REFERRAL_CODE_MAX_LENGTH)
  @IsString()
  code: string;
  @ApiProperty({
    description: `추천 코드 발행 관리자 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  issuerUUID: string;
  @ApiProperty({
    description: `소유자 uuid.(발행자와 별도로 해당 추천코드 소유자(예: 세일즈 매니저) uuid)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  ownerUUID?: string;
  @ApiProperty({
    description: `현장 uuid.(사용 현장 식별자 uuid)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `시공사 uuid.(사용 시공사 식별자 uuid)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `추천 코드 만료시간`,
    required: true,
    nullable: false,
  })
  @IsDate()
  expiredAt: Date;
  constructor(props?: {
    code: string;
    issuerUUID: string;
    ownerUUID?: string;
    tongPlaceUUID?: string;
    contractorUUID?: string;
    expiredAt: Date;
  }) {
    if (props) {
      this.code = props.code;
      this.issuerUUID = props.issuerUUID;
      this.expiredAt = props.expiredAt;
      if (props.ownerUUID) this.ownerUUID = props.ownerUUID;
      if (props.tongPlaceUUID) this.tongPlaceUUID = props.tongPlaceUUID;
      if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
    }
  }
}
