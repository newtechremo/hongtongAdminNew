import { ApiProperty } from '@nestjs/swagger';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class ChangeTongPlaceTransactionAllowStateBodyDto {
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
    description: '승인 할 현장 transaction UUID.',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceTransactionUUID: string;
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

export class UpdateCreateTongPlaceTransactionDto {
  constructor(params?: {
    allowState?: PERMISSION_STATE;
    allowStateSorting?: number;
    allowedAt?: Date;
    deniedAt?: Date;
    reviewerUUID?: string;
  }) {
    if (params) {
      this.allowState = params.allowState;
      this.allowStateSorting = params.allowStateSorting;
      this.allowedAt = params.allowedAt;
      this.deniedAt = params.deniedAt;
      this.reviewerUUID = params.reviewerUUID;
    }
  }
  @ApiProperty({
    description: `현장 허용 상태 기본 값은 ${
      PERMISSION_STATE.REQUESTED
    } 이다. ${lineBreakFromMD} 
    ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}
    
    ${
      PERMISSION_STATE.REQUESTED
    } 에서 상태가 변경 되는 경우에 대한 처리는 아래와 같이 처리 된다.
    
    - 승인시(${
      PERMISSION_STATE.ALLOWED
    } 로 변경시) 승인된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${
      PERMISSION_STATE.REQUESTED
    } 에서 변경 되는 경우는 allowedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${
      PERMISSION_STATE.ALLOWED
    } 로 변경 되는 경우 deniedAt 은 null 을 세팅하고 allowedAt 에 시간 저장한다.
    - 거부시(${
      PERMISSION_STATE.DISALLOWED
    } 로 변경시) 거부된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${
      PERMISSION_STATE.REQUESTED
    } 에서 변경 되는 경우는 deniedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${
      PERMISSION_STATE.ALLOWED
    } 로 변경 되는 경우는 없도록 한다.`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  allowState?: PERMISSION_STATE;
  @ApiProperty({
    description: `현장 허용 상태 sorting용 컬럼${lineBreakFromMD}
    REQUESTED:0, ALLOWED:1, DISALLOWED:2`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsOptional()
  @IsNumber()
  allowStateSorting?: number;
  @ApiProperty({
    description: `승인시(${PERMISSION_STATE.ALLOWED} 로 변경시) 승인된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${PERMISSION_STATE.REQUESTED} 에서 변경 되는 경우는 allowedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${PERMISSION_STATE.ALLOWED} 로 변경 되는 경우 deniedAt 은 null 을 세팅하고 allowedAt 에 시간 저장한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  allowedAt?: Date;
  @ApiProperty({
    description: `거부시(${PERMISSION_STATE.DISALLOWED} 로 변경시) 거부된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${PERMISSION_STATE.REQUESTED} 에서 변경 되는 경우는 deniedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${PERMISSION_STATE.ALLOWED} 로 변경 되는 경우는 없도록 한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  deniedAt?: Date;
  @ApiProperty({
    description: `현장 생성 승인한 유저의 UUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  reviewerUUID?: string;
}
