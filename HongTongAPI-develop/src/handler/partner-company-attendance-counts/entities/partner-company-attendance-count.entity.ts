import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { HongTongAttendanceCountEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class PartnerCompanyAttendanceCount extends HongTongAttendanceCountEntity {
  // relation
  @ApiProperty({
    description: '협력사',
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @ManyToOne(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.partnerCompanyAttendanceCountList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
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
