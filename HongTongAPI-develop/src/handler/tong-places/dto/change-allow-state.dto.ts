import { ApiProperty } from '@nestjs/swagger';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';

export class ChangeAllowStateBodyDto {
  @ApiProperty({
    description:
      '승인 할 시공사 UUID. 승인 할 현장이 단독현장일 경우는 세팅하지 않는다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: '승인 할 현장 UUID.',
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `변경할 승인 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsEnum(PERMISSION_STATE)
  allowState: PERMISSION_STATE;
}
