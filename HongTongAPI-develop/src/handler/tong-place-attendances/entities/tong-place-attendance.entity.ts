import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { HongTongAttendanceEntity } from '../../../base/hongTongBaseEntity';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  lineBreakFromMD,
  generateGFMTable,
} from '../../../utils/MarkDownUtils';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { AttendanceAccident } from '../../attendance-accidents/entities/attendance-accident.entity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { Team } from '../../teams/entities/team.entity';

@Entity()
export class TongPlaceAttendance extends HongTongAttendanceEntity {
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

  // relation
  @ApiProperty({
    description: '출근한 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.tongPlaceAttendanceList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '출근 기록될 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(
    () => TongPlace,
    (tongPlace) => tongPlace.tongPlaceAttendanceList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  @ApiProperty({
    description: '사고',
    required: false,
    nullable: true,
    type: () => AttendanceAccident,
  })
  @OneToOne(
    () => AttendanceAccident,
    (attendanceAccident) => attendanceAccident.tongPlaceAttendance,
    { onDelete: 'CASCADE', nullable: true },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'attendanceAccidentUUID' })
  attendanceAccident: TongPlaceAttendance;

  @ApiProperty({
    description: `직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitle,
  })
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: JobTitle;
  @ApiProperty({
    description: `소속 팀`,
    required: false,
    nullable: true,
    type: () => Team,
  })
  @ManyToOne(() => Team)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
}
