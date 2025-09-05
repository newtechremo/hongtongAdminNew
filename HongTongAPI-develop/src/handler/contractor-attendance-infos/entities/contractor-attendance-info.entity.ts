import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { User } from '../../users/entities/user.entity';
import { HongTongAttendanceInfoEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class ContractorAttendanceInfo extends HongTongAttendanceInfoEntity {
  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'contractorUUID', type: 'uuid', primary: true })
  contractorUUID: string;
  @Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
  tongPlaceUUID: string;

  // relation
  @ApiProperty({
    description: '출근한 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @OneToOne(() => User)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '출근 기록될 시공사',
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @OneToOne(() => Contractor)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor | (Contractor & string) | string;
  @ApiProperty({
    description: '출근한 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @OneToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
