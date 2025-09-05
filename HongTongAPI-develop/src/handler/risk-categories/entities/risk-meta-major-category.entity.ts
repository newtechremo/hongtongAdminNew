import { HongTongRiskMetaCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { Column, Entity, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RiskMetaSubCategory } from './risk-meta-sub-category.entity';

@Entity()
export class RiskMetaMajorCategory extends HongTongRiskMetaCategoryBaseEntity {
  @ApiProperty({
    description: `대분류 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: MAJOR_CATEGORY_LENGTH_CONSTANT,
  })
  text: string;
  @ApiProperty({
    description: `Meta 소분류 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => RiskMetaSubCategory,
    (subCategory) => subCategory.majorCategory,
  )
  subCategories: RiskMetaSubCategory[];
}
