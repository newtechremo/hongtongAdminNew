import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { User } from '../../users/entities/user.entity';
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';
import { Team } from '../../teams/entities/team.entity';
import { FileSharePartnerCompanyPermissionProfile } from '../../file-share-partner-company-permission-profiles/entities/file-share-partner-company-permission-profile.entity';

@Entity()
export class PartnerCompanyPermissionProfile extends HongTongPermissionProfileEntity {
  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'partnerCompanyUUID', type: 'uuid', primary: true })
  partnerCompanyUUID: string;

  // relation
  @ApiProperty({
    description: `소속팀`,
    required: false,
    nullable: true,
    type: () => Team,
  })
  @ManyToOne(() => Team)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
  @ApiProperty({
    description: '권한프로필의 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.partnerCompanyPermissionProfileList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 협력사',
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @ManyToOne(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.partnerCompanyPermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;

  @ApiProperty({
    description: '협력사 프로필 file list',
    required: false,
    nullable: true,
    type: () => [FileSharePartnerCompanyPermissionProfile],
  })
  @OneToMany(
    () => FileSharePartnerCompanyPermissionProfile,
    (fileSharePartnerCompanyPermissionProfile) =>
      fileSharePartnerCompanyPermissionProfile.partnerCompanyPermissionProfile,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'fileSharePartnerCompanyPermissionProfileUUID',
  })
  fileSharePartnerCompanyPermissionProfileList: FileSharePartnerCompanyPermissionProfile[];
}
