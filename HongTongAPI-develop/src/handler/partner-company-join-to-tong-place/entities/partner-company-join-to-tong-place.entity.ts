import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { RemoBaseWIthOutPKParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class PartnerCompanyJoinToTongPlace extends RemoBaseWIthOutPKParanoidEntity {
  // relation
  @ApiProperty({
    description: `협력사`,
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @ManyToOne(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.partnerCompanyJoinToTongPlaceList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyUUID',
  })
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(
    () => TongPlace,
    (tongPlace) => tongPlace.partnerCompanyJoinToTongPlaceList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
