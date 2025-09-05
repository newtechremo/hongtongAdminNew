import { ApiProperty } from '@nestjs/swagger';

export class FindAttendanceForAddAnnouncementDto {
  @ApiProperty({
    description: '대상 유저 UUID 리스트',
    required: true,
    nullable: false,
  })
  targetUserUUIDList: string[];
  constructor(params?: { targetUserUUIDList: string[] }) {
    if (params) {
      this.targetUserUUIDList = params.targetUserUUIDList;
    }
  }
}
export class FindAttendanceForAddContractorAnnouncementDto extends FindAttendanceForAddAnnouncementDto {
  @ApiProperty({
    description: '대상 시공사 UUID',
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  constructor(params?: {
    contractorUUID: string;
    targetUserUUIDList: string[];
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}
export class FindAttendanceForAddPartnerCompanyAnnouncementDto extends FindAttendanceForAddAnnouncementDto {
  @ApiProperty({
    description: '대상 협력사 UUID',
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
  constructor(params?: {
    partnerCompanyUUID: string;
    targetUserUUIDList: string[];
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}
export class FindAttendanceForAddTongPlaceAnnouncementDto extends FindAttendanceForAddAnnouncementDto {
  @ApiProperty({
    description: '대상 현장 UUID',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  constructor(params?: {
    tongPlaceUUID: string;
    targetUserUUIDList: string[];
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
