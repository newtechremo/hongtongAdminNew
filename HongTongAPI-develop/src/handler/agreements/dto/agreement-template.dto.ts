import { ApiProperty } from '@nestjs/swagger';
import { IsString, ValidateNested } from 'class-validator';
import { AgreementSector } from './agreement-sector.dto';

import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';

export interface IAgreementTemplateAction {
  addSector: (sector: AgreementSector) => AgreementSector[];
  getSectors: () => AgreementSector[];
}

export abstract class AgreementTemplateBase {
  @ApiProperty({
    description:
      '서류의 제목. 개인정보수집이용및제공동의서,교육이수및보호구수령서,... 등등',
    required: true,
    nullable: false,
  })
  @IsString()
  title: string;
  @ApiProperty({
    description: '언어설정 (핸드폰 지역 코드를 따른다)',
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: '섹터 아이템 리스트(개인정보, 고유식별정보, 제3자동의 등)',
    required: true,
    nullable: false,
    type: () => [AgreementSector],
  })
  @ValidateNested({ each: true })
  protected readonly sectors: AgreementSector[];

  protected constructor(params?: CreateAgreementTemplateDto) {
    this.sectors = [];
    // if (!params)
    //   throw new Error(
    //     'AgreementTemplate: Must be provided when create AgreementTemplate',
    //   );
    if (params) {
      this.title = params.title;
      this.locale = params.locale;
    }
  }
}

export class CreateAgreementTemplateDto {
  @ApiProperty({
    description: '서류의 제목. 개인정보동의,. 사용및 보호구 수령,... 등등',
    required: true,
    nullable: false,
  })
  @IsString()
  title: string;
  @ApiProperty({
    description: '언어설정 (핸드폰 지역 코드를 따른다)',
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;

  constructor(params?: {
    title: string;
    locale: ValidatorJS.MobilePhoneLocale;
  }) {
    if (params) {
      this.title = params.title;
      this.locale = params.locale;
    }
  }
}

export class AgreementTemplate
  extends AgreementTemplateBase
  implements IAgreementTemplateAction
{
  constructor(params?: CreateAgreementTemplateDto) {
    super(params);
  }

  addSector(sector: AgreementSector): AgreementSector[] {
    this.sectors.push(sector);
    return this.sectors;
  }

  getSectors(): AgreementSector[] {
    return this.sectors;
  }
}
