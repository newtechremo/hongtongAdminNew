import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { HongTongAttendanceInfoEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

@Entity()
export class PartnerCompanyAttendanceInfo extends HongTongAttendanceInfoEntity {
  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', primary: true })
  partnerCompanyUUID: string;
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
    description: '출근 기록될 협력사',
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @OneToOne(() => PartnerCompany)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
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
