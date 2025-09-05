import { ApiProperty } from '@nestjs/swagger';
import { CreateTongPlaceBodyDto } from '../../tong-places/dto/create-tong-place.dto';
import { IsString, IsUUID, ValidateNested } from 'class-validator';

export class CreateCreateTongPlaceTransactionDto {
  @ApiProperty({
    description: `현장 생성 요청에 사용될 현장 생성 파라미터 DTO 를 instanceToPlain() 로 변환한 데이터.
    
    승인 될 시 createParams 를 plainToInstance() 로 다시 DTO 로 변환 하고 validate 한 후 생성에 사용한다.`,
    required: true,
    nullable: false,
    type: () => CreateTongPlaceBodyDto,
  })
  createParams: any;
  @ApiProperty({
    description: '현장 생성 요청한 시공사 UUID',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `현장 생성 요청한 유저의 UUID`,
    required: false,
    nullable: true,
  })
  @IsString()
  @IsUUID(4)
  requesterUUID: string;
}
