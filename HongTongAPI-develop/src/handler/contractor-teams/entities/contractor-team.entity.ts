import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { Team } from '../../teams/entities/team.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';

@Entity()
export class ContractorTeam extends RemoBaseParanoidEntity {
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: true })
  contractorUUID: string;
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
    description: `시공사`,
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(() => Contractor, (contractor) => contractor.contractorTeamList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorUUID',
  })
  contractor: Promise<Contractor>;
}
