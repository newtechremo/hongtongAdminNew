import { ApiProperty } from '@nestjs/swagger';
import {
  REFERRAL_CODE_MAX_LENGTH,
  REFERRAL_CODE_MIN_LENGTH,
} from '../constants/referral-code-constranints';
import {
  isBooleanString,
  IsBooleanString,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  IssueCodeBodyDtoPropsTypes,
  IssueCodeExpiredDto,
} from './issue-code.dto';

export type UpdateReferralCodeBaseDtoPropsType = Partial<
  Pick<IssueCodeBodyDtoPropsTypes, 'code' | 'expiredParams'>
> & { referralCodeUUID: string; isDiscarded?: boolean };
export type UpdateReferralCodeBodyDtoPropsType =
  UpdateReferralCodeBaseDtoPropsType;
export type UpdateReferralCodeDtoPropsType = UpdateReferralCodeBodyDtoPropsType;
export class UpdateReferralCodeBaseDto {
  @ApiProperty({
    description: `수정할 code 의 UUID `,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  referralCodeUUID: string;
  @ApiProperty({
    description: `수정할 code 문자열. 최소 ${REFERRAL_CODE_MIN_LENGTH} 자 이상 최대 ${REFERRAL_CODE_MAX_LENGTH} 자 이내로 중복은 있을 수 없다.
    또한 이모지 사용하지 않도록 주의하도록 한다. NFC 정규화 함.
    수정하지 않을 때는 아예 보내지 않도록 주의 한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @MinLength(REFERRAL_CODE_MIN_LENGTH)
  @MaxLength(REFERRAL_CODE_MAX_LENGTH)
  @IsString()
  code?: string;
  @ApiProperty({
    description: `만료시간 정보. `,
    required: false,
    nullable: false,
  })
  @Type(() => IssueCodeExpiredDto)
  @IsOptional()
  @ValidateNested()
  expiredParams?: IssueCodeExpiredDto;
  @ApiProperty({
    description: `폐기 여부. `,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBooleanString()
  isDiscarded?: boolean;
  constructor(props?: UpdateReferralCodeBaseDtoPropsType) {
    if (props) {
      this.referralCodeUUID = props.referralCodeUUID;
      if (props.code) this.code = props.code;
      if (props.expiredParams) {
        if (props instanceof IssueCodeExpiredDto)
          this.expiredParams = props.expiredParams;
        else this.expiredParams = new IssueCodeExpiredDto(props.expiredParams);
      }
      if (props.isDiscarded !== undefined && props.isDiscarded !== null) {
        if (isBooleanString(props.isDiscarded))
          this.isDiscarded = props.isDiscarded.toString() === 'true';
        else this.isDiscarded = props.isDiscarded;
      }
    }
  }
}

export class UpdateReferralCodeBodyDto extends UpdateReferralCodeBaseDto {
  constructor(props?: UpdateReferralCodeBodyDtoPropsType) {
    super(props);
  }
}

export class UpdateReferralCodeDto extends UpdateReferralCodeBodyDto {
  constructor(props?: UpdateReferralCodeDtoPropsType) {
    super(props);
  }
}
