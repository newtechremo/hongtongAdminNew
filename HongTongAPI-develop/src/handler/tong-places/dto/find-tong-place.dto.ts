import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';

export class FindTongPlaceDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `현장 사업자 등록 번호`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `현장 전화 번호`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  tongPlaceNumber?: string;

  constructor(params?: {
    tongPlaceUUID?: string;
    businessRegisterNumber?: string;
    tongPlaceNumber?: string;
  }) {
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.businessRegisterNumber = params.businessRegisterNumber;
      this.tongPlaceNumber = params.tongPlaceNumber;
    }
  }
}

export class FindOneTongPlacePermissionParamDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `user uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class getSumofTongPlaceAttendanceDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class FindResourcePermissionsQueryDto extends PageNation {
  @ApiProperty({
    description: `전체 카운트 받을지 여부. true 이면 totalCount 응답에 포함됨.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  withCount?: boolean;
}

export class SearchResourcePermissionsWithKeywordQueryDto extends PageNation {
  @ApiProperty({
    description: `검색용 키워드. 0 ~ 1000 자 제한.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: `전체 카운트 받을지 여부. true 이면 totalCount 응답에 포함됨.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  withCount?: boolean;
}
export class FindTongPlaceByTongPlaceUUIDParamsDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: false,
    nullable: true,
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
