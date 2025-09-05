import { HongTongRiskMetaCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { RISK_FACTOR_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RiskMetaSubCategory } from './risk-meta-sub-category.entity';
import { RiskMetaCounterMeasureCategory } from './risk-meta-counter-measure-category.entity';

@Entity()
export class RiskMetaRiskFactorCategory extends HongTongRiskMetaCategoryBaseEntity {
  @ApiProperty({
    description: `위험 요인 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: RISK_FACTOR_LENGTH_CONSTANT,
  })
  text: string;
  @ApiProperty({
    description: `Meta 소분류 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  subCategoryUUID: string;
  @ApiProperty({
    description: `Meta 소분류`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => RiskMetaSubCategory,
    (riskMetaSubCategory) => riskMetaSubCategory.riskFactors,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'subCategoryUUID' })
  subCategory: RiskMetaRiskFactorCategory;
  @ApiProperty({
    description: `Meta 개선대책 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => RiskMetaCounterMeasureCategory,
    (riskMetaCounterMeasureCategory) =>
      riskMetaCounterMeasureCategory.riskFactor,
  )
  counterMeasures: RiskMetaCounterMeasureCategory[];
}
