import {
  Column,
  Entity,
  Generated,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { IApprovalItem } from './approval-item.interface';
import { Profile } from '../../profiles/entities/profile.entity';
import { ApprovalLine } from '../../approval-lines/entities/approval-line.entity';

@Entity()
export class ApprovalItem
  extends RemoBaseWithOutPKAndUUIDParanoidEntity
  implements IApprovalItem
{
  @ApiProperty({
    description: `uuid (Unique id)`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({ name: 'uuid', type: 'uuid' })
  @Generated('uuid')
  uuid: string;
  @ApiProperty({
    description: `결재 라인 정렬 순서`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn()
  sequenceNo: number;
  @ApiProperty({
    description: `결재 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  approvalState: boolean;
  @ApiProperty({
    description: `결재 라인 직책`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  approvalItemPosition: string;
  @ApiProperty({
    description: `근로자 대표 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  workersRepresentationStatus: boolean;

  // relations
  @ApiProperty({
    description: `profile`,
    required: true,
    nullable: false,
    type: () => Profile,
  })
  @ManyToOne(() => Profile, (profile) => profile.approvalItemList)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'profileUUID',
  })
  @PrimaryColumn({ name: 'profileUUID', type: 'uuid' })
  profile: Profile | (Profile & string) | string;
  @ApiProperty({
    description: `결재 라인`,
    required: false,
    nullable: true,
    type: () => ApprovalLine,
  })
  @ManyToOne(
    () => ApprovalLine,
    (approvalLine) => approvalLine.approvalItemList,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'approvalLineUUID',
  })
  approvalLine: ApprovalLine;
}
