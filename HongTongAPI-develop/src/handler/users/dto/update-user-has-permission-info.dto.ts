import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, IsUUID, ValidateNested } from 'class-validator';
import { GENDER_ENUM, PERMISSION_STATE } from '../../../settings/QuotaManager';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { USER_TYPE } from '../enum/user-type.enum';

export type UpdateUserHasPermissionByAdminBodyDtoPropsType = {
  type:
    | 'ContractorPermission'
    | 'PartnerCompanyPermission'
    | 'TongPlacePermission';
  permissionUUID: string;
  userUUID: string;
  role?: keyof typeof USER_TYPE;
  state?: keyof typeof PERMISSION_STATE;
};
export type UpdateUserHasPermissionProfileByAdminBodyDtoPropsType = {
  type:
    | 'ContractorPermissionProfile'
    | 'PartnerCompanyPermissionProfile'
    | 'TongPlacePermissionProfile';
  permissionProfileUUID: string;
  name?: string;
  birthDay?: Date;
  gender?: keyof typeof GENDER_ENUM;
  phone?: string;
};
export type UpdateUserHasPermissionAndPermissionProfileByAdminBodyDtoPropsType =
  {
    permissionDto: UpdateUserHasPermissionByAdminBodyDtoPropsType;
    permissionProfileDto: UpdateUserHasPermissionProfileByAdminBodyDtoPropsType;
  };
export class UpdateUserHasPermissionByAdminBodyDto {
  @ApiProperty({
    description: `수정할 데이터의 종류.${lineBreakFromMD}
    role 을 수정하는 경우는 permission 종류. 그 외에는 permission profile 종류
    권한 종류(ContractorPermission,PartnerCompanyPermission,TongPlacePermission)`,
    required: true,
    nullable: false,
    enum: [
      'ContractorPermission',
      'PartnerCompanyPermission',
      'TongPlacePermission',
    ],
  })
  @IsIn([
    'ContractorPermission',
    'PartnerCompanyPermission',
    'TongPlacePermission',
  ])
  @IsString()
  type:
    | 'ContractorPermission'
    | 'PartnerCompanyPermission'
    | 'TongPlacePermission';

  @ApiProperty({
    description: `수정할 권한의 식별자`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  permissionUUID: string;
  @ApiProperty({
    description: `수정할 권한 소유자의 식별자`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `세팅할 권한 role 수정 안할거면 보내지 않도록 한다.`,
    required: false,
    nullable: false,
    enum: [
      USER_TYPE.OWNER,
      USER_TYPE.VIEWER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.COMMON_MEMBER,
    ],
  })
  role?: keyof typeof USER_TYPE;
  @ApiProperty({
    description: `세팅할 권한 허용 상태 여부 수정 안할거면 보내지 않도록 한다.`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  state?: keyof typeof PERMISSION_STATE;

  constructor(props?: UpdateUserHasPermissionByAdminBodyDtoPropsType) {
    if (props) {
      this.type = props.type;
      this.permissionUUID = props.permissionUUID;
      this.userUUID = props.userUUID;
      if (props.role) this.role = props.role;
      if (props.state) this.state = props.state;
    }
  }
}
export class UpdateUserHasPermissionProfileByAdminBodyDto {
  @ApiProperty({
    description: `수정할 데이터의 종류.${lineBreakFromMD}
    role 을 수정하는 경우는 permission 종류. 그 외에는 permission profile 종류
    권한 종류(ContractorPermission,PartnerCompanyPermission,TongPlacePermission)`,
    required: true,
    nullable: false,
  })
  @IsIn([
    'ContractorPermissionProfile',
    'PartnerCompanyPermissionProfile',
    'TongPlacePermissionProfile',
  ])
  @IsString()
  type:
    | 'ContractorPermissionProfile'
    | 'PartnerCompanyPermissionProfile'
    | 'TongPlacePermissionProfile';

  @ApiProperty({
    description: `수정할 권한 프로필의 식별자`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필에 세팅할 이름 수정 안할거면 보내지 않도록 한다.`,
    required: false,
    nullable: false,
  })
  name?: string;
  @ApiProperty({
    description: `권한 프로필에 세팅할 생년월일 수정 안할거면 보내지 않도록 한다.`,
    required: false,
    nullable: false,
  })
  birthDay?: Date;
  @ApiProperty({
    description: `권한 프로필에 세팅할 성별 수정 안할거면 보내지 않도록 한다.`,
    required: false,
    nullable: false,
  })
  gender?: keyof typeof GENDER_ENUM;
  @ApiProperty({
    description: `권한 프로필에 세팅할 전화번호 수정 안할거면 보내지 않도록 한다.`,
    required: false,
    nullable: false,
  })
  phone?: string;
  constructor(props?: UpdateUserHasPermissionProfileByAdminBodyDtoPropsType) {
    this.type = props.type;
    this.permissionProfileUUID = props.permissionProfileUUID;
    if (props.name) this.name = props.name;
    if (props.birthDay) this.birthDay = props.birthDay;
    if (props.gender) this.gender = props.gender;
    if (props.phone) this.phone = props.phone;
  }
}
export class UpdateUserHasPermissionAndPermissionProfileByAdminBodyDto {
  @ApiProperty({
    description: `권한 데이터(권한프로필 데이터와 같이 나온 permission 데이터)`,
    required: true,
    nullable: false,
    type: () => UpdateUserHasPermissionByAdminBodyDto,
  })
  @ValidateNested()
  permissionDto: UpdateUserHasPermissionByAdminBodyDto;
  @ApiProperty({
    description: `권한 프로필 데이터(권한과 같이 나온 permissionProfile 데이터)`,
    required: true,
    nullable: false,
    type: () => UpdateUserHasPermissionProfileByAdminBodyDto,
  })
  @ValidateNested()
  permissionProfileDto: UpdateUserHasPermissionProfileByAdminBodyDto;
  constructor(
    props?: UpdateUserHasPermissionAndPermissionProfileByAdminBodyDtoPropsType,
  ) {
    if (props) {
      this.permissionDto = props.permissionDto;
      this.permissionProfileDto = props.permissionProfileDto;
    }
  }
}
export class UpdateUserHasPermissionByAdminDto extends UpdateUserHasPermissionByAdminBodyDto {
  constructor(props?: UpdateUserHasPermissionByAdminBodyDtoPropsType) {
    super(props);
  }
}
export class UpdateUserHasPermissionProfileByAdminDto extends UpdateUserHasPermissionProfileByAdminBodyDto {
  constructor(props?: UpdateUserHasPermissionProfileByAdminBodyDtoPropsType) {
    super(props);
  }
}

export class UpdateUserHasPermissionAndPermissionProfileByAdminDto extends UpdateUserHasPermissionAndPermissionProfileByAdminBodyDto {
  constructor(
    props?: UpdateUserHasPermissionAndPermissionProfileByAdminBodyDtoPropsType,
  ) {
    super(props);
  }
}
