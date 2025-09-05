import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { IJobTitle } from './job-title.interface';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { JOB_TITLE_CATEGORY } from '../enum/job-title-category.enum';

@Entity()
export class JobTitle extends RemoBaseParanoidEntity implements IJobTitle {
  @ApiProperty({
    description: `직책`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  position: string;
  @ApiProperty({
    description: `직종`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  occupation: string;
  @ApiProperty({
    description: `직책/직종 카테고리${generateGFMTable([
      ['값', '설명'],
      ...getKenAndValueArrayFromEnum(JOB_TITLE_CATEGORY),
    ])}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  category: JOB_TITLE_CATEGORY;
  @ApiProperty({
    description: `기본 job title 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  default: boolean;
  @ApiProperty({
    description: `엑셀 version`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: true })
  version: number;
}
