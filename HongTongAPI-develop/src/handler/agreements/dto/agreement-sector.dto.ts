import { ApiProperty } from '@nestjs/swagger';
import { IsString, ValidateNested } from 'class-validator';
import { AgreementSectorItem } from './agreement-sector-item.dto';

export class AgreementSector {
  @ApiProperty({
    description:
      '문서의 개별 섹터의 제목 ex) 개인정보, 고유식별정보,신규채용자교육이수확인 등',
    required: true,
    nullable: false,
  })
  @IsString()
  sector: string;
  @ApiProperty({
    description: '문서의 개별 섹터의 내용(JSON 에서는 타이틀)',
    required: true,
    nullable: false,
  })
  @IsString()
  title: string;
  @ApiProperty({
    description: '개별 섹터의 동의 항목리스트',
    required: true,
    nullable: false,
    type: () => [AgreementSectorItem],
  })
  @ValidateNested({ each: true })
  agreementItems: AgreementSectorItem[];

  constructor() {
    this.agreementItems = [];
  }
}
