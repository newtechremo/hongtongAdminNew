import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { HongTongRiskSubCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ContractorRiskMajorCategory } from './contractor-risk-major-category.entity';
import { ContractorRiskRiskFactorCategory } from './contractor-risk-risk-factor-category.entity';

@Entity()
export class ContractorRiskSubCategory extends HongTongRiskSubCategoryBaseEntity {
  @ApiProperty({
    description: `소분류 텍스트`,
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
    description: `시공사 대분류 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  majorCategoryUUID: string;
  @ApiProperty({
    description: `시공사 대분류`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => ContractorRiskMajorCategory,
    (contractorRiskMajorCategory) => contractorRiskMajorCategory.subCategories,
    { onDelete: 'CASCADE', createForeignKeyConstraints: true },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'majorCategoryUUID' })
  majorCategory: ContractorRiskMajorCategory;
  @ApiProperty({
    description: `시공사 위험요인 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => ContractorRiskRiskFactorCategory,
    (contractorRiskRiskFactorCategory) =>
      contractorRiskRiskFactorCategory.subCategory,
  )
  riskFactors: ContractorRiskRiskFactorCategory[];
}
