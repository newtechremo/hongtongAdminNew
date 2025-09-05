import { ApiProperty } from '@nestjs/swagger';

export type FindMyPermissionBaseDtoPropsType = {
  myUUID: string;
};
export class FindMyPermissionBaseDto {
  @ApiProperty({
    description: '내 User.uuid',
    required: true,
    nullable: false,
  })
  myUUID: string;
  constructor(props?: FindMyPermissionBaseDtoPropsType) {
    if (props) {
      this.myUUID = props.myUUID;
    }
  }
}

export class FindMyContractorPermissionProfileParamsDto {
  @ApiProperty({
    description: '권한 프로필 조회할 Contractor.uuid',
    required: true,
    nullable: false,
  })
  contractorUUID: string;
}
export class FindMyPartnerCompanyPermissionProfileParamsDto {
  @ApiProperty({
    description: '권한 프로필 조회할 PartnerCompany.uuid',
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
}

export class FindMyTongPlacePermissionProfileParamsDto {
  @ApiProperty({
    description: '권한 프로필 조회할 TongPlace.uuid',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
}

export class FindMyContractorPermissionProfileDto extends FindMyPermissionBaseDto {
  @ApiProperty({
    description: '권한 프로필 조회할 Contractor.uuid',
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  constructor(
    props?: FindMyPermissionBaseDtoPropsType & { contractorUUID: string },
  ) {
    super(props);
    if (props) {
      this.contractorUUID = props.contractorUUID;
    }
  }
}
export class FindMyPartnerCompanyPermissionProfileDto extends FindMyPermissionBaseDto {
  @ApiProperty({
    description: '권한 프로필 조회할 PartnerCompany.uuid',
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
  constructor(
    props?: FindMyPermissionBaseDtoPropsType & { partnerCompanyUUID: string },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}
export class FindMyTongPlacePermissionProfileDto extends FindMyPermissionBaseDto {
  @ApiProperty({
    description: '권한 프로필 조회할 TongPlace.uuid',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  constructor(
    props?: FindMyPermissionBaseDtoPropsType & { tongPlaceUUID: string },
  ) {
    super(props);
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
