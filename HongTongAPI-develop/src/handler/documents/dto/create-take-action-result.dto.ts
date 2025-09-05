import { ApiProperty } from '@nestjs/swagger';
import {
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../schemas/review-item.schema';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { AddAdditionalRiskFactorParamsDto } from './create-additional-risk-factor.dto';

export class AddTakeActionResultParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class CreateTakeActionRiskCategoryDto {
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종(대분류,소분류,위험요인,개선대책) _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  id: string;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종(대분류,소분류,위험요인,개선대책) 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;

  constructor(params?: { id?: string; text?: string }) {
    if (params) {
      this.id = params.id;
      this.text = params.text;
    }
  }
}

export class AddContractorTakeActionResultItemParamsDto extends AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class AddPartnerCompanyTakeActionResultItemParamsDto extends AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class AddTongPlaceTakeActionResultItemParamsDto extends AddAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class AddTakeActionResultBodyDto {
  @ApiProperty({
    description: `시공사로 다른 리소스 추가위험요인 추가할 때 시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `위험성평가 이행확인 이미지.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  take_action_result_images: string;
  @ApiProperty({
    description: `위험성평가 이행확인 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 대분류 파라미터`,
    required: true,
    nullable: false,
    type: () => CreateTakeActionRiskCategoryDto,
  })
  @ValidateNested()
  majorCategory: CreateTakeActionRiskCategoryDto;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 소분류 파라미터`,
    required: true,
    nullable: false,
    type: () => CreateTakeActionRiskCategoryDto,
  })
  @ValidateNested()
  subCategory: CreateTakeActionRiskCategoryDto;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 위험요인 파라미터`,
    required: true,
    nullable: false,
    type: () => CreateTakeActionRiskCategoryDto,
  })
  @ValidateNested()
  riskFactorCategory: CreateTakeActionRiskCategoryDto;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 개선대책 파라미터`,
    required: true,
    nullable: false,
    type: () => CreateTakeActionRiskCategoryDto,
  })
  @ValidateNested()
  counterMeasureCategory: CreateTakeActionRiskCategoryDto;
}

export class AddTakeActionResultItemDto {
  @ApiProperty({
    description: `조치사항(위험성평가 이행확인) 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `조치사항(위험성평가 이행확인) 작성자 User.uuid`,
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
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 대분류 파라미터`,
    required: true,
    nullable: false,
  })
  majorCategory: CreateTakeActionRiskCategoryDto;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 소분류 파라미터`,
    required: true,
    nullable: false,
  })
  subCategory: CreateTakeActionRiskCategoryDto;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 위험요인 파라미터`,
    required: true,
    nullable: false,
  })
  riskFactorCategory: CreateTakeActionRiskCategoryDto;
  @ApiProperty({
    description: `위험성평가 이행확인에 들어갈 문서안에 있는 작업공종 개선대책 파라미터`,
    required: true,
    nullable: false,
  })
  counterMeasureCategory: CreateTakeActionRiskCategoryDto;
}
