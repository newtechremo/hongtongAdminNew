import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class UploadLogoImageToContractorBodyDto {
  @ApiProperty({
    description: `시공사 로고 이미지`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  logoImg: string;
}

export class UploadRequestBusinessRegisterNumberImageToContractorBodyDto {
  @ApiProperty({
    description: `시공사 사업자 등록증 이미지`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  requestBusinessRegisterNumberImg: string;
}

export class RemoveLogoImageToContractorBodyDto {
  @ApiProperty({
    description: `시공사 로고 이미지 URL`,
    required: false,
    nullable: false,
  })
  @IsString()
  logoImgURL: string;
}

export class ModifyLogoImageToContractorParamDto {
  @ApiProperty({
    description: `시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class UploadLogoImageToContractorDto extends ModifyLogoImageToContractorParamDto {
  @ApiProperty({
    description: `시공사 로고 이미지 s3 url(cdn 적용 리소스인경우 CloudFront url)`,
    required: false,
    nullable: false,
  })
  @IsString()
  logoImg: string;
}

export class RemoveLogoImageToContractorDto extends ModifyLogoImageToContractorParamDto {
  @ApiProperty({
    description: `null`,
    required: false,
    nullable: false,
  })
  logoImg: null;
}

export class ModifyRequestBusinessRegisterNumberImageToContractorParamDto {
  @ApiProperty({
    description: `시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class SetRequestBusinessRegisterNumberImageToContractorDto extends ModifyRequestBusinessRegisterNumberImageToContractorParamDto {
  @ApiProperty({
    description: `시공사 사업자 등록증 이미지 s3 url`,
    required: false,
    nullable: false,
  })
  @IsString()
  requestBusinessRegisterNumberImg: string;
}
