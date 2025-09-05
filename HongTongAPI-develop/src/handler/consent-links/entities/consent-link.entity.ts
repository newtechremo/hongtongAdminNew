import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import {
  ConsentLinkStateEnum,
  ConsentLinkStateEnumIndex,
} from '../enum/consent-link.enum';
import {
  USER_STATE,
  USER_STATE_NUMBER,
} from '../../users/enum/user-state.enum';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import ValidatorJS from 'validator';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { User } from '../../users/entities/user.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { Team } from '../../teams/entities/team.entity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';

@Entity()
export class ConsentLink extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  /**
   * 신규동의링크 전송 UUID
   */
  @ApiProperty({ description: '신규동의링크 전송 UUID' })
  @Column({ type: 'uuid', nullable: false, generated: 'uuid', primary: true })
  uuid: string;

  /**
   * 인증 코드 받은 전화번호
   */
  @ApiProperty({ description: '인증 코드 받은 전화번호' })
  @Column({ nullable: false })
  phone: string;

  /**
   * 인증 코드 받은 전화번호
   */
  @ApiPropertyOptional({
    description: '인증 코드 받은 전화번호',
    default: 'ko-KR',
  })
  @Column({ nullable: false, default: 'ko-KR' })
  locale: ValidatorJS.MobilePhoneLocale;

  /**
   * 다건 전송인 경우 다건 전송에 대한 Transaction 구별용 UUID
   */
  @ApiPropertyOptional({
    description: '다건 전송에 대한 Transaction 구별용 UUID',
    nullable: true,
  })
  @Column({ type: 'uuid', nullable: true })
  transactionUUID?: string | null;

  /**
   * 메시지 전송 대상 유저의 상태.
   * 가입 단계에 따라 유저 상태 업데이트 될 때 같이 업데이트 해주도록 한다.
   */
  @ApiPropertyOptional({
    description:
      '메시지 전송 대상 유저의 상태. 가입 단계에 따라 유저 상태 업데이트 될 때 같이 업데이트 해주도록 한다.',
    nullable: true,
  })
  @Column({
    nullable: true,
  })
  targetUserState?: USER_STATE | null;

  /**
   * 메시지 전송 대상 유저의 상태.
   * 가입 단계에 따라 유저 상태 업데이트 될 때 같이 업데이트 해주도록 한다.
   */
  @ApiPropertyOptional({
    description:
      '메시지 전송 대상 유저의 상태. 가입 단계에 따라 유저 상태 업데이트 될 때 같이 업데이트 해주도록 한다.',
    nullable: true,
  })
  @Column({
    nullable: true,
  })
  targetUserStateIndex?: USER_STATE_NUMBER | null;
  @ApiProperty({
    description:
      '메시지 전송 대상 유저의 상태. 가입 단계에 따라 유저 상태 업데이트 될 때 같이 업데이트 해주도록 한다.',
    nullable: false,
  })
  @Column({
    nullable: false,
  })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  @ApiProperty({
    description: `소속 회사. 단독 현장의 경우 현장명을 입력한다.`,
    required: false,
    nullable: true,
  })
  @Column({
    nullable: true,
  })
  affiliatedCompany?: string | null;

  @ApiProperty({
    description: `신규 등록 유저 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  name: string;
  @ApiProperty({
    description: `신규 등록 유저 생년월일`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  birthDay: Date;
  @ApiProperty({
    description: `신규 등록 유저 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  gender: GENDER_ENUM;
  @ApiProperty({
    description: `신규 등록 유저 국적`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  nationality: string;
  @ApiProperty({
    description: `신규 등록 유저 권한.${USER_TYPE.CO_OWNER} or ${USER_TYPE.COMMON_MEMBER} 세팅 가능.`,
    required: true,
    nullable: false,
    enum: [USER_TYPE.CO_OWNER, USER_TYPE.COMMON_MEMBER],
  })
  @Column({ nullable: false })
  role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER;

  /**
   * 메시지 전송에 대한 상태.
   * 전송 성공부터 만료까지.
   */
  @ApiProperty({
    description: '메시지 전송에 대한 상태. 전송 성공부터 만료까지.',
    default: ConsentLinkStateEnum.SENDING,
  })
  @Column({ nullable: false, default: ConsentLinkStateEnum.SENDING })
  state: ConsentLinkStateEnum;

  /**
   * 메시지 전송에 대한 상태. 검색용 인덱스
   * 전송 성공부터 만료까지  0 ~ 3 존재.
   */
  @ApiProperty({
    description:
      '메시지 전송에 대한 상태. 검색용 인덱스. 전송 성공부터 만료까지  0 ~ 3 존재.',
    default: ConsentLinkStateEnumIndex.SENDING,
  })
  @Column({ nullable: false, default: ConsentLinkStateEnumIndex.SENDING })
  stateIndex: ConsentLinkStateEnumIndex;

  // relations
  @ApiPropertyOptional({ description: 'targetUserUUID', nullable: true })
  @Column({ name: 'targetUserUUID', type: 'uuid', nullable: true })
  targetUserUUID?: string;

  /**
   * 팀 uuid
   */
  @ApiProperty({
    description: `팀 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ name: 'teamUUID', nullable: true, type: 'uuid' })
  teamUUID?: string | null;
  /**
   * 직책 직종 uuid
   */
  @ApiProperty({
    description: `직책, 직종 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ name: 'jobTitleUUID', nullable: true, type: 'uuid' })
  jobTitleUUID?: string | null;
  /**
   * 신규 동의 링크 전송 요청한 시공사 UUID
   */
  @ApiPropertyOptional({
    description: '신규 동의 링크 전송 요청한 시공사 UUID',
    nullable: true,
  })
  @Column({ name: 'contractorUUID', type: 'uuid', nullable: true })
  contractorUUID?: string | null;

  /**
   * 신규 동의 링크 전송 요청한 협력사 UUID
   */
  @ApiPropertyOptional({
    description: '신규 동의 링크 전송 요청한 협력사 UUID',
    nullable: true,
  })
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', nullable: true })
  partnerCompanyUUID?: string | null;

  /**
   * 신규 동의 링크 전송 대상 현장 UUID
   */
  @ApiProperty({ description: '신규 동의 링크 전송 대상 현장 UUID' })
  @Column({ name: 'tongPlaceUUID', type: 'uuid', nullable: false })
  tongPlaceUUID: string;

  /**
   * 메시지 전송 대상 유저 UUID
   * 신규동의링크 메시지 전송시 생성된 대상 User.uuid
   */
  @ApiPropertyOptional({
    description:
      '메시지 전송 대상 유저 UUID. 신규동의링크 메시지 전송시 생성된 대상 User.uuid',
    nullable: true,
  })
  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'targetUserUUID',
  })
  targetUser?: User | null;

  /**
   * 메시지 전송 대상 유저 UUID
   * 신규동의링크 메시지 전송시 생성된 대상 User.uuid
   */
  @ApiProperty({
    description: '메시지 전송 대상 유저가 속할 Team.uuid',
    required: true,
    nullable: false,
  })
  @ManyToOne(() => Team, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'teamUUID',
  })
  team?: Team | null;
  /**
   * 메시지 전송 대상 유저 UUID
   * 신규동의링크 메시지 전송시 생성된 대상 User.uuid
   */
  @ApiProperty({
    description: '메시지 전송 대상 유저가 속할 JobTitle.uuid',
    required: true,
    nullable: false,
  })
  @ManyToOne(() => JobTitle, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'jobTitleUUID',
  })
  jobTitle?: JobTitle | null;

  /**
   * 신규 동의 링크 전송 요청한 시공사 UUID
   */
  @ApiPropertyOptional({
    description: '신규 동의 링크 전송 요청한 시공사 UUID',
    nullable: true,
  })
  @ManyToOne(() => Contractor, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorUUID',
  })
  contractor?: Contractor | null;

  /**
   * 신규 동의 링크 전송 요청한 협력사 UUID
   */
  @ApiPropertyOptional({
    description: '신규 동의 링크 전송 요청한 협력사 UUID',
    nullable: true,
  })
  @ManyToOne(() => PartnerCompany, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyUUID',
  })
  partnerCompany?: PartnerCompany | null;

  /**
   * 신규 동의 링크 전송 대상 현장 UUID
   */
  @ApiProperty({ description: '신규 동의 링크 전송 대상 현장 UUID' })
  @ManyToOne(() => TongPlace, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlace: TongPlace;
}
