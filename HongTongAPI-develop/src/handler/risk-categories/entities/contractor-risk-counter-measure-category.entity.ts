import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { HongTongRiskCounterMeasureBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ContractorRiskRiskFactorCategory } from './contractor-risk-risk-factor-category.entity';

@Entity()
export class ContractorRiskCounterMeasureCategory extends HongTongRiskCounterMeasureBaseEntity {
  @ApiProperty({
    description: `개선대책 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;

  /**
   * relations
   */
  @ApiProperty({
    description: `시공사 위험요인 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  riskFactorCategoryUUID: string;
  @ApiProperty({
    description: `시공사 위험요인`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => ContractorRiskRiskFactorCategory,
    (contractorRiskRiskFactorCategory) =>
      contractorRiskRiskFactorCategory.counterMeasures,
    { onDelete: 'CASCADE', createForeignKeyConstraints: true },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'riskFactorCategoryUUID' })
  riskFactor: ContractorRiskRiskFactorCategory;
}
