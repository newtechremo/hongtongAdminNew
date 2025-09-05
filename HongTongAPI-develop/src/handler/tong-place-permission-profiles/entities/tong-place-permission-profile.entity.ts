import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { User } from '../../users/entities/user.entity';
import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';
import { Team } from '../../teams/entities/team.entity';
import { FileShareTongPlacePermissionProfile } from '../../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';

@Entity()
export class TongPlacePermissionProfile extends HongTongPermissionProfileEntity {
  @ApiProperty({
    description: '조회용 contractor uuid',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  contractorUUID?: string;
  @ApiProperty({
    description: '조회용 partnerCompany uuid',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  partnerCompanyUUID?: string;

  // PK
  @Column({ name: 'userUUID', type: 'uuid', primary: true })
  userUUID: string;
  @Column({ name: 'tongPlaceUUID', type: 'uuid', primary: true })
  tongPlaceUUID: string;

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
  @ManyToOne(() => User, (user) => user.tongPlacePermissionProfileList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '소속된 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(
    () => TongPlace,
    (tongPlace) => tongPlace.tongPlacePermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace | (TongPlace & string) | string;

  @ApiProperty({
    description: '현장 프로필 file list',
    required: false,
    nullable: true,
    type: () => [FileShareTongPlacePermissionProfile],
  })
  @OneToMany(
    () => FileShareTongPlacePermissionProfile,
    (fileShareTongPlacePermissionProfile) =>
      fileShareTongPlacePermissionProfile.tongPlacePermissionProfile,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'fileShareTongPlacePermissionProfileUUID',
  })
  fileShareTongPlacePermissionProfileList: FileShareTongPlacePermissionProfile[];
}
