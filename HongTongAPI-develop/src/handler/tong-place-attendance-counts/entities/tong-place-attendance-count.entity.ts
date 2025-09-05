import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { HongTongAttendanceCountEntity } from '../../../base/hongTongBaseEntity';

@Entity()
export class TongPlaceAttendanceCount extends HongTongAttendanceCountEntity {
  // relation
  @ApiProperty({
    description: '현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(
    () => TongPlace,
    (tongPlace) => tongPlace.tongPlaceAttendanceCountList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
