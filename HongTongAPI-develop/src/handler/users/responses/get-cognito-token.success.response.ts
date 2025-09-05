import { ApiProperty } from '@nestjs/swagger';

export class GetCognitoIdentityResponse {
  @ApiProperty({
    description: '유저의 Cognito IdentityId',
    required: true,
    nullable: false,
  })
  IdentityId: string;
  @ApiProperty({
    description: '유저의 Cognito Token(만료있는)',
    required: true,
    nullable: false,
  })
  Token: string;
  @ApiProperty({
    description: 'API Region(AWS)',
    required: true,
    nullable: false,
  })
  Region: string;
  @ApiProperty({
    description: 'API Bucket(AWS)',
    required: true,
    nullable: false,
  })
  Bucket: string;
  @ApiProperty({
    description: 'API Cognito IdentityPoolId(AWS)',
    required: true,
    nullable: false,
  })
  IdentityPoolId: string;
}
