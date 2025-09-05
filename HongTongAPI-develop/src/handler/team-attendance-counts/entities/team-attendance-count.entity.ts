import { ApiProperty } from '@nestjs/swagger';
import { PrimaryColumn, ManyToOne, JoinColumn, Entity } from 'typeorm';
import { Team } from '../../teams/entities/team.entity';
import { HongTongAttendanceCountEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class TeamAttendanceCount extends HongTongAttendanceCountEntity {
  // relation;
  @ApiProperty({
    description: '팀',
    required: true,
    nullable: false,
    type: () => Team,
  })
  @ManyToOne(() => Team, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  @PrimaryColumn({ name: 'teamUUID', type: 'uuid' })
  team: Team;
  @ApiProperty({
    description: '출근한 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
