import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class GetCognitoTokenDto {
  @ApiProperty({
    description: `조회할 bucket key.${lineBreakFromMD}
    이미지 url에서 bucket key로 저장된 string.${lineBreakFromMD}
    https://hongtong.s3.ap-northeast-2.amazonaws.com/ap-northeast-2%bucketKey/signature/1111111111111-111.png 라는 주소라면,${lineBreakFromMD}
    bucketKey 부분만 보내면 된다.
    `,
    required: true,
    nullable: false,
  })
  @IsString()
  bucketKey: string;
}

export class GetCognitoTokenWithUUIDDto {
  @ApiProperty({
    description: `조회할 resource(Contractor, PartnerCompany, TongPlace, User, CreateTongPlaceTransaction) 의 uuid.${lineBreakFromMD}
    Contractor 의 코그니토 토큰 발행은 contractors/access-tokens/cognito${lineBreakFromMD}
    PartnerCompany 의 코그니토 토큰 발행은 partner-companies/access-tokens/cognito 와 같은식.`,
    required: true,
    nullable: false,
  })
  @IsString()
  uuid: string;
}
