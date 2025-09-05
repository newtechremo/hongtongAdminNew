import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, Validate, ValidateNested } from 'class-validator';
import {
  AgreementSectorItemResult,
  ValueValidator,
} from './agreement-sector-item-result.dto';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export const AgreementEnum = {
  select: 'select',
  check: 'check',
  input: 'input',
} as const;
export type AgreementType = keyof typeof AgreementEnum;
export const AgreementEnumSwagger = {
  select: '하나 선택 가능한 항목',
  check: '여러개 선택 가능한 항목',
  input: '사용자의 입력을 받는 항목',
};

export abstract class AgreementSectorItem {
  @ApiProperty({
    description: `동의 항목 동의 종류.${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(AgreementEnumSwagger),
    ])}`,
    required: true,
    nullable: false,
    enum: AgreementEnum,
  })
  @IsEnum(AgreementEnum)
  agreementType: AgreementType;
  @ApiProperty({
    description: '동의 결과 값 리스트',
    required: true,
    nullable: false,
    type: () => [AgreementSectorItemResult],
  })
  @ValidateNested({ each: true })
  @Validate(ValueValidator, { each: true })
  protected agreementResults: AgreementSectorItemResult[];

  protected constructor(params?: { agreementType: AgreementType }) {
    this.agreementResults = [];
    this.agreementType = params ? params.agreementType : AgreementEnum.check;
  }

  addAgreementSectorItemResult(result: AgreementSectorItemResult) {
    this.agreementResults.push(result);
  }
}

export class AgreementCheckSectorItem extends AgreementSectorItem {
  constructor() {
    super({ agreementType: AgreementEnum.check });
  }
}

export class AgreementInputSectorItem extends AgreementSectorItem {
  constructor() {
    super({ agreementType: AgreementEnum.input });
  }
}

export class AgreementSelectSectorItem extends AgreementSectorItem {
  constructor() {
    super({ agreementType: AgreementEnum.select });
  }
}
