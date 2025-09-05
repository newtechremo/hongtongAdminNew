import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { Team } from '../../teams/entities/team.entity';
import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';

@Entity()
export class PartnerCompanyTeam extends RemoBaseParanoidEntity {
  @ApiProperty({
    description: `협력사 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: true })
  partnerCompanyUUID: string;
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
    description: `협력사`,
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @ManyToOne(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.partnerCompanyTeamList,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyUUID',
  })
  partnerCompany: Promise<PartnerCompany>;
}
