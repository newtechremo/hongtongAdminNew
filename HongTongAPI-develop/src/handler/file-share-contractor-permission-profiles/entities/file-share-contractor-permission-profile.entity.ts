import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { HongTongFileShareEntity } from '../../../base/hongTongFileBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { File } from '../../files/entities/file.entity';

@Entity()
export class FileShareContractorPermissionProfile extends HongTongFileShareEntity {
  // PK
  @Column({ name: 'fileUUID', type: 'uuid', primary: true })
  fileUUID: string;
  @Column({
    name: 'contractorPermissionProfileUUID',
    type: 'uuid',
    primary: true,
  })
  contractorPermissionProfileUUID: string;

  // relation
  @ApiProperty({
    description: 'file',
    required: true,
    nullable: false,
    type: () => File,
  })
  @ManyToOne(
    () => File,
    (file) => file.fileShareContractorPermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'fileUUID' })
  file: File;
  @ApiProperty({
    description: 'contractorPermissionProfile',
    required: true,
    nullable: false,
    type: () => File,
  })
  @ManyToOne(
    () => ContractorPermissionProfile,
    (contractorPermissionProfile) =>
      contractorPermissionProfile.fileShareContractorPermissionProfileList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorPermissionProfileUUID',
  })
  contractorPermissionProfile: ContractorPermissionProfile;
}
