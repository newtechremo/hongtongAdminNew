import { ApiProperty } from '@nestjs/swagger';
import { isDate, isDateString, IsDateString, IsUUID } from 'class-validator';

export class ChangeOperationStateByAdminBodyDto {
  @ApiProperty({
    description: '운영 상태 및 공사기간 수정 할 현장 UUID.',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '변경할 공사 기간 종료일.',
    required: true,
    nullable: false,
  })
  @IsDateString()
  constructionEndDate: Date;
  constructor(props?: {
    tongPlaceUUID: string;
    constructionEndDate: Date | string;
  }) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
      if (isDateString(props.constructionEndDate))
        this.constructionEndDate = new Date(props.constructionEndDate);
      else if (isDate(props.constructionEndDate))
        this.constructionEndDate = props.constructionEndDate;
    }
  }
}

export class ChangeOperationStateByAdminDto {
  @ApiProperty({
    description: '변경할 공사 기간 종료일.',
    required: true,
    nullable: false,
  })
  @IsDateString()
  constructionEndDate: Date;
  constructor(props?: { constructionEndDate: Date | string }) {
    if (props) {
      if (isDateString(props.constructionEndDate))
        this.constructionEndDate = new Date(props.constructionEndDate);
      else if (isDate(props.constructionEndDate))
        this.constructionEndDate = props.constructionEndDate;
    }
  }
}
