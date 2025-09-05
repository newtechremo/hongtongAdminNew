import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { HongTongRiskMajorCategoryBaseEntity } from '../../../base/riskCategoryBaseEntity';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ContractorRiskSubCategory } from './contractor-risk-sub-category.entity';

@Entity()
export class ContractorRiskMajorCategory extends HongTongRiskMajorCategoryBaseEntity {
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
    description: `Contractor UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  contractorUUID: string;
  @ManyToOne(() => Contractor, (contractor) => contractor.majorCategories, {
    onDelete: 'CASCADE',
    createForeignKeyConstraints: true,
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor;

  @ApiProperty({
    description: `시공사 소분류 리스트`,
    required: false,
    nullable: true,
  })
  @OneToMany(
    () => ContractorRiskSubCategory,
    (contractorRiskSubCategory) => contractorRiskSubCategory.majorCategory,
  )
  subCategories: ContractorRiskSubCategory[];
}
