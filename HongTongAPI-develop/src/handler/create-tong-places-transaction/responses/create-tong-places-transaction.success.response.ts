import { ApiProperty } from '@nestjs/swagger';
import { Column } from 'typeorm';
import {
  BaseResponseWithOutPK,
  BaseResponseWithOutPKParanoid,
} from '../../../base/responseBaseClass';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  lineBreakFromMD,
  generateGFMTable,
} from '../../../utils/MarkDownUtils';

export class CreateTongPlacesTransactionDefaultSuccessResponse extends BaseResponseWithOutPK {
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
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  allowState: PERMISSION_STATE;
  @ApiProperty({
    description: `승인시(${PERMISSION_STATE.ALLOWED} 로 변경시) 승인된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${PERMISSION_STATE.REQUESTED} 에서 변경 되는 경우는 allowedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${PERMISSION_STATE.ALLOWED} 로 변경 되는 경우 deniedAt 은 null 을 세팅하고 allowedAt 에 시간 저장한다.`,
    required: false,
    nullable: true,
  })
  allowedAt: Date;
  @ApiProperty({
    description: `거부시(${PERMISSION_STATE.DISALLOWED} 로 변경시) 거부된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${PERMISSION_STATE.REQUESTED} 에서 변경 되는 경우는 deniedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${PERMISSION_STATE.ALLOWED} 로 변경 되는 경우는 없도록 한다.`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
  deniedAt: Date;
  @ApiProperty({
    description: `현장 생성 요청에 사용될 현장 생성 파라미터 DTO 를 instanceToPlain() 로 변환한 데이터.
    
    승인 될 시 createParams 를 plainToInstance() 로 다시 DTO 로 변환 하고 validate 한 후 생성에 사용한다.`,
    required: true,
    nullable: false,
  })
  createParams: string;
  @ApiProperty({
    description: '현장 생성 요청한 시공사 UUID',
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `현장 생성 요청한 유저의 UUID`,
    required: true,
    nullable: false,
  })
  requesterUUID: string;
  @ApiProperty({
    description: `현장 생성 승인한 유저의 UUID`,
    required: false,
    nullable: true,
  })
  reviewerUUID: string;
}
