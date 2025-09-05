import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { HongTongRiskRiskFactorBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ContractorRiskSubCategory } from './contractor-risk-sub-category.entity';
import { ContractorRiskCounterMeasureCategory } from './contractor-risk-counter-measure-category.entity';

@Entity()
export class ContractorRiskRiskFactorCategory extends HongTongRiskRiskFactorBaseEntity {
  @ApiProperty({
    description: `위험요인 텍스트`,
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
    description: `시공사 소분류 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  subCategoryUUID: string;
  @ApiProperty({
    description: `시공사 소분류`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => ContractorRiskSubCategory,
    (contractorRiskSubCategory) => contractorRiskSubCategory.riskFactors,
    { onDelete: 'CASCADE', createForeignKeyConstraints: true },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'subCategoryUUID' })
  subCategory: ContractorRiskSubCategory;
  @ApiProperty({
    description: `시공사 개선대책 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => ContractorRiskCounterMeasureCategory,
    (contractorRiskCounterMeasureCategory) =>
      contractorRiskCounterMeasureCategory.riskFactor,
  )
  counterMeasures: ContractorRiskCounterMeasureCategory[];
}
