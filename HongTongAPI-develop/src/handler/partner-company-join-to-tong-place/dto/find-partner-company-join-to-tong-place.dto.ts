import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import { TRoleGuardCheckNeedItem } from '../../../guard/dto/role-guard.dto';
import { PageNation } from '../../../base/pageNation';

export class FindPartnerCompanyJoinToTongPlaceDto {
  @ApiProperty({
    description: `현장 uuid`,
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

export class FindPartnerCompanyJoinToTongPlaceWithPageDto extends PageNation {
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { tongPlaceUUID: string }) {
    super();
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4, { each: true })
  tongPlaceUUIDList: string[];
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;

  preparedTask: TRoleGuardCheckNeedItem;
}
