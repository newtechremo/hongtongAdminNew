import { ApiProperty } from '@nestjs/swagger';
import { Entity, JoinColumn, ManyToOne } from 'typeorm';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';

@Entity()
export class TongPlaceJobTitle extends RemoBaseParanoidEntity {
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
    description: `현장`,
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.tongPlaceJobTitleList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlace: Promise<TongPlace>;
}
