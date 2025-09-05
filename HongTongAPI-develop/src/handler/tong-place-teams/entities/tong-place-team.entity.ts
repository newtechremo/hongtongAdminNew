import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class TongPlaceTeam extends RemoBaseParanoidEntity {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: true })
  tongPlaceUUID: string;
  // relation
  @ApiProperty({
    description: `team`,
    required: true,
    nullable: false,
    type: () => Team,
  })
  @OneToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'teamUUID',
  })
  team: Team;
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceTeamList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlace: Promise<TongPlace>;
}
