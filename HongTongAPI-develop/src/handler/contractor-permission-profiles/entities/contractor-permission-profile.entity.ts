import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { User } from '../../users/entities/user.entity';
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';
import { Team } from '../../teams/entities/team.entity';
import { FileShareContractorPermissionProfile } from '../../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';

@Entity()
export class ContractorPermissionProfile extends HongTongPermissionProfileEntity {
  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'contractorUUID', type: 'uuid', primary: true })
  contractorUUID: string;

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
  @ManyToOne(() => User, (user) => user.contractorPermissionProfileList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 시공사',
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.contractorPermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor | (Contractor & string) | string;

  @ApiProperty({
    description: '시공사 프로필 file list',
    required: false,
    nullable: true,
    type: () => [FileShareContractorPermissionProfile],
  })
  @OneToMany(
    () => FileShareContractorPermissionProfile,
    (fileShareContractorPermissionProfile) =>
      fileShareContractorPermissionProfile.contractorPermissionProfile,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'fileShareContractorPermissionProfileUUID',
  })
  fileShareContractorPermissionProfileList: FileShareContractorPermissionProfile[];
}
