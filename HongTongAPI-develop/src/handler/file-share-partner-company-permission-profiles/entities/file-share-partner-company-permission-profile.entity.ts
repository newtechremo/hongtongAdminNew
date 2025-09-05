import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { HongTongFileShareEntity } from '../../../base/hongTongFileBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { File } from '../../files/entities/file.entity';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';

@Entity()
export class FileSharePartnerCompanyPermissionProfile extends HongTongFileShareEntity {
  // PK
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;
  @Column({
    name: 'partnerCompanyPermissionProfileUUID',
    type: 'uuid',
    primary: true,
  })
  partnerCompanyPermissionProfileUUID: string;

  // relation
  @ApiProperty({
    description: 'file',
    required: true,
    nullable: false,
    type: () => File,
  })
  @ManyToOne(
    () => File,
    (file) => file.fileSharePartnerCompanyPermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'fileUUID' })
  file: File;
  @ApiProperty({
    description: 'partnerCompanyPermissionProfile',
    required: true,
    nullable: false,
    type: () => File,
  })
  @ManyToOne(
    () => PartnerCompanyPermissionProfile,
    (partnerCompanyPermissionProfile) =>
      partnerCompanyPermissionProfile.fileSharePartnerCompanyPermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyPermissionProfileUUID',
  })
  partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
}
