import { Column, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { RemoBaseWIthOutPKParanoidEntity } from './remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { GENDER_ENUM, PERMISSION_STATE } from '../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import {
  IAttendance,
  IAttendanceCount,
  IAttendanceInfo,
  IPermission,
  IPermissionProfile,
} from './hongTongBaseInterface';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../constants/VarcharConstants';
import { USER_TYPE } from '../handler/users/enum/user-type.enum';
import { JobTitle } from '../handler/job-titles/entities/job-title.entity';
import { Team } from '../handler/teams/entities/team.entity';
import { ATTENDANCE_NOTE } from '../handler/attendances/enum/attendance-note.enum';
import { TRole } from '../guard/dto/role-guard.dto';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../handler/profiles/enum/profile.enum';
import { ContractorAttendance } from '../handler/contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../handler/partner-company-attendances/entities/partner-company-attendance.entity';
import { TongPlaceAttendance } from '../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TIME_ZONE } from '../handler/tong-places/enum/tong-place-time-zone';

export type HongTongAttendanceType =
  | ContractorAttendance
  | PartnerCompanyAttendance
  | TongPlaceAttendance;
export abstract class HongTongPermissionEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IPermission
{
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
    description: `유저 role (role마다 permission 생성)`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({ nullable: false, default: USER_TYPE.COMMON_MEMBER })
  role: TRole;

  // relation
  @ApiProperty({
    description: `직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitle,
  })
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: JobTitle;
}

export abstract class HongTongPermissionProfileEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IPermissionProfile
{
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
    description: '소속',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  affiliation?: string;
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  phone: string;
  @ApiProperty({
    description: `유저 locale`,
    required: false,
    nullable: false,
  })
  @Column({ nullable: false, default: 'ko-KR' })
  locale: string;
  @ApiProperty({
    description: `이름`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name?: string;
  @ApiProperty({
    description: `생일`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  birthDay?: Date;
  @ApiProperty({
    description: `유저 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: false,
    nullable: true,
    enum: GENDER_ENUM,
  })
  @Column({ nullable: true })
  gender?: GENDER_ENUM;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  nationality?: string;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  address?: string;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  addressDetail?: string;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  representativeIndustry?: string;
  @ApiProperty({
    description: `경력`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  career?: number;
  @ApiProperty({
    description: `비상연락처 이름`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  emergencyContactName?: string;
  @ApiProperty({
    description: `비상연락처 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: false,
    nullable: true,
    enum: GENDER_ENUM,
  })
  @Column({ nullable: true })
  emergencyContactGender?: GENDER_ENUM;
  @ApiProperty({
    description: `비상연락처 관계`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
  @ApiProperty({
    description: `비상연락처`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  emergencyContactPhone?: string;
  @ApiProperty({
    description: `비상연락처 locale`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  emergencyContactLocale?: string;
  @ApiProperty({
    description: `혈액형`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  bloodType?: BLOOD_TYPE_ENUM;
  @ApiProperty({
    description: `하루 흡연량`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  dailySmoking?: DAILY_SMOKING_ENUM;
  @ApiProperty({
    description: `1주일 음주횟수`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  @ApiProperty({
    description: `음주 1회 섭취량`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
  @ApiProperty({
    description: `경력사항 공개 여부`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, default: true })
  careerDisclosureStatus?: boolean;
  @ApiProperty({
    description: `최고혈압`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  highestBloodPressure?: number;
  @ApiProperty({
    description: `최저혈압`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  lowestBloodPressure?: number;
  @ApiProperty({
    description: `기저질환 여부`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, default: false })
  underlyingDiseases?: boolean;
  @ApiProperty({
    description: `프로필 이미지 원본`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  profileImg?: string;
  @ApiProperty({
    description: `프로필 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  profileImg_thumbnail?: string;
  @ApiProperty({
    description: `전자서명 원본`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  signature?: string;
  @ApiProperty({
    description: `전자서명 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  signature_thumbnail?: string;

  // relation
  @ApiProperty({
    description: `직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitle,
  })
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: JobTitle;
}

export abstract class HongTongAttendanceEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IAttendance
{
  @ApiProperty({
    description: `Unique id. timeZoneLocale을 받아 해당 timeZone의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({ type: 'timestamp', nullable: false })
  attendanceDateLocal: Date;
  @ApiProperty({
    description: `출근 시간`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: false })
  attendanceTime: Date;
  @ApiProperty({
    description: `출근 시간 (UTC-0) (검색용 필드)`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: false })
  attendanceDateUTC: Date;
  @ApiProperty({
    description: `퇴근 시간`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  leaveWorkTime: Date;
  @ApiProperty({
    description: `퇴근 시간 (UTC-0) (검색용 필드)`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
  leaveWorkDateUTC: Date;
  @ApiProperty({
    description: `소속 회사`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  affiliatedCompany: string;
  @ApiProperty({
    description: `무사고 확인, 시스템 퇴근 비고 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_NOTE),
    ])}`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  note: ATTENDANCE_NOTE;
  @ApiProperty({
    description: `출근 승인 여부 ${lineBreakFromMD}
    (첫 출근시에는 관리자 승인을 받아야 하므로 false상태.`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  attendanceApproved: boolean;
  @ApiProperty({
    description: `최초 출근 여부 ${lineBreakFromMD}
    관리자 페이지에서 최초 출근 대기인지, 출근 대기인지 판별`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: true })
  isFirstAttendance: boolean;
  @ApiProperty({
    description: '출근 필터용 role',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, default: USER_TYPE.COMMON_MEMBER })
  role: TRole;
  @ApiProperty({
    description: '출근 필터용 role',
    required: false,
    nullable: true,
  })
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZone: TIME_ZONE;
}

export abstract class HongTongAttendanceInfoEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IAttendanceInfo
{
  @ApiProperty({
    description: `첫 출근 시간`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: false })
  firstAttendanceTime: Date;
  @ApiProperty({
    description: `마지막 출근 시간`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: false })
  lastAttendanceTime: Date;
  @ApiProperty({
    description: `소속 회사`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  affiliatedCompany: string;
  @ApiProperty({
    description: `출근 승인 여부 ${lineBreakFromMD}
    (첫 출근시에는 관리자 승인을 받아야 하므로 false상태.`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  attendanceApproved: boolean;
  @ApiProperty({
    description: `최초 출근 여부 ${lineBreakFromMD}
    관리자 페이지에서 최초 출근 대기인지, 출근 대기인지 판별`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  isFirstAttendance: boolean;
  @ApiProperty({
    description: '출근 필터용 role',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, default: USER_TYPE.COMMON_MEMBER })
  role: TRole;

  // relation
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

export abstract class HongTongAttendanceCountEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IAttendanceCount
{
  @ApiProperty({
    description: `Unique id. timeZoneLocale을 받아 해당 timeZone의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({ type: 'timestamp', nullable: false })
  targetDay: Date;
  @ApiProperty({
    description: `UTC-0 시작 시간을 저장한다.`,
    required: false,
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: false })
  targetDayUTC: Date;
  @ApiProperty({
    description: `출근 count`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  counting: number;
  @ApiProperty({
    description: `관리자 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  administratorCounting: number;
  @ApiProperty({
    description: `근로자 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  commonMemberCounting: number;
  @ApiProperty({
    description: `관리자 신규 출근 count`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  firstAttendanceAdministratorCounting: number;
  @ApiProperty({
    description: `근로자 신규 출근 count`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  firstAttendanceCommonMemberCounting: number;
  @ApiProperty({
    description: `고령 관리자 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  elderlyAdministratorCounting: number;
  @ApiProperty({
    description: `고령 근로자 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  elderlyCommonMemberCounting: number;
  @ApiProperty({
    description: `퇴근 count`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  leaveWorkCounting: number;
  @ApiProperty({
    description: `관리자 퇴근 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  leaveWorkAdministratorCounting: number;
  @ApiProperty({
    description: `근로자 퇴근 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  leaveWorkCommonMemberCounting: number;
  @ApiProperty({
    description: `관리자 사고 퇴근 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  leaveWorkAdministratorAccidentCounting: number;
  @ApiProperty({
    description: `근로자 사고 퇴근 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 0 })
  leaveWorkCommonMemberAccidentCounting: number;
}
