import { IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MessageBaseDto {
  @ApiProperty({
    description: `웹소켓 페이로드 트랜잭션 uuid 없을 수 있는데 만약 있으면 확인 후 아래와 같이 처리한다.
    동시에 같은 transactionUUID 로 메시지가 갈 수 있는데 이 때 하나만 처리하면 된다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  transactionUUID?: string;
  @ApiProperty({
    description: `웹소켓 페이로드 기본 text`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;

  constructor(props?: { text: string; transactionUUID?: string }) {
    if (props) {
      this.text = props.text;
      if (props.transactionUUID) this.transactionUUID = props.transactionUUID;
    }
  }
}

export class NewAccessTokenMessageBaseDto {
  @ApiProperty({
    description: `새로 발급된 액세스토큰(권한변경등에 따라)`,
    required: true,
    nullable: false,
  })
  @IsString()
  accessToken: string;
}
export class NewRefreshTokenMessageBaseDto extends NewAccessTokenMessageBaseDto {
  @ApiProperty({
    description: `새로 발급된 리프레쉬 액세스토큰(권한변경등에 따라)`,
    required: true,
    nullable: false,
  })
  @IsString()
  refreshToken: string;
}
