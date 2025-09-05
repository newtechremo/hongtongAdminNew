import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsJWT, IsString } from 'class-validator';

export type GenerateMailTemplateToSalesManagerDtoBasePropsType = {
  salesPartnerCompanyName: string;
  salesPartnerEmail: string;
  phone: string;
  accessSiteURL: string;
  contactEmailAddress: string;
  contactPhone: string;
};
export type GenerateMailTemplateWelcomeDtoPropsType =
  GenerateMailTemplateToSalesManagerDtoBasePropsType & {
    password: string;
  };
export type GenerateMailTemplateReferralCodeDtoPropsType =
  GenerateMailTemplateToSalesManagerDtoBasePropsType & {
    referralCode: string;
  };
export type CheckSalesManagerEmailOwnerShipTokenPayloadTypes = {
  salesPartnerCompanyName: string;
  salesPartnerEmail: string;
  salesManagerUUID: string;
};
export class GenerateMailTemplateWelcomeDto {
  @ApiProperty({
    description: `세일즈 파트너 회사 이름.`,
    required: true,
    nullable: false,
  })
  @IsString()
  salesPartnerCompanyName: string;
  @ApiProperty({
    description: `세일즈 파트너 Email`,
    required: true,
    nullable: false,
  })
  @IsString()
  salesPartnerEmail: string;
  @ApiProperty({
    description: `세일즈 파트너에게 전화번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `세일즈 파트너에게 발급된 임시 비밀번호(홍통비밀번호 규칙. 바꿀 때는 Strong 으로 변경하도록 유도한다.)`,
    required: true,
    nullable: false,
  })
  @IsString()
  password: string;
  @ApiProperty({
    description: `세일즈 파트너가 접속할 세일즈 파트너 페이지 URL`,
    required: true,
    nullable: false,
  })
  @IsString()
  accessSiteURL: string;

  @ApiProperty({
    description: `세일즈 파트너로 부터 질문 받을 리모 이메일. info@tongpeoples.com`,
    required: true,
    nullable: false,
  })
  @IsString()
  contactEmailAddress: string;
  @ApiProperty({
    description: `세일즈 파트너로 부터 질문 받을 리모 전화번호.`,
    required: true,
    nullable: false,
  })
  @IsString()
  contactPhone: string;
  constructor(props?: GenerateMailTemplateWelcomeDtoPropsType) {
    if (props) {
      this.salesPartnerCompanyName = props.salesPartnerCompanyName;
      this.salesPartnerEmail = props.salesPartnerEmail;
      this.phone = props.phone;
      this.password = props.password;
      this.accessSiteURL = props.accessSiteURL;
      this.contactEmailAddress = props.contactEmailAddress;
      this.contactPhone = props.contactPhone;
    }
  }
}
export class GenerateMailTemplateReferralCodeDto {
  @ApiProperty({
    description: `세일즈 파트너 회사 이름.`,
    required: true,
    nullable: false,
  })
  @IsString()
  salesPartnerCompanyName: string;
  @ApiProperty({
    description: `세일즈 파트너 Email`,
    required: true,
    nullable: false,
  })
  @IsString()
  salesPartnerEmail: string;
  @ApiProperty({
    description: `세일즈 파트너에게 전화번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `세일즈 파트너에게 발급된 추천코드 코드 값`,
    required: true,
    nullable: false,
  })
  @IsString()
  referralCode: string;
  @ApiProperty({
    description: `세일즈 파트너가 접속할 세일즈 파트너 페이지 URL`,
    required: true,
    nullable: false,
  })
  @IsString()
  accessSiteURL: string;

  @ApiProperty({
    description: `세일즈 파트너로 부터 질문 받을 리모 이메일. info@tongpeoples.com`,
    required: true,
    nullable: false,
  })
  @IsString()
  contactEmailAddress: string;
  @ApiProperty({
    description: `세일즈 파트너로 부터 질문 받을 리모 전화번호.`,
    required: true,
    nullable: false,
  })
  @IsString()
  contactPhone: string;
  constructor(props?: GenerateMailTemplateReferralCodeDtoPropsType) {
    if (props) {
      this.salesPartnerCompanyName = props.salesPartnerCompanyName;
      this.salesPartnerEmail = props.salesPartnerEmail;
      this.phone = props.phone;
      this.referralCode = props.referralCode;
      this.accessSiteURL = props.accessSiteURL;
      this.contactEmailAddress = props.contactEmailAddress;
      this.contactPhone = props.contactPhone;
    }
  }
}
export class GenerateSalesManagerCheckEmailOwnerShipQueryDto {
  @ApiProperty({
    description: `세일즈 파트너 Email 소유권 확인 후 비밀번호 재발행을 위해서 전송한 API 서버가 Issuer 인 토큰`,
    required: true,
    nullable: false,
  })
  @IsJWT()
  temporaryToken: string;
  constructor(props?: { temporaryToken: string }) {
    if (props) {
      this.temporaryToken = props.temporaryToken;
    }
  }
}
export class GenerateSalesManagerCheckEmailOwnerShipBodyDto {
  @ApiProperty({
    description: `세일즈 파트너 Email`,
    required: true,
    nullable: false,
  })
  @IsEmail()
  email: string;
  constructor(props?: { email: string }) {
    if (props) {
      this.email = props.email;
    }
  }
}
export class GenerateSalesManagerCheckEmailOwnerShipDto {
  salesPartnerEmail: string;
  temporaryToken: string;
  constructor(props?: { salesPartnerEmail: string; temporaryToken: string }) {
    if (props) {
      this.salesPartnerEmail = props.salesPartnerEmail;
      this.temporaryToken = props.temporaryToken;
    }
  }
}
export class GenerateSalesManagerResetTemporaryPasswordDto {
  @IsString()
  salesPartnerCompanyName: string;
  @IsString()
  salesPartnerEmail: string;
  @IsString()
  password: string;

  constructor(props?: {
    salesPartnerCompanyName: string;
    salesPartnerEmail: string;
    password: string;
  }) {
    if (props) {
      this.salesPartnerCompanyName = props.salesPartnerCompanyName;
      this.salesPartnerEmail = props.salesPartnerEmail;
      this.password = props.password;
    }
  }
}
