import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  ManyToOne,
  JoinColumn,
  PrimaryColumn,
  OneToMany,
  Column,
} from 'typeorm';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { RemoBaseWIthOutPKParanoidEntity } from '../../../base/remoBaseEntity';
import { TRole } from '../../../guard/dto/role-guard.dto';

@Entity()
export class Consortium extends RemoBaseWIthOutPKParanoidEntity {
  @ApiProperty({
    description: `권한 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @Column({ nullable: true, default: PERMISSION_STATE.REQUESTED })
  state: PERMISSION_STATE;
  @ApiProperty({
    description: `유저 role`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: USER_TYPE.COMMON_MEMBER })
  role: TRole;

  // relation
  @ApiProperty({
    description: `요청 시공사`,
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.requestConsortiumList,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'requestUUID' })
  @PrimaryColumn({ name: 'requestUUID', type: 'uuid' })
  request: Contractor;
  @ApiProperty({
    description: `수락 시공사`,
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.acceptConsortiumList,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'acceptUUID' })
  @PrimaryColumn({ name: 'acceptUUID', type: 'uuid' })
  accept: Contractor;
  @ApiProperty({
    description: `열람 허용된 현장`,
    required: true,
    nullable: false,
    type: () => [TongPlace],
  })
  @OneToMany(() => TongPlace, (tongPlace) => tongPlace.consortium, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlaceList: Promise<TongPlace[]>;
}
