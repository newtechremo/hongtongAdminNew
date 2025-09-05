import { ApiProperty } from '@nestjs/swagger';

export class GetSalesManagerProfileParamsDto {
  @ApiProperty({
    description: '조회할 프로필의 유저 uuid',
    required: true,
    nullable: false,
  })
  salesManagerUUID: string;
  constructor(props?: { salesManagerUUID: string }) {
    if (props) {
      this.salesManagerUUID = props.salesManagerUUID;
    }
  }
}
