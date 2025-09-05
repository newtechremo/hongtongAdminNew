import { HongTongRiskMetaCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { SUB_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RiskMetaMajorCategory } from './risk-meta-major-category.entity';
import { RiskMetaRiskFactorCategory } from './risk-meta-risk-factor-category.entity';

@Entity()
export class RiskMetaSubCategory extends HongTongRiskMetaCategoryBaseEntity {
  @ApiProperty({
    description: `소분류 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: SUB_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;
  @ApiProperty({
    description: `Meta 대분류 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  majorCategoryUUID: string;
  @ApiProperty({
    description: `Meta 대분류`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => RiskMetaMajorCategory,
    (riskMetaMajorCategory) => riskMetaMajorCategory.subCategories,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'majorCategoryUUID' })
  majorCategory: RiskMetaMajorCategory;
  @ApiProperty({
    description: `Meta 위험요인 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => RiskMetaRiskFactorCategory,
    (riskMetaRiskFactorCategory) => riskMetaRiskFactorCategory.subCategory,
  )
  riskFactors: RiskMetaRiskFactorCategory[];
}
