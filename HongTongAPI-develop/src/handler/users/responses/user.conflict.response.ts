import { ApiProperty } from '@nestjs/swagger';
import {
  CreateShortLinkUserErrorStateEnum,
  CreateShortLinkUserErrorStateSwaggerEnum,
} from '../constants/user.errors-state';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { ConflictException } from '@nestjs/common';

export class ConflictCreateShortLinkResponse {
  @ApiProperty({
    description: `${ConflictException.name} 발생 이유 나타내는 메시지.${lineBreakFromMD}.`,
    required: true,
    nullable: false,
  })
  message: string;
  @ApiProperty({
    description: `중복상태 나타내는 에러 응답.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(CreateShortLinkUserErrorStateSwaggerEnum),
    ])}`,
    required: false,
    nullable: true,
    enum: CreateShortLinkUserErrorStateEnum,
  })
  state: CreateShortLinkUserErrorStateEnum;
}
