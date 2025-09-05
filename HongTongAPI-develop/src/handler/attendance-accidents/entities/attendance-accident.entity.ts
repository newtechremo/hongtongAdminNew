import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { IAttendanceAccident } from './attendance-accident.interface';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceAttendance } from '../../tong-place-attendances/entities/tong-place-attendance.entity';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';

@Entity()
export class AttendanceAccident
  extends RemoBaseParanoidEntity
  implements IAttendanceAccident
{
  @ApiProperty({
    description: '검색 필터용 tongPlaceUUID',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `timeZoneLocale을 받아 변환하여 저장해야한다.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'timestamp', nullable: false })
  attendanceDateLocal: Date;
  @ApiProperty({
    description: `출근 시간 (UTC-0) (검색용 필드)`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'timestamp', nullable: false })
  attendanceDateUTC: Date;
  @ApiProperty({
    description: `사고 발생 시간`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  accidentOccurTime: Date;
  @ApiProperty({
    description: `사고 조치 시간`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  accidentMeasureTime: Date;
  @ApiProperty({
    description: '사고 발생 사유',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  accidentReason: string;
  @ApiProperty({
    description: '조치 내역',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  accidentMeasure: string;

  // relation
  @ApiProperty({
    description: '사고 발생 출근',
    required: true,
    nullable: false,
    type: () => TongPlaceAttendance,
  })
  @OneToOne(
    () => TongPlaceAttendance,
    (tongPlaceAttendance) => tongPlaceAttendance.attendanceAccident,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceAttendanceUUID' })
  tongPlaceAttendance: TongPlaceAttendance;
  @ApiProperty({
    description: '조치자 시공사 권한 프로필',
    required: false,
    nullable: true,
    type: () => ContractorPermissionProfile,
  })
  @ManyToOne(() => ContractorPermissionProfile, { nullable: true })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'responderContractorPermissionProfileUUID',
  })
  responderContractorPermissionProfile: ContractorPermissionProfile;
  @ApiProperty({
    description: '조치자 협력사 권한 프로필',
    required: false,
    nullable: true,
    type: () => PartnerCompanyPermissionProfile,
  })
  @ManyToOne(() => PartnerCompanyPermissionProfile, { nullable: true })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'responderPartnerCompanyPermissionProfileUUID',
  })
  responderPartnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
  @ApiProperty({
    description: '조치자 현장 권한 프로필',
    required: false,
    nullable: true,
    type: () => TongPlacePermissionProfile,
  })
  @ManyToOne(() => TongPlacePermissionProfile, { nullable: true })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'responderTongPlacePermissionProfileUUID',
  })
  responderTongPlacePermissionProfile: TongPlacePermissionProfile;
}
