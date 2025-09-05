import { IsUUID } from 'class-validator';
import { ApiProperty, PickType } from '@nestjs/swagger';
import { CreateTongPlaceBodyDto } from '../../tong-places/dto/create-tong-place.dto';

export class ReplaceContractorBusinessRegisterNumberImgParamsDto {
  @ApiProperty({
    description: '이미지 변경할 시공사 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID()
  contractorUUID: string;
}
export class ReplaceContractorBusinessRegisterNumberImgBodyDto extends PickType(
  CreateTongPlaceBodyDto,
  ['businessRegisterNumberImg'],
) {}
