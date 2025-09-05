import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class FindAttendanceCountDto {
  constructor(params?: { targetDay?: Date; targetDayUTC?: Date }) {
    if (params) {
      this.targetDay = params.targetDay;
      this.targetDayUTC = params.targetDayUTC;
    }
  }
  @ApiProperty({
    description: `attendance count를 조회할 날짜${lineBreakFromMD}
    (프론트에서는 toISOString으로 보내면 되고(따로 시간 변환 처리 하지 않아도 됨) 서버 내에서만 사용할 때는 resource의 timeZone에 따른 UTC-0 시간을 입력하면 된다.)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDay?: Date;
  @ApiProperty({
    description: `attendance count를 조회할 날짜 (toISOString)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDayUTC?: Date;
}

export class FindAttendanceCountControllerDto extends OmitType(
  FindAttendanceCountDto,
  ['targetDayUTC'],
) {}

export class FindContractorAttendanceCountDto extends FindAttendanceCountDto {
  constructor(params?: {
    targetDay?: Date;
    targetDayUTC?: Date;
    contractorUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class FindPartnerCompanyAttendanceCountDto extends FindAttendanceCountDto {
  constructor(params?: {
    targetDay?: Date;
    targetDayUTC?: Date;
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class FindTongPlaceAttendanceCountDto extends FindAttendanceCountDto {
  constructor(params?: {
    targetDay?: Date;
    targetDayUTC?: Date;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
