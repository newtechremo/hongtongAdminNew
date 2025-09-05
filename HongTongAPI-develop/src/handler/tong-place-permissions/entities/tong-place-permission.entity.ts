import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { User } from '../../users/entities/user.entity';
import { HongTongPermissionEntity } from '../../../base/hongTongBaseEntity';
import { Team } from '../../teams/entities/team.entity';

@Entity()
export class TongPlacePermission extends HongTongPermissionEntity {
  @ApiProperty({
    description: `소속팀`,
    required: false,
    nullable: true,
    type: () => Team,
  })
  @ManyToOne(() => Team)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
  // relation
  @ApiProperty({
    description: '권한을 가질 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.userTongPlacePermissionList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(
    () => TongPlace,
    (tongPlace) => tongPlace.tongPlacePermissionList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  @ApiProperty({
    description: '권한을 부여한 유저',
    required: true,
    nullable: true,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.providerTongPlacePermissionList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
  provider: User;
}
