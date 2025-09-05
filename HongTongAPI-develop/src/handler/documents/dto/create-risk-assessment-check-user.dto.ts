import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID, MaxLength } from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../schemas/review-item.schema';

export class CreateRiskAssessmentCheckUserDto {
  @ApiProperty({
    description: `유저 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  uuid: string;
  @ApiProperty({
    description: `권한 프로필 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsEnum(PermissionProfileAndAttendanceInfoTypeEnum)
  @IsString()
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한. position-occupation 으로 입력한다.`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  jobTitle: string;
  @ApiProperty({
    description: `유저 서명파일 url`,
    required: true,
    nullable: false,
  })
  @IsString()
  signature: string;

  constructor(params?: {
    uuid: string;
    permissionProfileUUID: string;
    profileType: PermissionProfileAndAttendanceInfoType;
    name: string;
    affiliatedCompany: string;
    jobTitle: string;
    signature: string;
  }) {
    if (params) {
      this.uuid = params.uuid;
      this.permissionProfileUUID = params.permissionProfileUUID;
      this.profileType = params.profileType;
      this.name = params.name;
      this.affiliatedCompany = params.affiliatedCompany;
      this.jobTitle = params.jobTitle;
      this.signature = params.signature;
    }
  }
}
