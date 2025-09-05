import { ApiProperty } from '@nestjs/swagger';
import { Entity, JoinColumn, ManyToOne } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';

@Entity()
export class ContractorJobTitle extends RemoBaseParanoidEntity {
  // relation
  @ApiProperty({
    description: `job title`,
    required: true,
    nullable: false,
    type: () => JobTitle,
  })
  @ManyToOne(() => JobTitle)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'jobTitleUUID',
  })
  jobTitle: Promise<JobTitle>;
  @ApiProperty({
    description: `시공사`,
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.contractorJobTitleList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorUUID',
  })
  contractor: Promise<Contractor>;
}
