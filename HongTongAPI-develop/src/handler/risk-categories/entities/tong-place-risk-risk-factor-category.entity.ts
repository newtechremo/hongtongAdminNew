import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { HongTongRiskRiskFactorBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TongPlaceRiskSubCategory } from './tong-place-risk-sub-category.entity';
import { TongPlaceRiskCounterMeasureCategory } from './tong-place-risk-counter-measure-category.entity';

@Entity()
export class TongPlaceRiskRiskFactorCategory extends HongTongRiskRiskFactorBaseEntity {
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
    description: `현장 소분류 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  subCategoryUUID: string;
  @ApiProperty({
    description: `현장 소분류`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => TongPlaceRiskSubCategory,
    (tongPlaceRiskSubCategory) => tongPlaceRiskSubCategory.riskFactors,
    { onDelete: 'CASCADE', createForeignKeyConstraints: true },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'subCategoryUUID' })
  subCategory: TongPlaceRiskSubCategory;
  @ApiProperty({
    description: `현장 개선대책 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => TongPlaceRiskCounterMeasureCategory,
    (tongPlaceRiskCounterMeasureCategory) =>
      tongPlaceRiskCounterMeasureCategory.riskFactor,
  )
  counterMeasures: TongPlaceRiskCounterMeasureCategory[];
}
