import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class FindCreateTongPlaceTransactionDto {
  constructor(params?: {
    tongPlaceTransactionUUID?: string;
    requesterUUID?: string;
    contractorUUID?: string;
    allowState?: PERMISSION_STATE;
  }) {
    if (params) {
      this.tongPlaceTransactionUUID = params.tongPlaceTransactionUUID;
      this.requesterUUID = params.requesterUUID;
      this.contractorUUID = params.contractorUUID;
      this.allowState = params.allowState;
    }
  }
  @ApiProperty({
    description: '현장 transaction UUID.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  tongPlaceTransactionUUID?: string;
  @ApiProperty({
    description: 'requesterUUID',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  requesterUUID?: string;
  @ApiProperty({
    description: 'contractorUUID',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `현장 허용 상태 기본 값은 ${
      PERMISSION_STATE.REQUESTED
    } 이다. ${lineBreakFromMD} 
    ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  allowState?: string;
}
