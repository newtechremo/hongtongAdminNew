import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RiskType,
  RiskTypeEnum,
  RiskTypeNumberKeyEnum,
} from '../enum/risk-type.enum';
import { PermissionProfileAndAttendanceInfoType } from '../../documents/schemas/review-item.schema';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { PartnerCompanyDefaultSuccessResponse } from '../../partner-companies/responses/partner-company.success.response';
import { FileDefaultSuccessResponse } from '../../files/responses/file.success.response';

export class EmployeeFeedbackBaseResponse extends BaseParanoidResponse {
  @ApiProperty({
    description:
      '종사자 의견청취 공개 여부. true 면 Public, false 면 NonPublic',
    required: true,
    nullable: false,
  })
  isPublic: boolean;
  @ApiProperty({
    description: `종사자 의견청취 처리 전, 후 상태. true 면 처리 전(중), false 면 처리 후${lineBreakFromMD}
      현재 종사자 처리가 처리 후가 되려면 다른 종사자 의견청취의 처리전 종사자 의견청취로 세팅도 같이 되어야 한다.(beforeFeedBackUUID)
      또한 현재 종사자 의견청취의 afterFeedBackUUID 또한 세팅 되어야한다.`,
    required: true,
    nullable: false,
  })
  isProcessing: boolean;
  @ApiProperty({
    description: `종사자 의견청취 내용. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  content: string;

  @ApiProperty({
    description: `종사자 의견청취 위치. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  place: string;

  @ApiProperty({
    description: `종사자 의견청취 위험 형태${lineBreakFromMD}
    0 ~ 10 까지의 상수이며 의미는 아래와 같다.${lineBreakFromMD}
    
    ${generateGFMTable([
      ['값', '설명'],
      ...getKenAndValueArrayFromEnum(RiskTypeNumberKeyEnum),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskTypeEnum,
  })
  riskType: RiskType;

  @ApiProperty({
    description: `작성자 권한 프로필 UUID.${lineBreakFromMD}
    ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile 중 하나의 UUID${lineBreakFromMD}
    permissionProfileType 에 따라 구분하도록 한다.${lineBreakFromMD}
    검색시에는 종사자 의견청취 검색 -> 검색결과에서 permissionProfileUUID 를 타입별로 분리해서 각 PermissionProfile 에 대해서 조회 후 결과 병합하여 사용한다.`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `작성자 권한 프로필 의 종류(현장,협력사,시공사).${lineBreakFromMD}
    ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile 중 하나${lineBreakFromMD}
    permissionProfileUUID 에 세팅된 프로필 uuid 가 어떤 권한 프로필인지 나타내는 값.${lineBreakFromMD}
    검색시에는 종사자 의견청취 검색 -> 검색결과에서 permissionProfileUUID 를 타입별로 분리해서 각 PermissionProfile 에 대해서 조회 후 결과 병합하여 사용한다.`,
    required: true,
    nullable: false,
  })
  permissionProfileType: PermissionProfileAndAttendanceInfoType;

  // relations
  @ApiProperty({
    description: `작성자 user.UUID`,
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `작성 현장 UUID`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `작성 시공사 UUID`,
    required: true,
    nullable: true,
  })
  contractorUUID: string | null;
  @ApiProperty({
    description: `작성 협력사 UUID`,
    required: true,
    nullable: true,
  })
  partnerCompanyUUID: string | null;
  @ApiProperty({
    description: `처리 전 종사자 의견 청취 UUID. 세팅이 되어있으면 해당 종사자 의견청취는 처리 후 종사자 의견청취임.`,
    required: true,
    nullable: true,
  })
  beforeFeedBackUUID: string | null;
  @ApiProperty({
    description: `처리 후 종사자 의견 청취 UUID. 세팅이 되어있으면 해당 종사자 의견청취는 처리 전 종사자 의견청취임.`,
    required: true,
    nullable: true,
  })
  afterFeedBackUUID: string | null;
  @ApiProperty({
    description: '작성자. User',
    required: true,
    nullable: false,
    type: () => UserWithProfileSuccessResponse,
  })
  author: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: '작성된 현장. TongPlace',
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: '작성된 시공사. Contractor',
    required: true,
    nullable: true,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse | null;
  @ApiProperty({
    description: '작성된 협력사. PartnerCompany',
    required: true,
    nullable: true,
    type: () => PartnerCompanyDefaultSuccessResponse,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse | null;

  @ApiProperty({
    description:
      '처리전 종사자 의견청취. 세팅이 되어있으면 처리 후 종사자 의견청취임. EmployeeFeedback',
    required: true,
    nullable: true,
    type: () => EmployeeFeedbackBaseResponse,
  })
  beforeFeedBack: EmployeeFeedbackBaseResponse | null;
  @ApiProperty({
    description:
      '처리후 종사자 의견청취. 세팅이 되어있으면 처리 전 종사자 의견청취임. EmployeeFeedback',
    required: true,
    nullable: true,
    type: () => EmployeeFeedbackBaseResponse,
  })
  afterFeedBack: EmployeeFeedbackBaseResponse | null;
  @ApiProperty({
    description: '이미지 파일리스트',
    required: true,
    nullable: false,
    type: () => [FileDefaultSuccessResponse],
  })
  images: FileDefaultSuccessResponse[];
}
export class CreateEmployeeFeedbackSuccessResponse extends OmitType(
  EmployeeFeedbackBaseResponse,
  [
    'author',
    'tongPlace',
    'contractor',
    'partnerCompany',
    'beforeFeedBack',
    'afterFeedBack',
  ],
) {}
