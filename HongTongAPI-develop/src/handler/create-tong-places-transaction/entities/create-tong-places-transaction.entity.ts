import { RemoBaseWithOutPKAndUUIDEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { User } from '../../users/entities/user.entity';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class CreateTongPlacesTransactionEntity extends RemoBaseWithOutPKAndUUIDEntity {
  @ApiProperty({
    description: '현장 생성 요청의 UUID(PK)',
    required: true,
    nullable: false,
  })
  @Column({ name: 'uuid', type: 'uuid', primary: true, generated: 'uuid' })
  uuid: string;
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
  @Column({ nullable: false, default: PERMISSION_STATE.REQUESTED })
  allowState: PERMISSION_STATE;
  @ApiProperty({
    description: `현장 허용 상태 sorting용 컬럼${lineBreakFromMD}
    REQUESTED:0, ALLOWED:1, DISALLOWED:2`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @Column({ nullable: true, default: 0 })
  allowStateSorting: number;
  @ApiProperty({
    description: `현장 생성 요청에 사용될 현장 생성 파라미터 DTO 를 instanceToPlain() 로 변환한 데이터.
    승인 될 시 createParams 를 plainToInstance() 로 다시 DTO 로 변환 하고 validate 한 후 생성에 사용한다.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'simple-json', nullable: false })
  createParams: string;
  @ApiProperty({
    description: `승인시(${PERMISSION_STATE.ALLOWED} 로 변경시) 승인된 시간. UTC-0 시간을 저장한다.
    allowState 가 ${PERMISSION_STATE.REQUESTED} 에서 변경 되는 경우는 allowedAt 에만 시간 저장하고
    allowState 가 ${PERMISSION_STATE.DISALLOWED} 에서 ${PERMISSION_STATE.ALLOWED} 로 변경 되는 경우 deniedAt 은 null 을 세팅하고 allowedAt 에 시간 저장한다.`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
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
    description: '현장 생성 요청한 시공사 UUID',
    required: true,
    nullable: false,
  })
  @Column({
    name: 'contractorUUID',
    type: 'uuid',
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `현장 생성 요청한 유저의 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ name: 'requesterUUID', type: 'uuid', nullable: false })
  requesterUUID: string;
  @ApiProperty({
    description: `현장 생성 승인한 유저의 UUID`,
    required: false,
    nullable: true,
  })
  @Column({ name: 'reviewerUUID', type: 'uuid', nullable: true })
  reviewerUUID: string;

  /**
   * relation
   */
  @ApiProperty({
    description: '현장 생성 요청 요청한 시공사',
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(() => Contractor)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor | (Contractor & string) | string;
  @ApiProperty({
    description: '현장 생성 요청한 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'requesterUUID' })
  requester: User | (User & string) | string;
  @ApiProperty({
    description: '현장 생성 승인한 유저',
    required: false,
    nullable: true,
    type: () => User,
  })
  @ManyToOne(() => User)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'reviewerUUID' })
  reviewer: User | (User & string) | string;
  @ApiProperty({
    description: '추후 만들어진 현장',
    required: false,
    nullable: true,
    type: () => TongPlace,
  })
  @OneToOne(() => TongPlace, { nullable: true })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
