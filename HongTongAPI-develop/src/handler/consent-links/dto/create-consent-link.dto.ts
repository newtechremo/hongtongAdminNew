import { ArrayMinSize, IsArray, IsEnum, ValidateNested } from 'class-validator';
import { CreateUserWithShortURL } from '../../users/dto/create-user-with-short-url.dto';
import {
  ConsentLinkStateEnum,
  ConsentLinkStateEnumIndex,
} from '../enum/consent-link.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConsentLinkDto {
  @ApiProperty({
    description: 'Short URL 전송에 사용된 파라미터 리스트.',
    type: () => Array<CreateUserWithShortURL>,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  createUserWithShortURLList: Array<CreateUserWithShortURL>;
  @ApiProperty({
    description: '메시지 전송에 대한 상태. 전송 성공부터 만료까지.',
    default: ConsentLinkStateEnum.SENDING,
  })
  @IsEnum(ConsentLinkStateEnum)
  state: ConsentLinkStateEnum;
  @ApiProperty({
    description:
      '메시지 전송에 대한 상태. 검색용 인덱스. 전송 성공부터 만료까지  0 ~ 3 존재.',
    default: ConsentLinkStateEnumIndex.SENDING,
  })
  @IsEnum(ConsentLinkStateEnumIndex)
  stateIndex: ConsentLinkStateEnumIndex;
}
