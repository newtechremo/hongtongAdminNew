import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsUUID } from 'class-validator';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

export class FindTongPlaceAttendanceForInitConfirmListDto {
  @ApiProperty({
    description: '현장 uuid',
    required: true,
    nullable: false,
  })
  tongPlaceEntity: TongPlace;
  constructor(params?: { tongPlaceEntity: TongPlace }) {
    if (params) {
      this.tongPlaceEntity = params.tongPlaceEntity;
    }
  }
}
export class FindContractorTongPlaceAttendanceForInitConfirmListDto extends FindTongPlaceAttendanceForInitConfirmListDto {
  @ApiProperty({
    description: '시공사 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  constructor(params?: { contractorUUID: string; tongPlaceEntity: TongPlace }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}
export class FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto extends FindTongPlaceAttendanceForInitConfirmListDto {
  @ApiProperty({
    description: '협력사 uuid. 단일로 처리 할 때 세팅하는 곳',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: '협력사 uuid. 복수개 처리 할 때 세팅하는 곳',
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @IsUUID(4, { each: true })
  partnerCompanyUUIDList?: Array<string>;
  constructor(params?: {
    partnerCompanyUUID?: string;
    partnerCompanyUUIDList?: Array<string>;
    tongPlaceEntity: TongPlace;
  }) {
    super(params);
    if (params) {
      if (params.partnerCompanyUUID)
        this.partnerCompanyUUID = params.partnerCompanyUUID;
      if (params.partnerCompanyUUIDList)
        this.partnerCompanyUUIDList = params.partnerCompanyUUIDList;
    }
  }
}
export class FindAttendancesForSafetyEducationInitConfirmListDto extends FindTongPlaceAttendanceForInitConfirmListDto {
  @ApiProperty({
    description: '시공사 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: '협력사 uuid 리스트',
    required: true,
    nullable: false,
  })
  @IsArray()
  @IsUUID(4, { each: true })
  partnerCompanyUUIDList: Array<string>;
  constructor(params?: {
    contractorUUID: string;
    partnerCompanyUUIDList: Array<string>;
    tongPlaceEntity: TongPlace;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUIDList = params.partnerCompanyUUIDList;
    }
  }
}
