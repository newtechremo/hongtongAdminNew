import {
  Column,
  Entity,
  Generated,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ApprovalItem } from '../../approval-items/entities/approval-item.entity';
import {
  APPROVAL_LINE_CATEGORY,
  ApprovalLineCategoryType,
} from '../enum/approval-line-category.enum';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { IApprovalLine } from './approval-line.interface';

@Entity()
export class ApprovalLine
  extends RemoBaseWithOutPKAndUUIDParanoidEntity
  implements IApprovalLine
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
    description: `결재 라인 카테고리 (위험성평가, TBM, 안전교육 등)${generateGFMTable(
      [['키, 설명'], ...getKenAndValueArrayFromEnum(APPROVAL_LINE_CATEGORY)],
    )}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  category: ApprovalLineCategoryType;
  @ApiProperty({
    description: `결재 라인 명칭`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  name: string;
  @ApiProperty({
    description: `결재 라인 고정 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  pinState: boolean;
  @ApiProperty({
    description: `시공사 결재 라인`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 결재 라인`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  partnerCompanyUUID?: string;

  // relation
  @ApiProperty({
    description: '현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.approvalLineList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  @ApiProperty({
    description: '결재 라인 아이템',
    required: false,
    nullable: true,
    type: () => [ApprovalItem],
  })
  @OneToMany(() => ApprovalItem, (approvalItem) => approvalItem.approvalLine)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'approvalItemUUID' })
  approvalItemList: ApprovalItem[];
}
