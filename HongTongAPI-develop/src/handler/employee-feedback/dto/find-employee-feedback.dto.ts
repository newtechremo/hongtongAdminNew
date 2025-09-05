import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
  PageNation,
} from '../../../base/pageNation';
import { ToggleEmployeeFeedBackPublicStateParamsDto } from './update-employee-feedback.dto';

export class FindEmployeeFeedbackParamDto {
  @ApiProperty({
    description: '종사자 의견청취 리스트 조회할 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class FindEmployeeFeedbackQueryDto extends PageNation {}
export class FindEmployeeFeedbackDto extends FindEmployeeFeedbackParamDto {
  @ApiProperty({
    description: '종사자 의견청취 리스트에 조회 요청한 유저 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  userUUID: string;
  @ApiProperty({
    description:
      '종사자 의견청취 리스트에 private 포함할 지 여부(true 면 미포함, false 면 포함)',
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isPublic: boolean;
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  @IsOptional()
  count?: number;
  @ApiProperty({
    description: '가지고 올 아이템 페이지(default 1)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_NO,
  })
  @IsOptional()
  page?: number;
}

export class FindEmployeeFeedBackByTongPlaceDto {
  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class FindOneForDetailEmployeeFeedbackParamsDto extends ToggleEmployeeFeedBackPublicStateParamsDto {}

export class FindOneForDetailEmployeeFeedbackDto extends FindOneForDetailEmployeeFeedbackParamsDto {
  @ApiProperty({
    description: '종사자 의견청취 조회 요청한 유저 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  userUUID: string;
}
