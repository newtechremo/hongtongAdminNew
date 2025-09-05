import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, IsUUID } from 'class-validator';

type InsertConstructionTypesFromExcelDtoPropsType = {
  excelFile: Express.Multer.File;
  sheetName: string;
};
export class InsertConstructionTypesFromExcelParamsDto {
  @ApiProperty({
    description: `작업공종 삽입될 대상 uuid(type 이 현장이면 현장 uuid, 시공사면 시공사 uuid)`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  uuid: string;
  @ApiProperty({
    description: `작업공종 삽입될 대상 type. 시공사면 contractors, 현장이면 tong-places`,
    required: true,
    nullable: false,
  })
  @IsIn(['contractors', 'tong-places'])
  type: 'contractors' | 'tong-places';
}
export class InsertConstructionTypesFromExcelBodyDto {
  @ApiProperty({
    description: `작업공종 엑셀 파일에서 삽입 대상 데이터가 들어있는 시트 이름.`,
    example: 'Sheet1',
    required: true,
    nullable: false,
  })
  @IsString()
  sheetName: string;
  @ApiProperty({
    description: `작업공종 엑셀 파일.`,
    required: true,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  excelFile: string;
}
export class InsertConstructionTypesFromExcelDto {
  /**
   * 리모 백오피스에서 관리자 업로드한 엑셀 파일
   */
  excelFile: Express.Multer.File;
  /**
   * excelFile 에서 삽입할 작업공종 내용이 작성되어있는 sheet 이름
   */
  sheetName: string;

  constructor(props?: InsertConstructionTypesFromExcelDtoPropsType) {
    if (props) {
      this.excelFile = props.excelFile;
      this.sheetName = props.sheetName;
    }
  }
}
export class InsertConstructionTypesFromExcelToTongPlaceDto extends InsertConstructionTypesFromExcelDto {
  /**
   * 작업공종 삽입될 현장 UUID.
   */
  tongPlaceUUID: string;

  constructor(
    props?: InsertConstructionTypesFromExcelDtoPropsType & {
      tongPlaceUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class InsertConstructionTypesFromExcelToContractorDto extends InsertConstructionTypesFromExcelDto {
  /**
   * 작업공종 삽입될 현장 UUID.
   */
  contractorUUID: string;

  constructor(
    props?: InsertConstructionTypesFromExcelDtoPropsType & {
      contractorUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.contractorUUID = props.contractorUUID;
    }
  }
}
