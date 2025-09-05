import { ApiProperty } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';

export class TeamDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `팀 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `팀 주소`,
    required: false,
    nullable: true,
  })
  address?: string;
  @ApiProperty({
    description: `팀 주소 상세`,
    required: false,
    nullable: true,
  })
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: true,
  })
  longitude?: number;
  @ApiProperty({
    description: `주소 위도`,
    required: false,
    nullable: true,
  })
  latitude?: number;
  @ApiProperty({
    description: `팀 이메일`,
    required: false,
    nullable: true,
  })
  email?: string;
  @ApiProperty({
    description: `팀 연락처`,
    required: false,
    nullable: true,
  })
  tel?: string;
  @ApiProperty({
    description: `팀 핸드폰`,
    required: false,
    nullable: true,
  })
  phone?: string;
  @ApiProperty({
    description: `팀 locale`,
    required: false,
    nullable: true,
  })
  locale?: string;
  @ApiProperty({
    description: `팀 사업자 등록 번호`,
    required: false,
    nullable: true,
  })
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `D-U-N-S(Data Universal Numbering System) 번호`,
    required: false,
    nullable: true,
  })
  dunsNumber?: string;
  @ApiProperty({
    description: `Intl, IANA 에서 지원하는 time zone. ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(TIME_ZONE),
    ])}`,
    required: true,
    nullable: false,
  })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `로고 이미지`,
    required: false,
    nullable: true,
  })
  logoImg?: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  businessRegisterNumberImg?: string;
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  version: number;
}
