import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class PartnerCompanyPermissionNotRelationSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `권한 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  state: PERMISSION_STATE;
  @ApiProperty({
    description: `유저 role (role마다 permission 생성)`,
    required: true,
    nullable: false,
    enum: USER_TYPE,
  })
  role: USER_TYPE;
  @ApiProperty({
    description: `유저`,
    required: true,
    nullable: false,
  })
  user: string;
  @ApiProperty({
    description: `협력사`,
    required: true,
    nullable: false,
  })
  partnerCompany: string;
}
