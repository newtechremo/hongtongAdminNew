import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlacesService } from '../../tong-places/tong-places.service';
import { ContractorsService } from '../../contractors/contractors.service';
import { ReferralCodesService } from '../referral-codes.service';
import { ReferralCodesRegisterTongPlaceService } from '../referral-codes-register-tong-place.service';
import { ReferralCodesRegisterContractorService } from '../referral-codes-register-contractor.service';

export type RegisterCodeBaseDtoPropsType = { referralCodeUUID: string };
export type RegisterReferralCodeToTongPlaceBodyDtoPropsType =
  RegisterCodeBaseDtoPropsType & { tongPlaceUUID: string };
export type RegisterReferralCodeToContractorBodyDtoPropsType =
  RegisterCodeBaseDtoPropsType & { contractorUUID: string };
export class RegisterReferralCodeBaseDto {
  @ApiProperty({
    description: '등록될 추천코드 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  referralCodeUUID: string;
  constructor(props?: RegisterCodeBaseDtoPropsType) {
    if (props) {
      this.referralCodeUUID = props.referralCodeUUID;
    }
  }
}

export class RegisterReferralCodeToTongPlaceBodyDto extends RegisterReferralCodeBaseDto {
  @ApiProperty({
    description: '등록될 현장 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(props?: RegisterReferralCodeToTongPlaceBodyDtoPropsType) {
    super(props);
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class RegisterReferralCodeToContractorBodyDto extends RegisterReferralCodeBaseDto {
  @ApiProperty({
    description: '등록될 현장 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  constructor(props?: RegisterReferralCodeToContractorBodyDtoPropsType) {
    super(props);
    if (props) {
      this.contractorUUID = props.contractorUUID;
    }
  }
}

export class RegisterReferralCodeToTongPlaceDto extends RegisterReferralCodeToTongPlaceBodyDto {
  referralCodesService: ReferralCodesService;
  tongPlaceService: TongPlacesService;
  constructor(
    props?: RegisterReferralCodeToTongPlaceBodyDtoPropsType & {
      referralCodesService: ReferralCodesService;
      tongPlaceService: TongPlacesService;
    },
  ) {
    super(props);
    if (props) {
      this.referralCodesService = props.referralCodesService;
      this.tongPlaceService = props.tongPlaceService;
    }
  }
}
export class RegisterReferralCodeToContractorDto extends RegisterReferralCodeToContractorBodyDto {
  referralCodesService: ReferralCodesService;
  contractorService: ContractorsService;
  constructor(
    props?: RegisterReferralCodeToContractorBodyDtoPropsType & {
      referralCodesService: ReferralCodesService;
      contractorService: ContractorsService;
    },
  ) {
    super(props);
    if (props) {
      this.referralCodesService = props.referralCodesService;
      this.contractorService = props.contractorService;
    }
  }
}

export class RegisterReferralCodeToTongPlaceInReferralCodesServiceDto extends RegisterReferralCodeToTongPlaceBodyDto {
  tongPlaceService: TongPlacesService;
  referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService;
  constructor(
    props?: RegisterReferralCodeToTongPlaceBodyDtoPropsType & {
      tongPlaceService: TongPlacesService;
      referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService;
    },
  ) {
    super(props);
    if (props) {
      this.tongPlaceService = props.tongPlaceService;
      this.referralCodesRegisterTongPlaceService =
        props.referralCodesRegisterTongPlaceService;
    }
  }
}
export class RegisterReferralCodeToContractorInReferralCodesServiceDto extends RegisterReferralCodeToContractorBodyDto {
  contractorService: ContractorsService;
  referralCodesRegisterContractorService: ReferralCodesRegisterContractorService;
  constructor(
    props?: RegisterReferralCodeToContractorBodyDtoPropsType & {
      contractorService: ContractorsService;
      referralCodesRegisterContractorService: ReferralCodesRegisterContractorService;
    },
  ) {
    super(props);
    if (props) {
      this.contractorService = props.contractorService;
      this.referralCodesRegisterContractorService =
        props.referralCodesRegisterContractorService;
    }
  }
}
