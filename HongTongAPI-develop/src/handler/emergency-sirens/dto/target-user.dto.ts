import { ApiProperty } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { PointBaseDto, PointType } from './remo-coordinate-base.dto';
import {
  ArrayMaxSize,
  ArrayMinSize,
  isBoolean,
  IsBoolean,
  isBooleanString,
  IsInt,
  IsMongoId,
  isNumber,
  isNumberString,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Types } from 'mongoose';
import { LocationPayloadDtoProps } from '../../message-gate-way/dto/actions/location-actions-payload.dto';
import { GetEmergencySirenForStateCheckParamsDto } from './find-emergency-siren.dto';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
  MongoCursorWithUpdatedAtDto,
  PageNation,
  PageNationPropsType,
} from '../../../base/pageNation';
import { transformWrapper } from '../../../utils/transformWrapper';

export class GetEscapeTargetUsersQueryDto extends PageNation {}
export class GetEscapeTargetUsersSpecificOrgQueryDto {
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  count?: number;
  @ApiProperty({
    description: `cursor 데이터. Query 에서는 cursor[_id]='데이터' 와 같은형태로 작성한다.`,
    required: false,
    nullable: false,
    type: () => MongoCursorWithUpdatedAtDto,
  })
  @IsOptional()
  @Type(() => MongoCursorWithUpdatedAtDto)
  cursor?: MongoCursorWithUpdatedAtDto;
  @ApiProperty({
    description: `대피자 조회시에는 true, 미대피자 조회시에는 false. 전체 조회 시에는 세팅하지 않는다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isEscape?: boolean;
  @ApiProperty({
    description: `조회할 시공사 UUID. 이 파라미터가 있으면 협력사 파라미터는 무시한다.
    contractorUUID 나 partnerCompanyUUID 둘중 하나는 세팅해야 한다.`,
    required: false,
    nullable: false,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `조회할 협력사 UUID. contractorUUID 파라미터가 있으면 협력사 파라미터는 무시한다.
    contractorUUID 나 partnerCompanyUUID 둘중 하나는 세팅해야 한다.`,
    required: false,
    nullable: false,
  })
  partnerCompanyUUID?: string;
  constructor(props?: {
    count?: number;
    cursor?: MongoCursorWithUpdatedAtDto;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    isEscape?: boolean;
  }) {
    if (props) {
      if (isNumberString(props.count) || isNumber(props.count))
        this.count = parseInt(props.count.toString());
      if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
      if (props.partnerCompanyUUID)
        this.partnerCompanyUUID = props.partnerCompanyUUID;
      if (props.cursor) {
        if (props.cursor instanceof MongoCursorWithUpdatedAtDto)
          this.cursor = props.cursor;
        else this.cursor = new MongoCursorWithUpdatedAtDto(props.cursor);
      }
      if (isBoolean(props.isEscape) || isBooleanString(props.isEscape)) {
        if (typeof props.isEscape === 'string') {
          const isEscape = JSON.parse(props.isEscape);
          this.isEscape = isEscape;
          return;
        }
        this.isEscape = props.isEscape;
      }
    }
  }
}

export class GetOneEscapeTargetUserDetailQueryDto {
  @ApiProperty({
    description: `조회할 대피 대상자 userUUID`,
    required: false,
    nullable: false,
  })
  userUUID: string;
  constructor(props?: { userUUID: string }) {
    if (props) {
      this.userUUID = props.userUUID;
    }
  }
}

export class GetOneEscapeTargetUserDetailParamsDto extends GetEmergencySirenForStateCheckParamsDto {}
export class GetOneEscapeTargetUserDetailDto extends GetOneEscapeTargetUserDetailParamsDto {
  @ApiProperty({
    description: `조회할 대피 대상자 userUUID`,
    required: false,
    nullable: false,
  })
  userUUID: string;
  constructor(
    props?: { userUUID: string } & {
      tongPlaceUUID: string;
      emergencySirenId: Types.ObjectId | string;
    },
  ) {
    super(props);
    if (props) {
      this.userUUID = props.userUUID;
    }
  }
}
export class GetEscapeTargetUsersParamDto extends GetEmergencySirenForStateCheckParamsDto {}
export class GetEscapeTargetUsersDto extends GetEscapeTargetUsersParamDto {
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  @IsOptional()
  count?: number;
  @ApiProperty({
    description: '가지고 올 아이템 페이지(default 1)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_NO,
  })
  @IsOptional()
  page?: number;
  constructor(
    props?: PageNationPropsType & {
      tongPlaceUUID: string;
      emergencySirenId: Types.ObjectId | string;
    },
  ) {
    super(props);
    if (props) {
      if (isNumberString(props.page) || isNumber(props.page))
        this.page = parseInt(props.page.toString());
      if (isNumberString(props.count) || isNumber(props.count))
        this.count = parseInt(props.count.toString());
    }
  }
}
export class GetEscapeTargetUsersSpecificOrgDto extends GetEscapeTargetUsersParamDto {
  @ApiProperty({
    description: `조회할 시공사 UUID. 이 파라미터가 있으면 협력사 파라미터는 무시한다.
    contractorUUID 나 partnerCompanyUUID 둘중 하나는 세팅해야 한다.`,
    required: false,
    nullable: false,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `조회할 협력사 UUID. contractorUUID 파라미터가 있으면 협력사 파라미터는 무시한다.
    contractorUUID 나 partnerCompanyUUID 둘중 하나는 세팅해야 한다.`,
    required: false,
    nullable: false,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  @IsOptional()
  count?: number;
  @ApiProperty({
    description: `첫 페이지 검색 후 나온 결과의 마지막 데이터의 _id.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => MongoCursorWithUpdatedAtDto)
  cursor?: MongoCursorWithUpdatedAtDto;
  @ApiProperty({
    description: `대피자 조회시에는 true, 미대피자 조회시에는 false. 전체 조회 시에는 세팅하지 않는다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isEscape?: boolean;
  constructor(
    props?: { count?: number; cursor?: MongoCursorWithUpdatedAtDto } & {
      tongPlaceUUID: string;
      contractorUUID?: string;
      partnerCompanyUUID?: string;
      emergencySirenId: Types.ObjectId | string;
      isEscape?: boolean;
    },
  ) {
    super(props);
    if (props) {
      if (isNumberString(props.count) || isNumber(props.count))
        this.count = parseInt(props.count.toString());
      if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
      if (props.partnerCompanyUUID)
        this.partnerCompanyUUID = props.partnerCompanyUUID;
      if (props.cursor) {
        if (props.cursor instanceof MongoCursorWithUpdatedAtDto) {
          this.cursor = props.cursor;
        } else {
          this.cursor = new MongoCursorWithUpdatedAtDto(props.cursor);
        }
      }
      if (isBoolean(props.isEscape)) {
        this.isEscape = props.isEscape;
      }
    }
  }
}
export class AddLocationsToEscapeTargetUserParamsDto {
  @ApiProperty({
    description: `상태 조회할 위급사이렌 _id(ObjectId)`,
    required: true,
    nullable: false,
    type: () => String,
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  emergencySirenId: Types.ObjectId;
  constructor(props?: { emergencySirenId: Types.ObjectId | string }) {
    if (props) {
      if (typeof props.emergencySirenId === 'string') {
        this.emergencySirenId = new Types.ObjectId(props.emergencySirenId);
        return;
      }
      this.emergencySirenId = props.emergencySirenId;
    }
  }
}
export class AddLocationsToEscapeTargetUserBodyDto {
  @ApiProperty({
    description:
      '위급 사이렌 대피자 위치 동기화등 Point 위치 동기화용 DTO Array',
    required: true,
    nullable: false,
  })
  @Type(() => PointBaseDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  points: Array<PointBaseDto>;

  constructor(props?: { points: Array<PointBaseDto> | Array<PointType> }) {
    if (props) {
      if (props.points.length) {
        if (props.points[0] instanceof PointBaseDto) {
          this.points = props.points;
          return;
        }
        this.points = plainToInstance(PointBaseDto, props.points);
        return;
      }
    }
    this.points = props.points;
  }
}
export class AddLocationsToEscapeTargetUserDto {
  @ApiProperty({
    description:
      '위급 사이렌 대피자 위치 동기화등 Point 위치 동기화용 DTO Array',
    required: true,
    nullable: false,
  })
  @Type(() => PointBaseDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  points: Array<PointBaseDto>;
  @ApiProperty({
    description:
      '위급 사이렌 대피자 위치 동기화할 위급사이렌 문서의 _id(ObjectId)',
    required: true,
    nullable: false,
    type: () => String,
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  emergencySirenId: Types.ObjectId;
  @ApiProperty({
    description: '위급 사이렌 대피자 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  userUUID: string;
  constructor(
    props?: LocationPayloadDtoProps & {
      userUUID: string;
    },
  ) {
    if (props) {
      this.points = props.points;
      if (typeof props.emergencySirenId === 'string') {
        this.emergencySirenId = new Types.ObjectId(props.emergencySirenId);
      } else {
        this.emergencySirenId = props.emergencySirenId;
      }
      this.userUUID = props.userUUID;
    }
  }
}

export class UpdateEscapeStateToEscapeTargetUserParamsDto extends AddLocationsToEscapeTargetUserParamsDto {}
export class UpdateEscapeStateToEscapeTargetUserBodyDto {
  @ApiProperty({
    description: `업데이트할 상태 true 는 대피로 변경 false 면 미대피로 변경.
    true 일 떄는 escapedAtXXX 세팅됨. false 면 escapedXXX 삭제됨`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isEscape: boolean;
  constructor(props?: { isEscape: boolean }) {
    if (props) {
      this.isEscape = props.isEscape;
    }
  }
}
export class UpdateEscapeStateToEscapeTargetUserDto extends UpdateEscapeStateToEscapeTargetUserParamsDto {
  @ApiProperty({
    description: `업데이트할 상태 true 는 대피로 변경 false 면 미대피로 변경.
    true 일 떄는 escapedAtXXX 세팅됨. false 면 escapedXXX 삭제됨`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isEscape: boolean;
  @ApiProperty({
    description: '위급 사이렌 대피자 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  userUUID: string;
  constructor(
    props?: { emergencySirenId: Types.ObjectId | string } & {
      isEscape: boolean;
      userUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.isEscape = props.isEscape;
      this.userUUID = props.userUUID;
    }
  }
}
