import { ApiProperty } from '@nestjs/swagger';
import { FileDefaultSuccessResponse } from './file.success.response';

export class FileEmergencySirenSuccessResponse extends FileDefaultSuccessResponse {
  @ApiProperty({
    description: `종사자 의견청취 파일인 경우 종사자 의견청취 식별자.`,
    required: true,
    nullable: false,
  })
  employeeFeedBackUUID: string;
  @ApiProperty({
    description: `위급사이렌 설정 파일인 경우 위급사이렌 식별자.`,
    required: true,
    nullable: false,
  })
  emergencySirenSettingContractorUUID: string;
  @ApiProperty({
    description: `위급사이렌 설정 파일인 경우 위급사이렌 식별자.`,
    required: true,
    nullable: false,
  })
  emergencySirenSettingTongPlaceUUID: string;
}
