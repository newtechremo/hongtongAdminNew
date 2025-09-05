import { ApiProperty } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { AttendanceCompanyType } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { FileEnumType } from '../../files/enum/file.enum';

export class AgreementDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `fileUUID`,
    required: true,
    nullable: false,
  })
  fileUUID: string;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: 'resource',
    required: true,
    nullable: false,
  })
  resource: AttendanceCompanyType;
  @ApiProperty({
    description: 'resourcePermissionProfileUUID',
    required: true,
    nullable: false,
  })
  resourcePermissionProfileUUID: string;
  @ApiProperty({
    description: 'file type',
    required: true,
    nullable: false,
  })
  type: FileEnumType;
  @ApiProperty({
    description: `json`,
    required: false,
    nullable: true,
  })
  agreementJson: string;
}
