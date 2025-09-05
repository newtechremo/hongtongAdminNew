import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';
import { User } from '../../users/entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSafetyEducationLatestConfirmUserDto {
  @ApiProperty({
    description: '대상 유저.',
    required: true,
    nullable: false,
  })
  user: User;
  @ApiProperty({
    description: '대상 유저 권한 프로필.',
    required: true,
    nullable: false,
  })
  permissionProfile: HongTongPermissionProfileEntity;

  constructor(params?: {
    user: User;
    permissionProfile: HongTongPermissionProfileEntity;
  }) {
    if (params) {
      this.user = params.user;
      this.permissionProfile = params.permissionProfile;
    }
  }
}
