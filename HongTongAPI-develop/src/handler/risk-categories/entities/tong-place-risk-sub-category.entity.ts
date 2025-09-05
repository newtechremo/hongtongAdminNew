import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { HongTongRiskSubCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TongPlaceRiskMajorCategory } from './tong-place-risk-major-category.entity';
import { TongPlaceRiskRiskFactorCategory } from './tong-place-risk-risk-factor-category.entity';

@Entity()
export class TongPlaceRiskSubCategory extends HongTongRiskSubCategoryBaseEntity {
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
    description: `현장 대분류 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  majorCategoryUUID: string;
  @ApiProperty({
    description: `현장 대분류`,
    required: true,
    nullable: false,
  })
  @ManyToOne(
    () => TongPlaceRiskMajorCategory,
    (tongPlaceRiskMajorCategory) => tongPlaceRiskMajorCategory.subCategories,
    { onDelete: 'CASCADE', createForeignKeyConstraints: true },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'majorCategoryUUID' })
  majorCategory: TongPlaceRiskMajorCategory;
  @ApiProperty({
    description: `현장 위험요인 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => TongPlaceRiskRiskFactorCategory,
    (tongPlaceRiskRiskFactorCategory) =>
      tongPlaceRiskRiskFactorCategory.subCategory,
  )
  riskFactors: TongPlaceRiskRiskFactorCategory[];
}
