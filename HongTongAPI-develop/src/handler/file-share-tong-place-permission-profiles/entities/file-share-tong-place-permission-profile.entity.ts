import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { File } from '../../files/entities/file.entity';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { HongTongFileShareEntity } from '../../../base/hongTongFileBaseEntity';

@Entity()
export class FileShareTongPlacePermissionProfile extends HongTongFileShareEntity {
  // PK
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;
  @Column({
    name: 'tongPlacePermissionProfileUUID',
    type: 'uuid',
    primary: true,
  })
  tongPlacePermissionProfileUUID: string;

  // relation
  @ApiProperty({
    description: 'file',
    required: true,
    nullable: false,
    type: () => File,
  })
  @ManyToOne(
    () => File,
    (file) => file.fileShareTongPlacePermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'fileUUID' })
  file: File;
  @ApiProperty({
    description: 'tongPlacePermissionProfile',
    required: true,
    nullable: false,
    type: () => File,
  })
  @ManyToOne(
    () => TongPlacePermissionProfile,
    (tongPlacePermissionProfile) =>
      tongPlacePermissionProfile.fileShareTongPlacePermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlacePermissionProfileUUID',
  })
  tongPlacePermissionProfile: TongPlacePermissionProfile;
}
