import { PageNation, PageNationPropsType } from '../../../base/pageNation';
import { ApiProperty } from '@nestjs/swagger';
import {
  isBoolean,
  IsBooleanString,
  isBooleanString,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';
import { ReferralCodesRegisterContractorService } from '../referral-codes-register-contractor.service';
import { ReferralCodesRegisterTongPlaceService } from '../referral-codes-register-tong-place.service';

export type GetCodeListQueryDtoPropsType = PageNationPropsType & {
  isUse?: boolean;
  keyword?: string;
};
export type GetCodeListFromSalesManagerQueryDtoPropsType =
  GetCodeListQueryDtoPropsType & {
    category?: 'TongPlace' | 'Contractor';
  };
export class GetCodeListQueryDto extends PageNation {
  @ApiProperty({
    description:
      '사용한 코드 조건. true 면 사용한 코드만 false 면 사용안한 코드만. 세팅 안하면 사용여부 상관 없이.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBooleanString()
  isUse?: boolean;
  @ApiProperty({
    description: '검색 키워드(코드). 없거나 empty string 이면 전체 검색.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;
  constructor(props?: GetCodeListQueryDtoPropsType) {
    super(props);
    if (props) {
      if (!(props.isUse === undefined || props.isUse === null)) {
        if (isBoolean(props.isUse)) this.isUse = props.isUse;
        if (isBooleanString(props.isUse))
          this.isUse = props.isUse.toString() === 'true';
      }
      if (props.keyword) this.keyword = props.keyword;
    }
  }
}
export class GetCodeListFromSalesManagerQueryDto extends GetCodeListQueryDto {
  @ApiProperty({
    description:
      'Sales Manager 가 본인 코드 사용 리스트(현장=TongPlace, 시공사=Contractor) 조회 할 때 사용하는 값. default 는 TongPlace',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsIn(['TongPlace', 'Contractor'])
  @IsString()
  category?: 'TongPlace' | 'Contractor';
  constructor(props?: GetCodeListFromSalesManagerQueryDtoPropsType) {
    super(props);
    if (props) {
      if (props.category) this.category = props.category;
      else this.category = 'TongPlace';
    }
  }
}

export class GetCodeListDto extends GetCodeListQueryDto {
  isSuperAdmin: boolean;
  constructor(
    props?: GetCodeListQueryDtoPropsType & {
      isSuperAdmin: boolean;
    },
  ) {
    super(props);
    if (props) {
      this.isSuperAdmin = props.isSuperAdmin;
    }
  }
}
export class GetCodeListFromSalesManagerDto extends GetCodeListFromSalesManagerQueryDto {
  isSuperAdmin: boolean;
  referralCodesRegisterContractorService: ReferralCodesRegisterContractorService;
  referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService;
  constructor(
    props?: GetCodeListFromSalesManagerQueryDtoPropsType & {
      isSuperAdmin: boolean;
      referralCodesRegisterContractorService: ReferralCodesRegisterContractorService;
      referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService;
    },
  ) {
    super(props);
    if (props) {
      this.isSuperAdmin = props.isSuperAdmin;
      this.referralCodesRegisterContractorService =
        props.referralCodesRegisterContractorService;
      this.referralCodesRegisterTongPlaceService =
        props.referralCodesRegisterTongPlaceService;
    }
  }
}
