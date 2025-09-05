import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { FILE_ENUM, FILE_SWAGGER, FileEnumType } from '../enum/file.enum';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { Profile } from '../../profiles/entities/profile.entity';
import { User } from '../../users/entities/user.entity';
import { IFile } from './file.interface';
import { FileShareTongPlacePermissionProfile } from '../../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';
import { FileShareContractorPermissionProfile } from '../../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';
import { FileSharePartnerCompanyPermissionProfile } from '../../file-share-partner-company-permission-profiles/entities/file-share-partner-company-permission-profile.entity';
import { EmployeeFeedback } from '../../employee-feedback/entities/employee-feedback.entity';
import { EmergencySirenSettingsEntity } from '../../emergency-sirens/entities/emergency-siren-setting.entity';

@Entity()
export class File extends RemoBaseParanoidEntity implements IFile {
  @ApiProperty({
    description: `파일 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  @ApiProperty({
    description: `파일 타입 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
    enum: FILE_ENUM,
  })
  @Column({ nullable: true })
  type: FileEnumType;
  @ApiProperty({
    description: `파일 이미지 원본`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  url: string;
  @ApiProperty({
    description: `파일 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  thumbnail_url?: string;

  @ApiProperty({
    description: `종사자 의견청취 파일인 경우 종사자 의견청취 식별자.`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'uuid' })
  employeeFeedBackUUID?: string;

  @ApiProperty({
    description: `위급사이렌 설정 파일인 경우 위급사이렌 식별자.`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'uuid' })
  emergencySirenSettingContractorUUID?: string;
  @ApiProperty({
    description: `위급사이렌 설정 파일인 경우 위급사이렌 식별자.`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'uuid' })
  emergencySirenSettingTongPlaceUUID?: string;

  // relation
  @ApiProperty({
    description: `profile`,
    required: true,
    nullable: false,
    type: () => Profile,
  })
  @ManyToOne(() => Profile, (profile) => profile.fileList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'profileUUID',
  })
  profile: Profile;
  @ApiProperty({
    description: `user`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.fileList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'userUUID',
  })
  user: User;

  @ApiProperty({
    description: '시공사 프로필 file list',
    required: false,
    nullable: true,
    type: () => [FileShareContractorPermissionProfile],
  })
  @OneToMany(
    () => FileShareContractorPermissionProfile,
    (fileShareContractorPermissionProfile) =>
      fileShareContractorPermissionProfile.file,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'fileShareContractorPermissionProfileUUID',
  })
  fileShareContractorPermissionProfileList: FileShareContractorPermissionProfile[];
  @ApiProperty({
    description: '협력사 프로필 file list',
    required: false,
    nullable: true,
    type: () => [FileSharePartnerCompanyPermissionProfile],
  })
  @OneToMany(
    () => FileSharePartnerCompanyPermissionProfile,
    (fileSharePartnerCompanyPermissionProfile) =>
      fileSharePartnerCompanyPermissionProfile.file,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'fileSharePartnerCompanyPermissionProfileUUID',
  })
  fileSharePartnerCompanyPermissionProfileList: FileSharePartnerCompanyPermissionProfile[];
  @ApiProperty({
    description: '현장 프로필 file list',
    required: false,
    nullable: true,
    type: () => [FileShareTongPlacePermissionProfile],
  })
  @OneToMany(
    () => FileShareTongPlacePermissionProfile,
    (fileShareTongPlacePermissionProfile) =>
      fileShareTongPlacePermissionProfile.file,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'fileShareTongPlacePermissionProfileUUID',
  })
  fileShareTongPlacePermissionProfileList: FileShareTongPlacePermissionProfile[];

  @ApiProperty({
    description: `종사자 의견청취 파일인 경우 종사자 의견청취 식별자.`,
    required: false,
    nullable: true,
  })
  @ManyToOne(
    () => EmployeeFeedback,
    (employeeFeedBack) => employeeFeedBack.images,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'employeeFeedBackUUID',
  })
  employeeFeedBack?: EmployeeFeedback;

  @ApiProperty({
    description: `위급사이렌 설정 파일인 경우 위급사이렌 식별자.`,
    required: false,
    nullable: true,
  })
  @ManyToOne(
    () => EmergencySirenSettingsEntity,
    (emergencySirenSettingEntity) => emergencySirenSettingEntity.images,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn([
    {
      referencedColumnName: 'tongPlaceUUID',
      name: 'emergencySirenSettingTongPlaceUUID',
    },
    {
      referencedColumnName: 'contractorUUID',
      name: 'emergencySirenSettingContractorUUID',
    },
  ])
  emergencySirenSetting?: EmergencySirenSettingsEntity;
}
