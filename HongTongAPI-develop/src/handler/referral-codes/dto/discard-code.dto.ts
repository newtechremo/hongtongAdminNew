import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class DiscardCodeParamsDto {
  @ApiProperty({
    description: '폐기될 추천코드 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  referralCodeUUID: string;
  constructor(props?: { referralCodeUUID: string }) {
    if (props) {
      this.referralCodeUUID = props.referralCodeUUID;
    }
  }
}

export class DiscardCodeDto extends DiscardCodeParamsDto {
  constructor(props?: { referralCodeUUID: string }) {
    super(props);
  }
}
