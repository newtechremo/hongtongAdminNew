import { HongTongRiskMetaCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { COUNTER_MEASURE_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RiskMetaRiskFactorCategory } from './risk-meta-risk-factor-category.entity';

@Entity()
export class RiskMetaCounterMeasureCategory extends HongTongRiskMetaCategoryBaseEntity {
  @ApiProperty({
    description: `위험 요인 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: COUNTER_MEASURE_LENGTH_CONSTANT,
  })
  text: string;
  @ApiProperty({
    description: `Meta 위험요인 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  riskFactorCategoryUUID: string;
  @ApiProperty({
    description: `Meta 위험요인`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => RiskMetaRiskFactorCategory,
    (riskMetaRiskFactorCategory) => riskMetaRiskFactorCategory.counterMeasures,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'riskFactorCategoryUUID' })
  riskFactor: RiskMetaRiskFactorCategory;
}
