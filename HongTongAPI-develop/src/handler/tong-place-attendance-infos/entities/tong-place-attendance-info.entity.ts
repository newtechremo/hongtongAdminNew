import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { HongTongAttendanceInfoEntity } from '../../../base/hongTongBaseEntity';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { ATTENDANCE_COMPANY_TYPE } from '../enum/affiliated-company-type';

@Entity()
export class TongPlaceAttendanceInfo extends HongTongAttendanceInfoEntity {
  @ApiProperty({
    description: `협력사, 시공사, 현장 구분. ${lineBreakFromMD}
    현장이 협력사나 시공사 소속이 아니라면 TONG_PLACE로 보내면 된다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE)],
    )}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: true, default: ATTENDANCE_COMPANY_TYPE.TONG_PLACE })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  @ApiProperty({
    description: '출근 필터용 contractor uuid',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  contractorUUID?: string;
  @ApiProperty({
    description: '출근 필터용 partnerCompany uuid',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: '출근 필터용 contractor permission role',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  contractorRole?: string;
  @ApiProperty({
    description: '출근 필터용 partnerCompany permission role',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  partnerCompanyRole?: string;

  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
  tongPlaceUUID: string;

  // relation
  @ApiProperty({
    description: '출근한 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '출근 기록될 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @OneToOne(() => TongPlace, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace | (TongPlace & string) | string;
}
