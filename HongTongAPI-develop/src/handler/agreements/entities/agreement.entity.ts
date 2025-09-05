import { Column, Entity } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { ApiProperty } from '@nestjs/swagger';
import { AttendanceCompanyType } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { FileEnumType } from '../../files/enum/file.enum';

export interface IAgreement {
  fileUUID: string;
  userUUID: string;
  resource: AttendanceCompanyType; // 시공사, 협력사, 현장 구분
  resourcePermissionProfileUUID: string; // 시공사, 협력사, 현장에 따른 permissionProfileUUID
  type: FileEnumType;
  agreementJson: string;
}

@Entity()
export class Agreement extends RemoBaseParanoidEntity implements IAgreement {
  @ApiProperty({
    description: 'fileUUID',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  fileUUID: string;
  @ApiProperty({
    description: 'userUUID',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  userUUID: string;
  @ApiProperty({
    description: 'resource',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  resource: AttendanceCompanyType;
  @ApiProperty({
    description: 'resourcePermissionProfileUUID',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  resourcePermissionProfileUUID: string;
  @ApiProperty({
    description: 'file type',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  type: FileEnumType;
  @ApiProperty({
    description: `json`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'simple-json' })
  agreementJson: string;
}
