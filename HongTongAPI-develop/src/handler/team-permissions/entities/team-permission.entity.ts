import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Team } from '../../teams/entities/team.entity';
import { HongTongPermissionEntity } from '../../../base/hongTongBaseEntity';

@Entity()
export class TeamPermission extends HongTongPermissionEntity {
  // relation
  @ApiProperty({
    description: '권한을 가질 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.userTeamPermissionList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 팀',
    required: true,
    nullable: false,
    type: () => Team,
  })
  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team | (Team & string) | string;
  @ApiProperty({
    description: '권한을 부여한 유저',
    required: true,
    nullable: true,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.providerTeamPermissionList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'providerUUID' })
  provider: User;
}
