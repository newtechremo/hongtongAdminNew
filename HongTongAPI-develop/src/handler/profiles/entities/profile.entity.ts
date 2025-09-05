import { Column, Entity, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { IProfile } from './profile.interface';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { ApprovalItem } from '../../approval-items/entities/approval-item.entity';
import { File } from '../../files/entities/file.entity';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../enum/profile.enum';

@Entity()
export class Profile extends RemoBaseParanoidEntity implements IProfile {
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
    description: `프로필 소유자 계정 정보`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  owner: User;
  @ApiProperty({
    description: `결재 아이템`,
    required: false,
    nullable: true,
    type: () => [ApprovalItem],
  })
  @OneToMany(() => ApprovalItem, (approvalItem) => approvalItem.profile)
  approvalItemList: ApprovalItem[];
  @ApiProperty({
    description: `개인 서류`,
    required: false,
    nullable: true,
    type: () => [File],
  })
  @OneToMany(() => File, (file) => file.profile)
  fileList: File[];
}
