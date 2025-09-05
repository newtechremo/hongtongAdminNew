import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { HongTongAttendanceCountEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class ContractorAttendanceCount extends HongTongAttendanceCountEntity {
  // relation
  @ApiProperty({
    description: '시공사',
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.contractorAttendanceCountList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  @PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
  contractor: Contractor | (Contractor & string) | string;
  @ApiProperty({
    description: '출근한 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
