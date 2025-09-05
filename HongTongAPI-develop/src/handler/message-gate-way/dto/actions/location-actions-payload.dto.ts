import { PointBaseDto } from '../../../emergency-sirens/dto/remo-coordinate-base.dto';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsMongoId,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  ActionsBaseDtoDefaultPropsType,
  BiDirectionalActionsBaseDto,
} from './actions-base.dto';
import { Types } from 'mongoose';
import { EmergencySirenTargetUsersService } from '../../../emergency-sirens/emergency-siren-target-users.service';

export type LocationPayloadDtoProps = {
  points: Array<PointBaseDto>;
  emergencySirenId: Types.ObjectId | string;
};
export type LocationActionsDtoProps = ActionsBaseDtoDefaultPropsType &
  LocationPayloadDtoProps;
export class LocationActionsPayloadDto {
  @ApiProperty({
    description:
      '위급 사이렌 대피자 위치 동기화할 위급사이렌 문서의 _id(ObjectId)',
    required: true,
    nullable: false,
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  emergencySirenId: Types.ObjectId;
  @ApiProperty({
    description:
      '위급 사이렌 대피자 위치 동기화등 Point 위치 동기화용 DTO Array',
    required: true,
    nullable: false,
    type: () => [PointBaseDto],
  })
  @Type(() => PointBaseDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  points: Array<PointBaseDto>;
  constructor(props?: LocationPayloadDtoProps) {
    if (props) {
      this.points = props.points;
      if (typeof props.emergencySirenId === 'string') {
        this.emergencySirenId = new Types.ObjectId(props.emergencySirenId);
      } else {
        this.emergencySirenId = props.emergencySirenId;
      }
    }
  }
}
export class LocationActionsDto extends BiDirectionalActionsBaseDto {
  @ApiProperty({
    description:
      '위급 사이렌 대피자 위치 동기화등 Point 위치 동기화용 DTO Array',
    required: true,
    nullable: false,
    type: () => [PointBaseDto],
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
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  emergencySirenId: Types.ObjectId;
  emergencySirenTargetUsersService: EmergencySirenTargetUsersService;
  constructor(
    props?: LocationActionsDtoProps & {
      emergencySirenTargetUsersService: EmergencySirenTargetUsersService;
    },
  ) {
    super(props);
    if (props) {
      this.points = props.points;
      if (typeof props.emergencySirenId === 'string') {
        this.emergencySirenId = new Types.ObjectId(props.emergencySirenId);
      } else {
        this.emergencySirenId = props.emergencySirenId;
      }
      this.emergencySirenTargetUsersService =
        props.emergencySirenTargetUsersService;
    }
  }
}
