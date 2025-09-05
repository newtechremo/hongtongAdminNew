import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { HongTongRiskMajorCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TongPlaceRiskSubCategory } from './tong-place-risk-sub-category.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class TongPlaceRiskMajorCategory extends HongTongRiskMajorCategoryBaseEntity {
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

  /**
   * relations
   */
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  tongPlaceUUID: string;
  @ManyToOne(() => TongPlace, (tongPlace) => tongPlace.majorCategories, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;

  @ApiProperty({
    description: `현장 소분류 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => TongPlaceRiskSubCategory,
    (tongPlaceRiskSubCategory) => tongPlaceRiskSubCategory.majorCategory,
  )
  subCategories: TongPlaceRiskSubCategory[];
}
