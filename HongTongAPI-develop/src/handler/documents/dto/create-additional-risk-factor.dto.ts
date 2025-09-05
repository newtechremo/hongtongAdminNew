import { ApiProperty } from '@nestjs/swagger';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../schemas/review-item.schema';
import {
  DESCRIPTION_LENGTH_CONSTANT,
  NAME_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { IsMongoId, IsOptional, IsUUID } from 'class-validator';

export class AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class AddContractorAdditionalRiskFactorItemParamsDto extends AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class AddPartnerCompanyAdditionalRiskFactorItemParamsDto extends AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class AddTongPlaceAdditionalRiskFactorItemParamsDto extends AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class AddAdditionalRiskFactorBodyDto {
  @ApiProperty({
    description: `시공사로 다른 리소스 추가위험요인 추가할 때 시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `아차사고 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: true,
    nullable: false,
  })
  text: string;
  @ApiProperty({
    description: `추가위험요인 이미지.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  additional_accident_images: string;
}

export class AddAdditionalRiskFactorDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `순회점검사항 작성자 User.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  authorUUID: string;
  @ApiProperty({
    description: `권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `위험 요인 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  text: string;
  @ApiProperty({
    description: `위험 요인 Image url.`,
    required: false,
    nullable: false,
  })
  imgURL?: string;
}
