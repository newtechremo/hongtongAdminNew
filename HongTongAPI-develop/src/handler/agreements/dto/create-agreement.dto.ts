import { ApiProperty } from '@nestjs/swagger';
import {
  ATTENDANCE_COMPANY_TYPE,
  AttendanceCompanyType,
} from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { IsEnum, IsString } from 'class-validator';
import { FILE_ENUM, FileEnumType } from '../../files/enum/file.enum';
import { AgreementTemplate } from './agreement-template.dto';

export class CreateAgreementDto {
  @ApiProperty({
    description: 'fileUUID',
    required: true,
    nullable: false,
  })
  @IsString()
  fileUUID: string;
  @ApiProperty({
    description: 'userUUID',
    required: true,
    nullable: false,
  })
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: 'resource',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsEnum(ATTENDANCE_COMPANY_TYPE)
  resource: AttendanceCompanyType;
  @ApiProperty({
    description: 'resourcePermissionProfileUUID',
    required: true,
    nullable: false,
  })
  @IsString()
  resourcePermissionProfileUUID: string;
  @ApiProperty({
    description: 'file type',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsEnum(FILE_ENUM)
  type: FileEnumType;
  @ApiProperty({
    description: `json`,
    required: true,
    nullable: false,
    type: () => AgreementTemplate,
  })
  agreementJson: any;

  constructor(params?: {
    fileUUID: string;
    userUUID: string;
    resource: AttendanceCompanyType;
    resourcePermissionProfileUUID: string;
    type: FileEnumType;
    agreementJson: any;
  }) {
    if (params) {
      this.fileUUID = params.fileUUID;
      this.userUUID = params.userUUID;
      this.resource = params.resource;
      this.resourcePermissionProfileUUID = params.resourcePermissionProfileUUID;
      this.type = params.type;
      this.agreementJson = params.agreementJson;
    }
  }
}
