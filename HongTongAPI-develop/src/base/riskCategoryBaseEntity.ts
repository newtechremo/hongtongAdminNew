import { RemoBaseParanoidVersioningEntity } from './remoBaseEntity';
import { Column } from 'typeorm';
import {
  COUNTER_MEASURE_LENGTH_CONSTANT,
  MAJOR_CATEGORY_LENGTH_CONSTANT,
  RISK_FACTOR_LENGTH_CONSTANT,
  SUB_CATEGORY_LENGTH_CONSTANT,
} from '../constants/VarcharConstants';
import { ApiProperty } from '@nestjs/swagger';

export interface IHongTongRiskMajorCategoryBase {
  default: boolean;
}

export abstract class HongTongRiskCategoryBaseEntity
  extends RemoBaseParanoidVersioningEntity
  implements IHongTongRiskMajorCategoryBase
{
  @ApiProperty({
    description: `기본 위험성 카테고리 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  default: boolean;
}

export abstract class HongTongRiskMetaCategoryBaseEntity
  extends HongTongRiskCategoryBaseEntity
  implements IHongTongRiskMajorCategoryBase
{
  @ApiProperty({
    description: `엑셀 version`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: true })
  xlsxVersion: number;
}

export abstract class HongTongRiskMajorCategoryBaseEntity extends HongTongRiskCategoryBaseEntity {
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
}

export abstract class HongTongRiskSubCategoryBaseEntity extends HongTongRiskCategoryBaseEntity {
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
}

export abstract class HongTongRiskRiskFactorBaseEntity extends HongTongRiskCategoryBaseEntity {
  @ApiProperty({
    description: `위험요인 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: RISK_FACTOR_LENGTH_CONSTANT,
  })
  text: string;
}

export abstract class HongTongRiskCounterMeasureBaseEntity extends HongTongRiskCategoryBaseEntity {
  @ApiProperty({
    description: `개선대책 텍스트`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    nullable: true,
    length: COUNTER_MEASURE_LENGTH_CONSTANT,
  })
  text: string;
}
