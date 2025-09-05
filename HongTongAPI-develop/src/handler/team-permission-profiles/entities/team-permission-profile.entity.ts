import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';
import { User } from '../../users/entities/user.entity';
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';

@Entity()
export class TeamPermissionProfile extends HongTongPermissionProfileEntity {
  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'teamUUID', type: 'uuid', primary: true })
  teamUUID: string;

  // relation
  @ApiProperty({
    description: '권한프로필의 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.teamPermissionProfileList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 팀',
    required: true,
    nullable: false,
    type: () => Team,
  })
  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team | (Team & string) | string;
}
