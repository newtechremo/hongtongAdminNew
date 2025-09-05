import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  isNumber,
  isNumberString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
  PageNation,
} from '../../../base/pageNation';
import { AccidentState } from '../enum/emergency-siren.enum';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class FindEmergencySirenSettingByContractorParamsDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 시공사 contractor.UUID. 시공사 위급 사이렌 설정 조회시에는 필수`,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { contractorUUID: string; tongPlaceUUID: string }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export class FindEmergencySirenSettingByPartnerCompanyParamsDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 협력사 partnerCompany.UUID. 협력사 위급 사이렌 설정 조회시에는 필수`,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { partnerCompanyUUID: string; tongPlaceUUID: string }) {
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export class FindEmergencySirenSettingDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 시공사 contractor.UUID. 시공사 위급 사이렌 설정 조회시에는 필수`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { contractorUUID?: string; tongPlaceUUID: string }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export class FindEmergencySirensQueryDto extends PageNation {}
export class FindEmergencySirensParamsDto {
  @ApiProperty({
    description: `위급사이렌 조회할 시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `위급사이렌 리스트 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { contractorUUID?: string; tongPlaceUUID: string }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class FindPartnerCompanyEmergencySirensParamsDto {
  @ApiProperty({
    description: `위급사이렌 조회할 협력사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `위급사이렌 리스트 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { partnerCompanyUUID: string; tongPlaceUUID: string }) {
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export class FindTongPlaceEmergencySirensParamsDto {
  @ApiProperty({
    description: `위급사이렌 리스트 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { tongPlaceUUID: string }) {
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export class FindEmergencySirensDto {
  @ApiProperty({
    description: `위급사이렌 조회할 시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `위급사이렌 리스트 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  count: number;
  @ApiProperty({
    description: '가지고 올 아이템 페이지(default 1)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_NO,
  })
  page: number;

  constructor(params?: {
    contractorUUID?: string;
    tongPlaceUUID: string;
    count?: number;
    page?: number;
  }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      if (isNumber(params.count)) this.count = params.count;
      if (isNumberString(params.count))
        this.count = parseInt(params.count.toString());
      if (isNumber(params.page)) this.page = params.page;
      if (isNumberString(params.page))
        this.page = parseInt(params.page.toString());
    }
  }
}
export class FindOneEmergencySirenDto {
  @ApiProperty({
    description: `위급사이렌 리스트 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  @ApiProperty({
    description: `사고 진행 상태 숫자`,
    required: false,
    nullable: false,
    enum: AccidentState,
  })
  @IsOptional()
  @IsEnum(AccidentState)
  accidentState?: AccidentState;
  constructor(props?: {
    tongPlaceUUID: string;
    accidentState?: AccidentState;
  }) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
      if (isNumber(props.accidentState)) {
        this.accidentState = props.accidentState;
      }
    }
  }
}
export class GetEmergencySirenForStateCheckParamsDto {
  @ApiProperty({
    description: `위급사이렌 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  @ApiProperty({
    description: `조회할 위급사이렌 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  emergencySirenId: Types.ObjectId;
  constructor(props?: {
    tongPlaceUUID: string;
    emergencySirenId: Types.ObjectId | string;
  }) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
      if (typeof props.emergencySirenId === 'string') {
        this.emergencySirenId = new Types.ObjectId(props.emergencySirenId);
      } else {
        this.emergencySirenId = props.emergencySirenId;
      }
    }
  }
}
export class GetOneEmergencySirenForStateCheckParamsDto {
  @ApiProperty({
    description: `위급사이렌 조회할 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  constructor(props?: { tongPlaceUUID: string }) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class FindOneEmergencySirenDetailForContractorParamsDto extends GetEmergencySirenForStateCheckParamsDto {
  @ApiProperty({
    description: `위급사이렌 조회할 시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(props?: {
    contractorUUID: string;
    tongPlaceUUID: string;
    emergencySirenId: Types.ObjectId | string;
  }) {
    super(props);
    if (props) {
      this.contractorUUID = props.contractorUUID;
    }
  }
}
export class FindOneEmergencySirenDetailForPartnerCompanyParamsDto extends GetEmergencySirenForStateCheckParamsDto {
  @ApiProperty({
    description: `위급사이렌 조회할 협력사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(props?: {
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
    emergencySirenId: Types.ObjectId | string;
  }) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}

export class FindOneEmergencySirenDetailForTongPlaceParamsDto extends GetEmergencySirenForStateCheckParamsDto {
  constructor(props?: {
    tongPlaceUUID: string;
    emergencySirenId: Types.ObjectId | string;
  }) {
    super(props);
  }
}

export class GetEmergencySirenForStateCheckDto extends GetEmergencySirenForStateCheckParamsDto {}

export class FindOneEmergencySirenDetailForContractorDto extends FindOneEmergencySirenDetailForContractorParamsDto {}
export class FindOneEmergencySirenDetailForPartnerCompanyDto extends FindOneEmergencySirenDetailForPartnerCompanyParamsDto {}
export class FindOneEmergencySirenDetailForTongPlaceDto extends FindOneEmergencySirenDetailForTongPlaceParamsDto {}
