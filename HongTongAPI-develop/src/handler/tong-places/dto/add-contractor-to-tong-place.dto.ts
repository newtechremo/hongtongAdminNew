import { ApiProperty } from '@nestjs/swagger';
import { ValidateNested } from 'class-validator';
import { TongPlace } from '../entities/tong-place.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';

export class AddContractorToTongPlaceDto {
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ValidateNested()
  tongPlace: TongPlace;
  @ApiProperty({
    description: `시공사`,
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ValidateNested()
  contractor: Contractor;
}
