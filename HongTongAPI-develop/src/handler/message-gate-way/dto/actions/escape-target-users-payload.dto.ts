import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';
import { IsMongoId } from 'class-validator';
import { EmergencySirenTargetUsersService } from '../../../emergency-sirens/emergency-siren-target-users.service';

export class EscapeTargetUsersPayloadDto {
  @ApiProperty({
    description:
      '위급 사이렌 대피 대상자 리스트 조회할 위급사이렌 문서의 _id(ObjectId)',
    required: true,
    nullable: false,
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
export class EscapeTargetUsersDto extends EscapeTargetUsersPayloadDto {
  emergencySirenTargetUsersService: EmergencySirenTargetUsersService;
  constructor(props?: {
    emergencySirenId: Types.ObjectId | string;
    emergencySirenTargetUsersService: EmergencySirenTargetUsersService;
  }) {
    super(props);
    if (props) {
      this.emergencySirenTargetUsersService =
        props.emergencySirenTargetUsersService;
    }
  }
}
