import { ApiProperty } from '@nestjs/swagger';
import {
  isArray,
  IsEnum,
  IsUUID,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  PermissionProfileType,
  PermissionProfileTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { plainToInstance } from 'class-transformer';

export type SynchronizationProfileScopeType = PermissionProfileType;
export interface ISynchronizationProfileScopeDto {
  scope: SynchronizationProfileScopeType;
}
export type SynchronizationAllProfileBodyDtoPropsType = {
  scopeParamList:
    | Array<SynchronizationProfileScopeDto>
    | Array<ISynchronizationProfileScopeDto>;
};
export class SynchronizationProfileScopeDto {
  @ApiProperty({
    description: `동기화 범위. 유저의 기본프로필은 스코프에 들어가는 프로필들과 언제나 동기화 하는 대상이므로 따로 필요없음.`,
    required: false,
    nullable: true,
    enum: PermissionProfileTypeEnum,
  })
  @IsEnum(PermissionProfileTypeEnum)
  scope: SynchronizationProfileScopeType;
  constructor(props?: { scope: SynchronizationProfileScopeType }) {
    if (props) {
      this.scope = props.scope;
    }
  }
}
export class SynchronizationAllProfileBodyDto {
  @ApiProperty({
    description: `동기화 범위`,
    required: false,
    nullable: true,
    enum: PermissionProfileTypeEnum,
  })
  @MinLength(1)
  @ValidateNested({ each: true })
  scopeParamList: Array<SynchronizationProfileScopeDto>;
  constructor(props?: SynchronizationAllProfileBodyDtoPropsType) {
    if (props) {
      if (!props.scopeParamList.length) {
        this.scopeParamList = [];
        return;
      }
      if (props.scopeParamList[0] instanceof SynchronizationProfileScopeDto) {
        this.scopeParamList = props.scopeParamList;
        return;
      }
      if (isArray(props.scopeParamList))
        this.scopeParamList = props.scopeParamList.map((scopePlainData) =>
          plainToInstance(SynchronizationProfileScopeDto, scopePlainData),
        );
    }
  }
}

export class SynchronizationAllProfileDto extends SynchronizationAllProfileBodyDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(
    props?: SynchronizationAllProfileBodyDtoPropsType & {
      userUUID: string;
      tongPlaceUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.userUUID = props.userUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
